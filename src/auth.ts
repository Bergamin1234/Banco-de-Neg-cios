import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import { z } from "zod";
import { UserRole } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { hasDatabaseUrl } from "@/lib/demo-fallback";
import { authConfig } from "@/auth.config";

const loginSchema = z.object({
  email: z.string().email("E-mail inválido."),
  password: z.string().min(6, "A senha deve ter pelo menos 6 caracteres."),
});

function isConfiguredAdminEmail(email: string): boolean {
  const normalized = email.toLowerCase().trim();
  const allowed = new Set<string>();
  const primaryAdmin = process.env.ADMIN_EMAIL;
  if (primaryAdmin) allowed.add(primaryAdmin.toLowerCase().trim());

  const googleAdmins = process.env.ADMIN_GOOGLE_EMAILS || "";
  for (const item of googleAdmins.split(",")) {
    const clean = item.toLowerCase().trim();
    if (clean) allowed.add(clean);
  }
  return allowed.has(normalized);
}

const googleClientId = process.env.AUTH_GOOGLE_ID || process.env.GOOGLE_CLIENT_ID || "";
const googleClientSecret = process.env.AUTH_GOOGLE_SECRET || process.env.GOOGLE_CLIENT_SECRET || "";

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    Google({
      clientId: googleClientId,
      clientSecret: googleClientSecret,
      authorization: {
        params: {
          prompt: "select_account",
        },
      },
    }),
    Credentials({
      name: "Credenciais",
      credentials: {
        email: { label: "E-mail", type: "email" },
        password: { label: "Senha", type: "password" },
      },
      async authorize(credentials) {
        const parsed = loginSchema.safeParse(credentials);
        if (!parsed.success) return null;

        const email = parsed.data.email.toLowerCase().trim();

        if (!hasDatabaseUrl()) {
          const envAdminEmail = (process.env.ADMIN_EMAIL || "").toLowerCase().trim();
          const envAdminPassword = process.env.ADMIN_PASSWORD || "";
          if (envAdminEmail && envAdminPassword && email === envAdminEmail && parsed.data.password === envAdminPassword) {
            return {
              id: "env-admin",
              name: "Administrador Geral",
              email: envAdminEmail,
              role: UserRole.ADMIN,
              loja: null,
              cim: null,
              isVerifiedBrother: true,
            };
          }
          return null;
        }

        const user = await prisma.user.findUnique({
          where: { email },
        });

        if (!user) return null;

        const isValid = await bcrypt.compare(parsed.data.password, user.passwordHash);
        if (!isValid) return null;

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          loja: user.loja,
          cim: user.cim,
          isVerifiedBrother: user.isVerifiedBrother,
        };
      },
    }),
  ],
  callbacks: {
    ...authConfig.callbacks,
    async signIn({ account, profile, user }) {
      if (account?.provider === "google") {
        const email = (user.email || profile?.email || "").toLowerCase().trim();
        if (!email) return false;
        if (profile && "email_verified" in profile && profile.email_verified === false) {
          return false;
        }

        if (hasDatabaseUrl()) {
          try {
            const existing = await prisma.user.findUnique({ where: { email } });
            if (!existing) {
              const randomHash = await bcrypt.hash(crypto.randomBytes(32).toString("hex"), 10);
              const isAdmin = isConfiguredAdminEmail(email);
              await prisma.user.create({
                data: {
                  name: user.name || email.split("@")[0],
                  email,
                  passwordHash: randomHash,
                  role: isAdmin ? UserRole.ADMIN : UserRole.CANDIDATO,
                  avatarUrl: user.image || null,
                  isVerifiedBrother: isAdmin,
                },
              });
            }
          } catch (err) {
            console.error("Erro ao sincronizar usuário Google:", err);
          }
        }
      }
      return true;
    },
    async jwt({ token, user, account }) {
      if (account?.provider === "google" && (user?.email || token.email)) {
        const email = String(user?.email || token.email).toLowerCase().trim();
        if (hasDatabaseUrl()) {
          try {
            const dbUser = await prisma.user.findUnique({ where: { email } });
            if (dbUser) {
              token.id = dbUser.id;
              token.role = dbUser.role;
              token.loja = dbUser.loja ?? null;
              token.cim = dbUser.cim ?? null;
              token.isVerifiedBrother = dbUser.isVerifiedBrother;
              return token;
            }
          } catch {
            // fallback abaixo
          }
        }
        const isAdmin = isConfiguredAdminEmail(email);
        token.id = token.sub || `google-${email}`;
        token.role = isAdmin ? UserRole.ADMIN : UserRole.CANDIDATO;
        token.loja = null;
        token.cim = null;
        token.isVerifiedBrother = isAdmin;
        return token;
      }

      if (user) {
        token.id = user.id ?? "";
        token.role = user.role;
        token.loja = user.loja ?? null;
        token.cim = user.cim ?? null;
        token.isVerifiedBrother = Boolean(user.isVerifiedBrother);
      }
      return token;
    },
  },
});
