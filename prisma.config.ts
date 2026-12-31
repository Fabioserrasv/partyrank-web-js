import "dotenv/config";
import { defineConfig } from "prisma/config";

const {
  DATABASE_HOST = "localhost",
  DATABASE_PORT = "3306",
  DATABASE_USER = "",
  DATABASE_PASSWORD = "",
  DATABASE_NAME = "",
} = process.env;

// Usuário e senha precisam ser codificados: caracteres como "@" e "#" quebram a URL
const credentials = `${encodeURIComponent(DATABASE_USER)}:${encodeURIComponent(DATABASE_PASSWORD)}`;

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "node prisma/seed.ts",
  },
  datasource: {
    url: `mysql://${credentials}@${DATABASE_HOST}:${DATABASE_PORT}/${DATABASE_NAME}`,
  },
});
