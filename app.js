const STORAGE_KEY = 'todo.tasks.v1';
let state = { tasks: [], filter: 'all' };

// DOM refs
const form = document.getElementById('todo-form');
const input = document.getElementById('todo-input');
const list = document.getElementById('todo-list');
const countEl = document.getElementById('count');
const filters = document.getElementById('filters');
const clearBtn = document.getElementById('clear-completed');

// Persistence
function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    state.tasks = raw ? JSON.parse(raw) : [];
  } catch (e) {
    state.tasks = [];
  }
}
function save() { localStorage.setItem(STORAGE_KEY, JSON.stringify(state.tasks)); }

// Helpers
function createTask(title){
  return { id: Date.now().toString(), title: title.trim(), completed: false };
}

function addTask(title){
  if (!title || !title.trim()) return;
  state.tasks.unshift(createTask(title));
  save(); render();
}

function updateTask(id, updates){
  const i = state.tasks.findIndex(t=>t.id===id);
  if (i===-1) return;
  state.tasks[i] = { ...state.tasks[i], ...updates };
  save(); render();
}

function deleteTask(id){
  state.tasks = state.tasks.filter(t=>t.id!==id);
  save(); render();
}

function clearCompleted(){
  state.tasks = state.tasks.filter(t => !t.completed);
  save(); render();
}

function filteredTasks(){
  if (state.filter === 'active') return state.tasks.filter(t => !t.completed);
  if (state.filter === 'completed') return state.tasks.filter(t => t.completed);
  return state.tasks;
}

// Rendering
function render(){
  list.innerHTML = '';
  const tasks = filteredTasks();
  for (const t of tasks){
    const li = document.createElement('li');
    li.className = 'todo-item' + (t.completed ? ' completed' : '');
    li.dataset.id = t.id;

    const cb = document.createElement('input');
    cb.type = 'checkbox';
    cb.className = 'checkbox';
    cb.checked = t.completed;
    cb.dataset.action = 'toggle';

    const label = document.createElement('span');
    label.className = 'label';
    label.textContent = t.title;
    label.title = 'Double-click to edit';
    label.dataset.action = 'edit';

    const del = document.createElement('button');
    del.className = 'btn delete';
    del.textContent = 'Delete';
    del.dataset.action = 'delete';

    li.appendChild(cb);
    li.appendChild(label);
    li.appendChild(del);

    list.appendChild(li);
  }
  updateCount();
  highlightFilterButtons();
}

function updateCount(){
  const left = state.tasks.filter(t=>!t.completed).length;
  countEl.textContent = `${left} item${left!==1?'s':''} left`;
}

function highlightFilterButtons(){
  document.querySelectorAll('.filter').forEach(b=>{
    b.classList.toggle('active', b.dataset.filter === state.filter);
  });
}

// Event handling (delegated)
form.addEventListener('submit', e=>{
  e.preventDefault();
  addTask(input.value);
  input.value = '';
});

list.addEventListener('click', e=>{
  const action = e.target.dataset.action;
  const li = e.target.closest('li');
  if (!li) return;
  const id = li.dataset.id;
  if (action === 'toggle'){
    updateTask(id, { completed: e.target.checked });
  } else if (action === 'delete'){
    deleteTask(id);
  }
});

// Edit on double-click
list.addEventListener('dblclick', e=>{
  const label = e.target.closest('.label');
  if (!label) return;
  const li = label.closest('li');
  const id = li.dataset.id;
  const old = label.textContent;

  const inputEdit = document.createElement('input');
  inputEdit.type = 'text';
  inputEdit.className = 'edit-input';
  inputEdit.value = old;

  li.replaceChild(inputEdit, label);
  inputEdit.focus();
  inputEdit.setSelectionRange(0, inputEdit.value.length);

  function commit(){
    const v = inputEdit.value.trim();
    if (!v) deleteTask(id);
    else updateTask(id, { title: v });
  }
  function cancel(){ render(); }

  inputEdit.addEventListener('blur', commit, { once: true });
  inputEdit.addEventListener('keydown', ev=>{
    if (ev.key === 'Enter') inputEdit.blur();
    if (ev.key === 'Escape') cancel();
  });
});

// Filters
filters.addEventListener('click', e=>{
  const b = e.target.closest('.filter');
  if (!b) return;
  state.filter = b.dataset.filter;
  render();
});

clearBtn.addEventListener('click', ()=>{
  clearCompleted();
});

// Init
load(); render();

// Expose for debugging (optional)
window.__todo = { state, addTask, updateTask, deleteTask };
