// ========== INITIAL DATA ==========

const USERS = [
  { id: 'u1', name: 'Arjun Mehta', email: 'employee@company.com', password: 'pass123', role: 'employee', managerId: 'u3', department: 'Engineering', avatar: '#4f8ef7', initials: 'AM' },
  { id: 'u2', name: 'Priya Sharma', email: 'employee2@company.com', password: 'pass123', role: 'employee', managerId: 'u3', department: 'Engineering', avatar: '#7c3aed', initials: 'PS' },
  { id: 'u3', name: 'Kavita Nair', email: 'manager@company.com', password: 'pass123', role: 'manager', managerId: 'u5', department: 'Engineering', avatar: '#06b6d4', initials: 'KN' },
  { id: 'u4', name: 'Rohit Verma', email: 'employee3@company.com', password: 'pass123', role: 'employee', managerId: 'u3', department: 'Sales', avatar: '#f59e0b', initials: 'RV' },
  { id: 'u5', name: 'Sneha Patel', email: 'admin@company.com', password: 'pass123', role: 'admin', managerId: null, department: 'HR', avatar: '#ef4444', initials: 'SP' },
];

const THRUST_AREAS = ['Revenue Growth', 'Customer Satisfaction', 'Operational Efficiency', 'Quality & Compliance', 'Innovation & R&D', 'People Development', 'Cost Optimization', 'Digital Transformation'];

const UOM_TYPES = ['Numeric (Min – Higher is better)', 'Numeric (Max – Lower is better)', 'Timeline', 'Zero-Based'];

const QUARTERS = ['Q1 (July)', 'Q2 (October)', 'Q3 (January)', 'Q4/Annual (March/April)'];

const CYCLE_PHASES = [
  { id: 'goal-setting', label: 'Goal Setting', window: '1st May', status: 'done', desc: 'Goal Creation, Submission & Approval' },
  { id: 'q1', label: 'Q1 Check-in', window: 'July', status: 'active', desc: 'Progress Update — Planned vs. Actual' },
  { id: 'q2', label: 'Q2 Check-in', window: 'October', status: 'upcoming', desc: 'Progress Update — Planned vs. Actual' },
  { id: 'q3', label: 'Q3 Check-in', window: 'January', status: 'upcoming', desc: 'Progress Update — Planned vs. Actual' },
  { id: 'q4', label: 'Q4 / Annual', window: 'March / April', status: 'upcoming', desc: 'Final Achievement Capture' },
];

// ========== APP STATE ==========

let STATE = {
  currentUser: null,
  selectedRole: 'employee',
  goals: [],
  checkins: [],
  auditLog: [],
  sharedGoals: [],
  notifications: [],
};

// Load from localStorage or seed
function loadState() {
  const saved = localStorage.getItem('aqState');
  if (saved) {
    const parsed = JSON.parse(saved);
    STATE.goals = parsed.goals || [];
    STATE.checkins = parsed.checkins || [];
    STATE.auditLog = parsed.auditLog || [];
    STATE.sharedGoals = parsed.sharedGoals || [];
    STATE.notifications = parsed.notifications || [];
  } else {
    seedData();
  }
}

function saveState() {
  localStorage.setItem('aqState', JSON.stringify({
    goals: STATE.goals,
    checkins: STATE.checkins,
    auditLog: STATE.auditLog,
    sharedGoals: STATE.sharedGoals,
    notifications: STATE.notifications,
  }));
}

function seedData() {
  // Seed some goals for demo
  STATE.goals = [
    {
      id: 'g1', userId: 'u1', thrustArea: 'Revenue Growth', title: 'Increase Product Sales Revenue',
      description: 'Drive new product sales to exceed annual target', uom: 'Numeric (Min – Higher is better)',
      target: 5000000, weightage: 30, status: 'approved', locked: true,
      q1Achievement: 1400000, q1Status: 'On Track', q1Comment: '',
      q2Achievement: null, q2Status: 'Not Started', q2Comment: '',
      q3Achievement: null, q3Status: 'Not Started', q3Comment: '',
      q4Achievement: null, q4Status: 'Not Started', q4Comment: '',
      createdAt: '2025-05-02', sharedFrom: null, isShared: false,
    },
    {
      id: 'g2', userId: 'u1', thrustArea: 'Customer Satisfaction', title: 'Achieve NPS Score of 75+',
      description: 'Improve net promoter score through service enhancements', uom: 'Numeric (Min – Higher is better)',
      target: 75, weightage: 25, status: 'approved', locked: true,
      q1Achievement: 68, q1Status: 'On Track', q1Comment: '',
      q2Achievement: null, q2Status: 'Not Started', q2Comment: '',
      q3Achievement: null, q3Status: 'Not Started', q3Comment: '',
      q4Achievement: null, q4Status: 'Not Started', q4Comment: '',
      createdAt: '2025-05-02', sharedFrom: null, isShared: false,
    },
    {
      id: 'g3', userId: 'u1', thrustArea: 'Operational Efficiency', title: 'Reduce Bug TAT to <24 hrs',
      description: 'Improve turnaround time for critical bug resolution', uom: 'Numeric (Max – Lower is better)',
      target: 24, weightage: 20, status: 'approved', locked: true,
      q1Achievement: 20, q1Status: 'Completed', q1Comment: '',
      q2Achievement: null, q2Status: 'Not Started', q2Comment: '',
      q3Achievement: null, q3Status: 'Not Started', q3Comment: '',
      q4Achievement: null, q4Status: 'Not Started', q4Comment: '',
      createdAt: '2025-05-02', sharedFrom: null, isShared: false,
    },
    {
      id: 'g4', userId: 'u1', thrustArea: 'Quality & Compliance', title: 'Zero Production Incidents',
      description: 'Maintain zero critical incidents in production environment', uom: 'Zero-Based',
      target: 0, weightage: 15, status: 'approved', locked: true,
      q1Achievement: 0, q1Status: 'Completed', q1Comment: '',
      q2Achievement: null, q2Status: 'Not Started', q2Comment: '',
      q3Achievement: null, q3Status: 'Not Started', q3Comment: '',
      q4Achievement: null, q4Status: 'Not Started', q4Comment: '',
      createdAt: '2025-05-02', sharedFrom: null, isShared: false,
    },
    {
      id: 'g5', userId: 'u1', thrustArea: 'People Development', title: 'Complete AWS Certification',
      description: 'Achieve AWS Solutions Architect certification by Q3', uom: 'Timeline',
      target: '2025-12-31', weightage: 10, status: 'approved', locked: true,
      q1Achievement: null, q1Status: 'On Track', q1Comment: '',
      q2Achievement: null, q2Status: 'Not Started', q2Comment: '',
      q3Achievement: null, q3Status: 'Not Started', q3Comment: '',
      q4Achievement: null, q4Status: 'Not Started', q4Comment: '',
      createdAt: '2025-05-02', sharedFrom: null, isShared: false,
    },
    // u2 goals
    {
      id: 'g6', userId: 'u2', thrustArea: 'Revenue Growth', title: 'Generate ₹25L in New Business',
      description: 'Bring in new enterprise clients', uom: 'Numeric (Min – Higher is better)',
      target: 2500000, weightage: 40, status: 'pending', locked: false,
      q1Achievement: null, q1Status: 'Not Started', q1Comment: '',
      q2Achievement: null, q2Status: 'Not Started', q2Comment: '',
      q3Achievement: null, q3Status: 'Not Started', q3Comment: '',
      q4Achievement: null, q4Status: 'Not Started', q4Comment: '',
      createdAt: '2025-05-05', sharedFrom: null, isShared: false,
    },
    {
      id: 'g7', userId: 'u2', thrustArea: 'Customer Satisfaction', title: 'Client Retention Rate 90%',
      description: 'Maintain and improve client retention', uom: 'Numeric (Min – Higher is better)',
      target: 90, weightage: 35, status: 'pending', locked: false,
      q1Achievement: null, q1Status: 'Not Started', q1Comment: '',
      q2Achievement: null, q2Status: 'Not Started', q2Comment: '',
      q3Achievement: null, q3Status: 'Not Started', q3Comment: '',
      q4Achievement: null, q4Status: 'Not Started', q4Comment: '',
      createdAt: '2025-05-05', sharedFrom: null, isShared: false,
    },
    {
      id: 'g8', userId: 'u2', thrustArea: 'Cost Optimization', title: 'Reduce Vendor Costs by 15%',
      description: 'Negotiate better vendor contracts', uom: 'Numeric (Max – Lower is better)',
      target: 15, weightage: 25, status: 'rework', locked: false,
      q1Achievement: null, q1Status: 'Not Started', q1Comment: '',
      q2Achievement: null, q2Status: 'Not Started', q2Comment: '',
      q3Achievement: null, q3Status: 'Not Started', q3Comment: '',
      q4Achievement: null, q4Status: 'Not Started', q4Comment: '',
      createdAt: '2025-05-05', sharedFrom: null, isShared: false,
    },
    // u4 goals
    {
      id: 'g9', userId: 'u4', thrustArea: 'Revenue Growth', title: 'Close 50 New Deals',
      description: 'Pipeline to closure conversion target', uom: 'Numeric (Min – Higher is better)',
      target: 50, weightage: 50, status: 'approved', locked: true,
      q1Achievement: 14, q1Status: 'On Track', q1Comment: '',
      q2Achievement: null, q2Status: 'Not Started', q2Comment: '',
      q3Achievement: null, q3Status: 'Not Started', q3Comment: '',
      q4Achievement: null, q4Status: 'Not Started', q4Comment: '',
      createdAt: '2025-05-03', sharedFrom: null, isShared: false,
    },
    {
      id: 'g10', userId: 'u4', thrustArea: 'Quality & Compliance', title: 'Zero Safety Incidents',
      description: 'Maintain zero safety incidents across all sites', uom: 'Zero-Based',
      target: 0, weightage: 50, status: 'approved', locked: true,
      q1Achievement: 0, q1Status: 'Completed', q1Comment: '',
      q2Achievement: null, q2Status: 'Not Started', q2Comment: '',
      q3Achievement: null, q3Status: 'Not Started', q3Comment: '',
      q4Achievement: null, q4Status: 'Not Started', q4Comment: '',
      createdAt: '2025-05-03', sharedFrom: null, isShared: false,
    },
  ];

  STATE.checkins = [
    { id: 'ci1', goalId: 'g1', userId: 'u1', managerId: 'u3', quarter: 'Q1', managerComment: 'Good start. Keep pushing for ₹15L by Q2.', createdAt: '2025-07-15' },
  ];

  STATE.auditLog = [
    { id: 'a1', action: 'Goal Approved', userId: 'u3', targetId: 'g1', detail: 'Approved "Increase Product Sales Revenue" for Arjun Mehta', timestamp: '2025-05-10 09:30' },
    { id: 'a2', action: 'Goal Returned', userId: 'u3', targetId: 'g8', detail: 'Returned "Reduce Vendor Costs by 15%" to Priya Sharma for rework', timestamp: '2025-05-10 10:15' },
    { id: 'a3', action: 'Check-in Added', userId: 'u3', targetId: 'ci1', detail: 'Q1 check-in comment added for Arjun Mehta', timestamp: '2025-07-16 14:20' },
  ];

  STATE.notifications = [
    { id: 'n1', userId: 'u3', message: 'Priya Sharma submitted 3 goals for approval', read: false, timestamp: '2025-05-05 11:00' },
    { id: 'n2', userId: 'u3', message: 'Q1 Check-in window is now open (July)', read: false, timestamp: '2025-07-01 09:00' },
  ];

  saveState();
}

// ========== HELPERS ==========

function getUserGoals(userId) {
  return STATE.goals.filter(g => g.userId === userId);
}

function getTeamGoals(managerId) {
  const teamIds = USERS.filter(u => u.managerId === managerId).map(u => u.id);
  return STATE.goals.filter(g => teamIds.includes(g.userId));
}

function getAllGoals() { return STATE.goals; }

function computeScore(goal, quarter) {
  const qKey = quarter.toLowerCase().replace('/', '').replace(' ', '').split('(')[0];
  const actual = goal[`${qKey}Achievement`];
  if (actual === null || actual === undefined || actual === '') return null;
  const uom = goal.uom;
  if (uom.includes('Min')) {
    return Math.min((parseFloat(actual) / parseFloat(goal.target)) * 100, 150);
  } else if (uom.includes('Max')) {
    return Math.min((parseFloat(goal.target) / parseFloat(actual)) * 100, 150);
  } else if (uom.includes('Timeline')) {
    const deadline = new Date(goal.target);
    const completion = new Date(actual);
    return completion <= deadline ? 100 : 60;
  } else if (uom.includes('Zero')) {
    return parseFloat(actual) === 0 ? 100 : 0;
  }
  return null;
}

function getTotalWeightage(userId, excludeId) {
  return STATE.goals
    .filter(g => g.userId === userId && g.id !== excludeId)
    .reduce((sum, g) => sum + (parseFloat(g.weightage) || 0), 0);
}

function getUser(id) { return USERS.find(u => u.id === id); }

function getUsersByManager(managerId) { return USERS.filter(u => u.managerId === managerId); }

function addAudit(action, detail) {
  STATE.auditLog.unshift({
    id: 'a' + Date.now(),
    action,
    userId: STATE.currentUser.id,
    detail,
    timestamp: new Date().toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'short' }),
  });
  saveState();
}

function addNotification(userId, message) {
  STATE.notifications.unshift({
    id: 'n' + Date.now(), userId, message, read: false,
    timestamp: new Date().toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'short' }),
  });
  saveState();
}

function getUnreadNotifs(userId) {
  return STATE.notifications.filter(n => n.userId === userId && !n.read).length;
}
