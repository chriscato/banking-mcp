import { config } from './config';

type LogLevel = 'debug' | 'info' | 'warn' | 'error';

const levels: { [key in LogLevel]: number } = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
};

class Logger {
  private currentLevel: number;

  constructor() {
    this.currentLevel = levels[config.logging.level as LogLevel] || levels.info;
  }

  debug(message: string, meta?: unknown) {
    if (this.currentLevel <= levels.debug) {
      console.log(`[DEBUG] ${message}`, meta || '');
    }
  }

  info(message: string, meta?: unknown) {
    if (this.currentLevel <= levels.info) {
      console.log(`[INFO] ${message}`, meta || '');
    }
  }

  warn(message: string, meta?: unknown) {
    if (this.currentLevel <= levels.warn) {
      console.warn(`[WARN] ${message}`, meta || '');
    }
  }

  error(message: string, error?: Error | unknown) {
    if (this.currentLevel <= levels.error) {
      if (error instanceof Error) {
        console.error(`[ERROR] ${message}`, error.message, error.stack);
      } else {
        console.error(`[ERROR] ${message}`, error || '');
      }
    }
  }
}

export const logger = new Logger();
