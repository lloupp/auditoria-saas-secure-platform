import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

// Internal base client - Do not export directly to avoid bypassing tenant filters
const baseDb =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["query", "error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = baseDb;

/**
 * 🔒 Safe Multi-Tenant Database Access.
 * This factory creates a Prisma instance with automatic tenant scoping.
 * Usage: const db = getTenantDb(auth().orgId);
 */
export function getTenantDb(tenantId: string | null | undefined) {
  if (!tenantId) {
    throw new Error(
      "SECURITY_VIOLATION: Attempted to access multi-tenant database without a valid tenant (Organization ID). Check your session context."
    );
  }

  // Use Prisma Client Extensions to automatically inject tenant filters
  return baseDb.$extends({
    query: {
      $allModels: {
        async $allOperations({ model, operation, args, query }) {
          
          // FORRead/Update/Delete: Automatically inject { tenantId } in where clause
          if (
            operation === "findUnique" ||
            operation === "findFirst" ||
            operation === "findMany" ||
            operation === "count" ||
            operation === "update" ||
            operation === "updateMany" ||
            operation === "delete" ||
            operation === "deleteMany" ||
            operation === "groupBy" ||
            operation === "aggregate"
          ) {
            (args as any).where = { ...(args as any).where, tenantId };
          } 
          
          // FORCreate: Automatically inject { tenantId } in data
          if (operation === "create") {
            (args as any).data = { ...(args as any).data, tenantId };
          }
          if (operation === "createMany") {
            if (Array.isArray((args as any).data)) {
              (args as any).data = (args as any).data.map((item: any) => ({ ...item, tenantId }));
            } else {
              (args as any).data = { ...(args as any).data, tenantId };
            }
          }

          return query(args);
        },
      },
    },
  });
}

/**
 * Superuser Database Client.
 * Use strictly for webhooks, system tasks, or cross-tenant reporting (with extreme care).
 */
export const adminDb = baseDb;

// Exporting a legacy 'db' for non-tenant actions if absolutely necessary, 
// but it's recommended to migrate all dashboard code to getTenantDb.
export const db = baseDb;
