// Each case owns a separate browser context. Use one worker for timing diagnostics.
export async function runPool(items, work) {
  const count = Number(process.env.SAYHELLO_WORKERS || 1);
  if (!Number.isInteger(count) || count < 1 || count > 8) throw Error('SAYHELLO_WORKERS must be 1..8');
  const queue = items.values();
  async function worker() {
    for (const item of queue) await work(item);
  }
  await Promise.all(Array.from({length: Math.min(items.length, count)}, worker));
}
