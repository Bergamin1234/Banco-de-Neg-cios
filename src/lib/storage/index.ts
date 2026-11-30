import { mkdir, writeFile, unlink } from "fs/promises";
import path from "path";
import crypto from "crypto";

export type UploadKind = "image" | "pdf";

export interface UploadResult {
  url: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
}

export interface StorageProvider {
  upload(file: File, kind: UploadKind, folder?: string): Promise<UploadResult>;
  delete(url: string): Promise<void>;
}

const IMAGE_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/svg+xml",
]);

const PDF_MIME_TYPES = new Set(["application/pdf"]);

const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB
const MAX_PDF_BYTES = 8 * 1024 * 1024; // 8 MB

const MIME_EXTENSIONS: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/svg+xml": ".svg",
  "application/pdf": ".pdf",
};

export function validateUploadFile(file: File, kind: UploadKind): void {
  if (!file || file.size === 0) {
    throw new Error("Arquivo inválido ou vazio.");
  }

  if (kind === "image") {
    if (!IMAGE_MIME_TYPES.has(file.type)) {
      throw new Error("Formato de imagem não suportado. Envie JPG, PNG ou WEBP.");
    }
    if (file.size > MAX_IMAGE_BYTES) {
      throw new Error("A imagem deve ter no máximo 5 MB.");
    }
  } else if (kind === "pdf") {
    if (!PDF_MIME_TYPES.has(file.type)) {
      throw new Error("Formato inválido. Envie apenas arquivos PDF.");
    }
    if (file.size > MAX_PDF_BYTES) {
      throw new Error("O currículo em PDF deve ter no máximo 8 MB.");
    }
  }
}

class LocalStorageProvider implements StorageProvider {
  async upload(file: File, kind: UploadKind, folder = "general"): Promise<UploadResult> {
    validateUploadFile(file, kind);

    const safeFolder = folder.replace(/[^a-zA-Z0-9_-]/g, "");
    const ext = MIME_EXTENSIONS[file.type] ?? path.extname(file.name) ?? "";
    const uniqueId = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}`;
    const fileName = `${uniqueId}${ext}`;

    const uploadDir = path.join(process.cwd(), "public", "uploads", safeFolder);
    await mkdir(uploadDir, { recursive: true });

    const buffer = Buffer.from(await file.arrayBuffer());
    const fullPath = path.join(uploadDir, fileName);
    await writeFile(fullPath, buffer);

    return {
      url: `/uploads/${safeFolder}/${fileName}`,
      fileName,
      mimeType: file.type,
      sizeBytes: file.size,
    };
  }

  async delete(url: string): Promise<void> {
    if (!url.startsWith("/uploads/")) return;
    const relative = url.replace(/^\/+/, "");
    const resolved = path.resolve(process.cwd(), "public", relative);
    const uploadsRoot = path.resolve(process.cwd(), "public", "uploads");
    if (!resolved.startsWith(uploadsRoot)) return;
    try {
      await unlink(resolved);
    } catch {
      // Ignore if file already removed
    }
  }
}

class S3CompatibleStorageProvider implements StorageProvider {
  async upload(file: File, kind: UploadKind, folder = "general"): Promise<UploadResult> {
    validateUploadFile(file, kind);
    const endpoint = process.env.S3_ENDPOINT;
    const bucket = process.env.S3_BUCKET;
    const publicUrl = process.env.S3_PUBLIC_URL;

    if (!endpoint || !bucket || !publicUrl) {
      // Fallback seguro caso S3 não esteja configurado no ambiente atual
      const fallback = new LocalStorageProvider();
      return fallback.upload(file, kind, folder);
    }

    const safeFolder = folder.replace(/[^a-zA-Z0-9_-]/g, "");
    const ext = MIME_EXTENSIONS[file.type] ?? "";
    const key = `${safeFolder}/${Date.now()}-${crypto.randomBytes(6).toString("hex")}${ext}`;
    const body = Buffer.from(await file.arrayBuffer());

    const response = await fetch(`${endpoint.replace(/\/$/, "")}/${bucket}/${key}`, {
      method: "PUT",
      headers: {
        "Content-Type": file.type,
        Authorization: `Bearer ${process.env.S3_SECRET_ACCESS_KEY ?? ""}`,
      },
      body,
    });

    if (!response.ok) {
      throw new Error("Falha ao enviar arquivo para o provedor de armazenamento externo.");
    }

    return {
      url: `${publicUrl.replace(/\/$/, "")}/${key}`,
      fileName: key,
      mimeType: file.type,
      sizeBytes: file.size,
    };
  }

  async delete(_url: string): Promise<void> {
    // No-op safe cleanup for generic S3 pre-signed/REST setup
  }
}

export function getStorageProvider(): StorageProvider {
  if (process.env.STORAGE_PROVIDER === "S3") {
    return new S3CompatibleStorageProvider();
  }
  return new LocalStorageProvider();
}
