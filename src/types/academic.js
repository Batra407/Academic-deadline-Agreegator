/**
 * Co-located JSDoc Typed Models for Academic Deadline Aggregator
 *
 * @typedef {'Examination' | 'Lab' | 'Study Session' | 'Project' | 'Assignment' | 'Quiz' | 'Lecture' | 'Personal Task' | 'Other'} TaskType
 * @typedef {'Low' | 'Medium' | 'High' | 'Critical'} Priority
 * @typedef {'Not Started' | 'In Progress' | 'Review' | 'Completed'} WorkStatus
 *
 * @typedef {Object} Course
 * @property {string} id
 * @property {string} courseCode
 * @property {string} courseName
 * @property {string} [instructor]
 * @property {string} [semester]
 * @property {string} color
 * @property {number} [credits]
 * @property {string} [description]
 *
 * @typedef {Object} AcademicEvent
 * @property {string} id
 * @property {string} title
 * @property {string|null} [courseId]
 * @property {Course|null} [course]
 * @property {TaskType} taskType
 * @property {Priority} priority
 * @property {WorkStatus} status
 * @property {string} deadline - ISO timestamp
 * @property {string} [startTime] - HH:mm
 * @property {string} [endTime] - HH:mm
 * @property {number} [estimatedHours]
 * @property {number} [weightage]
 * @property {string|null} [description]
 *
 * @typedef {Object} Project
 * @property {string} id
 * @property {string} projectName
 * @property {string|null} [courseId]
 * @property {Course|null} [course]
 * @property {WorkStatus} status
 * @property {Priority} priority
 * @property {number} progress - 0..100
 * @property {string|null} [deadline]
 * @property {string|null} [description]
 *
 * @typedef {Object} Goal
 * @property {string} id
 * @property {string} title
 * @property {string|null} [description]
 * @property {'In Progress' | 'Completed'} status
 * @property {number} progress - 0..100
 * @property {string|null} [targetDate]
 *
 * @typedef {Object} FocusSession
 * @property {string} id
 * @property {string} startedAt - ISO timestamp
 * @property {string} endedAt - ISO timestamp
 * @property {number} durationMin
 * @property {number} durationSec
 * @property {string|null} [linkedTaskId]
 * @property {string|null} [linkedTaskTitle]
 */

export {};

