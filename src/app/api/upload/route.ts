import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { getStorageProvider, type UploadKind } from "@/lib/storage";

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
    }

    const formData = await req.formData();
    const file = formData.get("file");
    const kindRaw = String(formData.get("kind") ?? "image");
    const folderRaw = String(formData.get("folder") ?? "general");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Nenhum arquivo enviado." }, { status: 400 });
    }

    const kind: UploadKind = kindRaw === "pdf" ? "pdf" : "image";
    const storage = getStorageProvider();
    const uploaded = await storage.upload(file, kind, folderRaw);

    return NextResponse.json(uploaded, { status: 201 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Erro ao realizar upload do arquivo.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
