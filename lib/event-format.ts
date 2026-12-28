const EVENT_TIME_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/;

function parseEventTime(value: unknown) {
  if (typeof value !== 'string') return null;

  const match = EVENT_TIME_PATTERN.exec(value.trim());
  if (!match) return null;

  return {
    hours: Number(match[1]),
    minutes: Number(match[2]),
  };
}

export function isValidEventTime(value: string) {
  return parseEventTime(value) !== null;
}

export function formatEventTime(value: unknown) {
  const time = parseEventTime(value);
  if (!time) return 'Invalid time';

  const displayHour = time.hours % 12 || 12;
  const minuteText = String(time.minutes).padStart(2, '0');
  const period = time.hours < 12 ? 'AM' : 'PM';

  return `${displayHour}:${minuteText} ${period}`;
}
