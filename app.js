const statuses = [
  { id: 'saved', label: '想投 / 收藏', color: 'var(--blue)' },
  { id: 'applied', label: '已投递', color: 'var(--accent)' },
  { id: 'test', label: '笔试', color: 'var(--amber)' },
  { id: 'interview', label: '面试', color: 'var(--purple)' },
  { id: 'offer', label: 'Offer', color: 'var(--green)' },
  { id: 'rejected', label: '已拒绝', color: 'var(--red)' },
];
const seedApplications = [
  { id: 1, company: '小红书', role: '产品经理（校招）', location: '上海', source: '内推', date: '2026-08-12', nextDate: '2026-08-25', status: 'applied', notes: '关注社区与内容生态方向' },
  { id: 2, company: '字节跳动', role: '用户产品经理', location: '北京', source: '牛客', date: '2026-08-09', nextDate: '2026-08-22', status: 'test', notes: '笔试：8/22 晚 7:00' },
  { id: 3, company: '腾讯', role: '产品策划（技术）', location: '深圳', source: '官网', date: '2026-08-03', nextDate: '2026-08-28', status: 'interview', notes: '一面已完成，等待二面' },
  { id: 4, company: '理想汽车', role: '用户增长实习生', location: '北京', source: 'BOSS直聘', date: '2026-07-29', nextDate: '', status: 'saved', notes: '' },
  { id: 5, company: '美团', role: '商业分析（校招）', location: '北京', source: '官网', date: '2026-07-18', nextDate: '', status: 'rejected', notes: '记录一次完整面试复盘' },
  { id: 6, company: '米哈游', role: '游戏产品运营', location: '上海', source: '内推', date: '2026-07-16', nextDate: '2026-08-30', status: 'offer', notes: '薪资待确认' },
];
const seedTodos = [
  { id: 201, title: '把网站信息补充到简历项目经历', type: '简历', priority: 'high', dueDate: '2026-08-26', done: false },
  { id: 202, title: '整理电商项目作品集并导出 PDF', type: '作品集', priority: 'medium', dueDate: '2026-08-30', done: false },
  { id: 203, title: '收集 10 个目标公司的校招截止时间', type: '信息收集', priority: 'medium', dueDate: '2026-09-05', done: false },
];
const $ = (selector) => document.querySelector(selector);
const esc = (value) => String(value || '').replace(/[&<>"']/g, (match) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' }[match]));
const todayISO = () => { const date = new Date(); return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`; };
const formatDate = (value, options = { month: 'numeric', day: 'numeric' }) => value ? new Date(`${value}T00:00:00`).toLocaleDateString('zh-CN', options) : '未设置';
const dateDiff = (value) => Math.round((new Date(`${value}T00:00:00`) - new Date(`${todayISO()}T00:00:00`)) / 86400000);
const statusBy = (id) => statuses.find((status) => status.id === id) || statuses[0];
const priorityLabel = { high: '高', medium: '中', low: '低' };
const priorityClass = { high: 'priority-high', medium: 'priority-medium', low: 'priority-low' };

let applications = JSON.parse(localStorage.getItem('autumn-applications') || 'null') || seedApplications;
let todos = JSON.parse(localStorage.getItem('autumn-todos') || 'null') || seedTodos;
let activeView = 'board';
let listMode = false;
let todoFilter = 'pending';
let reminderDays = Number(localStorage.getItem('autumn-reminder-days') || 3);

function persist() {
  localStorage.setItem('autumn-applications', JSON.stringify(applications));
  localStorage.setItem('autumn-todos', JSON.stringify(todos));
  localStorage.setItem('autumn-reminder-days', String(reminderDays));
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
  $('#reminderDays').value = String(reminderDays);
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

function todoDueInfo(todo) {
  if (!todo.dueDate || todo.done) return { kind: 'normal', label: todo.dueDate ? `截止 ${formatDate(todo.dueDate)}` : '未设置截止日期' };
  const diff = dateDiff(todo.dueDate);
  if (diff < 0) return { kind: 'overdue', label: `已逾期 ${Math.abs(diff)} 天` };
  if (diff === 0) return { kind: 'due-today', label: '今天到期' };
  if (diff <= reminderDays) return { kind: 'due-soon', label: `${diff} 天后到期` };
  return { kind: 'normal', label: `截止 ${formatDate(todo.dueDate)}` };
}

function renderTodoReminder() {
  const urgent = todos.filter((todo) => !todo.done && todo.dueDate && dateDiff(todo.dueDate) <= reminderDays);
  const overdue = urgent.filter((todo) => dateDiff(todo.dueDate) < 0);
  if (!urgent.length) { $('#todoReminder').innerHTML = ''; return; }
  const names = urgent.slice(0, 3).map((todo) => `“${esc(todo.title)}”`).join('、');
  const suffix = urgent.length > 3 ? ` 等 ${urgent.length} 项任务` : '';
  $('#todoReminder').innerHTML = `<div class="todo-reminder ${overdue.length ? 'is-overdue' : ''}"><strong>${overdue.length ? '有任务已经超过截止日期' : `提醒：${reminderDays} 天内有任务到期`}</strong><p>${names}${suffix}。${overdue.length ? '请优先处理逾期任务。' : '建议提前安排时间完成。'}</p></div>`;
}

function renderTodos() {
  let rows = [...todos];
  if (todoFilter === 'pending') rows = rows.filter((todo) => !todo.done);
  if (todoFilter === 'done') rows = rows.filter((todo) => todo.done);
  rows.sort((a, b) => Number(a.done) - Number(b.done) || (a.dueDate || '9999').localeCompare(b.dueDate || '9999'));
  $('#todoMeta').textContent = `${rows.length} 条任务 · ${todos.filter((todo) => !todo.done).length} 条未完成`;
  renderTodoReminder();
  $('#todoList').innerHTML = rows.length ? rows.map((todo) => { const due = todoDueInfo(todo); return `<article class="todo-card ${todo.done ? 'is-done' : ''}"><button class="check-btn ${todo.done ? 'checked' : ''}" aria-label="${todo.done ? '标记未完成' : '标记完成'}" data-toggle-todo="${todo.id}">${todo.done ? '✓' : ''}</button><div class="todo-main"><div class="todo-title">${esc(todo.title)}</div><div class="todo-meta"><span class="todo-type">${esc(todo.type)}</span><span class="${priorityClass[todo.priority]}">${priorityLabel[todo.priority]}优先级</span><span class="due-badge ${due.kind}">${due.label}</span></div></div><button class="delete-btn" aria-label="删除 Todo" data-delete-todo="${todo.id}">×</button></article>`; }).join('') : '<div class="empty-state">没有符合条件的任务。</div>';
}

function render() { renderSummary(); renderBoard(); renderTodos(); }

function setView(view) {
  activeView = view;
  document.querySelectorAll('.nav-item').forEach((button) => button.classList.toggle('active', button.dataset.view === view));
  $('#boardView').classList.toggle('hidden', view !== 'board');
  $('#todosView').classList.toggle('hidden', view !== 'todos');
  $('#boardToolbar').classList.toggle('hidden', view !== 'board');
  const isTodos = view === 'todos';
  $('#pageTitle').textContent = isTodos ? 'Todo 清单' : '投递看板';
  $('#pageSubtitle').textContent = isTodos ? '把求职准备拆成一个个可完成的动作。' : '把每一次机会，推进到下一步。';
  $('#openModal').innerHTML = isTodos ? '<span>＋</span> 新增 Todo' : '<span>＋</span> 新增投递';
}

function openModal(selector) { $(selector).classList.remove('hidden'); }
function closeModal(selector) { $(selector).classList.add('hidden'); }
function openApplicationModal() { $('#applicationForm').reset(); $('#applicationForm [name=date]').value = todayISO(); $('#formStatus').value = 'applied'; openModal('#modalBackdrop'); setTimeout(() => $('#applicationForm [name=company]').focus(), 0); }
function openTodoModal() { $('#todoForm').reset(); $('#todoForm [name=dueDate]').value = todayISO(); $('#todoForm [name=priority]').value = 'medium'; openModal('#todoModalBackdrop'); setTimeout(() => $('#todoForm [name=title]').focus(), 0); }

document.addEventListener('click', (event) => {
  const nav = event.target.closest('.nav-item');
  if (nav) setView(nav.dataset.view);
  if (event.target.closest('#openModal')) activeView === 'todos' ? openTodoModal() : openApplicationModal();
  if (event.target.closest('#openTodoModal')) openTodoModal();
  if (event.target.closest('#closeModal') || event.target.closest('#cancelModal') || event.target === $('#modalBackdrop')) closeModal('#modalBackdrop');
  if (event.target.closest('[data-close-todo]') || event.target.closest('[data-cancel-todo]') || event.target === $('#todoModalBackdrop')) closeModal('#todoModalBackdrop');
  const todoFilterButton = event.target.closest('[data-todo-filter]');
  if (todoFilterButton) { todoFilter = todoFilterButton.dataset.todoFilter; document.querySelectorAll('.todo-filter').forEach((button) => button.classList.toggle('active', button === todoFilterButton)); renderTodos(); }
  const applicationToDelete = event.target.closest('[data-delete-application]');
  if (applicationToDelete) { applications = applications.filter((application) => application.id !== Number(applicationToDelete.dataset.deleteApplication)); persist(); }
  const todoToDelete = event.target.closest('[data-delete-todo]');
  if (todoToDelete) { todos = todos.filter((todo) => todo.id !== Number(todoToDelete.dataset.deleteTodo)); persist(); }
  const todoToToggle = event.target.closest('[data-toggle-todo]');
  if (todoToToggle) { const todo = todos.find((item) => item.id === Number(todoToToggle.dataset.toggleTodo)); if (todo) todo.done = !todo.done; persist(); }
});

document.addEventListener('change', (event) => {
  if (event.target.matches('[data-application-status]')) { const application = applications.find((item) => item.id === Number(event.target.dataset.applicationStatus)); if (application) application.status = event.target.value; persist(); }
  if (event.target.matches('#reminderDays')) { reminderDays = Number(event.target.value); persist(); }
});

$('#applicationForm').addEventListener('submit', (event) => { event.preventDefault(); const data = new FormData(event.target); applications.unshift({ id: Date.now(), company: data.get('company'), role: data.get('role'), location: data.get('location'), source: data.get('source'), date: data.get('date'), nextDate: data.get('nextDate'), status: data.get('status'), notes: data.get('notes') }); refreshSourceFilter(); persist(); closeModal('#modalBackdrop'); });
$('#todoForm').addEventListener('submit', (event) => { event.preventDefault(); const data = new FormData(event.target); todos.unshift({ id: Date.now(), title: data.get('title'), type: data.get('type'), priority: data.get('priority'), dueDate: data.get('dueDate'), done: false }); persist(); closeModal('#todoModalBackdrop'); });
['searchInput', 'statusFilter', 'sourceFilter'].forEach((id) => $(`#${id}`).addEventListener(id === 'searchInput' ? 'input' : 'change', renderBoard));
$('#clearFilters').addEventListener('click', () => { $('#searchInput').value = ''; $('#statusFilter').value = 'all'; $('#sourceFilter').value = 'all'; renderBoard(); });
$('#listSwitch').addEventListener('click', () => { listMode = !listMode; $('#listSwitch').classList.toggle('active', listMode); document.querySelector('.switch-btn').classList.toggle('active', !listMode); renderBoard(); });

initFilters();
setView('board');
render();
