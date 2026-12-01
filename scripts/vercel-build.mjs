import { execSync } from "node:child_process";

function run(cmd) {
  console.log(`> ${cmd}`);
  execSync(cmd, { stdio: "inherit" });
}

run("npx prisma generate");

const dbUrl = process.env.DATABASE_URL || "";
const isRemoteDb =
  Boolean(dbUrl) &&
  !dbUrl.includes("localhost") &&
  !dbUrl.includes("127.0.0.1");

if (isRemoteDb) {
  try {
    console.log("Banco PostgreSQL remoto detectado. Aplicando migrations e seed idempotente...");
    run("npx prisma migrate deploy");
    run("npx prisma db seed");
  } catch (err) {
    console.warn("Aviso ao sincronizar banco remoto durante o build:", err?.message || err);
  }
} else {
  console.log("DATABASE_URL remota ainda não configurada; pulando migrate deploy nesta etapa.");
}

run("npx next build");
