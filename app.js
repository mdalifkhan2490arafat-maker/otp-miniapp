const tg = window.Telegram?.WebApp;
if (tg) {
  tg.ready();
  tg.expand();
  try {
    tg.setHeaderColor("#1e293b");
    tg.setBackgroundColor("#f0f4f8");
  } catch (e) {}
}

// ========== CONFIG ==========
// Change this to your real API URL after hosting the backend
const API_BASE = "";   // e.g. "https://your-bot-server.com"
// For demo / offline mode set to true (uses fake data)
const DEMO_MODE = true;
// ============================

const periodTitles = {
  today: { title: "Today Leaderboard", sub: "closes today", cls: "today" },
  week:  { title: "Weekly Leaderboard", sub: "ends in 7 days", cls: "week" },
  all:   { title: "All-Time Leaderboard", sub: "since the start", cls: "all" },
};

let currentPeriod = "all";
let currentUser = null;

// Demo data (matches your screenshots style)
const DEMO = {
  all: [
    { id: 1, name: "~Davil Ealhie", otps: 485, photo: null },
    { id: 2, name: "Dev Raju", otps: 175, photo: null },
    { id: 3, name: "Md Maruf Islam", otps: 32, photo: null },
    { id: 4, name: "Md Siyam Mia", otps: 30, photo: null },
    { id: 5, name: "Nahid Hasan", otps: 27, photo: null },
    { id: 6, name: "Likhon Khan", otps: 23, photo: null },
    { id: 7, name: "Md Tamim", otps: 14, photo: null },
    { id: 8, name: "SHOAIB", otps: 13, photo: null },
    { id: 9, name: "FAZLE RABBY", otps: 7, photo: null },
    { id: 10, name: "Tanij", otps: 2, photo: null },
  ],
  week: [
    { id: 1, name: "~Davil Ealhie", otps: 1537, photo: null },
    { id: 2, name: "SHOAIB", otps: 590, photo: null },
    { id: 3, name: "Dev Raju", otps: 584, photo: null },
    { id: 4, name: "Md Maruf Islam", otps: 574, photo: null },
    { id: 5, name: "Nahid Hasan", otps: 443, photo: null },
    { id: 6, name: "Orbit SMS", otps: 236, photo: null },
    { id: 7, name: "Md Siyam Mia", otps: 163, photo: null },
    { id: 8, name: "FAZLE RABBY", otps: 155, photo: null },
    { id: 9, name: "User", otps: 140, photo: null },
  ],
  today: [],
};

function initials(name) {
  if (!name) return "?";
  const parts = name.replace(/[^a-zA-Z0-9\s]/g, "").trim().split(/\s+/);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return (name[0] || "?").toUpperCase();
}

function platformIcon(i) {
  const icons = ["📘", "🟢", "✈️", "📸", "💬"];
  return icons[i % icons.length];
}

async function fetchLeaderboard(period) {
  if (DEMO_MODE || !API_BASE) {
    return DEMO[period] || [];
  }
  try {
    const res = await fetch(`${API_BASE}/api/leaderboard?period=${period}`);
    if (!res.ok) throw new Error("API error");
    const data = await res.json();
    return data.users || [];
  } catch (e) {
    console.warn("API failed, using demo", e);
    return DEMO[period] || [];
  }
}

function renderPodium(users) {
  const podium = document.getElementById("podium");
  podium.innerHTML = "";
  if (users.length === 0) return;

  const order = [
    { idx: 1, cls: "second", crown: "🥈", badge: "TOP 2" },
    { idx: 0, cls: "first",  crown: "🥇", badge: "TOP 1" },
    { idx: 2, cls: "third",  crown: "🥉", badge: "TOP 3" },
  ];

  order.forEach(({ idx, cls, crown, badge }) => {
    const u = users[idx];
    if (!u) return;
    const el = document.createElement("div");
    el.className = `podium-item ${cls}`;
    el.innerHTML = `
      <div class="crown">${crown}</div>
      <div class="avatar-ring">
        <div class="avatar">${u.photo ? `<img src="${u.photo}" alt="">` : initials(u.name)}</div>
      </div>
      <div class="rank-badge">${badge}</div>
      <div class="p-name">${escapeHtml(u.name)}</div>
      <div class="p-otp">⚡ <b>${u.otps}</b> OTP</div>
    `;
    podium.appendChild(el);
  });
}

function renderList(users) {
  const list = document.getElementById("rank-list");
  list.innerHTML = "";
  users.slice(3).forEach((u, i) => {
    const rank = i + 4;
    const row = document.createElement("div");
    row.className = "rank-row";
    row.innerHTML = `
      <div class="rank-num">${String(rank).padStart(2, "0")}</div>
      <div class="rank-avatar">${u.photo ? `<img src="${u.photo}" alt="">` : initials(u.name)}</div>
      <div class="rank-info">
        <div class="rank-name">${escapeHtml(u.name)}</div>
      </div>
      <div class="rank-right">
        <span class="platform">${platformIcon(i)}</span>
        <div class="rank-otp">⚡ <b>${u.otps}</b> <span>OTP</span></div>
      </div>
    `;
    list.appendChild(row);
  });
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function updateBanner(period) {
  const info = periodTitles[period];
  const banner = document.getElementById("banner");
  banner.className = "banner " + (info.cls === "all" ? "" : info.cls);
  document.getElementById("banner-title").innerHTML =
    `${info.title} <span class="live">● LIVE</span>`;
  document.getElementById("banner-sub").textContent = info.sub;

  const bottom = document.querySelector(".bottom-bar");
  bottom.className = "bottom-bar " + (info.cls === "all" ? "" : info.cls);
}

function updateMyStats(users, period) {
  // Try to find current Telegram user in the list
  let me = null;
  if (tg?.initDataUnsafe?.user) {
    const tid = tg.initDataUnsafe.user.id;
    me = users.find(u => u.id === tid);
    document.getElementById("my-name").textContent =
      tg.initDataUnsafe.user.first_name || "You";
  }

  if (me) {
    const rank = users.findIndex(u => u.id === me.id) + 1;
    document.getElementById("my-otp").textContent = me.otps;
    document.getElementById("my-hint").textContent = `Rank #${rank}`;
    document.getElementById("my-avatar").textContent = initials(me.name);
  } else {
    document.getElementById("my-otp").textContent = "0";
    document.getElementById("my-hint").textContent = "Get OTP to join the board 🚀";
  }
}

async function load(period) {
  currentPeriod = period;
  updateBanner(period);

  // Tabs
  document.querySelectorAll(".tab").forEach(t => {
    t.classList.toggle("active", t.dataset.period === period);
  });

  const users = await fetchLeaderboard(period);
  const empty = document.getElementById("empty");
  const podium = document.getElementById("podium");
  const list = document.getElementById("rank-list");

  if (!users || users.length === 0) {
    empty.style.display = "block";
    podium.innerHTML = "";
    list.innerHTML = "";
  } else {
    empty.style.display = "none";
    renderPodium(users);
    renderList(users);
  }
  updateMyStats(users, period);
}

// Events
document.querySelectorAll(".tab").forEach(tab => {
  tab.addEventListener("click", () => load(tab.dataset.period));
});

document.getElementById("btn-close")?.addEventListener("click", () => {
  if (tg) tg.close();
});

// Init
load("all");
