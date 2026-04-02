'use client';

import { useUser, useOrganization } from "@clerk/nextjs";

export function useAuth() {
  const { user, isLoaded: isUserLoaded, isSignedIn } = useUser();
  const { organization, isLoaded: isOrgLoaded } = useOrganization();

  return {
    // Auth status
    isAuthenticated: !!isSignedIn,
    isLoading: !isUserLoaded || !isOrgLoaded,
    
    // User data
    user: user ? {
      id: user.id,
      name: user.fullName || user.username || "Usuário",
      email: user.primaryEmailAddress?.emailAddress || "",
      avatar: user.imageUrl,
    } : null,

    // Organization data (Tenant)
    organization: organization ? {
      id: organization.id,
      name: organization.name,
      slug: organization.slug,
      role: "admin", // Na versão básica, assumimos admin se está na Org
    } : null,

    // Helper for multi-tenant queries
    tenantId: organization?.id || null,
  };
}
