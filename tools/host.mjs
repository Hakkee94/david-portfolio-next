import { spawn } from 'node:child_process';
/** A separately addressable preview server is used only while the callback is active. */
export async function preview(fn, port = 4820) {
  const server = spawn(process.execPath, ['tools/serve.mjs'], {
    env: { ...process.env, PORT: String(port) },
    stdio: ['ignore', 'pipe', 'inherit'],
  });
  try {
    await new Promise((ok, reject) => {
      server.once('error', reject);
      server.once('close', (code) => reject(Error('Preview server stopped: ' + code)));
      server.stdout.once('data', ok);
    });
    return await fn('http://127.0.0.1:' + port + '/');
  } finally {
    server.kill();
  }
}
