const dateKey = value => {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T12:00:00Z`);
  return Number.isFinite(date.getTime()) &&
    date.getUTCFullYear() === Number(value.slice(0, 4)) &&
    date.getUTCMonth() + 1 === Number(value.slice(5, 7)) &&
    date.getUTCDate() === Number(value.slice(8, 10));
};
const object = value => value !== null && typeof value === "object" && !Array.isArray(value);
const days = value => Array.isArray(value) && value.length === 7 &&
  value.every(day => [0, 1, false, true].includes(day));
const skips = value => value === undefined || (Array.isArray(value) && value.every(dateKey));
const schedule = item => object(item) && days(item.days) &&
  typeof item.paused === "boolean" && (item.archived === undefined || typeof item.archived === "boolean") && skips(item.skips) && (item.specificDate === undefined || dateKey(item.specificDate)) && (item.startDate === undefined || dateKey(item.startDate)) && (item.repeatRule === undefined || (object(item.repeatRule) && ['daily','weekly','days','monthly','custom'].includes(item.repeatRule.mode) && (item.repeatRule.mode !== 'custom' || (Number.isInteger(item.repeatRule.interval) && item.repeatRule.interval >= 1 && item.repeatRule.interval <= 365 && ['days','weeks','months'].includes(item.repeatRule.unit)))));

// Shared by startup and import so malformed saved data cannot break rendering.
// Optional preferences are normalized by the app to retain older backups.
export function validateState(data) {
  return object(data) && object(data.records) && object(data.settings) &&
    (data.challenges === undefined || (Array.isArray(data.challenges) && data.challenges.every(c => object(c) && typeof c.id === 'string' && (c.archived === undefined || typeof c.archived === 'boolean') && (c.linked === undefined || typeof c.linked === 'boolean') && (c.syncCompletion === undefined || typeof c.syncCompletion === 'boolean') && (!c.linked || (Number.isSafeInteger(c.habitId) && c.habitId > 0)) && ((Number.isSafeInteger(c.habitId) && c.habitId > 0) || (typeof c.name === 'string' && c.name.trim().length > 0 && c.name.length <= 80)) && (c.name === undefined || (typeof c.name === 'string' && c.name.trim().length > 0 && c.name.length <= 80)) && (c.checkins === undefined || (Array.isArray(c.checkins) && c.checkins.every(dateKey))) && dateKey(c.start) && Number.isInteger(c.days) && c.days >= 1 && c.days <= 365 && Number.isInteger(c.goal) && c.goal >= 1 && c.goal <= c.days))) &&
    Array.isArray(data.habits) && data.habits.every(habit =>
      schedule(habit) && Number.isSafeInteger(habit.id) && habit.id > 0 &&
      typeof habit.name === "string" && habit.name.trim().length > 0 &&
      typeof habit.icon === "string" &&
      (habit.origin === undefined || habit.origin === 'preset' || habit.origin === 'custom') &&
      (habit.created === undefined || dateKey(habit.created)) &&
      (habit.time === undefined || /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(habit.time)) &&
      (habit.reminder === undefined || typeof habit.reminder === "boolean") &&
      (habit.reminderInterval === undefined || (Number.isInteger(habit.reminderInterval) && habit.reminderInterval >= 0 && habit.reminderInterval <= 1440)) &&
      (habit.scheduleHistory === undefined || (Array.isArray(habit.scheduleHistory) &&
        habit.scheduleHistory.every(item => schedule(item) && dateKey(item.effective))))) &&
    new Set(data.habits.map(habit => habit.id)).size === data.habits.length &&
    Object.entries(data.records).every(([date, record]) =>
      dateKey(date) && object(record) && Object.entries(record).every(([id, checked]) =>
        /^[1-9]\d*$/.test(id) && Number.isSafeInteger(Number(id)) && typeof checked === "boolean"));
}

export async function readBackupDetails(file) {
  if (file.size > 20_000_000) throw new Error("This backup is too large.");
  let parsed;
  try {
    parsed = JSON.parse(await file.text());
  } catch {
    throw new Error("Choose a valid Evola JSON backup.");
  }

  const data = parsed?.format === "evola" && parsed.version === 1 ? parsed.data : parsed;
  if (!validateState(data)) throw new Error("This file does not contain a supported Evola backup.");
  const exportedAt=parsed?.format==='evola'&&typeof parsed.exportedAt==='string'&&Number.isFinite(Date.parse(parsed.exportedAt))?parsed.exportedAt:null;
  return {data,exportedAt,version:parsed?.format==='evola'?parsed.version:null};
}
export async function readBackup(file) { return (await readBackupDetails(file)).data; }

export function backupSummary(data) {
  const records=Object.values(data.records).reduce((sum,day)=>sum+Object.values(day).filter(Boolean).length,0);
  return {activities:data.habits.length,completions:records,challenges:(data.challenges??[]).length};
}

export function progressCsv(data) {
  const quote=value=>{const text=String(value),safe=/^[\s]*[=+@\-\t\r]/.test(text)?"'"+text:text;return '"'+safe.replaceAll('"','""')+'"';};
  const names=new Map(data.habits.map(h=>[String(h.id),h.name]));
  const rows=[['Date','Activity','Completed']];
  for(const [date,record] of Object.entries(data.records).sort(([a],[b])=>a.localeCompare(b)))
    for(const [id,done] of Object.entries(record)) if(names.has(id)) rows.push([date,names.get(id),done?'Yes':'No']);
  return rows.map(row=>row.map(quote).join(',')).join('\r\n')+'\r\n';
}

export function exportProgress(data) {
  const file=new Blob(['\ufeff',progressCsv(data)],{type:'text/csv;charset=utf-8'});
  const url=URL.createObjectURL(file),link=document.createElement('a');
  link.href=url;link.download='evola-progress.csv';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}

export function exportBackup(data) {
  const file = new Blob([JSON.stringify({ format: "evola", version: 1, exportedAt:new Date().toISOString(), data }, null, 2)],
    { type: "application/json" });
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = "evola-backup.json";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
