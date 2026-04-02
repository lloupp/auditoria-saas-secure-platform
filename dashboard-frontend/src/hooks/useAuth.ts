"use client";

// Stub hook – conecte ao Clerk quando tiver CLERK_PUBLISHABLE_KEY configurado
// import { useUser } from "@clerk/clerk-react";

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  tenant: string;
  avatarUrl?: string;
}

export function useAuth(): { user: AuthUser | null; isLoaded: boolean } {
  // Quando integrar Clerk, substituir por:
  // const { user, isLoaded } = useUser();
  // return { user: user ? { id: user.id, email: user.primaryEmailAddress?.emailAddress ?? "", name: user.fullName ?? "", tenant: "default" } : null, isLoaded };

  const mockUser: AuthUser = {
    id: "usr_demo",
    email: "admin@auditoria.saas",
    name: "Admin",
    tenant: "acme-corp",
    avatarUrl: undefined,
  };

  return { user: mockUser, isLoaded: true };
}
