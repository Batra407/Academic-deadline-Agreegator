/**
 * Smart Priority Engine
 * 
 * Calculates transparent urgency & importance score based on:
 * 1. Time remaining until deadline
 * 2. Task weightage in course grading (0 - 100%)
 * 3. Estimated completion hours (workload effort)
 * 4. Task current status (completed tasks drop priority; in-progress tasks get focused weight)
 * 
 * Priority Levels:
 * - Critical
 * - High
 * - Medium
 * - Low
 */

export const calculateTaskPriority = ({ deadline, weightage = 0, estimatedHours = 1, status = 'Not Started' }) => {
  if (status === 'Completed') {
    return { priority: 'Low', score: 0 };
  }

  const now = new Date();
  const due = new Date(deadline);
  const diffHours = (due.getTime() - now.getTime()) / (1000 * 60 * 60);

  let urgencyScore = 0;

  if (diffHours < 0) {
    // Overdue
    urgencyScore = 100;
  } else if (diffHours <= 24) {
    // Due within 24 hours
    urgencyScore = 80 + (24 - diffHours) * 0.5;
  } else if (diffHours <= 72) {
    // Due within 3 days
    urgencyScore = 55 + (72 - diffHours) * 0.4;
  } else if (diffHours <= 168) {
    // Due within 1 week
    urgencyScore = 30 + (168 - diffHours) * 0.2;
  } else {
    // Further away
    urgencyScore = Math.max(5, 25 - (diffHours - 168) * 0.05);
  }

  const weightageScore = Math.min(25, (Number(weightage) || 0) * 0.25);
  const effortScore = Math.min(15, (Number(estimatedHours) || 1) * 1.5);
  const statusModifier = status === 'In Progress' ? 5 : 0;

  const totalScore = Math.round(urgencyScore * 0.65 + weightageScore + effortScore + statusModifier);

  let priority = 'Low';
  if (totalScore >= 75) {
    priority = 'Critical';
  } else if (totalScore >= 55) {
    priority = 'High';
  } else if (totalScore >= 30) {
    priority = 'Medium';
  }

  return { priority, score: totalScore };
};
