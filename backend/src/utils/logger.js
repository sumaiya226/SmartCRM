/**
 * Simple structured logger utility
 * In production, replace with Winston or Pino
 */

const LOG_LEVELS = {
  INFO: '📘 INFO',
  WARN: '⚠️  WARN',
  ERROR: '❌ ERROR',
  SUCCESS: '✅ SUCCESS',
  CRM: '🎯 CRM',
};

const formatTimestamp = () => new Date().toISOString();

const log = (level, category, message, meta = null) => {
  const entry = {
    timestamp: formatTimestamp(),
    level,
    category,
    message,
    ...(meta && { meta }),
  };

  if (process.env.NODE_ENV === 'development') {
    console.log(`${level} [${category}] ${message}`, meta ? meta : '');
  } else {
    console.log(JSON.stringify(entry));
  }
};

const logger = {
  info: (category, message, meta) => log(LOG_LEVELS.INFO, category, message, meta),
  warn: (category, message, meta) => log(LOG_LEVELS.WARN, category, message, meta),
  error: (category, message, meta) => log(LOG_LEVELS.ERROR, category, message, meta),
  success: (category, message, meta) => log(LOG_LEVELS.SUCCESS, category, message, meta),
  crm: (category, message, meta) => log(LOG_LEVELS.CRM, category, message, meta),
};

module.exports = logger;
