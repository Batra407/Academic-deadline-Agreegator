import dotenv from 'dotenv';
dotenv.config();

import app from './app.js';
import prisma from './config/db.js';
import { logger } from './utils/logger.js';
import { startReminderCron } from './jobs/reminderCron.js';

const PORT = process.env.PORT || 5000;

async function bootstrap() {
  try {
    // Verify database connection
    await prisma.$connect();
    logger.info('Connected to PostgreSQL Database via Prisma ORM');

    // Start background deadline & reminder cron
    startReminderCron();

    // Start Express Server
    app.listen(PORT, () => {
      logger.info(`Academic Deadline Aggregator API Server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    logger.error('Failed to initialize server:', error);
    process.exit(1);
  }
}

// Graceful Shutdown
process.on('SIGINT', async () => {
  await prisma.$disconnect();
  logger.info('Database disconnected. Shutting down gracefully.');
  process.exit(0);
});

process.on('SIGTERM', async () => {
  await prisma.$disconnect();
  logger.info('Database disconnected. Shutting down gracefully.');
  process.exit(0);
});

bootstrap();

