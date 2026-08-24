const statuses = [
  { id: 'saved', label: '想投 / 收藏', color: 'var(--blue)' },
  { id: 'applied', label: '已投递', color: 'var(--accent)' },
  { id: 'test', label: '笔试', color: 'var(--amber)' },
  { id: 'interview', label: '面试', color: 'var(--purple)' },
  { id: 'offer', label: 'Offer', color: 'var(--green)' },
  { id: 'rejected', label: '已拒绝', color: 'var(--red)' },
];
const todayISO = () => { const date = new Date(); return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`; };
const seedApplications = [
  { id: 1, company: '小红书', role: '产品经理（校招）', location: '上海', source: '内推', date: '2026-08-12', nextDate: '2026-08-25', status: 'applied', notes: '关注社区与内容生态方向' },
  { id: 2, company: '字节跳动', role: '用户产品经理', location: '北京', source: '牛客', date: '2026-08-09', nextDate: '2026-08-22', status: 'test', notes: '笔试：8/22 晚 7:00' },
  { id: 3, company: '腾讯', role: '产品策划（技术）', location: '深圳', source: '官网', date: '2026-08-03', nextDate: '2026-08-28', status: 'interview', notes: '一面已完成，等待二面' },
  { id: 4, company: '理想汽车', role: '用户增长实习生', location: '北京', source: 'BOSS直聘', date: '2026-07-29', nextDate: '', status: 'saved', notes: '' },
  { id: 5, company: '美团', role: '商业分析（校招）', location: '北京', source: '官网', date: '2026-07-18', nextDate: '', status: 'rejected', notes: '记录一次完整面试复盘' },
  { id: 6, company: '米哈游', role: '游戏产品运营', location: '上海', source: '内推', date: '2026-07-16', nextDate: '2026-08-30', status: 'offer', notes: '薪资待确认' },
];
const seedPlans = [
  { id: 101, date: todayISO(), company: '阿里巴巴', role: '商业产品经理（校招）', status: 'saved', note: '官网 18:00 前提交', done: false },
  { id: 102, date: todayISO(), company: '网易', role: '游戏产品策划', status: 'saved', note: '准备岗位相关作品集链接', done: false },
  { id: 103, date: '2026-08-19', company: '京东', role: '用户运营（秋招）', status: 'saved', note: '先确认岗位要求', done: false },
];
const seedTodos = [
  { id: 201, title: '把网站信息补充到简历项目经历', type: '简历', priority: 'high', dueDate: todayISO(), done: false },
  { id: 202, title: '整理电商项目作品集并导出 PDF', type: '作品集', priority: 'medium', dueDate: '2026-08-20', done: false },
  { id: 203, title: '收集 10 个目标公司的校招截止时间', type: '信息收集', priority: 'medium', dueDate: '2026-08-21', done: false },
];

const $ = (selector) => document.querySelector(selector);
const esc = (value) => String(value || '').replace(/[&<>"']/g, (match) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' }[match]));
const formatDate = (value, options = { month: 'numeric', day: 'numeric' }) => value ? new Date(`${value}T00:00:00`).toLocaleDateString('zh-CN', options) : '未设置';
const statusBy = (id) => statuses.find((status) => status.id === id) || statuses[0];
const priorityLabel = { high: '高', medium: '中', low: '低' };
const priorityClass = { high: 'priority-high', medium: 'priority-medium', low: 'priority-low' };

let applications = JSON.parse(localStorage.getItem('autumn-applications') || 'null') || seedApplications;
let plans = JSON.parse(localStorage.getItem('autumn-plans') || 'null') || seedPlans;
let todos = JSON.parse(localStorage.getItem('autumn-todos') || 'null') || seedTodos;
let activeView = 'board';
let listMode = false;
let planFilter = 'today';
let todoFilter = 'pending';

function persist() {
  localStorage.setItem('autumn-applications', JSON.stringify(applications));
  localStorage.setItem('autumn-plans', JSON.stringify(plans));
  localStorage.setItem('autumn-todos', JSON.stringify(todos));
  render();
}

function filteredApplications() {
  const query = $('#searchInput').value.trim().toLowerCase();
  const status = $('#statusFilter').value;
  const source = $('#sourceFilter').value;
  return applications.filter((application) => (!query || `${application.company} ${application.role}`.toLowerCase().includes(query)) && (status === 'all' || application.status === status) && (source === 'all' || application.source === source));
}

function initFilters() {
  statuses.forEach((status) => $('#statusFilter').insertAdjacentHTML('beforeend', `<option value="${status.id}">${status.label}</option>`));
  statuses.forEach((status) => $('#formStatus').insertAdjacentHTML('beforeend', `<option value="${status.id}">${status.label}</option>`));
  refreshSourceFilter();
}

function refreshSourceFilter() {
  const current = $('#sourceFilter').value;
  $('#sourceFilter').innerHTML = '<option value="all">全部来源</option>';
  [...new Set(applications.map((application) => application.source).filter(Boolean))].forEach((source) => $('#sourceFilter').insertAdjacentHTML('beforeend', `<option value="${esc(source)}">${esc(source)}</option>`));
  $('#sourceFilter').value = [...$('#sourceFilter').options].some((option) => option.value === current) ? current : 'all';
}

function renderSummary() {
  const total = applications.length;
  const active = applications.filter((application) => !['rejected', 'offer'].includes(application.status)).length;
  const interviews = applications.filter((application) => application.status === 'interview').length;
  const offers = applications.filter((application) => application.status === 'offer').length;
  $('#summaryGrid').innerHTML = [['总投递', total, '记录中的全部机会'], ['进行中', active, '还在推进的机会'], ['面试中', interviews, '准备好下一轮'], ['Offer', offers, '离目标更近一步']].map((item) => `<div class="summary-card"><div class="summary-label">${item[0]}</div><div class="summary-value">${item[1]}</div><div class="summary-trend">${item[2]}</div></div>`).join('');
  $('#followupCount').textContent = applications.filter((application) => application.nextDate).length;
  $('#planCount').textContent = plans.filter((plan) => !plan.done).length;
  $('#todoCount').textContent = todos.filter((todo) => !todo.done).length;
}

function applicationCard(application) {
  return `<article class="job-card"><div class="company-row"><div class="company-logo">${esc(application.company.slice(0, 1))}</div><div class="company-name">${esc(application.company)}</div></div><div class="role">${esc(application.role)}</div><div class="meta-line"><span>${esc(application.location || '地点未填')}</span><span>${application.date ? formatDate(application.date) : '未填日期'}</span></div>${application.source ? `<div class="meta-line"><span>${esc(application.source)}</span>${application.nextDate ? `<span>跟进 ${formatDate(application.nextDate)}</span>` : ''}</div>` : ''}${application.notes ? `<div class="note">${esc(application.notes)}</div>` : ''}<div class="card-footer"><select aria-label="更新${esc(application.company)}进度" data-application-status="${application.id}">${statuses.map((status) => `<option value="${status.id}" ${status.id === application.status ? 'selected' : ''}>${status.label}</option>`).join('')}</select><button class="delete-btn" aria-label="删除${esc(application.company)}" data-delete-application="${application.id}">×</button></div></article>`;
}

function renderBoard() {
  const items = filteredApplications();
  $('#boardMeta').textContent = `${items.length} 条记录 · 最后更新刚刚`;
  if (listMode) {
    $('#board').innerHTML = `<div class="list-mode">${items.length ? items.map(applicationCard).join('') : '<div class="empty-state">没有匹配的投递记录</div>'}</div>`;
    return;
  }
  $('#board').innerHTML = statuses.map((status) => {
    const rows = items.filter((application) => application.status === status.id);
    return `<div class="column"><div class="column-head"><div class="column-title" style="color:${status.color}">${status.label}</div><span class="column-count">${rows.length}</span></div>${rows.length ? rows.map(applicationCard).join('') : '<div class="empty-column">暂无记录</div>'}</div>`;
  }).join('');
}

function renderPlans() {
  const today = todayISO();
  let rows = [...plans];
  if (planFilter === 'today') rows = rows.filter((plan) => plan.date === today);
  if (planFilter === 'upcoming') rows = rows.filter((plan) => plan.date > today);
  rows.sort((a, b) => Number(a.done) - Number(b.done) || a.date.localeCompare(b.date));
  $('#planMeta').textContent = `${rows.length} 条计划 · ${plans.filter((plan) => !plan.done && plan.date === today).length} 条今日待完成`;
  $('#planList').innerHTML = rows.length ? rows.map((plan) => `<article class="plan-card ${plan.done ? 'is-done' : ''}"><button class="check-btn ${plan.done ? 'checked' : ''}" aria-label="${plan.done ? '标记未完成' : '标记完成'}" data-toggle-plan="${plan.id}">${plan.done ? '✓' : ''}</button><div class="plan-main"><div class="plan-topline"><strong>${esc(plan.company)}</strong><span class="plan-date">${formatDate(plan.date, { month: 'long', day: 'numeric' })}</span></div><div class="plan-role">${esc(plan.role)}</div>${plan.note ? `<div class="plan-note">${esc(plan.note)}</div>` : ''}</div><span class="status-dot" style="background:${statusBy(plan.status).color}" title="${statusBy(plan.status).label}"></span><button class="delete-btn" aria-label="删除计划" data-delete-plan="${plan.id}">×</button></article>`).join('') : '<div class="empty-state">这个筛选下还没有计划，先添加一家目标公司吧。</div>';
}

function renderTodos() {
  let rows = [...todos];
  if (todoFilter === 'pending') rows = rows.filter((todo) => !todo.done);
  if (todoFilter === 'done') rows = rows.filter((todo) => todo.done);
  rows.sort((a, b) => Number(a.done) - Number(b.done) || (a.dueDate || '9999').localeCompare(b.dueDate || '9999'));
  $('#todoMeta').textContent = `${rows.length} 条任务 · ${todos.filter((todo) => !todo.done).length} 条未完成`;
  $('#todoList').innerHTML = rows.length ? rows.map((todo) => `<article class="todo-card ${todo.done ? 'is-done' : ''}"><button class="check-btn ${todo.done ? 'checked' : ''}" aria-label="${todo.done ? '标记未完成' : '标记完成'}" data-toggle-todo="${todo.id}">${todo.done ? '✓' : ''}</button><div class="todo-main"><div class="todo-title">${esc(todo.title)}</div><div class="todo-meta"><span class="todo-type">${esc(todo.type)}</span><span class="${priorityClass[todo.priority]}">${priorityLabel[todo.priority]}优先级</span>${todo.dueDate ? `<span>截止 ${formatDate(todo.dueDate)}</span>` : '<span>未设置截止日期</span>'}</div></div><button class="delete-btn" aria-label="删除 Todo" data-delete-todo="${todo.id}">×</button></article>`).join('') : '<div class="empty-state">没有符合条件的任务。</div>';
}

function renderFollowup() {
  const rows = applications.filter((application) => application.nextDate).sort((a, b) => a.nextDate.localeCompare(b.nextDate));
  $('#followupList').innerHTML = rows.length ? rows.map((application) => `<div class="followup-card"><div><h3>${esc(application.company)} · ${esc(application.role)}</h3><p>${esc(application.notes || '为这条机会安排下一步')} · ${statusBy(application.status).label}</p></div><div class="date-chip">${formatDate(application.nextDate, { month: 'long', day: 'numeric' })}</div></div>`).join('') : '<div class="empty-state">还没有设置下一步日期，新增投递时补充即可。</div>';
}

function renderInsights() {
  const total = applications.length || 1;
  $('#insightsLayout').innerHTML = `<div class="insight-card"><h3>各阶段分布</h3>${statuses.map((status) => { const count = applications.filter((application) => application.status === status.id).length; return `<div class="bar-row"><span>${status.label}</span><div class="bar"><i style="width:${Math.max(count / total * 100, count ? 8 : 0)}%;background:${status.color}"></i></div><strong>${count}</strong></div>`; }).join('')}</div><div class="insight-card"><h3>投递来源</h3>${[...new Set(applications.map((application) => application.source))].map((source) => { const count = applications.filter((application) => application.source === source).length; return `<div class="bar-row"><span>${esc(source)}</span><div class="bar"><i style="width:${count / total * 100}%"></i></div><strong>${count}</strong></div>`; }).join('')}</div>`;
}

function render() {
  renderSummary();
  renderBoard();
  renderPlans();
  renderTodos();
  renderFollowup();
  renderInsights();
}

function setView(view) {
  activeView = view;
  document.querySelectorAll('.nav-item').forEach((button) => button.classList.toggle('active', button.dataset.view === view));
  ['board', 'plan', 'todos', 'followup', 'insights'].forEach((name) => $(`#${name}View`).classList.toggle('hidden', name !== view));
  const copy = { board: ['投递看板', '把每一次机会，推进到下一步。'], plan: ['今日计划', '先安排今天要推进的公司与岗位。'], todos: ['Todo 清单', '把求职准备拆成一个个可完成的动作。'], followup: ['待跟进', '今天先处理最接近截止日期的几件事。'], insights: ['数据概览', '看看这轮秋招的投入与反馈。'] }[view];
  $('#pageTitle').textContent = copy[0];
  $('#pageSubtitle').textContent = copy[1];
}

function openModal(id) { $(id).classList.remove('hidden'); }
function closeModal(id) { $(id).classList.add('hidden'); }
function openApplicationModal() { $('#applicationForm').reset(); $('#applicationForm [name=date]').value = todayISO(); $('#formStatus').value = 'applied'; openModal('#modalBackdrop'); setTimeout(() => $('#applicationForm [name=company]').focus(), 0); }
function openPlanModal() { $('#planForm').reset(); $('#planForm [name=date]').value = todayISO(); openModal('#planModalBackdrop'); setTimeout(() => $('#planForm [name=company]').focus(), 0); }
function openTodoModal() { $('#todoForm').reset(); $('#todoForm [name=dueDate]').value = todayISO(); $('#todoForm [name=priority]').value = 'medium'; openModal('#todoModalBackdrop'); setTimeout(() => $('#todoForm [name=title]').focus(), 0); }

document.addEventListener('click', (event) => {
  const nav = event.target.closest('.nav-item');
  if (nav) setView(nav.dataset.view);
  if (event.target.closest('#openModal')) openApplicationModal();
  if (event.target.closest('#openPlanModal')) openPlanModal();
  if (event.target.closest('#openTodoModal')) openTodoModal();
  if (event.target.closest('#closeModal') || event.target.closest('#cancelModal') || event.target === $('#modalBackdrop')) closeModal('#modalBackdrop');
  if (event.target.closest('[data-close-plan]') || event.target.closest('[data-cancel-plan]') || event.target === $('#planModalBackdrop')) closeModal('#planModalBackdrop');
  if (event.target.closest('[data-close-todo]') || event.target.closest('[data-cancel-todo]') || event.target === $('#todoModalBackdrop')) closeModal('#todoModalBackdrop');
  const planFilterButton = event.target.closest('[data-plan-filter]');
  if (planFilterButton) { planFilter = planFilterButton.dataset.planFilter; document.querySelectorAll('.plan-date-tab').forEach((button) => button.classList.toggle('active', button === planFilterButton)); renderPlans(); }
  const todoFilterButton = event.target.closest('[data-todo-filter]');
  if (todoFilterButton) { todoFilter = todoFilterButton.dataset.todoFilter; document.querySelectorAll('.todo-filter').forEach((button) => button.classList.toggle('active', button === todoFilterButton)); renderTodos(); }
  const applicationToDelete = event.target.closest('[data-delete-application]');
  if (applicationToDelete) { applications = applications.filter((application) => application.id !== Number(applicationToDelete.dataset.deleteApplication)); persist(); }
  const planToDelete = event.target.closest('[data-delete-plan]');
  if (planToDelete) { plans = plans.filter((plan) => plan.id !== Number(planToDelete.dataset.deletePlan)); persist(); }
  const todoToDelete = event.target.closest('[data-delete-todo]');
  if (todoToDelete) { todos = todos.filter((todo) => todo.id !== Number(todoToDelete.dataset.deleteTodo)); persist(); }
  const planToToggle = event.target.closest('[data-toggle-plan]');
  if (planToToggle) { const plan = plans.find((item) => item.id === Number(planToToggle.dataset.togglePlan)); if (plan) plan.done = !plan.done; persist(); }
  const todoToToggle = event.target.closest('[data-toggle-todo]');
  if (todoToToggle) { const todo = todos.find((item) => item.id === Number(todoToToggle.dataset.toggleTodo)); if (todo) todo.done = !todo.done; persist(); }
});

document.addEventListener('change', (event) => {
  if (event.target.matches('[data-application-status]')) { const application = applications.find((item) => item.id === Number(event.target.dataset.applicationStatus)); if (application) application.status = event.target.value; persist(); }
});

$('#applicationForm').addEventListener('submit', (event) => {
  event.preventDefault();
  const data = new FormData(event.target);
  applications.unshift({ id: Date.now(), company: data.get('company'), role: data.get('role'), location: data.get('location'), source: data.get('source'), date: data.get('date'), nextDate: data.get('nextDate'), status: data.get('status'), notes: data.get('notes') });
  refreshSourceFilter();
  persist();
  closeModal('#modalBackdrop');
});

$('#planForm').addEventListener('submit', (event) => {
  event.preventDefault();
  const data = new FormData(event.target);
  plans.unshift({ id: Date.now(), date: data.get('date'), company: data.get('company'), role: data.get('role'), status: data.get('status'), note: data.get('note'), done: false });
  persist();
  closeModal('#planModalBackdrop');
});

$('#todoForm').addEventListener('submit', (event) => {
  event.preventDefault();
  const data = new FormData(event.target);
  todos.unshift({ id: Date.now(), title: data.get('title'), type: data.get('type'), priority: data.get('priority'), dueDate: data.get('dueDate'), done: false });
  persist();
  closeModal('#todoModalBackdrop');
});

['searchInput', 'statusFilter', 'sourceFilter'].forEach((id) => $(`#${id}`).addEventListener(id === 'searchInput' ? 'input' : 'change', renderBoard));
$('#clearFilters').addEventListener('click', () => { $('#searchInput').value = ''; $('#statusFilter').value = 'all'; $('#sourceFilter').value = 'all'; renderBoard(); });
$('#listSwitch').addEventListener('click', () => { listMode = !listMode; $('#listSwitch').classList.toggle('active', listMode); document.querySelector('.switch-btn').classList.toggle('active', !listMode); renderBoard(); });

initFilters();
setView('board');
render();
