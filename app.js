// ========== INIT ==========
document.addEventListener('DOMContentLoaded', () => {
  loadState();
  updateDemoHint();
});

// ========== LOGIN ==========
function selectRole(role) {
  STATE.selectedRole = role;
  document.querySelectorAll('.role-btn').forEach(b => b.classList.remove('active'));
  document.querySelector(`[data-role="${role}"]`).classList.add('active');
  updateDemoHint();
}

function updateDemoHint() {
  const map = {
    employee: 'employee@company.com / pass123',
    manager: 'manager@company.com / pass123',
    admin: 'admin@company.com / pass123',
  };
  document.getElementById('demoHint').textContent = 'Demo: ' + map[STATE.selectedRole];
}

function quickLogin(role) {
  selectRole(role);
  const map = {
    employee: { email: 'employee@company.com', pass: 'pass123' },
    manager: { email: 'manager@company.com', pass: 'pass123' },
    admin: { email: 'admin@company.com', pass: 'pass123' },
  };
  document.getElementById('loginEmail').value = map[role].email;
  document.getElementById('loginPassword').value = map[role].pass;
  doLogin();
}

function doLogin() {
  const email = document.getElementById('loginEmail').value.trim();
  const password = document.getElementById('loginPassword').value.trim();
  const user = USERS.find(u => u.email === email && u.password === password);
  if (!user) { showToast('Invalid credentials. Try the Quick Demo Access buttons.', 'error'); return; }
  STATE.currentUser = user;
  showApp();
}

function doLogout() {
  STATE.currentUser = null;
  document.getElementById('loginEmail').value = '';
  document.getElementById('loginPassword').value = '';
  document.getElementById('loginScreen').classList.add('active');
  document.getElementById('appScreen').classList.remove('active');
}

function showApp() {
  document.getElementById('loginScreen').classList.remove('active');
  document.getElementById('appScreen').classList.add('active');
  renderSidebar();
  navigateTo('dashboard');
}

// ========== SIDEBAR ==========
const NAV_CONFIG = {
  employee: [
    { section: 'Main', items: [
      { id: 'dashboard', icon: '🏠', label: 'Dashboard' },
      { id: 'my-goals', icon: '🎯', label: 'My Goals' },
      { id: 'checkins', icon: '📊', label: 'Check-ins' },
    ]},
    { section: 'Info', items: [
      { id: 'cycle', icon: '📅', label: 'Cycle Schedule' },
    ]},
  ],
  manager: [
    { section: 'Main', items: [
      { id: 'dashboard', icon: '🏠', label: 'Dashboard' },
      { id: 'team-goals', icon: '👥', label: 'Team Goals' },
      { id: 'approvals', icon: '✅', label: 'Approvals' },
      { id: 'manager-checkins', icon: '📋', label: 'Check-ins' },
    ]},
    { section: 'Reports', items: [
      { id: 'reports', icon: '📈', label: 'Reports' },
      { id: 'cycle', icon: '📅', label: 'Cycle Schedule' },
    ]},
  ],
  admin: [
    { section: 'Main', items: [
      { id: 'dashboard', icon: '🏠', label: 'Dashboard' },
      { id: 'all-goals', icon: '🗂', label: 'All Goals' },
      { id: 'shared-goals', icon: '🔗', label: 'Shared Goals' },
    ]},
    { section: 'Manage', items: [
      { id: 'cycle-mgmt', icon: '⚙️', label: 'Cycle Management' },
      { id: 'analytics', icon: '📊', label: 'Analytics' },
      { id: 'audit', icon: '🔍', label: 'Audit Log' },
      { id: 'reports', icon: '📈', label: 'Reports' },
    ]},
  ],
};

let currentPage = '';
function renderSidebar() {
  const u = STATE.currentUser;
  const colorMap = { employee: '#4f8ef7', manager: '#06b6d4', admin: '#ef4444' };
  document.getElementById('sidebarUser').innerHTML = `
    <div class="user-info-box">
      <div class="user-avatar-sm" style="background:${u.avatar}22;color:${u.avatar}">${u.initials}</div>
      <div class="user-details">
        <div class="user-name-sm">${u.name}</div>
        <div class="user-role-sm">${u.role.charAt(0).toUpperCase() + u.role.slice(1)} · ${u.department}</div>
      </div>
    </div>`;
  document.getElementById('userAvatar').style.background = u.avatar + '33';
  document.getElementById('userAvatar').style.color = u.avatar;
  document.getElementById('userAvatar').textContent = u.initials;

  const config = NAV_CONFIG[u.role];
  const pendingCount = u.role === 'manager' ? STATE.goals.filter(g => g.status === 'pending' && getUsersByManager(u.id).some(t => t.id === g.userId)).length : 0;
  let html = '';
  config.forEach(sec => {
    html += `<div class="nav-section"><div class="nav-section-title">${sec.section}</div>`;
    sec.items.forEach(item => {
      const badge = item.id === 'approvals' && pendingCount > 0 ? `<span class="nav-badge">${pendingCount}</span>` : '';
      html += `<div class="nav-item" id="nav-${item.id}" onclick="navigateTo('${item.id}')"><span class="nav-icon">${item.icon}</span><span class="nav-label">${item.label}</span>${badge}</div>`;
    });
    html += '</div>';
  });
  document.getElementById('sidebarNav').innerHTML = html;
}

function toggleSidebar() {
  document.getElementById('sidebar').classList.toggle('collapsed');
}

function navigateTo(page) {
  currentPage = page;
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  const el = document.getElementById('nav-' + page);
  if (el) el.classList.add('active');

  const titles = {
    dashboard: 'Dashboard', 'my-goals': 'My Goals', checkins: 'Check-ins', cycle: 'Cycle Schedule',
    'team-goals': 'Team Goals', approvals: 'Goal Approvals', 'manager-checkins': 'Manager Check-ins',
    reports: 'Reports', 'all-goals': 'All Goals', 'shared-goals': 'Shared Goals',
    'cycle-mgmt': 'Cycle Management', analytics: 'Analytics', audit: 'Audit Log',
  };
  document.getElementById('pageTitle').textContent = titles[page] || page;

  const renderMap = {
    dashboard: renderDashboard,
    'my-goals': renderMyGoals,
    checkins: renderCheckins,
    cycle: renderCycleSchedule,
    'team-goals': renderTeamGoals,
    approvals: renderApprovals,
    'manager-checkins': renderManagerCheckins,
    reports: renderReports,
    'all-goals': renderAllGoals,
    'shared-goals': renderSharedGoals,
    'cycle-mgmt': renderCycleMgmt,
    analytics: renderAnalytics,
    audit: renderAuditLog,
  };
  if (renderMap[page]) renderMap[page]();
}

// ========== DASHBOARD ==========
function renderDashboard() {
  const u = STATE.currentUser;
  let html = '';

  if (u.role === 'employee') {
    const myGoals = getUserGoals(u.id);
    const approved = myGoals.filter(g => g.locked).length;
    const totalW = myGoals.reduce((s, g) => s + (parseFloat(g.weightage) || 0), 0);
    const q1Done = myGoals.filter(g => g.q1Status !== 'Not Started' && g.locked).length;

    html += `<div class="stats-grid">
      <div class="stat-card blue"><div class="stat-icon">🎯</div><div class="stat-value">${myGoals.length}</div><div class="stat-label">Total Goals</div></div>
      <div class="stat-card green"><div class="stat-icon">✅</div><div class="stat-value">${approved}</div><div class="stat-label">Approved & Locked</div></div>
      <div class="stat-card purple"><div class="stat-icon">⚖️</div><div class="stat-value">${totalW}%</div><div class="stat-label">Total Weightage</div></div>
      <div class="stat-card orange"><div class="stat-icon">📊</div><div class="stat-value">${q1Done}</div><div class="stat-label">Q1 Updated</div></div>
    </div>`;

    html += `<div class="cycle-card">
      <div class="cycle-phase">Current Phase</div>
      <div class="cycle-name">Q1 Check-in Window — July 2025</div>
      <div style="font-size:13px;color:var(--text2)">Log your actual achievements against Q1 targets. Window closes end of July.</div>
      <button class="btn btn-primary" style="margin-top:14px" onclick="navigateTo('checkins')">Open Check-ins →</button>
    </div>`;

    html += `<div class="dash-grid">
      <div class="card">
        <div class="card-title">Goal Summary</div>
        <div class="card-sub">Your current goal sheet overview</div>
        ${myGoals.length === 0 ? `<div class="empty-state"><div class="empty-icon">🎯</div><div class="empty-title">No Goals Yet</div><div class="empty-msg">Create your first goal to get started</div><button class="btn btn-primary" onclick="navigateTo('my-goals')">Create Goals</button></div>` :
        myGoals.map(g => `
          <div style="display:flex;align-items:center;justify-content:space-between;padding:10px 0;border-bottom:1px solid var(--border)">
            <div>
              <div style="font-size:13px;font-weight:600">${g.title}</div>
              <div style="font-size:11px;color:var(--text2)">${g.thrustArea} · ${g.weightage}%</div>
            </div>
            <span class="badge badge-${g.status}">${g.status}</span>
          </div>`).join('')}
        <div class="weightage-meter" style="margin-top:16px">
          <div class="weightage-label">
            <span>Total Weightage</span>
            <span class="weightage-value ${totalW === 100 ? 'ok' : totalW > 100 ? 'over' : 'warn'}">${totalW}% / 100%</span>
          </div>
          <div class="progress-bar-wrap"><div class="progress-bar ${totalW === 100 ? 'green' : totalW > 100 ? 'red' : 'orange'}" style="width:${Math.min(totalW,100)}%"></div></div>
        </div>
      </div>
      <div class="card">
        <div class="card-title">Q1 Progress</div>
        <div class="card-sub">Your achievement scores this quarter</div>
        ${myGoals.filter(g => g.locked).map(g => {
          const score = computeScore(g, 'q1');
          const pct = score !== null ? Math.min(score, 100) : 0;
          const color = pct >= 80 ? 'green' : pct >= 50 ? 'orange' : 'red';
          return `<div style="margin-bottom:14px">
            <div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:5px">
              <span style="font-weight:500">${g.title}</span>
              <span class="score-pill score-${pct>=80?'high':pct>=50?'mid':'low'}">${score !== null ? Math.round(score)+'%' : '—'}</span>
            </div>
            <div class="progress-bar-wrap"><div class="progress-bar ${color}" style="width:${pct}%"></div></div>
          </div>`;
        }).join('') || '<div style="color:var(--text2);font-size:13px;padding:12px 0">No approved goals yet.</div>'}
      </div>
    </div>`;

  } else if (u.role === 'manager') {
    const team = getUsersByManager(u.id);
    const teamGoals = getTeamGoals(u.id);
    const pending = teamGoals.filter(g => g.status === 'pending').length;
    const approved = teamGoals.filter(g => g.locked).length;
    const q1Updated = teamGoals.filter(g => g.locked && g.q1Status !== 'Not Started').length;

    html += `<div class="stats-grid">
      <div class="stat-card blue"><div class="stat-icon">👥</div><div class="stat-value">${team.length}</div><div class="stat-label">Team Members</div></div>
      <div class="stat-card orange"><div class="stat-icon">⏳</div><div class="stat-value">${pending}</div><div class="stat-label">Pending Approvals</div></div>
      <div class="stat-card green"><div class="stat-icon">🔒</div><div class="stat-value">${approved}</div><div class="stat-label">Goals Locked</div></div>
      <div class="stat-card purple"><div class="stat-icon">📊</div><div class="stat-value">${q1Updated}</div><div class="stat-label">Q1 Updated</div></div>
    </div>`;

    if (pending > 0) html += `<div class="cycle-card" style="background:linear-gradient(135deg,rgba(245,158,11,0.1),rgba(239,68,68,0.08));border-color:rgba(245,158,11,0.25)">
      <div class="cycle-phase" style="color:var(--warning)">Action Required</div>
      <div class="cycle-name">${pending} Goal${pending>1?'s':''} Awaiting Your Approval</div>
      <div style="font-size:13px;color:var(--text2)">Review and approve or return team goals with feedback.</div>
      <button class="btn btn-warning" style="margin-top:14px" onclick="navigateTo('approvals')">Review Now →</button>
    </div>`;

    html += `<div class="card">
      <div class="card-title">Team Overview</div>
      <div class="card-sub">Goal submission and check-in status per team member</div>
      <div class="table-wrap"><table>
        <thead><tr><th>Employee</th><th>Goals</th><th>Weightage</th><th>Status</th><th>Q1</th></tr></thead>
        <tbody>
        ${team.map(member => {
          const mg = STATE.goals.filter(g => g.userId === member.id);
          const tw = mg.reduce((s,g) => s+(parseFloat(g.weightage)||0), 0);
          const st = mg.some(g=>g.status==='pending')?'Pending':mg.some(g=>g.status==='rework')?'Rework':mg.every(g=>g.locked)?'All Locked':'Draft';
          const q1 = mg.filter(g=>g.locked&&g.q1Status!=='Not Started').length;
          return `<tr>
            <td><div style="display:flex;align-items:center;gap:8px"><div style="width:28px;height:28px;border-radius:50%;background:${member.avatar}22;color:${member.avatar};display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:700">${member.initials}</div><div><div style="font-size:13px;font-weight:600">${member.name}</div><div style="font-size:11px;color:var(--text2)">${member.department}</div></div></div></td>
            <td>${mg.length}/8</td>
            <td><span style="color:${tw===100?'var(--success)':tw>100?'var(--danger)':'var(--warning)'}">${tw}%</span></td>
            <td><span class="badge badge-${st.toLowerCase().replace(' ','')}">${st}</span></td>
            <td>${q1}/${mg.filter(g=>g.locked).length}</td>
          </tr>`;
        }).join('')}
        </tbody>
      </table></div>
    </div>`;

  } else {
    // Admin dashboard
    const allGoals = getAllGoals();
    const allUsers = USERS.filter(u => u.role === 'employee');
    const totalLocked = allGoals.filter(g => g.locked).length;
    const pending = allGoals.filter(g => g.status === 'pending').length;

    html += `<div class="stats-grid">
      <div class="stat-card blue"><div class="stat-icon">🏢</div><div class="stat-value">${allUsers.length}</div><div class="stat-label">Employees</div></div>
      <div class="stat-card green"><div class="stat-icon">🔒</div><div class="stat-value">${totalLocked}</div><div class="stat-label">Goals Locked</div></div>
      <div class="stat-card orange"><div class="stat-icon">⏳</div><div class="stat-value">${pending}</div><div class="stat-label">Pending Review</div></div>
      <div class="stat-card purple"><div class="stat-icon">📋</div><div class="stat-value">${allGoals.length}</div><div class="stat-label">Total Goals</div></div>
    </div>`;

    html += `<div class="dash-grid">
      <div class="card">
        <div class="card-title">Completion Dashboard</div>
        <div class="card-sub">Q1 check-in completion rates</div>
        ${allUsers.map(emp => {
          const eg = STATE.goals.filter(g => g.userId === emp.id && g.locked);
          const done = eg.filter(g => g.q1Status !== 'Not Started').length;
          const pct = eg.length ? Math.round(done/eg.length*100) : 0;
          return `<div style="margin-bottom:12px">
            <div style="display:flex;justify-content:space-between;font-size:12px;margin-bottom:5px">
              <span style="font-weight:500">${emp.name}</span>
              <span style="color:var(--text2)">${done}/${eg.length} goals · ${pct}%</span>
            </div>
            <div class="progress-bar-wrap"><div class="progress-bar ${pct===100?'green':pct>50?'orange':'red'}" style="width:${pct}%"></div></div>
          </div>`;
        }).join('')}
      </div>
      <div class="card">
        <div class="card-title">Recent Audit Activity</div>
        <div class="card-sub">Last 5 system events</div>
        <div class="audit-log">
          ${STATE.auditLog.slice(0,5).map(a => {
            const who = getUser(a.userId);
            return `<div class="audit-entry">
              <div class="audit-icon">📝</div>
              <div class="audit-body">
                <div class="audit-who">${who ? who.name : 'System'} — ${a.action}</div>
                <div class="audit-what">${a.detail}</div>
              </div>
              <div class="audit-when">${a.timestamp}</div>
            </div>`;
          }).join('')}
        </div>
      </div>
    </div>`;
  }

  document.getElementById('contentArea').innerHTML = html;
}

// ========== MY GOALS (EMPLOYEE) ==========
function renderMyGoals() {
  const u = STATE.currentUser;
  const goals = getUserGoals(u.id);
  const totalW = goals.reduce((s, g) => s + (parseFloat(g.weightage) || 0), 0);
  const canAdd = goals.length < 8;

  let html = `
    <div class="section-header">
      <div>
        <div class="section-title">My Goals (${goals.length}/8)</div>
        <div style="font-size:12px;color:var(--text2)">Define and manage your annual goals</div>
      </div>
      ${canAdd ? `<button class="btn btn-primary" onclick="openAddGoalModal()">＋ Add Goal</button>` : `<span style="font-size:12px;color:var(--warning)">Max 8 goals reached</span>`}
    </div>
    <div class="weightage-meter" style="margin-bottom:20px">
      <div class="weightage-label">
        <span style="font-weight:600">Total Weightage</span>
        <span class="weightage-value ${totalW===100?'ok':totalW>100?'over':'warn'}">${totalW}% / 100%</span>
      </div>
      <div class="progress-bar-wrap" style="height:8px"><div class="progress-bar ${totalW===100?'green':totalW>100?'red':'orange'}" style="width:${Math.min(totalW,100)}%"></div></div>
      <div style="font-size:11px;color:var(--text2);margin-top:6px">Min 10% per goal · Max 8 goals · Total must equal 100%</div>
    </div>`;

  if (goals.length === 0) {
    html += `<div class="empty-state"><div class="empty-icon">🎯</div><div class="empty-title">No Goals Created Yet</div><div class="empty-msg">Create up to 8 goals. Each must have at least 10% weightage and the total must equal 100%.</div><button class="btn btn-primary" onclick="openAddGoalModal()">＋ Create First Goal</button></div>`;
  } else {
    html += `<div class="goal-list">` + goals.map(g => renderGoalCard(g, u)).join('') + `</div>`;

    if (!goals.some(g => g.status === 'pending' || g.status === 'approved' || g.locked)) {
      html += `<div style="margin-top:20px;padding:16px;background:var(--bg3);border-radius:var(--radius);border:1px solid var(--border)">
        <div style="font-size:13px;font-weight:600;margin-bottom:6px">Ready to submit?</div>
        <div style="font-size:12px;color:var(--text2);margin-bottom:12px">Your goals look good. Submit them for manager approval when ready.</div>
      </div>`;
    }

    const draftGoals = goals.filter(g => g.status === 'draft');
    if (draftGoals.length > 0 && totalW === 100) {
      html += `<div style="margin-top:16px;text-align:center"><button class="btn btn-primary" onclick="submitAllGoals()" style="padding:12px 28px">Submit All Goals for Approval →</button></div>`;
    } else if (draftGoals.length > 0) {
      html += `<div style="margin-top:16px;text-align:center;font-size:12px;color:var(--text2)">Total weightage must equal 100% before submitting (currently ${totalW}%)</div>`;
    }
  }

  document.getElementById('contentArea').innerHTML = html;
}

function renderGoalCard(g, u) {
  const isOwner = g.userId === u.id;
  const statusBadge = `<span class="badge badge-${g.status}">${g.status}</span>`;
  const sharedBadge = g.isShared ? `<span class="shared-badge">🔗 Shared</span>` : '';
  const lockClass = g.locked ? ' locked' : '';

  let actions = '';
  if (isOwner && !g.locked && u.role === 'employee') {
    actions = `<button class="btn btn-secondary btn-sm" onclick="openEditGoalModal('${g.id}')">✏️ Edit</button>
               <button class="btn btn-danger btn-sm" onclick="deleteGoal('${g.id}')">🗑 Delete</button>`;
    if (g.status === 'draft') actions += `<button class="btn btn-primary btn-sm" onclick="submitGoal('${g.id}')">Submit</button>`;
  }
  if (g.status === 'rework' && isOwner && u.role === 'employee') {
    actions = `<button class="btn btn-secondary btn-sm" onclick="openEditGoalModal('${g.id}')">✏️ Rework & Resubmit</button>`;
  }

  return `<div class="goal-card${lockClass}">
    <div class="goal-header">
      <div>
        <div class="goal-title">${g.title} ${sharedBadge}</div>
        <div style="font-size:12px;color:var(--text2);margin-top:2px">${g.description}</div>
      </div>
      ${statusBadge}
    </div>
    <div class="goal-meta">
      <div class="goal-chip">🏷 <strong>${g.thrustArea}</strong></div>
      <div class="goal-chip">📏 <strong>${g.uom.split('(')[0].trim()}</strong></div>
      <div class="goal-chip">🎯 Target: <strong>${formatTarget(g)}</strong></div>
      <div class="goal-chip">⚖️ Weightage: <strong>${g.weightage}%</strong></div>
    </div>
    ${actions ? `<div class="goal-actions">${actions}</div>` : ''}
  </div>`;
}

function formatTarget(g) {
  if (g.uom.includes('Timeline')) return g.target || '—';
  if (typeof g.target === 'number' && g.target >= 100000) return '₹' + (g.target/100000).toFixed(1) + 'L';
  return g.target + (g.uom.includes('%') ? '%' : '');
}

function openAddGoalModal(prefill) {
  const u = STATE.currentUser;
  const used = getUserGoals(u.id).filter(g => !prefill || g.id !== prefill?.id).reduce((s,g)=>s+(parseFloat(g.weightage)||0),0);
  const remaining = 100 - used;

  openModal('Add New Goal', 'Define your goal details carefully. You can edit before submitting.', `
    <form id="goalForm">
      <div class="form-grid">
        <div class="form-group">
          <label class="form-label">Thrust Area *</label>
          <select class="form-control" id="gThrustArea" required>
            <option value="">Select...</option>
            ${THRUST_AREAS.map(t=>`<option value="${t}">${t}</option>`).join('')}
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">Unit of Measurement *</label>
          <select class="form-control" id="gUom" required onchange="uomChanged()">
            <option value="">Select...</option>
            ${UOM_TYPES.map(u=>`<option value="${u}">${u}</option>`).join('')}
          </select>
        </div>
        <div class="form-group full">
          <label class="form-label">Goal Title *</label>
          <input class="form-control" id="gTitle" placeholder="e.g., Increase Sales Revenue by 20%" required maxlength="100">
        </div>
        <div class="form-group full">
          <label class="form-label">Description</label>
          <textarea class="form-control" id="gDesc" placeholder="Brief description of this goal and how it will be measured..." rows="2"></textarea>
        </div>
        <div class="form-group" id="targetGroup">
          <label class="form-label">Target *</label>
          <input class="form-control" id="gTarget" placeholder="Enter target value" required>
          <div class="form-hint" id="targetHint">Numeric target value</div>
        </div>
        <div class="form-group">
          <label class="form-label">Weightage (%) * <span style="color:var(--text3)">Remaining: ${remaining}%</span></label>
          <input class="form-control" id="gWeightage" type="number" min="10" max="${remaining}" placeholder="Min 10%" required>
          <div class="form-hint">Min 10%, max ${remaining}% remaining</div>
        </div>
      </div>
      <div id="goalFormError" style="color:var(--danger);font-size:12px;margin-top:8px"></div>
      <div style="display:flex;gap:10px;margin-top:20px;justify-content:flex-end">
        <button type="button" class="btn btn-secondary" onclick="closeModalDirect()">Cancel</button>
        <button type="button" class="btn btn-primary" onclick="saveGoal()">Save Goal</button>
      </div>
    </form>`);
}

function uomChanged() {
  const val = document.getElementById('gUom').value;
  const hint = document.getElementById('targetHint');
  const input = document.getElementById('gTarget');
  if (val.includes('Timeline')) { input.type = 'date'; hint.textContent = 'Select completion deadline'; }
  else if (val.includes('Zero')) { input.value = '0'; input.readOnly = true; hint.textContent = 'Target is 0 (zero incidents)'; }
  else { input.type = 'text'; input.readOnly = false; hint.textContent = val.includes('%') ? 'Enter % target' : 'Enter numeric target'; }
}

function saveGoal(editId) {
  const u = STATE.currentUser;
  const thrustArea = document.getElementById('gThrustArea').value;
  const title = document.getElementById('gTitle').value.trim();
  const desc = document.getElementById('gDesc').value.trim();
  const uom = document.getElementById('gUom').value;
  const target = document.getElementById('gTarget').value.trim();
  const weightage = parseFloat(document.getElementById('gWeightage').value);
  const errEl = document.getElementById('goalFormError');

  if (!thrustArea || !title || !uom || !target) { errEl.textContent = 'Please fill all required fields.'; return; }
  if (isNaN(weightage) || weightage < 10) { errEl.textContent = 'Minimum weightage is 10%.'; return; }

  const existingGoals = getUserGoals(u.id).filter(g => g.id !== editId);
  const usedW = existingGoals.reduce((s,g)=>s+(parseFloat(g.weightage)||0), 0);
  if (usedW + weightage > 100) { errEl.textContent = `Weightage exceeds 100%. You can only add ${100-usedW}% more.`; return; }

  if (editId) {
    const idx = STATE.goals.findIndex(g => g.id === editId);
    STATE.goals[idx] = { ...STATE.goals[idx], thrustArea, title, description: desc, uom, target, weightage };
    addAudit('Goal Edited', `Updated "${title}"`);
    showToast('Goal updated!', 'success');
  } else {
    const newGoal = {
      id: 'g' + Date.now(), userId: u.id, thrustArea, title, description: desc, uom,
      target: uom.includes('Zero') ? 0 : (uom.includes('Timeline') ? target : parseFloat(target) || target),
      weightage, status: 'draft', locked: false,
      q1Achievement: null, q1Status: 'Not Started', q1Comment: '',
      q2Achievement: null, q2Status: 'Not Started', q2Comment: '',
      q3Achievement: null, q3Status: 'Not Started', q3Comment: '',
      q4Achievement: null, q4Status: 'Not Started', q4Comment: '',
      createdAt: new Date().toISOString().slice(0,10), sharedFrom: null, isShared: false,
    };
    STATE.goals.push(newGoal);
    addAudit('Goal Created', `Created "${title}"`);
    showToast('Goal added!', 'success');
  }
  saveState();
  closeModalDirect();
  renderMyGoals();
}

function openEditGoalModal(id) {
  const g = STATE.goals.find(x => x.id === id);
  if (!g) return;
  openModal('Edit Goal', 'Update your goal details before resubmitting.', `
    <form id="goalForm">
      <div class="form-grid">
        <div class="form-group">
          <label class="form-label">Thrust Area *</label>
          <select class="form-control" id="gThrustArea" required ${g.isShared?'disabled':''}>
            ${THRUST_AREAS.map(t=>`<option value="${t}" ${g.thrustArea===t?'selected':''}>${t}</option>`).join('')}
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">Unit of Measurement *</label>
          <select class="form-control" id="gUom" required ${g.isShared?'disabled':''}>
            ${UOM_TYPES.map(u=>`<option value="${u}" ${g.uom===u?'selected':''}>${u}</option>`).join('')}
          </select>
        </div>
        <div class="form-group full">
          <label class="form-label">Goal Title *</label>
          <input class="form-control" id="gTitle" value="${g.title}" required ${g.isShared?'readonly':''}>
        </div>
        <div class="form-group full">
          <label class="form-label">Description</label>
          <textarea class="form-control" id="gDesc" rows="2">${g.description}</textarea>
        </div>
        <div class="form-group" id="targetGroup">
          <label class="form-label">Target *</label>
          <input class="form-control" id="gTarget" value="${g.target}" ${g.isShared?'readonly':''}>
        </div>
        <div class="form-group">
          <label class="form-label">Weightage (%)</label>
          <input class="form-control" id="gWeightage" type="number" min="10" value="${g.weightage}">
        </div>
      </div>
      ${g.isShared ? `<div style="padding:10px;background:rgba(124,58,237,0.1);border:1px solid rgba(124,58,237,0.3);border-radius:var(--radius-sm);font-size:12px;color:#a78bfa;margin-top:8px">🔗 This is a shared goal — you can only adjust the weightage.</div>` : ''}
      <div id="goalFormError" style="color:var(--danger);font-size:12px;margin-top:8px"></div>
      <div style="display:flex;gap:10px;margin-top:20px;justify-content:flex-end">
        <button type="button" class="btn btn-secondary" onclick="closeModalDirect()">Cancel</button>
        <button type="button" class="btn btn-primary" onclick="saveGoal('${id}')">Update & Resubmit</button>
      </div>
    </form>`);
}

function submitGoal(id) {
  const g = STATE.goals.find(x => x.id === id);
  if (!g) return;
  const u = STATE.currentUser;
  const totalW = getUserGoals(u.id).filter(x => x.id !== id || true).reduce((s,x)=>s+(parseFloat(x.weightage)||0), 0);
  if (totalW !== 100) { showToast('Total weightage must equal 100% before submitting.', 'error'); return; }
  g.status = 'pending';
  const manager = getUser(g.userId === u.id ? u.managerId : null);
  if (manager) addNotification(manager.id, `${u.name} submitted "${g.title}" for approval`);
  addAudit('Goal Submitted', `"${g.title}" submitted for approval`);
  saveState();
  showToast('Goal submitted for approval!', 'success');
  renderMyGoals();
}

function submitAllGoals() {
  const u = STATE.currentUser;
  const draftGoals = getUserGoals(u.id).filter(g => g.status === 'draft');
  if (draftGoals.length === 0) { showToast('No draft goals to submit.', 'info'); return; }
  const totalW = getUserGoals(u.id).reduce((s,g)=>s+(parseFloat(g.weightage)||0),0);
  if (totalW !== 100) { showToast(`Total weightage must equal 100% (currently ${totalW}%).`, 'error'); return; }
  draftGoals.forEach(g => { g.status = 'pending'; });
  const manager = getUser(u.managerId);
  if (manager) addNotification(manager.id, `${u.name} submitted ${draftGoals.length} goal(s) for approval`);
  addAudit('Goals Submitted', `${draftGoals.length} goals submitted for approval`);
  saveState();
  showToast(`${draftGoals.length} goals submitted for approval!`, 'success');
  renderMyGoals();
  renderSidebar();
}

function deleteGoal(id) {
  if (!confirm('Delete this goal?')) return;
  const g = STATE.goals.find(x => x.id === id);
  STATE.goals = STATE.goals.filter(x => x.id !== id);
  addAudit('Goal Deleted', `Deleted "${g?.title}"`);
  saveState();
  showToast('Goal deleted.', 'info');
  renderMyGoals();
}

// ========== CHECK-INS (EMPLOYEE) ==========
function renderCheckins() {
  const u = STATE.currentUser;
  const lockedGoals = getUserGoals(u.id).filter(g => g.locked);
  const quarter = 'q1';
  const qLabel = 'Q1 (July 2025)';

  if (lockedGoals.length === 0) {
    document.getElementById('contentArea').innerHTML = `<div class="empty-state"><div class="empty-icon">📊</div><div class="empty-title">No Approved Goals</div><div class="empty-msg">Your goals need to be approved and locked before you can log check-in achievements.</div></div>`;
    return;
  }

  let html = `
    <div class="cycle-card">
      <div class="cycle-phase">Active Quarter</div>
      <div class="cycle-name">${qLabel} Check-in</div>
      <div style="font-size:13px;color:var(--text2)">Log your actual achievement for each goal. Scores are computed automatically.</div>
    </div>
    <div class="card">
      <div class="card-title">Achievement Entry — ${qLabel}</div>
      <div class="card-sub">Enter actual values. Scores are for tracking only and do not constitute ratings.</div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Goal</th><th>UoM</th><th>Target</th><th>Status</th><th>Actual Achievement</th><th>Score</th></tr></thead>
          <tbody>
            ${lockedGoals.map(g => {
              const score = computeScore(g, quarter);
              const pct = score !== null ? Math.round(score) : null;
              const scoreHtml = pct !== null ? `<span class="score-pill score-${pct>=80?'high':pct>=50?'mid':'low'}">${pct}%</span>` : `<span style="color:var(--text3)">—</span>`;
              const isTimeline = g.uom.includes('Timeline');
              const inputHtml = isTimeline
                ? `<input class="form-control achievement-input" type="date" id="ach_${g.id}" value="${g[quarter+'Achievement']||''}" onchange="updateAchievement('${g.id}','${quarter}',this.value)">`
                : `<input class="form-control achievement-input" type="number" id="ach_${g.id}" value="${g[quarter+'Achievement']!==null?g[quarter+'Achievement']:''}" placeholder="Enter value" onchange="updateAchievement('${g.id}','${quarter}',this.value)" ${g.uom.includes('Zero')?'readonly':''}">`;
              return `<tr>
                <td><div style="font-size:13px;font-weight:600;max-width:200px">${g.title}</div><div style="font-size:11px;color:var(--text2)">${g.thrustArea}</div></td>
                <td style="font-size:12px">${g.uom.split('(')[0].trim()}</td>
                <td style="font-weight:600">${formatTarget(g)}</td>
                <td><select class="form-control" style="width:130px;font-size:12px" onchange="updateStatus('${g.id}','${quarter}',this.value)">
                  ${['Not Started','On Track','Completed'].map(s=>`<option value="${s}" ${g[quarter+'Status']===s?'selected':''}>${s}</option>`).join('')}
                </select></td>
                <td>${inputHtml}</td>
                <td>${scoreHtml}</td>
              </tr>`;
            }).join('')}
          </tbody>
        </table>
      </div>
      <div style="margin-top:16px;text-align:right">
        <button class="btn btn-primary" onclick="saveCheckins('${quarter}')">💾 Save Check-in</button>
      </div>
    </div>
    <div class="card" style="margin-top:16px">
      <div class="card-title">Manager Check-in History</div>
      <div class="card-sub">Feedback from your manager's quarterly reviews</div>
      ${STATE.checkins.filter(c => c.userId === u.id).length === 0
        ? `<div style="color:var(--text2);font-size:13px;padding:12px 0">No manager check-ins recorded yet.</div>`
        : STATE.checkins.filter(c => c.userId === u.id).map(ci => {
            const mgr = getUser(ci.managerId);
            return `<div style="padding:14px;background:var(--bg3);border-radius:var(--radius-sm);border:1px solid var(--border);margin-bottom:8px">
              <div style="display:flex;justify-content:space-between;margin-bottom:6px">
                <span style="font-weight:600;font-size:13px">${ci.quarter} Check-in</span>
                <span style="font-size:11px;color:var(--text2)">${ci.createdAt}</span>
              </div>
              <div style="font-size:13px;color:var(--text2)"><strong style="color:var(--text)">${mgr?.name || 'Manager'}:</strong> ${ci.managerComment}</div>
            </div>`;
          }).join('')}
    </div>`;

  document.getElementById('contentArea').innerHTML = html;
}

function updateAchievement(goalId, quarter, value) {
  const g = STATE.goals.find(x => x.id === goalId);
  if (!g) return;
  g[quarter + 'Achievement'] = g.uom.includes('Zero') ? 0 : (g.uom.includes('Timeline') ? value : parseFloat(value));
}

function updateStatus(goalId, quarter, value) {
  const g = STATE.goals.find(x => x.id === goalId);
  if (g) g[quarter + 'Status'] = value;
}

function saveCheckins(quarter) {
  saveState();
  addAudit('Check-in Saved', `${quarter.toUpperCase()} achievements updated`);
  showToast('Check-in saved successfully!', 'success');
  renderCheckins();
}

// ========== APPROVALS (MANAGER) ==========
function renderApprovals() {
  const u = STATE.currentUser;
  const team = getUsersByManager(u.id);
  const pendingGoals = STATE.goals.filter(g => g.status === 'pending' && team.some(t => t.id === g.userId));

  if (pendingGoals.length === 0) {
    document.getElementById('contentArea').innerHTML = `<div class="empty-state"><div class="empty-icon">✅</div><div class="empty-title">All Clear!</div><div class="empty-msg">No goals pending approval. Check back when team members submit new goals.</div></div>`;
    return;
  }

  // Group by employee
  const byEmployee = {};
  pendingGoals.forEach(g => { if (!byEmployee[g.userId]) byEmployee[g.userId] = []; byEmployee[g.userId].push(g); });

  let html = `<div class="section-header"><div class="section-title">Pending Approvals (${pendingGoals.length})</div></div>`;

  Object.entries(byEmployee).forEach(([empId, goals]) => {
    const emp = getUser(empId);
    const totalW = STATE.goals.filter(g => g.userId === empId).reduce((s,g)=>s+(parseFloat(g.weightage)||0),0);
    html += `<div class="card" style="margin-bottom:20px">
      <div style="display:flex;align-items:center;gap:12px;margin-bottom:16px;padding-bottom:16px;border-bottom:1px solid var(--border)">
        <div style="width:40px;height:40px;border-radius:50%;background:${emp.avatar}22;color:${emp.avatar};display:flex;align-items:center;justify-content:center;font-size:15px;font-weight:700">${emp.initials}</div>
        <div>
          <div style="font-weight:700;font-size:15px">${emp.name}</div>
          <div style="font-size:12px;color:var(--text2)">${emp.department} · Total Weightage: <span style="color:${totalW===100?'var(--success)':'var(--warning)'};font-weight:600">${totalW}%</span></div>
        </div>
        <div style="margin-left:auto;display:flex;gap:8px">
          <button class="btn btn-success" onclick="approveAllGoals('${empId}')">✅ Approve All</button>
          <button class="btn btn-danger" onclick="openReturnAllModal('${empId}')">↩ Return All</button>
        </div>
      </div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Goal Title</th><th>Thrust Area</th><th>UoM</th><th>Target</th><th>Weightage</th><th>Actions</th></tr></thead>
          <tbody>
            ${goals.map(g => `<tr>
              <td><div style="font-weight:600;font-size:13px">${g.title}</div><div style="font-size:11px;color:var(--text2)">${g.description}</div></td>
              <td><span class="badge badge-draft">${g.thrustArea}</span></td>
              <td style="font-size:12px">${g.uom.split('(')[0].trim()}</td>
              <td style="font-weight:600">${formatTarget(g)}</td>
              <td>
                <div class="inline-edit">
                  <input type="number" min="10" max="100" value="${g.weightage}" id="w_${g.id}" style="width:60px;padding:4px 8px;background:var(--bg);border:1px solid var(--accent);border-radius:4px;color:var(--text);font-size:12px;outline:none">%
                </div>
              </td>
              <td>
                <div style="display:flex;gap:6px">
                  <button class="btn btn-success btn-sm" onclick="approveGoal('${g.id}')">✅ Approve</button>
                  <button class="btn btn-danger btn-sm" onclick="openReturnModal('${g.id}')">↩ Return</button>
                </div>
              </td>
            </tr>`).join('')}
          </tbody>
        </table>
      </div>
    </div>`;
  });

  document.getElementById('contentArea').innerHTML = html;
}

function approveGoal(id) {
  const g = STATE.goals.find(x => x.id === id);
  if (!g) return;
  const wInput = document.getElementById('w_' + id);
  if (wInput) g.weightage = parseFloat(wInput.value) || g.weightage;
  g.status = 'approved'; g.locked = true;
  addNotification(g.userId, `Your goal "${g.title}" has been approved and locked.`);
  addAudit('Goal Approved', `Approved "${g.title}" for ${getUser(g.userId)?.name}`);
  saveState();
  showToast(`Goal approved and locked!`, 'success');
  renderApprovals();
  renderSidebar();
}

function approveAllGoals(empId) {
  const pending = STATE.goals.filter(g => g.userId === empId && g.status === 'pending');
  const totalW = STATE.goals.filter(g => g.userId === empId).reduce((s,g)=>s+(parseFloat(g.weightage)||0),0);
  if (totalW !== 100) { showToast(`Total weightage is ${totalW}%. Adjust to 100% before approving.`, 'error'); return; }
  pending.forEach(g => { g.status = 'approved'; g.locked = true; });
  addNotification(empId, `All your goals have been approved and locked.`);
  addAudit('Goals Bulk Approved', `Approved ${pending.length} goals for ${getUser(empId)?.name}`);
  saveState();
  showToast(`${pending.length} goals approved!`, 'success');
  renderApprovals();
  renderSidebar();
}

function openReturnModal(id) {
  const g = STATE.goals.find(x => x.id === id);
  openModal('Return Goal for Rework', `Provide feedback for "${g?.title}"`, `
    <div class="form-group">
      <label class="form-label">Feedback / Reason *</label>
      <textarea class="form-control" id="returnComment" rows="4" placeholder="Explain what needs to be changed..."></textarea>
    </div>
    <div style="display:flex;gap:10px;margin-top:16px;justify-content:flex-end">
      <button class="btn btn-secondary" onclick="closeModalDirect()">Cancel</button>
      <button class="btn btn-danger" onclick="returnGoal('${id}')">↩ Return for Rework</button>
    </div>`);
}

function openReturnAllModal(empId) {
  openModal('Return All Goals', `Return all pending goals for ${getUser(empId)?.name}`, `
    <div class="form-group">
      <label class="form-label">Overall Feedback *</label>
      <textarea class="form-control" id="returnComment" rows="4" placeholder="Explain what needs to be changed..."></textarea>
    </div>
    <div style="display:flex;gap:10px;margin-top:16px;justify-content:flex-end">
      <button class="btn btn-secondary" onclick="closeModalDirect()">Cancel</button>
      <button class="btn btn-danger" onclick="returnAllGoals('${empId}')">↩ Return All</button>
    </div>`);
}

function returnGoal(id) {
  const comment = document.getElementById('returnComment').value.trim();
  if (!comment) { showToast('Please provide feedback.', 'error'); return; }
  const g = STATE.goals.find(x => x.id === id);
  g.status = 'rework'; g.reworkComment = comment;
  addNotification(g.userId, `Goal "${g.title}" returned for rework: ${comment}`);
  addAudit('Goal Returned', `Returned "${g.title}" — ${comment}`);
  saveState();
  showToast('Goal returned for rework.', 'info');
  closeModalDirect();
  renderApprovals();
  renderSidebar();
}

function returnAllGoals(empId) {
  const comment = document.getElementById('returnComment').value.trim();
  if (!comment) { showToast('Please provide feedback.', 'error'); return; }
  STATE.goals.filter(g => g.userId === empId && g.status === 'pending').forEach(g => {
    g.status = 'rework'; g.reworkComment = comment;
  });
  addNotification(empId, `All goals returned for rework: ${comment}`);
  addAudit('Goals Bulk Returned', `Returned all goals for ${getUser(empId)?.name}`);
  saveState();
  closeModalDirect();
  showToast('Goals returned for rework.', 'info');
  renderApprovals();
  renderSidebar();
}

// ========== TEAM GOALS (MANAGER) ==========
function renderTeamGoals() {
  const u = STATE.currentUser;
  const team = getUsersByManager(u.id);

  let html = `<div class="section-header"><div class="section-title">Team Goal Sheets</div></div>`;
  team.forEach(emp => {
    const goals = STATE.goals.filter(g => g.userId === emp.id);
    const totalW = goals.reduce((s,g)=>s+(parseFloat(g.weightage)||0),0);
    html += `<div class="card" style="margin-bottom:20px">
      <div style="display:flex;align-items:center;gap:12px;margin-bottom:16px">
        <div style="width:40px;height:40px;border-radius:50%;background:${emp.avatar}22;color:${emp.avatar};display:flex;align-items:center;justify-content:center;font-weight:700">${emp.initials}</div>
        <div>
          <div style="font-weight:700">${emp.name}</div>
          <div style="font-size:12px;color:var(--text2)">${emp.department} · Weightage: <span style="color:${totalW===100?'var(--success)':'var(--warning)'}">${totalW}%</span></div>
        </div>
        <div style="margin-left:auto;display:flex;gap:6px">
          ${goals.some(g=>g.locked&&g.status==='approved') ? `<button class="btn btn-secondary btn-sm" onclick="openUnlockModal('${emp.id}')">🔓 Unlock Goal</button>` : ''}
        </div>
      </div>
      ${goals.length === 0 ? `<div style="color:var(--text2);font-size:13px;padding:8px 0">No goals created yet.</div>` :
      `<div class="goal-list">${goals.map(g => renderGoalCard(g, u)).join('')}</div>`}
    </div>`;
  });

  document.getElementById('contentArea').innerHTML = html;
}

function openUnlockModal(empId) {
  const goals = STATE.goals.filter(g => g.userId === empId && g.locked);
  openModal('Unlock a Goal', 'Admin/Manager can unlock a locked goal for editing. This will be logged in the audit trail.', `
    <div class="form-group">
      <label class="form-label">Select Goal to Unlock</label>
      <select class="form-control" id="unlockGoalId">
        ${goals.map(g => `<option value="${g.id}">${g.title}</option>`).join('')}
      </select>
    </div>
    <div class="form-group">
      <label class="form-label">Reason for Unlock *</label>
      <textarea class="form-control" id="unlockReason" rows="3" placeholder="Reason for unlocking..."></textarea>
    </div>
    <div style="display:flex;gap:10px;margin-top:16px;justify-content:flex-end">
      <button class="btn btn-secondary" onclick="closeModalDirect()">Cancel</button>
      <button class="btn btn-warning" onclick="unlockGoal()">🔓 Unlock Goal</button>
    </div>`);
}

function unlockGoal() {
  const id = document.getElementById('unlockGoalId').value;
  const reason = document.getElementById('unlockReason').value.trim();
  if (!reason) { showToast('Please provide a reason.', 'error'); return; }
  const g = STATE.goals.find(x => x.id === id);
  g.locked = false; g.status = 'draft';
  addAudit('Goal Unlocked', `Unlocked "${g.title}" — Reason: ${reason}`);
  addNotification(g.userId, `Your goal "${g.title}" has been unlocked for editing.`);
  saveState();
  closeModalDirect();
  showToast('Goal unlocked for editing.', 'info');
  renderTeamGoals();
}

// ========== MANAGER CHECK-INS ==========
function renderManagerCheckins() {
  const u = STATE.currentUser;
  const team = getUsersByManager(u.id);
  const quarter = 'q1';

  let html = `<div class="section-header"><div class="section-title">Q1 Check-in Reviews</div></div>`;

  team.forEach(emp => {
    const lockedGoals = STATE.goals.filter(g => g.userId === emp.id && g.locked);
    const existingCI = STATE.checkins.find(c => c.userId === emp.id && c.quarter === 'Q1');
    html += `<div class="card" style="margin-bottom:20px">
      <div style="display:flex;align-items:center;gap:12px;margin-bottom:16px;padding-bottom:16px;border-bottom:1px solid var(--border)">
        <div style="width:40px;height:40px;border-radius:50%;background:${emp.avatar}22;color:${emp.avatar};display:flex;align-items:center;justify-content:center;font-weight:700">${emp.initials}</div>
        <div><div style="font-weight:700">${emp.name}</div><div style="font-size:12px;color:var(--text2)">${emp.department}</div></div>
        ${existingCI ? `<span class="badge badge-approved" style="margin-left:auto">✓ Check-in Done</span>` : `<span class="badge badge-pending" style="margin-left:auto">Pending Check-in</span>`}
      </div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Goal</th><th>Target</th><th>Q1 Achievement</th><th>Status</th><th>Score</th></tr></thead>
          <tbody>
            ${lockedGoals.map(g => {
              const score = computeScore(g, quarter);
              const pct = score !== null ? Math.round(score) : null;
              return `<tr>
                <td><div style="font-weight:600;font-size:13px">${g.title}</div></td>
                <td>${formatTarget(g)}</td>
                <td style="font-weight:600">${g.q1Achievement !== null && g.q1Achievement !== '' ? g.q1Achievement : '—'}</td>
                <td><span class="badge badge-${g.q1Status.toLowerCase().replace(' ','')}">${g.q1Status}</span></td>
                <td>${pct !== null ? `<span class="score-pill score-${pct>=80?'high':pct>=50?'mid':'low'}">${pct}%</span>` : '—'}</td>
              </tr>`;
            }).join('')}
          </tbody>
        </table>
      </div>
      <div style="margin-top:16px">
        <div class="form-group">
          <label class="form-label">Check-in Comment</label>
          <textarea class="form-control" id="ci_${emp.id}" rows="3" placeholder="Add your check-in discussion notes and feedback...">${existingCI ? existingCI.managerComment : ''}</textarea>
        </div>
        <div style="text-align:right;margin-top:10px">
          <button class="btn btn-primary" onclick="saveManagerCheckin('${emp.id}')">💾 Save Check-in</button>
        </div>
      </div>
    </div>`;
  });

  document.getElementById('contentArea').innerHTML = html;
}

function saveManagerCheckin(empId) {
  const u = STATE.currentUser;
  const comment = document.getElementById('ci_' + empId).value.trim();
  if (!comment) { showToast('Please add a comment before saving.', 'error'); return; }
  const existing = STATE.checkins.find(c => c.userId === empId && c.quarter === 'Q1');
  if (existing) {
    existing.managerComment = comment;
  } else {
    STATE.checkins.push({ id: 'ci' + Date.now(), goalId: null, userId: empId, managerId: u.id, quarter: 'Q1', managerComment: comment, createdAt: new Date().toISOString().slice(0,10) });
  }
  addAudit('Check-in Comment', `Q1 check-in comment added for ${getUser(empId)?.name}: ${comment}`);
  addNotification(empId, `Your manager added a Q1 check-in comment.`);
  saveState();
  showToast('Check-in comment saved!', 'success');
  renderManagerCheckins();
}

// ========== ALL GOALS (ADMIN) ==========
function renderAllGoals() {
  const goals = getAllGoals();
  let html = `<div class="section-header"><div class="section-title">All Goals (${goals.length})</div>
    <div style="display:flex;gap:8px">
      <button class="btn btn-secondary btn-sm" onclick="filterGoals('all')">All</button>
      <button class="btn btn-secondary btn-sm" onclick="filterGoals('pending')">Pending</button>
      <button class="btn btn-secondary btn-sm" onclick="filterGoals('approved')">Approved</button>
      <button class="btn btn-secondary btn-sm" onclick="filterGoals('rework')">Rework</button>
    </div>
  </div>
  <div class="card">
    <div class="table-wrap">
      <table>
        <thead><tr><th>Employee</th><th>Goal</th><th>Thrust Area</th><th>Weightage</th><th>Status</th><th>Q1</th><th>Actions</th></tr></thead>
        <tbody id="goalTableBody">
          ${goals.map(g => {
            const emp = getUser(g.userId);
            return `<tr data-status="${g.status}">
              <td><div style="display:flex;align-items:center;gap:8px">
                <div style="width:28px;height:28px;border-radius:50%;background:${emp?.avatar}22;color:${emp?.avatar};display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:700">${emp?.initials}</div>
                <div style="font-size:13px">${emp?.name}</div>
              </div></td>
              <td><div style="font-size:13px;font-weight:600;max-width:200px">${g.title}</div></td>
              <td><span class="badge badge-draft">${g.thrustArea}</span></td>
              <td>${g.weightage}%</td>
              <td><span class="badge badge-${g.status}">${g.status}</span>${g.locked?'🔒':''}</td>
              <td><span class="badge badge-${g.q1Status.toLowerCase().replace(' ','')}">${g.q1Status}</span></td>
              <td><button class="btn btn-secondary btn-sm" onclick="openUnlockGoalAdmin('${g.id}')">⚙ Manage</button></td>
            </tr>`;
          }).join('')}
        </tbody>
      </table>
    </div>
  </div>`;
  document.getElementById('contentArea').innerHTML = html;
}

function filterGoals(status) {
  document.querySelectorAll('#goalTableBody tr').forEach(row => {
    row.style.display = status === 'all' || row.dataset.status === status ? '' : 'none';
  });
}

function openUnlockGoalAdmin(id) {
  const g = STATE.goals.find(x => x.id === id);
  const emp = getUser(g.userId);
  openModal('Manage Goal', `Goal: "${g.title}" — Employee: ${emp?.name}`, `
    <div style="padding:12px;background:var(--bg3);border-radius:var(--radius-sm);margin-bottom:16px;font-size:13px">
      <div style="display:flex;justify-content:space-between;margin-bottom:6px"><span>Status:</span><span class="badge badge-${g.status}">${g.status}</span></div>
      <div style="display:flex;justify-content:space-between;margin-bottom:6px"><span>Weightage:</span><strong>${g.weightage}%</strong></div>
      <div style="display:flex;justify-content:space-between"><span>Locked:</span><strong>${g.locked ? 'Yes 🔒' : 'No'}</strong></div>
    </div>
    ${g.locked ? `<div class="form-group">
      <label class="form-label">Unlock Reason *</label>
      <textarea class="form-control" id="adminUnlockReason" rows="3" placeholder="Why is this goal being unlocked?"></textarea>
    </div>
    <div style="display:flex;gap:10px;margin-top:12px;justify-content:flex-end">
      <button class="btn btn-secondary" onclick="closeModalDirect()">Close</button>
      <button class="btn btn-warning" onclick="adminUnlockGoal('${id}')">🔓 Force Unlock</button>
    </div>` : `<div style="display:flex;gap:10px;justify-content:flex-end">
      <button class="btn btn-secondary" onclick="closeModalDirect()">Close</button>
      <button class="btn btn-danger" onclick="adminDeleteGoal('${id}')">🗑 Delete Goal</button>
    </div>`}`);
}

function adminUnlockGoal(id) {
  const reason = document.getElementById('adminUnlockReason').value.trim();
  if (!reason) { showToast('Please provide a reason.', 'error'); return; }
  const g = STATE.goals.find(x => x.id === id);
  g.locked = false; g.status = 'draft';
  addAudit('Admin Goal Unlock', `[ADMIN] Unlocked "${g.title}" — Reason: ${reason}`);
  addNotification(g.userId, `Your goal "${g.title}" was unlocked by Admin. Reason: ${reason}`);
  saveState(); closeModalDirect(); showToast('Goal unlocked.', 'info'); renderAllGoals();
}

function adminDeleteGoal(id) {
  const g = STATE.goals.find(x => x.id === id);
  STATE.goals = STATE.goals.filter(x => x.id !== id);
  addAudit('Admin Goal Deleted', `[ADMIN] Deleted "${g?.title}"`);
  saveState(); closeModalDirect(); showToast('Goal deleted.', 'info'); renderAllGoals();
}

// ========== SHARED GOALS (ADMIN) ==========
function renderSharedGoals() {
  let html = `<div class="section-header">
    <div><div class="section-title">Shared / Departmental Goals</div><div style="font-size:12px;color:var(--text2)">Push KPIs to multiple employees. Recipients can only adjust weightage.</div></div>
    <button class="btn btn-primary" onclick="openSharedGoalModal()">＋ Push Shared Goal</button>
  </div>`;

  const shared = STATE.goals.filter(g => g.isShared);
  if (shared.length === 0) {
    html += `<div class="empty-state"><div class="empty-icon">🔗</div><div class="empty-title">No Shared Goals</div><div class="empty-msg">Push a departmental KPI to multiple employees at once.</div></div>`;
  } else {
    html += `<div class="goal-list">${shared.map(g => {
      const emp = getUser(g.userId);
      return `<div class="goal-card">
        <div class="goal-header">
          <div><div class="goal-title">${g.title} <span class="shared-badge">🔗 Shared</span></div>
          <div style="font-size:12px;color:var(--text2)">Assigned to: ${emp?.name}</div></div>
          <span class="badge badge-${g.status}">${g.status}</span>
        </div>
        <div class="goal-meta">
          <div class="goal-chip">🏷 <strong>${g.thrustArea}</strong></div>
          <div class="goal-chip">🎯 Target: <strong>${formatTarget(g)}</strong></div>
          <div class="goal-chip">⚖️ Weightage: <strong>${g.weightage}%</strong></div>
        </div>
      </div>`;
    }).join('')}</div>`;
  }

  document.getElementById('contentArea').innerHTML = html;
}

function openSharedGoalModal() {
  const employees = USERS.filter(u => u.role === 'employee');
  openModal('Push Shared Goal', 'Define the departmental KPI. Recipients can only adjust weightage.', `
    <div class="form-grid">
      <div class="form-group">
        <label class="form-label">Thrust Area *</label>
        <select class="form-control" id="sgThrust">
          ${THRUST_AREAS.map(t=>`<option>${t}</option>`).join('')}
        </select>
      </div>
      <div class="form-group">
        <label class="form-label">UoM *</label>
        <select class="form-control" id="sgUom">
          ${UOM_TYPES.map(u=>`<option>${u}</option>`).join('')}
        </select>
      </div>
      <div class="form-group full">
        <label class="form-label">Goal Title *</label>
        <input class="form-control" id="sgTitle" placeholder="e.g., Department Safety Score">
      </div>
      <div class="form-group">
        <label class="form-label">Target *</label>
        <input class="form-control" id="sgTarget" placeholder="Target value">
      </div>
      <div class="form-group">
        <label class="form-label">Default Weightage (%)</label>
        <input class="form-control" id="sgWeightage" type="number" value="20" min="10">
      </div>
      <div class="form-group full">
        <label class="form-label">Assign To *</label>
        <div style="display:flex;flex-wrap:wrap;gap:8px;padding:8px;background:var(--bg3);border-radius:var(--radius-sm)">
          ${employees.map(e => `<label style="display:flex;align-items:center;gap:6px;cursor:pointer;padding:4px 8px;background:var(--bg);border-radius:4px;font-size:13px">
            <input type="checkbox" id="assign_${e.id}" value="${e.id}"> ${e.name}
          </label>`).join('')}
        </div>
      </div>
    </div>
    <div style="display:flex;gap:10px;margin-top:20px;justify-content:flex-end">
      <button class="btn btn-secondary" onclick="closeModalDirect()">Cancel</button>
      <button class="btn btn-primary" onclick="pushSharedGoal()">🔗 Push to Selected Employees</button>
    </div>`);
}

function pushSharedGoal() {
  const title = document.getElementById('sgTitle').value.trim();
  const thrust = document.getElementById('sgThrust').value;
  const uom = document.getElementById('sgUom').value;
  const target = document.getElementById('sgTarget').value.trim();
  const weightage = parseFloat(document.getElementById('sgWeightage').value) || 20;
  const selected = USERS.filter(u => u.role === 'employee' && document.getElementById('assign_'+u.id)?.checked).map(u => u.id);

  if (!title || !target || selected.length === 0) { showToast('Fill all fields and select at least one employee.', 'error'); return; }

  selected.forEach(empId => {
    STATE.goals.push({
      id: 'sg' + Date.now() + empId, userId: empId, thrustArea: thrust, title, description: '',
      uom, target: parseFloat(target)||target, weightage, status: 'approved', locked: true,
      q1Achievement: null, q1Status: 'Not Started', q1Comment: '',
      q2Achievement: null, q2Status: 'Not Started', q2Comment: '',
      q3Achievement: null, q3Status: 'Not Started', q3Comment: '',
      q4Achievement: null, q4Status: 'Not Started', q4Comment: '',
      createdAt: new Date().toISOString().slice(0,10), sharedFrom: STATE.currentUser.id, isShared: true,
    });
    addNotification(empId, `A shared goal "${title}" has been assigned to you.`);
  });
  addAudit('Shared Goal Pushed', `Pushed "${title}" to ${selected.length} employees`);
  saveState();
  closeModalDirect();
  showToast(`Shared goal pushed to ${selected.length} employee(s)!`, 'success');
  renderSharedGoals();
}

// ========== CYCLE SCHEDULE ==========
function renderCycleSchedule() {
  let html = `
    <div class="section-title" style="margin-bottom:20px">Annual Goal Cycle</div>
    <div class="card">
      <div class="timeline">
        ${CYCLE_PHASES.map(p => `
          <div class="timeline-item">
            <div class="timeline-dot ${p.status}">${p.status==='done'?'✓':p.status==='active'?'●':'○'}</div>
            <div class="timeline-content">
              <div class="timeline-title">${p.label} <span style="font-size:12px;color:var(--text2)">— Opens ${p.window}</span></div>
              <div class="timeline-date">${p.desc}</div>
            </div>
          </div>`).join('')}
      </div>
    </div>`;
  document.getElementById('contentArea').innerHTML = html;
}

// ========== CYCLE MANAGEMENT (ADMIN) ==========
function renderCycleMgmt() {
  let html = `<div class="section-title" style="margin-bottom:20px">Cycle Management</div>
    <div class="card" style="margin-bottom:20px">
      <div class="card-title">Current Active Cycle</div>
      <div class="card-sub">Manage when each phase opens and closes</div>
      <div class="table-wrap"><table>
        <thead><tr><th>Phase</th><th>Window</th><th>Status</th><th>Action</th></tr></thead>
        <tbody>
          ${CYCLE_PHASES.map(p => `<tr>
            <td style="font-weight:600">${p.label}</td>
            <td style="color:var(--text2)">${p.window}</td>
            <td><span class="badge badge-${p.status==='done'?'approved':p.status==='active'?'ontrack':'draft'}">${p.status}</span></td>
            <td><button class="btn btn-secondary btn-sm" onclick="showToast('Phase management — configure in production deployment.','info')">Configure</button></td>
          </tr>`).join('')}
        </tbody>
      </table></div>
    </div>
    <div class="dash-grid">
      <div class="card">
        <div class="card-title">Goal Submission Stats</div>
        <div class="card-sub">Current cycle completion</div>
        ${USERS.filter(u=>u.role==='employee').map(emp => {
          const eg = STATE.goals.filter(g=>g.userId===emp.id);
          const locked = eg.filter(g=>g.locked).length;
          return `<div style="display:flex;align-items:center;justify-content:space-between;padding:10px 0;border-bottom:1px solid var(--border)">
            <span style="font-size:13px">${emp.name}</span>
            <div style="display:flex;gap:8px;align-items:center">
              <span style="font-size:12px;color:var(--text2)">${eg.length} goals</span>
              <span class="badge badge-${locked===eg.length&&eg.length>0?'approved':'pending'}">${locked}/${eg.length} locked</span>
            </div>
          </div>`;
        }).join('')}
      </div>
      <div class="card">
        <div class="card-title">Escalation Alerts</div>
        <div class="card-sub">Employees with incomplete submissions</div>
        ${USERS.filter(u=>u.role==='employee').map(emp => {
          const eg = STATE.goals.filter(g=>g.userId===emp.id);
          if (eg.length===0) return `<div style="padding:10px 0;border-bottom:1px solid var(--border);font-size:13px;display:flex;justify-content:space-between"><span>${emp.name}</span><span style="color:var(--danger);font-size:12px">⚠ No goals submitted</span></div>`;
          if (eg.some(g=>g.status==='pending')) return `<div style="padding:10px 0;border-bottom:1px solid var(--border);font-size:13px;display:flex;justify-content:space-between"><span>${emp.name}</span><span style="color:var(--warning);font-size:12px">⏳ Awaiting approval</span></div>`;
          return '';
        }).filter(Boolean).join('') || '<div style="color:var(--success);font-size:13px;padding:12px 0">✓ No escalations needed</div>'}
      </div>
    </div>`;
  document.getElementById('contentArea').innerHTML = html;
}

// ========== ANALYTICS (ADMIN) ==========
function renderAnalytics() {
  const employees = USERS.filter(u => u.role === 'employee');

  // Avg Q1 score per employee
  const empScores = employees.map(emp => {
    const goals = STATE.goals.filter(g => g.userId === emp.id && g.locked);
    if (goals.length === 0) return { name: emp.name, score: 0 };
    const scores = goals.map(g => computeScore(g, 'q1')).filter(s => s !== null);
    const avg = scores.length ? scores.reduce((a,b)=>a+b,0)/scores.length : 0;
    return { name: emp.name, score: Math.round(Math.min(avg, 100)), initials: emp.initials, avatar: emp.avatar };
  });

  // Goals by thrust area
  const thrustCounts = {};
  STATE.goals.forEach(g => { thrustCounts[g.thrustArea] = (thrustCounts[g.thrustArea]||0) + 1; });

  // Status distribution
  const statusCounts = { approved: 0, pending: 0, rework: 0, draft: 0 };
  STATE.goals.forEach(g => { statusCounts[g.status] = (statusCounts[g.status]||0) + 1; });

  let html = `<div class="stats-grid" style="margin-bottom:24px">
    <div class="stat-card green"><div class="stat-icon">✅</div><div class="stat-value">${statusCounts.approved}</div><div class="stat-label">Approved Goals</div></div>
    <div class="stat-card orange"><div class="stat-icon">⏳</div><div class="stat-value">${statusCounts.pending}</div><div class="stat-label">Pending Review</div></div>
    <div class="stat-card blue"><div class="stat-icon">📊</div><div class="stat-value">${STATE.goals.length}</div><div class="stat-label">Total Goals</div></div>
    <div class="stat-card purple"><div class="stat-icon">👥</div><div class="stat-value">${employees.length}</div><div class="stat-label">Employees</div></div>
  </div>
  <div class="dash-grid">
    <div class="card">
      <div class="card-title">Q1 Achievement Scores</div>
      <div class="card-sub">Average score per employee (tracking only)</div>
      <div class="chart-bar-wrap" style="margin-top:8px">
        ${empScores.map(e => `
          <div class="chart-bar-row">
            <div class="chart-bar-label">${e.name.split(' ')[0]}</div>
            <div class="chart-bar-track">
              <div class="chart-bar-fill" style="width:${e.score}%;background:${e.score>=80?'linear-gradient(90deg,var(--success),#34d399)':e.score>=50?'linear-gradient(90deg,var(--warning),#fbbf24)':'linear-gradient(90deg,var(--danger),#f87171)'}">
                ${e.score > 15 ? e.score+'%' : ''}
              </div>
            </div>
            <div class="chart-bar-count">${e.score}%</div>
          </div>`).join('')}
      </div>
    </div>
    <div class="card">
      <div class="card-title">Goal Distribution by Thrust Area</div>
      <div class="card-sub">Breakdown across all employees</div>
      <div class="chart-bar-wrap" style="margin-top:8px">
        ${Object.entries(thrustCounts).sort((a,b)=>b[1]-a[1]).map(([area, count], i) => {
          const colors = ['linear-gradient(90deg,#4f8ef7,#60a5fa)','linear-gradient(90deg,#7c3aed,#a78bfa)','linear-gradient(90deg,#06b6d4,#67e8f9)','linear-gradient(90deg,#10b981,#34d399)','linear-gradient(90deg,#f59e0b,#fcd34d)','linear-gradient(90deg,#ef4444,#f87171)'];
          return `<div class="chart-bar-row">
            <div class="chart-bar-label">${area.split(' ')[0]}</div>
            <div class="chart-bar-track">
              <div class="chart-bar-fill" style="width:${count/STATE.goals.length*100}%;background:${colors[i%colors.length]}">${count}</div>
            </div>
            <div class="chart-bar-count">${count}</div>
          </div>`;
        }).join('')}
      </div>
    </div>
  </div>
  <div class="card">
    <div class="card-title">Q1 Check-in Completion Heatmap</div>
    <div class="card-sub">Heat indicates completion level per employee</div>
    <div class="heatmap-grid" style="margin-top:16px">
      ${employees.map(emp => {
        const goals = STATE.goals.filter(g=>g.userId===emp.id&&g.locked);
        const done = goals.filter(g=>g.q1Status!=='Not Started').length;
        const pct = goals.length ? done/goals.length : 0;
        const level = pct >= 1 ? 4 : pct >= 0.75 ? 3 : pct >= 0.5 ? 2 : pct > 0 ? 1 : 0;
        return `<div class="heatmap-cell heat-${level}" title="${emp.name}: ${done}/${goals.length} goals updated">${emp.initials}</div>`;
      }).join('')}
    </div>
    <div style="display:flex;align-items:center;gap:16px;margin-top:12px;font-size:11px;color:var(--text2)">
      <span>Heat scale:</span>
      ${[0,1,2,3,4].map(l=>`<div style="display:flex;align-items:center;gap:4px"><div class="heatmap-cell heat-${l}" style="width:20px;height:20px;font-size:0"></div><span>${['None','1-25%','26-50%','51-75%','100%'][l]}</span></div>`).join('')}
    </div>
  </div>`;

  document.getElementById('contentArea').innerHTML = html;
}

// ========== REPORTS ==========
function renderReports() {
  const u = STATE.currentUser;
  const goals = u.role === 'manager' ? getTeamGoals(u.id) : getAllGoals();

  let html = `<div class="section-header">
    <div class="section-title">Achievement Report</div>
    <button class="btn btn-primary" onclick="exportCSV()">⬇ Export CSV</button>
  </div>
  <div class="card">
    <div class="card-sub" style="margin-bottom:16px">Planned Target vs. Actual Achievement — Q1 2025</div>
    <div class="table-wrap">
      <table>
        <thead><tr><th>Employee</th><th>Goal</th><th>Thrust Area</th><th>UoM</th><th>Weightage</th><th>Q1 Target</th><th>Q1 Actual</th><th>Q1 Status</th><th>Score</th></tr></thead>
        <tbody>
          ${goals.filter(g=>g.locked).map(g => {
            const emp = getUser(g.userId);
            const score = computeScore(g, 'q1');
            const pct = score !== null ? Math.round(score) : null;
            return `<tr>
              <td>${emp?.name}</td>
              <td style="font-weight:500;max-width:150px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${g.title}</td>
              <td>${g.thrustArea}</td>
              <td style="font-size:11px">${g.uom.split('(')[0].trim()}</td>
              <td>${g.weightage}%</td>
              <td>${formatTarget(g)}</td>
              <td style="font-weight:600">${g.q1Achievement !== null && g.q1Achievement !== '' ? g.q1Achievement : '—'}</td>
              <td><span class="badge badge-${g.q1Status.toLowerCase().replace(' ','')}">${g.q1Status}</span></td>
              <td>${pct !== null ? `<span class="score-pill score-${pct>=80?'high':pct>=50?'mid':'low'}">${pct}%</span>` : '—'}</td>
            </tr>`;
          }).join('')}
        </tbody>
      </table>
    </div>
  </div>`;
  document.getElementById('contentArea').innerHTML = html;
}

function exportCSV() {
  const goals = getAllGoals().filter(g => g.locked);
  const rows = [['Employee','Department','Goal','Thrust Area','UoM','Weightage','Target','Q1 Actual','Q1 Status','Q1 Score']];
  goals.forEach(g => {
    const emp = getUser(g.userId);
    const score = computeScore(g, 'q1');
    rows.push([emp?.name, emp?.department, g.title, g.thrustArea, g.uom.split('(')[0].trim(), g.weightage+'%', g.target, g.q1Achievement??'', g.q1Status, score!==null?Math.round(score)+'%':'']);
  });
  const csv = rows.map(r => r.map(c => `"${c}"`).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'AtomQuest_Q1_Achievement_Report.csv';
  a.click();
  showToast('Report exported!', 'success');
}

// ========== AUDIT LOG ==========
function renderAuditLog() {
  let html = `<div class="section-header"><div class="section-title">Audit Trail</div><div style="font-size:12px;color:var(--text2)">${STATE.auditLog.length} events recorded</div></div>
    <div class="card">
      <div class="audit-log">
        ${STATE.auditLog.length === 0
          ? `<div style="color:var(--text2);font-size:13px;text-align:center;padding:20px">No audit events yet.</div>`
          : STATE.auditLog.map(a => {
              const who = getUser(a.userId);
              const iconMap = { 'Goal Approved':'✅','Goal Returned':'↩','Goal Created':'➕','Goal Edited':'✏️','Goal Deleted':'🗑','Goal Submitted':'📤','Goals Submitted':'📤','Goals Bulk Approved':'✅','Goals Bulk Returned':'↩','Check-in Saved':'📊','Check-in Comment':'💬','Goal Unlocked':'🔓','Admin Goal Unlock':'🔓','Shared Goal Pushed':'🔗','Admin Goal Deleted':'🗑' };
              return `<div class="audit-entry">
                <div class="audit-icon">${iconMap[a.action]||'📝'}</div>
                <div class="audit-body">
                  <div class="audit-who">${who?.name||'System'} — <span style="color:var(--accent)">${a.action}</span></div>
                  <div class="audit-what">${a.detail}</div>
                </div>
                <div class="audit-when">${a.timestamp}</div>
              </div>`;
            }).join('')}
      </div>
    </div>`;
  document.getElementById('contentArea').innerHTML = html;
}

// ========== MODAL ==========
function openModal(title, sub, content) {
  document.getElementById('modalContent').innerHTML = `
    <div class="modal-title">${title}</div>
    <div class="modal-sub">${sub}</div>
    ${content}`;
  document.getElementById('modal').classList.add('open');
}
function closeModal(e) { if (e.target === document.getElementById('modal')) closeModalDirect(); }
function closeModalDirect() { document.getElementById('modal').classList.remove('open'); }

// ========== TOAST ==========
function showToast(msg, type = 'info') {
  const t = document.getElementById('toast');
  t.textContent = msg; t.className = 'toast show ' + type;
  setTimeout(() => t.classList.remove('show'), 3000);
}
