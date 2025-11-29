import { app } from './app';
import { connectDb } from './config/db';
import { config } from './config/env';
import { ensureDefaultManager } from './utils/ensureDefaultManager';

const start = async () => {
  try {
    await connectDb();
    await ensureDefaultManager();
    app.listen(config.port, () => {
      console.log(`Server listening on port ${config.port}`);
    });
  } catch (error) {
    console.error('Failed to start server', error);
    process.exit(1);
  }
};

void start();
