export const MAX_MILESTONES = 8;

export function validTime(value) {
  return typeof value === 'string' && /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value);
}

export function readMilestones(rows) {
  if (!Array.isArray(rows)) return [];
  return rows.slice(0, MAX_MILESTONES).flatMap(row => {
    if (!validTime(row?.time) || typeof row.label !== 'string') return [];
    const label = row.label.normalize('NFC').replace(/[\p{C}\s]+/gu, ' ').trim().slice(0, 48).replace(/\p{Surrogate}/gu, '');
    return label ? [{ time: row.time, label }] : [];
  }).sort((a, b) => a.time.localeCompare(b.time));
}
