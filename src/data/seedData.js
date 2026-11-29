/**
 * Realistic, date-relative seed data for standalone/offline mode.
 * Used when no authenticated backend session is active, ensuring zero hardcoded zeros
 * and full end-to-end persistence in localStorage via the repository layer.
 */

function offsetDateKey(dayOffset) {
  const d = new Date();
  d.setDate(d.getDate() + dayOffset);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function isoAt(dayOffset, hour = 12, minute = 0) {
  const d = new Date();
  d.setDate(d.getDate() + dayOffset);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
}

export function createSeedState() {
  const courses = [
    {
      id: 'c-cs301',
      courseCode: 'CS 301',
      courseName: 'Distributed Systems',
      instructor: 'Prof. Elena Vance',
      semester: 'Fall 2026',
      color: '#5B8DEF',
      credits: 4,
      description: 'Consensus protocols (Raft, Paxos), replication, fault tolerance, and distributed storage.',
    },
    {
      id: 'c-math240',
      courseCode: 'MATH 240',
      courseName: 'Multivariable Calculus',
      instructor: 'Dr. Marcus Chen',
      semester: 'Fall 2026',
      color: '#F5C044',
      credits: 4,
      description: 'Vector fields, line/surface integrals, Stokes theorem, and optimization.',
    },
    {
      id: 'c-ai410',
      courseCode: 'AI 410',
      courseName: 'Machine Learning',
      instructor: 'Dr. Priya Nair',
      semester: 'Fall 2026',
      color: '#C084FC',
      credits: 3,
      description: 'Statistical learning theory, transformers, backpropagation, and generalization bounds.',
    },
    {
      id: 'c-bio115',
      courseCode: 'BIO 115',
      courseName: 'Computational Biology',
      instructor: 'Prof. Julian Ross',
      semester: 'Fall 2026',
      color: '#4ADE80',
      credits: 3,
      description: 'Sequence alignment, hidden Markov models, and gene expression clustering.',
    },
  ];

  const courseById = Object.fromEntries(courses.map((c) => [c.id, c]));

  const events = [
    {
      id: 'evt-1',
      title: 'Distributed Systems Lab 3: Raft Log Replication',
      courseId: 'c-cs301',
      course: courseById['c-cs301'],
      taskType: 'Lab',
      priority: 'High',
      status: 'In Progress',
      deadline: `${offsetDateKey(0)}T11:30:00`,
      startTime: '09:30',
      endTime: '11:30',
      estimatedHours: 2,
      weightage: 15,
      description: 'Implement leader election heartbeat tests and log compaction.',
    },
    {
      id: 'evt-2',
      title: 'Calculus Vector Fields Problem Set',
      courseId: 'c-math240',
      course: courseById['c-math240'],
      taskType: 'Assignment',
      priority: 'Medium',
      status: 'Not Started',
      deadline: `${offsetDateKey(0)}T15:30:00`,
      startTime: '14:00',
      endTime: '15:30',
      estimatedHours: 1.5,
      weightage: 8,
      description: 'Sections 16.2–16.4 odd-numbered proofs.',
    },
    {
      id: 'evt-3',
      title: 'ML Midterm Review Session',
      courseId: 'c-ai410',
      course: courseById['c-ai410'],
      taskType: 'Study Session',
      priority: 'High',
      status: 'Completed',
      deadline: `${offsetDateKey(0)}T18:30:00`,
      startTime: '17:00',
      endTime: '18:30',
      estimatedHours: 1.5,
      weightage: 0,
      description: 'Review SVM dual formulation and bias-variance tradeoffs.',
    },
    {
      id: 'evt-4',
      title: 'Machine Learning Midterm Exam',
      courseId: 'c-ai410',
      course: courseById['c-ai410'],
      taskType: 'Examination',
      priority: 'Critical',
      status: 'Not Started',
      deadline: `${offsetDateKey(2)}T11:00:00`,
      startTime: '09:00',
      endTime: '11:00',
      estimatedHours: 2,
      weightage: 25,
      description: 'Closed-book exam in Hall B. Bring 1-page formula sheet.',
    },
    {
      id: 'evt-5',
      title: 'HMM Sequence Alignment Lab',
      courseId: 'c-bio115',
      course: courseById['c-bio115'],
      taskType: 'Lab',
      priority: 'Medium',
      status: 'Not Started',
      deadline: `${offsetDateKey(2)}T16:00:00`,
      startTime: '14:00',
      endTime: '16:00',
      estimatedHours: 2,
      weightage: 12,
      description: 'Run Viterbi decoding on sample FASTA dataset.',
    },
    {
      id: 'evt-6',
      title: 'Capstone Architecture Milestone',
      courseId: 'c-cs301',
      course: courseById['c-cs301'],
      taskType: 'Project',
      priority: 'High',
      status: 'Not Started',
      deadline: `${offsetDateKey(3)}T17:00:00`,
      startTime: '15:00',
      endTime: '17:00',
      estimatedHours: 2,
      weightage: 20,
      description: 'Submit system design doc and benchmark harness.',
    },
    {
      id: 'evt-7',
      title: 'Green Theorem Quiz Prep',
      courseId: 'c-math240',
      course: courseById['c-math240'],
      taskType: 'Study Session',
      priority: 'Medium',
      status: 'Completed',
      deadline: `${offsetDateKey(-1)}T16:00:00`,
      startTime: '14:00',
      endTime: '16:00',
      estimatedHours: 2,
      weightage: 0,
      description: 'Practice line integrals around closed contours.',
    },
  ];

  const projects = [
    {
      id: 'p-1',
      projectName: 'Fault-Tolerant KV Store (Raft)',
      courseId: 'c-cs301',
      course: courseById['c-cs301'],
      status: 'In Progress',
      priority: 'High',
      progress: 65,
      deadline: isoAt(3, 23, 59),
      description: 'Sharded key-value store with snapshot recovery and linearizable reads.',
    },
    {
      id: 'p-2',
      projectName: 'Transformer Attention Visualizer',
      courseId: 'c-ai410',
      course: courseById['c-ai410'],
      status: 'Review',
      priority: 'Medium',
      progress: 85,
      deadline: isoAt(1, 20, 0),
      description: 'Interactive multi-head attention heatmaps for nanoGPT checkpoints.',
    },
    {
      id: 'p-3',
      projectName: 'Genomic Motif Finder Pipeline',
      courseId: 'c-bio115',
      course: courseById['c-bio115'],
      status: 'Not Started',
      priority: 'Medium',
      progress: 15,
      deadline: isoAt(7, 17, 0),
      description: 'Gibbs sampling motif discovery benchmarked against MEME.',
    },
    {
      id: 'p-4',
      projectName: 'Vector Field Flow Simulator',
      courseId: 'c-math240',
      course: courseById['c-math240'],
      status: 'Completed',
      priority: 'Low',
      progress: 100,
      deadline: isoAt(-2, 18, 0),
      description: 'WebGL curl & divergence visualizer for 3D vector fields.',
    },
  ];

  const goals = [
    {
      id: 'g-1',
      title: 'Complete 10h of Deep Work this week',
      description: 'Log focused 45m+ study blocks without context switching',
      status: 'In Progress',
      progress: 70,
      targetDate: isoAt(4, 23, 59),
    },
    {
      id: 'g-2',
      title: 'Zero overdue lab submissions',
      description: 'Submit all CS 301 and BIO 115 labs 24h before cutoff',
      status: 'Completed',
      progress: 100,
      targetDate: isoAt(2, 23, 59),
    },
    {
      id: 'g-3',
      title: 'Finish ML Midterm practice exams (3/3)',
      description: 'Complete past papers under timed exam conditions',
      status: 'In Progress',
      progress: 66,
      targetDate: isoAt(1, 21, 0),
    },
  ];

  const focusSessions = [
    {
      id: 'fs-1',
      startedAt: isoAt(0, 8, 15),
      endedAt: isoAt(0, 9, 0),
      durationMin: 45,
      durationSec: 2700,
      linkedTaskId: 'evt-1',
      linkedTaskTitle: 'Distributed Systems Lab 3: Raft Log Replication',
    },
    {
      id: 'fs-2',
      startedAt: isoAt(-1, 10, 0),
      endedAt: isoAt(-1, 10, 50),
      durationMin: 50,
      durationSec: 3000,
      linkedTaskId: 'evt-7',
      linkedTaskTitle: 'Green Theorem Quiz Prep',
    },
    {
      id: 'fs-3',
      startedAt: isoAt(-2, 14, 0),
      endedAt: isoAt(-2, 15, 0),
      durationMin: 60,
      durationSec: 3600,
      linkedTaskId: 'evt-4',
      linkedTaskTitle: 'Machine Learning Midterm Exam',
    },
    {
      id: 'fs-4',
      startedAt: isoAt(-3, 11, 0),
      endedAt: isoAt(-3, 11, 40),
      durationMin: 40,
      durationSec: 2400,
      linkedTaskId: null,
      linkedTaskTitle: 'General Deep Work',
    },
    {
      id: 'fs-5',
      startedAt: isoAt(-4, 16, 0),
      endedAt: isoAt(-4, 16, 45),
      durationMin: 45,
      durationSec: 2700,
      linkedTaskId: null,
      linkedTaskTitle: 'General Deep Work',
    },
  ];

  const notifications = [
    {
      id: 'n-1',
      title: 'Upcoming Exam in 48 Hours',
      message: 'AI 410 Machine Learning Midterm Exam is scheduled in 2 days.',
      isRead: false,
      createdAt: isoAt(0, 8, 0),
    },
    {
      id: 'n-2',
      title: 'Deep Work Session Logged',
      message: '45m focused session recorded toward your weekly goal.',
      isRead: true,
      createdAt: isoAt(0, 9, 0),
    },
  ];

  return {
    courses,
    events,
    projects,
    goals,
    focusSessions,
    notifications,
  };
}

