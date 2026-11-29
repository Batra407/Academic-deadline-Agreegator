import test from 'node:test';
import assert from 'node:assert/strict';
import { computeDashboardStats } from '../src/utils/statsEngine.js';
import { detectEventConflicts, getOverloadedDateKeys } from '../src/utils/conflictDetection.js';
import { generateSuggestedBlocks } from '../src/utils/suggestions.js';

test('statsEngine computes deep work, attention quality, and focus stability from sessions', () => {
  const todayIso = new Date().toISOString();
  const events = [
    { id: '1', status: 'Completed', deadline: todayIso, estimatedHours: 2 },
    { id: '2', status: 'Not Started', deadline: todayIso, estimatedHours: 1 },
  ];
  const sessions = [
    { id: 's1', startedAt: todayIso, durationMin: 45, durationSec: 2700 },
  ];
  const stats = computeDashboardStats(events, sessions);
  assert.equal(stats.deepWorkTodayMin, 45);
  assert.ok(stats.attentionQuality > 0 && stats.attentionQuality <= 100);
  assert.ok(stats.focusStability > 0 && stats.focusStability <= 100);
  assert.equal(stats.completedTasksCount, 1);
});

test('conflictDetection flags same-day overlaps and >3 deadlines in 48h window', () => {
  const existing = [
    { id: 'a', title: 'Exam', deadline: '2026-12-01T10:00:00', startTime: '09:00', endTime: '11:00', status: 'Not Started' },
    { id: 'b', title: 'Lab', deadline: '2026-12-01T14:00:00', startTime: '13:00', endTime: '14:00', status: 'Not Started' },
    { id: 'c', title: 'Quiz', deadline: '2026-12-01T16:00:00', startTime: '15:00', endTime: '16:00', status: 'Not Started' },
  ];
  const res = detectEventConflicts(
    { id: 'new', dateKey: '2026-12-01', startTime: '10:00', endTime: '12:00' },
    existing
  );
  assert.equal(res.overlaps.length, 1);
  assert.equal(res.isOverloaded, true);

  const overloadedDays = getOverloadedDateKeys([
    ...existing,
    { id: 'd', title: 'HW', deadline: '2026-12-01T18:00:00', status: 'Not Started' },
  ]);
  assert.equal(overloadedDays.has('2026-12-01'), true);
});

test('suggestions generates ghost blocks from upcoming incomplete deadlines', () => {
  const blocks = generateSuggestedBlocks('2026-12-05', [
    { id: 'e1', title: 'Raft Lab', taskType: 'Lab', status: 'Not Started', deadline: '2026-12-07T12:00:00', course: { courseCode: 'CS 301' } },
  ]);
  assert.equal(blocks.length, 1);
  assert.ok(blocks[0].title.includes('CS 301'));
});

