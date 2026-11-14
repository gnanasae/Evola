const dateKey = value => typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value);
const object = value => value !== null && typeof value === "object" && !Array.isArray(value);
const days = value => Array.isArray(value) && value.length === 7 &&
  value.every(day => [0, 1, false, true].includes(day));
const skips = value => value === undefined || (Array.isArray(value) && value.every(dateKey));
const schedule = item => object(item) && days(item.days) &&
  typeof item.paused === "boolean" && skips(item.skips);

export async function readBackup(file) {
  if (file.size > 20_000_000) throw new Error("This backup is too large.");
  let parsed;
  try {
    parsed = JSON.parse(await file.text());
  } catch {
    throw new Error("Choose a valid Evola JSON backup.");
  }

  const data = parsed?.format === "evola" && parsed.version === 1 ? parsed.data : parsed;
  const valid = object(data) && object(data.records) && object(data.settings) &&
    Array.isArray(data.habits) && data.habits.every(habit =>
      schedule(habit) && Number.isSafeInteger(habit.id) && habit.id > 0 &&
      typeof habit.name === "string" && habit.name.trim().length > 0 &&
      typeof habit.icon === "string" &&
      (habit.created === undefined || dateKey(habit.created)) &&
      (habit.time === undefined || /^\d{2}:\d{2}$/.test(habit.time)) &&
      (habit.reminder === undefined || typeof habit.reminder === "boolean") &&
      (habit.scheduleHistory === undefined || (Array.isArray(habit.scheduleHistory) &&
        habit.scheduleHistory.every(item => schedule(item) && dateKey(item.effective))))) &&
    new Set(data.habits.map(habit => habit.id)).size === data.habits.length &&
    Object.entries(data.records).every(([date, record]) =>
      dateKey(date) && object(record) && Object.entries(record).every(([id, checked]) =>
        /^[1-9]\d*$/.test(id) && typeof checked === "boolean"));
  if (!valid) throw new Error("This file does not contain a supported Evola backup.");
  return data;
}

export function exportBackup(data) {
  const file = new Blob([JSON.stringify({ format: "evola", version: 1, data }, null, 2)],
    { type: "application/json" });
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = "evola-backup.json";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
