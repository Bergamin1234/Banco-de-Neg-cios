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
    console.log("Banco PostgreSQL remoto detectado. Aplicando migrations...");
    run("npx prisma migrate deploy");

    // Executa seed inicial apenas se ainda não houver planos cadastrados
    const checkCmd = `node -e "const { PrismaClient } = require('@prisma/client'); const p = new PrismaClient(); p.subscriptionPlan.count().then(c => { console.log('PLANS_COUNT=' + c); return p.$disconnect(); })"`;
    const out = execSync(checkCmd, { encoding: "utf-8" });
    if (out.includes("PLANS_COUNT=0")) {
      console.log("Banco vazio detectado no primeiro deploy. Executando seed inicial...");
      run("npx prisma db seed");
    }
  } catch (err) {
    console.warn("Aviso ao sincronizar banco remoto durante o build:", err?.message || err);
  }
} else {
  console.log("DATABASE_URL remota ainda não configurada; pulando migrate deploy nesta etapa.");
}

run("npx next build");
