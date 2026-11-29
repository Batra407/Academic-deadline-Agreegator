import cron from 'node-cron';
import { processRemindersAndDeadlines } from '../services/reminderService.js';
import { logger } from '../utils/logger.js';

export const startReminderCron = () => {
  // Run every 10 minutes: '*/10 * * * *'
  cron.schedule('*/10 * * * *', async () => {
    logger.info('Running background reminder & deadline check...');
    await processRemindersAndDeadlines();
  });

  // Also run once immediately on startup
  processRemindersAndDeadlines();
  logger.info('Reminder & Deadline background scheduler initialized');
};

