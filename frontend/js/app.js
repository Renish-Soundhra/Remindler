const CONFIG = {
  useMockData: false,
  apiBase: "http://localhost:5000",
  defaultEmail: "you@example.com",
};

const state = {
  reminders: [],
  filter: "all",
  search: "",
  loading: true,
  activePanel: "dashboard",
};

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

function getReminderStatus(reminder) {
  if (reminder.sent) return "sent";
  const sendAt = new Date(reminder.sendAt);
  if (sendAt <= new Date()) return "overdue";
  return "upcoming";
}

function formatRelativeTime(dateStr) {
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = date - now;
  const diffMins = Math.round(diffMs / 60000);
  const diffHours = Math.round(diffMs / 3600000);
  const diffDays = Math.round(diffMs / 86400000);

  if (diffMs < 0) {
    const absMins = Math.abs(diffMins);
    if (absMins < 60) return `${absMins}m ago`;
    const absHours = Math.abs(diffHours);
    if (absHours < 24) return `${absHours}h ago`;
    return `${Math.abs(diffDays)}d ago`;
  }

  if (diffMins < 60) return `in ${diffMins}m`;
  if (diffHours < 24) return `in ${diffHours}h`;
  if (diffDays < 7) return `in ${diffDays}d`;
  return date.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: date.getFullYear() !== now.getFullYear() ? "numeric" : undefined,
  });
}

function formatDateTime(dateStr) {
  return new Date(dateStr).toLocaleString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function getFilteredReminders() {
  let list = [...state.reminders];

  if (state.filter === "upcoming") {
    list = list.filter((r) => !r.sent && new Date(r.sendAt) > new Date());
  } else if (state.filter === "overdue") {
    list = list.filter((r) => !r.sent && new Date(r.sendAt) <= new Date());
  } else if (state.filter === "sent") {
    list = list.filter((r) => r.sent);
  }

  if (state.search.trim()) {
    const q = state.search.toLowerCase();
    list = list.filter(
      (r) =>
        r.message.toLowerCase().includes(q) ||
        r.email.toLowerCase().includes(q)
    );
  }

  return list.sort((a, b) => new Date(a.sendAt) - new Date(b.sendAt));
}

function getStats() {
  const now = new Date();
  const upcoming = state.reminders.filter(
    (r) => !r.sent && new Date(r.sendAt) > now
  ).length;
  const overdue = state.reminders.filter(
    (r) => !r.sent && new Date(r.sendAt) <= now
  ).length;
  const sent = state.reminders.filter((r) => r.sent).length;
  return { total: state.reminders.length, upcoming, overdue, sent };
}

function showToast(message, type = "info") {
  const container = $("#toastContainer");
  const toast = document.createElement("div");
  toast.className = `toast toast--${type}`;
  toast.setAttribute("role", "alert");

  const icons = { success: "✓", error: "✕", info: "ℹ" };
  toast.innerHTML = `<span aria-hidden="true">${icons[type] || icons.info}</span><span>${message}</span>`;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = "0";
    toast.style.transform = "translateX(100%)";
    toast.style.transition = "all 250ms ease";
    setTimeout(() => toast.remove(), 250);
  }, 3500);
}

function renderStats() {
  const stats = getStats();
  $("#statTotal").textContent = stats.total;
  $("#statUpcoming").textContent = stats.upcoming;
  $("#statSent").textContent = stats.sent;

  $$(".filter-tab").forEach((tab) => {
    const filter = tab.dataset.filter;
    const countEl = tab.querySelector(".filter-tab__count");
    if (!countEl) return;
    const counts = {
      all: stats.total,
      upcoming: stats.upcoming,
      overdue: stats.overdue,
      sent: stats.sent,
    };
    countEl.textContent = counts[filter] ?? 0;
  });
}

function renderReminderCard(reminder, index) {
  const status = getReminderStatus(reminder);
  const statusLabels = {
    upcoming: "Upcoming",
    sent: "Sent",
    overdue: "Due now",
  };

  return `
    <article class="reminder-card" style="animation-delay: ${index * 50}ms" data-id="${reminder._id}">
      <div class="reminder-card__status reminder-card__status--${status}" aria-hidden="true"></div>
      <div class="reminder-card__body">
        <p class="reminder-card__message">${escapeHtml(reminder.message)}</p>
        <div class="reminder-card__meta">
          <span>${formatDateTime(reminder.sendAt)}</span>
          <span>${formatRelativeTime(reminder.sendAt)}</span>
        </div>
      </div>
      <div class="reminder-card__actions">
        <button class="btn btn-secondary btn-icon" type="button" data-delete-id="${reminder._id}" aria-label="Delete reminder">
          🗑️
        </button>
        <span class="reminder-card__badge reminder-card__badge--${status}">${statusLabels[status]}</span>
      </div>
    </article>
  `;
}


function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

function renderReminders() {
  const list = getFilteredReminders();
  const container = $("#reminderList");

  if (state.loading) {
    container.innerHTML = `
      <div class="skeleton skeleton-card"></div>
      <div class="skeleton skeleton-card"></div>
      <div class="skeleton skeleton-card"></div>
    `;
    return;
  }

  if (list.length === 0) {
    const emptyMessages = {
      all: {
        title: "No reminders yet",
        text: "Create your first reminder to stay on top of what matters.",
        cta: true,
      },
      upcoming: {
        title: "Nothing scheduled",
        text: "You have no upcoming reminders. Add one to get started.",
        cta: true,
      },
      overdue: {
        title: "All caught up",
        text: "No overdue reminders — nice work staying on schedule.",
        cta: false,
      },
      sent: {
        title: "No sent reminders",
        text: "Completed reminders will appear here once they've been delivered.",
        cta: false,
      },
    };
    const msg = emptyMessages[state.filter] || emptyMessages.all;

    container.innerHTML = `
      <div class="empty-state">
        <div class="empty-state__icon" aria-hidden="true">🔔</div>
        <h3 class="empty-state__title">${msg.title}</h3>
        <p class="empty-state__text">${msg.text}</p>
        ${msg.cta ? '<button class="btn btn-primary" id="emptyAddBtn">Create reminder</button>' : ""}
      </div>
    `;

    const emptyBtn = $("#emptyAddBtn");
    if (emptyBtn) emptyBtn.addEventListener("click", openModal);
    return;
  }

  container.innerHTML = list
    .map((r, i) => renderReminderCard(r, i))
    .join("");
}

function render() {
  renderStats();
  renderReminders();
}

async function fetchReminders() {
  state.loading = true;
  render();

  try {
    if (CONFIG.useMockData) {
      await delay(600);
      state.reminders = cloneMockData();
    } else {
      const res = await fetch(`${CONFIG.apiBase}/reminders`);
      if (!res.ok) throw new Error("Failed to fetch");
      state.reminders = await res.json();
    }
  } catch {
    showToast("Could not load reminders. Using demo data.", "error");
    state.reminders = cloneMockData();
  } finally {
    state.loading = false;
    render();
  }
}

async function addReminder(message, sendAt, email) {
  const payload = {
    email: email || CONFIG.defaultEmail,
    message,
    sendAt: new Date(sendAt).toISOString(),
  };

  if (CONFIG.useMockData) {
    await delay(400);
    const reminder = {
      _id: generateId(),
      ...payload,
      sent: false,
    };
    state.reminders.push(reminder);
    return reminder;
  }

  const res = await fetch(`${CONFIG.apiBase}/add-reminder`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  const data = await res.json();
  if (!data.success) throw new Error(data.error || "Failed to add");
  return data.reminder;
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function openModal() {
  const overlay = $("#modalOverlay");
  overlay.classList.add("open");
  overlay.setAttribute("aria-hidden", "false");
  $("#reminderMessage").focus();
}

function closeModal() {
  const overlay = $("#modalOverlay");
  overlay.classList.remove("open");
  overlay.setAttribute("aria-hidden", "true");
  clearFormErrors();
  $("#reminderForm").reset();
}

function clearFormErrors() {
  $$(".form-error").forEach((el) => el.remove());
  $$(".form-input.error, .form-textarea.error").forEach((el) =>
    el.classList.remove("error")
  );
}

function showFieldError(fieldId, message) {
  const field = $(`#${fieldId}`);
  field.classList.add("error");
  field.setAttribute("aria-invalid", "true");

  const error = document.createElement("span");
  error.className = "form-error";
  error.id = `${fieldId}-error`;
  error.textContent = message;
  field.parentElement.appendChild(error);
}

function validateForm() {
  clearFormErrors();
  let valid = true;

  const message = $("#reminderMessage").value.trim();
  const dateTime = $("#reminderDateTime").value;
  const email = $("#reminderEmail").value.trim();

  if (!message) {
    showFieldError("reminderMessage", "Please enter a reminder message.");
    valid = false;
  }

  if (!dateTime) {
    showFieldError("reminderDateTime", "Please pick a date and time.");
    valid = false;
  } else if (new Date(dateTime) <= new Date()) {
    showFieldError("reminderDateTime", "Reminder must be scheduled in the future.");
    valid = false;
  }

  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    showFieldError("reminderEmail", "Please enter a valid email address.");
    valid = false;
  }

  return valid;
}

function setGreeting() {
  const hour = new Date().getHours();
  let greeting = "Good evening";
  if (hour < 12) greeting = "Good morning";
  else if (hour < 17) greeting = "Good afternoon";

  $("#greeting").textContent = greeting;
  $("#todayDate").textContent = new Date().toLocaleDateString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}

function initTheme() {
  const saved = localStorage.getItem("remindler-theme");
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  const theme = saved || (prefersDark ? "dark" : "light");
  document.documentElement.setAttribute("data-theme", theme);
  updateThemeToggle(theme === "dark");
}

function updateThemeToggle(isDark) {
  const toggle = $("#themeToggle");
  toggle.setAttribute("aria-checked", isDark ? "true" : "false");
  toggle.setAttribute("aria-label", isDark ? "Switch to light mode" : "Switch to dark mode");
}

function toggleTheme() {
  const isDark = document.documentElement.getAttribute("data-theme") === "dark";
  const next = isDark ? "light" : "dark";
  document.documentElement.setAttribute("data-theme", next);
  localStorage.setItem("remindler-theme", next);
  updateThemeToggle(next === "dark");
}

function switchPanel(panel) {
  state.activePanel = panel;
  $$(".nav-item").forEach((item) => {
    item.classList.toggle("active", item.dataset.panel === panel);
  });
  $("#dashboardPanel").classList.toggle("active", panel === "dashboard");
  $("#aboutPanel").classList.toggle("active", panel === "about");
  closeSidebar();
}

function closeSidebar() {
  $("#sidebar").classList.remove("open");
  $("#sidebarOverlay").classList.remove("open");
}

async function deleteReminder(id) {
  if (CONFIG.useMockData) {
    state.reminders = state.reminders.filter((r) => r._id !== id);
    return;
  }

  const res = await fetch(`${CONFIG.apiBase}/reminders/${id}`, {
    method: "DELETE",
  });

  if (!res.ok) {
    let msg = "Failed to delete";
    try {
      const data = await res.json();
      msg = data.error || msg;
    } catch {
      // ignore
    }
    throw new Error(msg);
  }
}

function initEventListeners() {
  $("#addReminderBtn").addEventListener("click", openModal);
  $("#closeModalBtn").addEventListener("click", closeModal);
  $("#cancelModalBtn").addEventListener("click", closeModal);


  $("#modalOverlay").addEventListener("click", (e) => {
    if (e.target === $("#modalOverlay")) closeModal();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeModal();
  });

  $("#reminderForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    const submitBtn = $("#submitReminderBtn");
    submitBtn.disabled = true;
    submitBtn.textContent = "Creating…";

    try {
      await addReminder(
        $("#reminderMessage").value.trim(),
        $("#reminderDateTime").value,
        $("#reminderEmail").value.trim()
      );
      if (CONFIG.useMockData) {
        render();
      } else {
        await fetchReminders();
      }
      closeModal();
      showToast("Reminder created successfully!", "success");
    } catch {
      showToast("Failed to create reminder. Please try again.", "error");
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = "Create reminder";
    }
  });

  $$(".filter-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      state.filter = tab.dataset.filter;
      $$(".filter-tab").forEach((t) => {
        t.classList.toggle("active", t === tab);
        t.setAttribute("aria-selected", t === tab ? "true" : "false");
      });
      renderReminders();
    });
  });

  $("#searchInput").addEventListener(
    "input",
    debounce((e) => {
      state.search = e.target.value;
      renderReminders();
    }, 200)
  );

  $("#themeToggle").addEventListener("click", toggleTheme);

  // Delete reminder (button is rendered per-card)
  $("#reminderList").addEventListener("click", async (e) => {
    const btn = e.target.closest("button[data-delete-id]");
    if (!btn) return;

    const id = btn.dataset.deleteId;
    if (!id) return;

    // Optional lightweight confirm (keeps UI safe)
    const ok = window.confirm("Delete this reminder?");
    if (!ok) return;

    try {
      btn.disabled = true;
      await deleteReminder(id);
      await fetchReminders();
      showToast("Reminder deleted.", "success");
    } catch (err) {
      showToast(err?.message || "Failed to delete reminder.", "error");
    } finally {
      btn.disabled = false;
    }
  });

  $$(".nav-item").forEach((item) => {
    item.addEventListener("click", () => switchPanel(item.dataset.panel));
  });


  $("#mobileMenuBtn").addEventListener("click", () => {
    $("#sidebar").classList.add("open");
    $("#sidebarOverlay").classList.add("open");
  });

  $("#sidebarOverlay").addEventListener("click", closeSidebar);

  if ("Notification" in window && Notification.permission === "default") {
    Notification.requestPermission();
  }
}

function debounce(fn, ms) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), ms);
  };
}

document.addEventListener("DOMContentLoaded", () => {
  initTheme();
  setGreeting();
  initEventListeners();
  fetchReminders();
});
