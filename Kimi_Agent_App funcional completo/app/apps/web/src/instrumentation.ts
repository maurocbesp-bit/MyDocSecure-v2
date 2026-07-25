export async function register() {
  // O seed automático via instrumentation é desabilitado porque o PGlite 0.2.17
  // falha ao inicializar dentro do worker de instrumentation do Next.js 15
  // (TypeError: path argument recebe uma instância de URL de outro realm).
  // Rode manualmente, se necessário: npm run db:seed
  if (process.env.NEXT_RUNTIME === "nodejs") {
    console.log("[instrumentation] register (seed desabilitado no dev)");
  }
}
