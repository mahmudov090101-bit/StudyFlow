const STORAGE_KEY = "studyflow-tasks-v1";

const taskForm = document.querySelector("#taskForm");
const taskInput = document.querySelector("#taskInput");
const categoryInput = document.querySelector("#categoryInput");
const taskList = document.querySelector("#taskList");
const emptyState = document.querySelector("#emptyState");
const taskCount = document.querySelector("#taskCount");
const progressText = document.querySelector("#progressText");
const progressFill = document.querySelector("#progressFill");
const progressHint = document.querySelector("#progressHint");
const filters = document.querySelectorAll(".filter");

let tasks = loadTasks();
let currentFilter = "all";

function loadTasks() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(saved) ? saved.filter(task =>
      task && typeof task.id === "string" &&
      typeof task.title === "string" &&
      typeof task.done === "boolean"
    ) : [];
  } catch {
    return [];
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function createTask(title, category) {
  return {
    id: crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`,
    title: title.trim(),
    category,
    done: false,
    createdAt: new Date().toISOString()
  };
}

function render() {
  const visibleTasks = tasks.filter(task => {
    if (currentFilter === "active") return !task.done;
    if (currentFilter === "done") return task.done;
    return true;
  });

  taskList.replaceChildren();
  emptyState.hidden = visibleTasks.length > 0;

  visibleTasks.forEach(task => {
    const item = document.createElement("li");
    item.className = `task${task.done ? " done" : ""}`;

    const check = document.createElement("button");
    check.className = "check";
    check.type = "button";
    check.textContent = task.done ? "✓" : "";
    check.setAttribute("aria-label", task.done ? "Вернуть задачу в работу" : "Отметить выполненной");
    check.addEventListener("click", () => toggleTask(task.id));

    const main = document.createElement("div");
    main.className = "task-main";
    const title = document.createElement("div");
    title.className = "task-title";
    title.textContent = task.title;
    const category = document.createElement("span");
    category.className = "category";
    category.textContent = task.category || "Без категории";
    main.append(title, category);

    const remove = document.createElement("button");
    remove.className = "delete";
    remove.type = "button";
    remove.textContent = "×";
    remove.setAttribute("aria-label", "Удалить задачу");
    remove.addEventListener("click", () => deleteTask(task.id));

    item.append(check, main, remove);
    taskList.append(item);
  });

  const done = tasks.filter(task => task.done).length;
  const percent = tasks.length ? Math.round(done / tasks.length * 100) : 0;
  progressText.textContent = `${percent}%`;
  progressFill.style.width = `${percent}%`;
  progressHint.textContent = tasks.length
    ? `${done} из ${tasks.length} задач выполнено`
    : "Добавь первую задачу, чтобы начать.";
  taskCount.textContent = `${tasks.length} ${pluralize(tasks.length, "задача", "задачи", "задач")}`;
}

function pluralize(number, one, few, many) {
  const n = Math.abs(number) % 100;
  const last = n % 10;
  if (n > 10 && n < 20) return many;
  if (last > 1 && last < 5) return few;
  if (last === 1) return one;
  return many;
}

function toggleTask(id) {
  tasks = tasks.map(task => task.id === id ? { ...task, done: !task.done } : task);
  saveTasks();
  render();
}

function deleteTask(id) {
  tasks = tasks.filter(task => task.id !== id);
  saveTasks();
  render();
}

taskForm.addEventListener("submit", event => {
  event.preventDefault();
  const title = taskInput.value.trim();
  if (!title) return;
  tasks.unshift(createTask(title, categoryInput.value));
  saveTasks();
  taskForm.reset();
  taskInput.focus();
  render();
});

filters.forEach(button => {
  button.addEventListener("click", () => {
    currentFilter = button.dataset.filter;
    filters.forEach(filter => filter.classList.toggle("active", filter === button));
    render();
  });
});

const today = new Intl.DateTimeFormat("ru-RU", {
  weekday: "long", day: "numeric", month: "long"
}).format(new Date());
document.querySelector("#today").textContent = today.charAt(0).toUpperCase() + today.slice(1);

render();
