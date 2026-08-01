import { config } from "dotenv";
import { defineConfig } from "prisma/config";

// O projeto usa .env.local (convenção do Next.js), não o .env padrão do dotenv.
config({ path: ".env.local" });

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    // O CLI (migrate/db push/introspect) precisa da conexão DIRETA, não da pooled.
    url: process.env.DIRECT_URL,
  },
});
