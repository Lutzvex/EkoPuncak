// Shared time-of-day greeting helper (single source of truth across Dashboard, Raka & Soluna).
// Strict Indonesian time slots so Header, Raka dialogue, and Soluna never contradict each other:
//   04:00 - 10:59 -> Pagi
//   11:00 - 14:59 -> Siang
//   15:00 - 17:59 -> Sore
//   18:00 - 03:59 -> Malam

export function getTimeOfDaySlot(dateOrHour = new Date()) {
  const hour =
    typeof dateOrHour === 'number'
      ? ((Math.floor(dateOrHour) % 24) + 24) % 24
      : (dateOrHour instanceof Date ? dateOrHour : new Date()).getHours();

  if (hour >= 4 && hour <= 10) return 'pagi';
  if (hour >= 11 && hour <= 14) return 'siang';
  if (hour >= 15 && hour <= 17) return 'sore';
  return 'malam';
}

export function getTimeGreeting(dateOrHour = new Date()) {
  const slot = getTimeOfDaySlot(dateOrHour);
  if (slot === 'pagi') return 'Selamat pagi';
  if (slot === 'siang') return 'Selamat siang';
  if (slot === 'sore') return 'Selamat sore';
  return 'Selamat malam';
}

export function getShortTimeGreeting(dateOrHour = new Date()) {
  const slot = getTimeOfDaySlot(dateOrHour);
  if (slot === 'pagi') return 'Pagi';
  if (slot === 'siang') return 'Siang';
  if (slot === 'sore') return 'Sore';
  return 'Malam';
}
