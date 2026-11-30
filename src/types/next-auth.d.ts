import { UserRole } from "@prisma/client";
import "next-auth";
import "next-auth/jwt";

declare module "next-auth" {
  interface User {
    id: string;
    role: UserRole;
    loja?: string | null;
    cim?: string | null;
    isVerifiedBrother?: boolean;
  }

  interface Session {
    user: {
      id: string;
      name: string;
      email: string;
      role: UserRole;
      loja?: string | null;
      cim?: string | null;
      isVerifiedBrother?: boolean;
    };
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    role: UserRole;
    loja?: string | null;
    cim?: string | null;
    isVerifiedBrother?: boolean;
  }
}
