(function () {
  "use strict";

  const STORAGE_KEY = "studyflow_tasks_v1";

  const elements = {
    todayDate: document.getElementById("today-date"),
    taskForm: document.getElementById("task-form"),
    titleInput: document.getElementById("task-title"),
    deadlineInput: document.getElementById("task-deadline"),
    formError: document.getElementById("form-error"),
    taskList: document.getElementById("task-list"),
    emptyState: document.getElementById("empty-state"),
    emptyTitle: document.getElementById("empty-title"),
    emptyDescription: document.getElementById("empty-description"),
    visibleCount: document.getElementById("visible-count"),
    progressPercent: document.getElementById("progress-percent"),
    progressTrack: document.getElementById("progress-track"),
    progressFill: document.getElementById("progress-fill"),
    progressMessage: document.getElementById("progress-message"),
    statTotal: document.getElementById("stat-total"),
    statActive: document.getElementById("stat-active"),
    statCompleted: document.getElementById("stat-completed"),
    filterButtons: document.querySelectorAll(".filter-btn"),
    clearCompletedBtn: document.getElementById("clear-completed-btn"),
  };

  let tasks = [];
  let currentFilter = "all";

  /**
   * Returns today's date as a local YYYY-MM-DD string.
   */
  function getTodayISO() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }

  /**
   * Parses a YYYY-MM-DD string into a local Date at midnight.
   */
  function parseLocalDate(isoDate) {
    const parts = String(isoDate).split("-").map(Number);
    if (parts.length !== 3 || parts.some(Number.isNaN)) {
      return null;
    }
    return new Date(parts[0], parts[1] - 1, parts[2]);
  }

  /**
   * Formats a YYYY-MM-DD string for display, e.g. "Dec 16, 2026".
   */
  function formatDeadline(isoDate) {
    const date = parseLocalDate(isoDate);
    if (!date) return isoDate;
    return date.toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  }

  /**
   * Computes relative deadline badge text and CSS class.
   */
  function getDeadlineStatus(task) {
    if (task.completed) {
      return { label: "Completed", className: "badge-done" };
    }

    const due = parseLocalDate(task.deadline);
    const today = parseLocalDate(getTodayISO());
    if (!due || !today) {
      return { label: "Scheduled", className: "badge-upcoming" };
    }

    const msPerDay = 24 * 60 * 60 * 1000;
    const diffDays = Math.round((due.getTime() - today.getTime()) / msPerDay);

    if (diffDays < 0) {
      const overdueDays = Math.abs(diffDays);
      return {
        label: overdueDays === 1 ? "Overdue by 1 day" : `Overdue by ${overdueDays} days`,
        className: "badge-overdue",
      };
    }
    if (diffDays === 0) {
      return { label: "Due today", className: "badge-today" };
    }
    if (diffDays === 1) {
      return { label: "Due tomorrow", className: "badge-upcoming" };
    }
    return { label: `In ${diffDays} days`, className: "badge-upcoming" };
  }

  function loadTasks() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed.filter(
        (item) =>
          item &&
          typeof item.id === "string" &&
          typeof item.title === "string" &&
          typeof item.deadline === "string" &&
          typeof item.completed === "boolean"
      );
    } catch {
      return [];
    }
  }

  function saveTasks() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    } catch {
      // Ignore storage quota or private browsing errors gracefully
    }
  }

  function createTaskId() {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
      return crypto.randomUUID();
    }
    return `task_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  }

  function addTask(title, deadline) {
    const newTask = {
      id: createTaskId(),
      title: title.trim(),
      deadline,
      completed: false,
      createdAt: Date.now(),
    };
    tasks.push(newTask);
    saveTasks();
    render();
  }

  function toggleTask(id) {
    tasks = tasks.map((task) =>
      task.id === id ? { ...task, completed: !task.completed } : task
    );
    saveTasks();
    render();
  }

  function deleteTask(id) {
    tasks = tasks.filter((task) => task.id !== id);
    saveTasks();
    render();
  }

  function clearCompleted() {
    tasks = tasks.filter((task) => !task.completed);
    saveTasks();
    render();
  }

  function getFilteredAndSortedTasks() {
    const filtered = tasks.filter((task) => {
      if (currentFilter === "active") return !task.completed;
      if (currentFilter === "completed") return task.completed;
      return true;
    });

    return filtered.slice().sort((a, b) => {
      if (a.completed !== b.completed) {
        return a.completed ? 1 : -1;
      }
      if (a.deadline !== b.deadline) {
        return a.deadline.localeCompare(b.deadline);
      }
      return a.createdAt - b.createdAt;
    });
  }

  function updateProgress() {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.completed).length;
    const active = total - completed;
    const percent = total === 0 ? 0 : Math.round((completed / total) * 100);

    elements.progressPercent.textContent = `${percent}%`;
    elements.progressFill.style.width = `${percent}%`;
    elements.progressTrack.setAttribute("aria-valuenow", String(percent));

    elements.statTotal.textContent = String(total);
    elements.statActive.textContent = String(active);
    elements.statCompleted.textContent = String(completed);

    if (total === 0) {
      elements.progressMessage.textContent = "Add your first study task to get started.";
    } else if (percent === 100) {
      elements.progressMessage.textContent = "All caught up! Great work staying on schedule.";
    } else if (percent >= 50) {
      elements.progressMessage.textContent = `Great momentum! ${active} ${active === 1 ? "task" : "tasks"} left to finish.`;
    } else {
      elements.progressMessage.textContent = `Keep going — ${completed} of ${total} ${total === 1 ? "task" : "tasks"} completed.`;
    }

    elements.clearCompletedBtn.hidden = completed === 0;
  }

  function createTaskElement(task) {
    const li = document.createElement("li");
    li.className = task.completed ? "task-item completed" : "task-item";
    li.dataset.id = task.id;

    const main = document.createElement("div");
    main.className = "task-main";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.className = "task-checkbox";
    checkbox.checked = task.completed;
    checkbox.setAttribute(
      "aria-label",
      task.completed ? `Mark "${task.title}" as incomplete` : `Mark "${task.title}" as completed`
    );
    checkbox.addEventListener("change", () => toggleTask(task.id));

    const content = document.createElement("div");
    content.className = "task-content";

    const title = document.createElement("p");
    title.className = "task-title";
    title.textContent = task.title;

    const meta = document.createElement("div");
    meta.className = "task-meta";

    const deadlineSpan = document.createElement("span");
    deadlineSpan.className = "deadline-text";
    deadlineSpan.textContent = `Due ${formatDeadline(task.deadline)}`;

    const status = getDeadlineStatus(task);
    const badge = document.createElement("span");
    badge.className = `status-badge ${status.className}`;
    badge.textContent = status.label;

    meta.append(deadlineSpan, badge);
    content.append(title, meta);
    main.append(checkbox, content);

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "delete-btn";
    deleteBtn.setAttribute("aria-label", `Delete "${task.title}"`);
    deleteBtn.innerHTML =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>';
    deleteBtn.addEventListener("click", () => deleteTask(task.id));

    li.append(main, deleteBtn);
    return li;
  }

  function renderTaskList() {
    const visibleTasks = getFilteredAndSortedTasks();
    elements.visibleCount.textContent = String(visibleTasks.length);
    elements.taskList.innerHTML = "";

    if (visibleTasks.length === 0) {
      elements.emptyState.hidden = false;
      if (tasks.length === 0) {
        elements.emptyTitle.textContent = "No tasks yet";
        elements.emptyDescription.textContent =
          "Add an assignment, exam prep, or study goal to start tracking your progress.";
      } else if (currentFilter === "active") {
        elements.emptyTitle.textContent = "No active tasks";
        elements.emptyDescription.textContent =
          "Every task on your list is completed. Nice work!";
      } else {
        elements.emptyTitle.textContent = "No completed tasks yet";
        elements.emptyDescription.textContent =
          "Check off a task once you finish it to see it here.";
      }
      return;
    }

    elements.emptyState.hidden = true;
    const fragment = document.createDocumentFragment();
    visibleTasks.forEach((task) => {
      fragment.appendChild(createTaskElement(task));
    });
    elements.taskList.appendChild(fragment);
  }

  function render() {
    updateProgress();
    renderTaskList();
  }

  function handleFormSubmit(event) {
    event.preventDefault();
    const title = elements.titleInput.value.trim();
    const deadline = elements.deadlineInput.value;

    if (!title) {
      elements.formError.textContent = "Please enter a task title.";
      elements.titleInput.focus();
      return;
    }

    if (!deadline) {
      elements.formError.textContent = "Please choose a deadline date.";
      elements.deadlineInput.focus();
      return;
    }

    elements.formError.textContent = "";
    addTask(title, deadline);
    elements.taskForm.reset();
    elements.deadlineInput.value = getTodayISO();
    elements.titleInput.focus();
  }

  function handleFilterClick(button) {
    currentFilter = button.dataset.filter || "all";
    elements.filterButtons.forEach((btn) => {
      const isActive = btn === button;
      btn.classList.toggle("active", isActive);
      btn.setAttribute("aria-selected", String(isActive));
    });
    renderTaskList();
  }

  function init() {
    const now = new Date();
    elements.todayDate.textContent = now.toLocaleDateString(undefined, {
      weekday: "short",
      month: "short",
      day: "numeric",
      year: "numeric",
    });

    elements.deadlineInput.value = getTodayISO();
    tasks = loadTasks();

    elements.taskForm.addEventListener("submit", handleFormSubmit);
    elements.titleInput.addEventListener("input", () => {
      if (elements.formError.textContent) {
        elements.formError.textContent = "";
      }
    });
    elements.deadlineInput.addEventListener("change", () => {
      if (elements.formError.textContent) {
        elements.formError.textContent = "";
      }
    });

    elements.filterButtons.forEach((btn) => {
      btn.addEventListener("click", () => handleFilterClick(btn));
    });

    elements.clearCompletedBtn.addEventListener("click", clearCompleted);

    render();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
