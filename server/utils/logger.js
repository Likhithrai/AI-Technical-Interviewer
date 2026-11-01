import { format } from 'node:util';

const REDACTED = '[REDACTED]';
const sensitiveKey = /(authorization|cookie|password|secret|api.?key|access.?token|refresh.?token|candidate.?answer|^answer$|candidate.?name|^name$|email|phone|user.?id|^user$|ip.?address)/i;

const redactText = value => String(value)
  .replace(/\bBearer\s+[A-Za-z0-9._~+/-]+=*/gi, 'Bearer [REDACTED]')
  .replace(/\bAIza[0-9A-Za-z_-]{20,}\b/g, '[REDACTED_API_KEY]')
  .replace(/\bsk-[A-Za-z0-9_-]{10,}\b/g, '[REDACTED_API_KEY]')
  .replace(/\b[\w.+-]+@[\w.-]+\.[A-Z]{2,}\b/gi, '[REDACTED_EMAIL]')
  .replace(/\b(authorization|set-cookie|cookie|api[_-]?key|access[_-]?token|refresh[_-]?token|password|secret)\s*[:=]\s*(?:"[^"]*"|'[^']*'|[^\s,;]+)/gi, '$1=[REDACTED]')
  .replace(/\b(?:\+\d{1,3}[ .-]?)?(?:\(\d{3}\)|\d{3})[ .-]\d{3}[ .-]\d{4}\b/g, '[REDACTED_PHONE]');

const redactValue = (value, key = '', seen = new WeakSet()) => {
  if (sensitiveKey.test(key)) return REDACTED;
  if (typeof value === 'string') return redactText(value);
  if (Array.isArray(value)) return value.map(item => redactValue(item, '', seen));
  if (!value || typeof value !== 'object') return value;
  if (seen.has(value)) return '[Circular]';
  seen.add(value);
  return Object.fromEntries(Object.entries(value).map(([entryKey, entryValue]) => [
    entryKey,
    redactValue(entryValue, entryKey, seen)
  ]));
};

const writeLog = (level, message, ...meta) => {
  const record = {
    timestamp: new Date().toISOString(),
    level
  };

  if (message && typeof message === 'object') {
    Object.assign(record, redactValue(message));
  } else {
    const formatMeta = meta.map(value =>
      value && typeof value === 'object' ? '[Structured]' : redactValue(value)
    );
    record.message = redactText(format(message, ...formatMeta));
    if (meta.length) {
      record.context = redactValue(meta.length === 1 ? meta[0] : meta);
    }
  }

  console[level](JSON.stringify(record));
};

export const logger = {
  info: (message, ...meta) => writeLog('info', message, ...meta),
  warn: (message, ...meta) => writeLog('warn', message, ...meta),
  error: (message, ...meta) => writeLog('error', message, ...meta),
  debug: (message, ...meta) => {
    if (process.env.NODE_ENV === 'development') {
      writeLog('debug', message, ...meta);
    }
  }
};

export default logger;
