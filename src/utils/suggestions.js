/**
 * Suggested Time Blocks Generator
 * Generates 2-3 ghost study blocks when a day's timeline is empty,
 * derived from the user's upcoming incomplete deadlines and free hours.
 */

export function generateSuggestedBlocks(dateKey, allEvents = []) {
  const upcoming = allEvents
    .filter((e) => e.status !== 'Completed' && e.deadline)
    .sort((a, b) => new Date(a.deadline) - new Date(b.deadline));

  const slots = [
    { startTime: '09:00', endTime: '11:00', label: '2h' },
    { startTime: '13:30', endTime: '15:00', label: '1.5h' },
    { startTime: '16:30', endTime: '18:00', label: '1.5h' },
  ];

  if (upcoming.length === 0) {
    return [
      {
        id: `sug-${dateKey}-0`,
        title: 'Deep Work — Morning Study Block',
        taskType: 'Study Session',
        courseId: null,
        course: null,
        deadline: `${dateKey}T11:00:00`,
        startTime: slots[0].startTime,
        endTime: slots[0].endTime,
        durationLabel: slots[0].label,
      },
      {
        id: `sug-${dateKey}-1`,
        title: 'Problem Set & Review Session',
        taskType: 'Study Session',
        courseId: null,
        course: null,
        deadline: `${dateKey}T15:00:00`,
        startTime: slots[1].startTime,
        endTime: slots[1].endTime,
        durationLabel: slots[1].label,
      },
    ];
  }

  return upcoming.slice(0, 3).map((evt, idx) => {
    const slot = slots[idx % slots.length];
    const courseLabel = evt.course?.courseCode || evt.taskType || 'Study';
    return {
      id: `sug-${dateKey}-${evt.id}`,
      title: `Deep Work — ${courseLabel}: ${evt.title}`,
      taskType: 'Study Session',
      courseId: evt.courseId || null,
      course: evt.course || null,
      priority: evt.priority || 'Medium',
      deadline: `${dateKey}T${slot.endTime}:00`,
      startTime: slot.startTime,
      endTime: slot.endTime,
      durationLabel: slot.label,
    };
  });
}

