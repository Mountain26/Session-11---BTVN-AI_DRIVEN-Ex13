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

const OFFICE_START_MINUTES = 8 * 60;
const OFFICE_END_MINUTES = 17 * 60;

const toMinutes = (time) => {
  const [hours, minutes] = String(time).split(':').map(Number);
  return hours * 60 + minutes;
};

export function isWithinOfficeHours(startTime, endTime) {
  return toMinutes(startTime) >= OFFICE_START_MINUTES && toMinutes(endTime) <= OFFICE_END_MINUTES;
}

export function generateWeeklyDates(startDate, weeks) {
  const dates = [];
  for (let i = 0; i < weeks; i += 1) {
    dates.push(addDaysISO(startDate, i * 7));
  }
  return dates;
}
