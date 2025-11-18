// Ported from RelativeTimeParser.cs
// Parses relative time strings like "5 minutes ago", "2 hours ago", etc.

const units = {
  second: (v) => v * 1000,
  seconds: (v) => v * 1000,
  minute: (v) => v * 60 * 1000,
  minutes: (v) => v * 60 * 1000,
  hour: (v) => v * 60 * 60 * 1000,
  hours: (v) => v * 60 * 60 * 1000,
  day: (v) => v * 24 * 60 * 60 * 1000,
  days: (v) => v * 24 * 60 * 60 * 1000,
  week: (v) => v * 7 * 24 * 60 * 60 * 1000,
  weeks: (v) => v * 7 * 24 * 60 * 60 * 1000,
  month: (v) => v * 30 * 24 * 60 * 60 * 1000,
  months: (v) => v * 30 * 24 * 60 * 60 * 1000,
  year: (v) => v * 365 * 24 * 60 * 60 * 1000,
  years: (v) => v * 365 * 24 * 60 * 60 * 1000
};

function parseRelativeTime(input) {
  if (!input || typeof input !== 'string') {
    throw new Error('Input cannot be null or empty');
  }

  input = input.trim().toLowerCase();
  
  const match = input.match(/(\d+)\s+(\w+)\s+ago/);
  
  if (!match) {
    throw new Error('Could not parse the date string');
  }

  const value = parseInt(match[1], 10);
  const unit = match[2];

  if (units[unit]) {
    const milliseconds = units[unit](value);
    return new Date(Date.now() - milliseconds);
  }

  throw new Error(`Unknown time unit: ${unit}`);
}

module.exports = { parseRelativeTime };