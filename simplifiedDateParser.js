// Ported from SimplifiedDateParser.cs
// Parses simplified date format like "12/25 14:30" (MM/dd HH:mm)

function tryParseMdHm(input) {
  const regex = /^(0?[1-9]|1[0-2])\/(0?[1-9]|[12][0-9]|3[01]) ([01]?[0-9]|2[0-3]):([0-5][0-9])$/;
  
  if (!regex.test(input)) {
    return null;
  }

  const match = input.match(regex);
  
  const month = parseInt(match[1], 10);
  const day = parseInt(match[2], 10);
  const hour = parseInt(match[3], 10);
  const minute = parseInt(match[4], 10);

  const year = new Date().getFullYear();
  
  try {
    const date = new Date(year, month - 1, day, hour, minute);
    if (isNaN(date.getTime())) {
      return null;
    }
    return date;
  } catch (e) {
    return null;
  }
}

module.exports = { tryParseMdHm };