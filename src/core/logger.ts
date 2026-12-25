// src/core/logger.ts

const getTimestamp = () => {
  const now = new Date();
  return now.toLocaleString();
};

export const logger = {
  log: (...args: any[]) => {
    console.log(`[${getTimestamp()}]`, ...args);
  },
  error: (...args: any[]) => {
    console.error(`[${getTimestamp()}]`, ...args);
  },
  warn: (...args: any[]) => {
    console.warn(`[${getTimestamp()}]`, ...args);
  },
  info: (...args: any[]) => {
    console.info(`[${getTimestamp()}]`, ...args);
  },
  debug: (...args: any[]) => {
    console.debug(`[${getTimestamp()}]`, ...args);
  }
};
