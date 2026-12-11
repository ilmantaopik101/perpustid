import { PrismaClient } from "@/generated/prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

// TiDB Cloud (and most hosted MySQL providers) reject connections without TLS.
// Make sure the connection string always requests SSL, even if the
// DATABASE_URL environment variable was saved without the parameter.
function getDatabaseUrl(): string | undefined {
  const raw = process.env.DATABASE_URL;
  if (!raw) return undefined;

  try {
    const url = new URL(raw);
    const isLocal = ["localhost", "127.0.0.1", "::1"].includes(url.hostname);
    if (!isLocal && !url.searchParams.has("sslaccept") && !url.searchParams.has("sslmode")) {
      url.searchParams.set("sslaccept", "strict");
      return url.toString();
    }
  } catch {
    // Leave unparsable URLs untouched and let Prisma report the problem.
  }

  return raw;
}

const datasourceUrl = getDatabaseUrl();

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient(datasourceUrl ? { datasourceUrl } : undefined);

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
