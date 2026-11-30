import type { NextAuthConfig } from "next-auth";
import type { UserRole } from "@prisma/client";

export const authConfig = {
  pages: {
    signIn: "/entrar",
  },
  session: {
    strategy: "jwt",
  },
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.id = user.id ?? "";
        token.role = user.role;
        token.loja = user.loja ?? null;
        token.cim = user.cim ?? null;
        token.isVerifiedBrother = Boolean(user.isVerifiedBrother);
      }
      return token;
    },
    session({ session, token }) {
      if (session.user && token) {
        session.user.id = token.id as string;
        session.user.role = (token.role as UserRole) ?? "CANDIDATO";
        session.user.loja = (token.loja as string | null) ?? null;
        session.user.cim = (token.cim as string | null) ?? null;
        session.user.isVerifiedBrother = Boolean(token.isVerifiedBrother);
      }
      return session;
    },
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user;
      const role = auth?.user?.role;
      const pathname = nextUrl.pathname;

      if (pathname.startsWith("/admin")) {
        if (!isLoggedIn) return false;
        if (role !== "ADMIN") {
          return Response.redirect(new URL("/", nextUrl));
        }
        return true;
      }

      if (pathname.startsWith("/painel/empresa")) {
        if (!isLoggedIn) return false;
        if (role !== "EMPRESA" && role !== "ADMIN") {
          return Response.redirect(new URL("/painel/curriculo", nextUrl));
        }
        return true;
      }

      if (pathname.startsWith("/painel/curriculo")) {
        if (!isLoggedIn) return false;
        return true;
      }

      if (pathname.startsWith("/curriculos")) {
        if (!isLoggedIn) return false;
        const canBrowseTalents =
          role === "ADMIN" ||
          role === "EMPRESA" ||
          Boolean(auth?.user?.isVerifiedBrother) ||
          Boolean(auth?.user?.cim);
        if (!canBrowseTalents) {
          return Response.redirect(new URL("/painel/curriculo?aviso=acesso-restrito", nextUrl));
        }
        return true;
      }

      return true;
    },
  },
  providers: [],
} satisfies NextAuthConfig;
