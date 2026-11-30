export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    try {
      const { ensureStorageInitialized } = await import("@/lib/r2-storage");
      await ensureStorageInitialized({ timeoutMs: 4000 });
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      console.warn(`[nodus:storage] Startup bootstrap skipped: ${message}`);
    }
  }
}
