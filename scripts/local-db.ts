import EmbeddedPostgres from "embedded-postgres";
import path from "path";

async function main() {
  const dbDir = path.join(process.cwd(), ".postgres-data");
  const pg = new EmbeddedPostgres({
    databaseDir: dbDir,
    user: "postgres",
    password: "postgres",
    port: 5432,
    persistent: true,
    onLog: (msg) => console.log(`[pg] ${msg}`),
    onError: (err) => console.error(`[pg-err] ${err}`),
  });

  console.log("Inicializando PostgreSQL local embarcado na porta 5432...");
  await pg.initialise().catch(() => {
    // Já inicializado anteriormente
  });

  await pg.start();
  await pg.createDatabase("banco_de_negocios").catch(() => {
    // Banco já existe
  });

  console.log("PostgreSQL ativo em postgresql://postgres:postgres@localhost:5432/banco_de_negocios");

  const shutdown = async () => {
    console.log("Encerrando PostgreSQL local...");
    await pg.stop();
    process.exit(0);
  };

  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);

  // Mantém processo vivo
  setInterval(() => {}, 60_000);
}

main().catch((err) => {
  console.error("Falha ao iniciar PostgreSQL embarcado:", err);
  process.exit(1);
});
