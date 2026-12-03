import app from './app.js';
import { db } from './db/index.js';
import { config } from './config/index.js';

async function startServer() {
  try {
    console.log('[Server] Connecting to planetary database...');
    await db.init();

    const server = app.listen(config.port, config.host, () => {
      console.log(`[Server] NASA Explorer API listening on http://${config.host}:${config.port}`);
      console.log(`[Server] Environment: ${config.env}`);
    });

    const shutdown = async () => {
      console.log('[Server] Gracefully shutting down...');
      server.close(async () => {
        await db.close();
        console.log('[Server] Terminated gracefully.');
        process.exit(0);
      });
    };

    process.on('SIGTERM', shutdown);
    process.on('SIGINT', shutdown);
  } catch (err) {
    console.error('[Server] Fatal startup error:', err);
    process.exit(1);
  }
}

startServer();
