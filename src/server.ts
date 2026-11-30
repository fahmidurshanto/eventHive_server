import app from './app';
import { pool } from './config/db';
import { env } from './config/env';

const startServer = async (): Promise<void> => {
  try {
    await pool.query('SELECT 1');
    console.log('Database connected successfully');

    app.listen(env.PORT, () => {
      console.log(`EventHive server is running on port ${env.PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

void startServer();

