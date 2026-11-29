/**
 * Deadline Conflict Detection
 * (a) Time overlaps with existing events on the same day
 * (b) Overload: > 3 deadlines within any 48-hour window
 */

function parseMinutes(timeStr, fallbackMin) {
  if (!timeStr || !timeStr.includes(':')) return fallbackMin;
  const [h, m] = timeStr.split(':').map((n) => parseInt(n, 10));
  if (Number.isNaN(h) || Number.isNaN(m)) return fallbackMin;
  return h * 60 + m;
}

function toDateKey(d) {
  const dateObj = new Date(d);
  if (Number.isNaN(dateObj.getTime())) return '';
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  const day = String(dateObj.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function detectEventConflicts(candidate, existingEvents = []) {
  if (!candidate?.dateKey) return { overlaps: [], overloadCount: 0, isOverloaded: false };

  const others = existingEvents.filter((e) => e.id !== candidate.id);
  const candStart = parseMinutes(candidate.startTime, 9 * 60);
  const candEnd = parseMinutes(candidate.endTime, candStart + 60);

  // (a) Time overlaps on same day
  const overlaps = others.filter((e) => {
    if (toDateKey(e.deadline) !== candidate.dateKey) return false;
    const eStart = parseMinutes(e.startTime, 9 * 60);
    const eEnd = parseMinutes(e.endTime, eStart + 60);
    return candStart < eEnd && candEnd > eStart;
  });

  // (b) > 3 deadlines within 48-hour window centered on candidate date
  const candMs = new Date(`${candidate.dateKey}T12:00:00`).getTime();
  const windowMs = 48 * 3600 * 1000;
  const nearbyDeadlines = others.filter((e) => {
    if (!e.deadline || e.status === 'Completed') return false;
    const diff = Math.abs(new Date(e.deadline).getTime() - candMs);
    return diff <= windowMs / 2;
  });

  // Count including candidate
  const overloadCount = nearbyDeadlines.length + 1;

  return {
    overlaps,
    overloadCount,
    isOverloaded: overloadCount > 3,
  };
}

export function getOverloadedDateKeys(events = []) {
  const active = events.filter((e) => e.deadline && e.status !== 'Completed');
  const overloaded = new Set();

  active.forEach((evt) => {
    const key = toDateKey(evt.deadline);
    if (!key) return;
    const centerMs = new Date(`${key}T12:00:00`).getTime();
    const count = active.filter(
      (other) => Math.abs(new Date(other.deadline).getTime() - centerMs) <= 24 * 3600 * 1000
    ).length;
    if (count > 3) {
      overloaded.add(key);
    }
  });

  return overloaded;
}

