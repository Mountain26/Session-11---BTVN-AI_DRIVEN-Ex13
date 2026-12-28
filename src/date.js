export function formatDateVN(isoDate) {
  if (!isoDate || !/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return isoDate || '';
  const [year, month, day] = isoDate.split('-');
  return `${day}/${month}/${year}`;
}

export function addDaysISO(isoDate, days) {
  const [year, month, day] = isoDate.split('-').map(Number);
  const utc = Date.UTC(year, month - 1, day + days);
  return new Date(utc).toISOString().slice(0, 10);
}

export const OFFICE_HOURS = {start: '08:00', end: '17:00'};

const toMinutes = (time) => {
  if (!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time)) return null;
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
};

export function isWithinOfficeHours(startTime, endTime) {
  const start = toMinutes(startTime);
  const end = toMinutes(endTime);
  if (start === null || end === null) return false;
  return start >= toMinutes(OFFICE_HOURS.start) && end <= toMinutes(OFFICE_HOURS.end);
}

export function generateWeeklyDates(startDate, weeks) {
  const dates = [];
  for (let i = 0; i < weeks; i += 1) {
    dates.push(addDaysISO(startDate, i * 7));
  }
  return dates;
}
