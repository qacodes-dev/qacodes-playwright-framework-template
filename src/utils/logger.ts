/**
 * logger.ts — a tiny leveled logger. Cross-cutting, page-agnostic. Respects the
 * `LOG_LEVEL` env var (debug | info | warn | error; default `info`) so verbose
 * output can be dialled up in CI without touching call sites.
 */

export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

const WEIGHT: Record<LogLevel, number> = {
  debug: 10,
  info: 20,
  warn: 30,
  error: 40,
};

function activeLevel(): number {
  const configured = (process.env.LOG_LEVEL as LogLevel | undefined) ?? 'info';
  return WEIGHT[configured] ?? WEIGHT.info;
}

function emit(level: LogLevel, message: string, meta?: unknown): void {
  if (WEIGHT[level] < activeLevel()) return;
  const line = `[${level.toUpperCase()}] ${message}`;
  const args = meta === undefined ? [line] : [line, meta];
  // eslint-disable-next-line no-console
  (level === 'error' ? console.error : level === 'warn' ? console.warn : console.log)(...args);
}

export const logger = {
  debug: (message: string, meta?: unknown): void => emit('debug', message, meta),
  info: (message: string, meta?: unknown): void => emit('info', message, meta),
  warn: (message: string, meta?: unknown): void => emit('warn', message, meta),
  error: (message: string, meta?: unknown): void => emit('error', message, meta),
};
