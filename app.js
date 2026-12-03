const projects = [
  {
    id: "memorykiosk",
    code: "01 // FULL-STACK",
    name: "MemoryKiosk",
    shortDesc: "Accessible photo & schedule kiosk with cloud storage",
    status: "In Progress",
    summary:
      "A dual-interface web app designed for dementia care: a calm, high-contrast kiosk display paired with a caregiver portal for managing family photos and daily schedules.",
    highlights: [
      "Modeled relational tables for caregivers, schedules, and media metadata in PostgreSQL using Prisma.",
      "Implemented role-based access control (RBAC) and AWS S3 pre-signed URLs so private media streams securely without making buckets public.",
      "Built the frontend in Next.js and TypeScript with WCAG AAA contrast and large tap targets."
    ],
    stack: ["Next.js", "React", "TypeScript", "PostgreSQL", "Prisma", "AWS S3", "Tailwind CSS"],
    repo: "https://github.com/umarmal1k",
    archNote:
      "Caregivers authenticate through Next.js API routes, request short-lived S3 pre-signed URLs, and upload directly to AWS S3 while metadata stays in PostgreSQL.",
    diagram: `
      <svg viewBox="0 0 700 220" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent)" />
          </marker>
        </defs>
        <g font-family="JetBrains Mono, monospace" font-size="11" fill="var(--text)">
          <rect x="20" y="30" width="145" height="60" fill="var(--surface)" stroke="var(--border-strong)" />
          <text x="92" y="57" text-anchor="middle" font-weight="600">Kiosk Display</text>
          <text x="92" y="74" text-anchor="middle" fill="var(--muted)" font-size="10">Next.js / WCAG AAA</text>

          <rect x="20" y="130" width="145" height="60" fill="var(--surface)" stroke="var(--border-strong)" />
          <text x="92" y="157" text-anchor="middle" font-weight="600">Caregiver Portal</text>
          <text x="92" y="174" text-anchor="middle" fill="var(--muted)" font-size="10">Auth + Upload UI</text>

          <rect x="255" y="75" width="175" height="70" fill="var(--surface)" stroke="var(--accent)" stroke-width="1.5" />
          <text x="342" y="105" text-anchor="middle" font-weight="600">Next.js API Routes</text>
          <text x="342" y="124" text-anchor="middle" fill="var(--muted)" font-size="10">JWT / RBAC / Pre-Sign</text>

          <rect x="520" y="30" width="155" height="60" fill="var(--surface)" stroke="var(--border-strong)" />
          <text x="597" y="57" text-anchor="middle" font-weight="600">PostgreSQL</text>
          <text x="597" y="74" text-anchor="middle" fill="var(--muted)" font-size="10">Prisma Schema</text>

          <rect x="520" y="130" width="155" height="60" fill="var(--surface)" stroke="var(--border-strong)" />
          <text x="597" y="157" text-anchor="middle" font-weight="600">AWS S3</text>
          <text x="597" y="174" text-anchor="middle" fill="var(--muted)" font-size="10">Private Media Bucket</text>

          <line x1="165" y1="60" x2="252" y2="95" stroke="var(--accent)" stroke-width="1.5" marker-end="url(#arrow)" />
          <line x1="165" y1="160" x2="252" y2="125" stroke="var(--accent)" stroke-width="1.5" marker-end="url(#arrow)" />
          <line x1="430" y1="95" x2="517" y2="60" stroke="var(--accent)" stroke-width="1.5" marker-end="url(#arrow)" />
          <line x1="430" y1="125" x2="517" y2="160" stroke="var(--accent)" stroke-width="1.5" marker-end="url(#arrow)" />
        </g>
      </svg>
    `
  },
  {
    id: "tradepulse",
    code: "02 // DATA & API",
    name: "Geopolitical Trade Pulse",
    shortDesc: "Time-series market & news sentiment pipeline",
    status: "In Progress",
    summary:
      "A Python backend and analytics dashboard that pairs financial market feeds with geopolitical news headlines to track short-term volatility around trade events.",
    highlights: [
      "Built FastAPI endpoints with Pydantic schema validation and rate limiting to handle external API data cleanly.",
      "Used Pandas to align time-series price data, calculate rolling volatility, and score incoming news headlines.",
      "Stored normalized event snapshots in PostgreSQL for querying from a React frontend."
    ],
    stack: ["Python", "FastAPI", "Pandas", "Pydantic", "PostgreSQL", "React"],
    repo: "https://github.com/umarmal1k",
    archNote:
      "External market and news APIs pass through FastAPI validation before Pandas aligns timestamps and writes clean snapshots to PostgreSQL.",
    diagram: `
      <svg viewBox="0 0 700 200" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <marker id="arrow2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent)" />
          </marker>
        </defs>
        <g font-family="JetBrains Mono, monospace" font-size="11" fill="var(--text)">
          <rect x="18" y="65" width="130" height="70" fill="var(--surface)" stroke="var(--border-strong)" />
          <text x="83" y="96" text-anchor="middle" font-weight="600">News &amp; Market</text>
          <text x="83" y="114" text-anchor="middle" fill="var(--muted)" font-size="10">REST APIs</text>

          <rect x="195" y="65" width="145" height="70" fill="var(--surface)" stroke="var(--accent)" stroke-width="1.5" />
          <text x="267" y="96" text-anchor="middle" font-weight="600">FastAPI Service</text>
          <text x="267" y="114" text-anchor="middle" fill="var(--muted)" font-size="10">Pydantic + Rate Limit</text>

          <rect x="385" y="65" width="140" height="70" fill="var(--surface)" stroke="var(--border-strong)" />
          <text x="455" y="96" text-anchor="middle" font-weight="600">Pandas Engine</text>
          <text x="455" y="114" text-anchor="middle" fill="var(--muted)" font-size="10">Time-Series Align</text>

          <rect x="565" y="25" width="118" height="60" fill="var(--surface)" stroke="var(--border-strong)" />
          <text x="624" y="52" text-anchor="middle" font-weight="600">PostgreSQL</text>
          <text x="624" y="69" text-anchor="middle" fill="var(--muted)" font-size="10">Snapshots</text>

          <rect x="565" y="115" width="118" height="60" fill="var(--surface)" stroke="var(--border-strong)" />
          <text x="624" y="142" text-anchor="middle" font-weight="600">React UI</text>
          <text x="624" y="159" text-anchor="middle" fill="var(--muted)" font-size="10">Charts</text>

          <line x1="148" y1="100" x2="192" y2="100" stroke="var(--accent)" stroke-width="1.5" marker-end="url(#arrow2)" />
          <line x1="340" y1="100" x2="382" y2="100" stroke="var(--accent)" stroke-width="1.5" marker-end="url(#arrow2)" />
          <line x1="525" y1="88" x2="562" y2="58" stroke="var(--accent)" stroke-width="1.5" marker-end="url(#arrow2)" />
          <line x1="525" y1="112" x2="562" y2="142" stroke="var(--accent)" stroke-width="1.5" marker-end="url(#arrow2)" />
        </g>
      </svg>
    `
  },
  {
    id: "telecom",
    code: "03 // PYTHON & DATA",
    name: "Telecom Billing & Spatial Visualizer",
    shortDesc: "Call log billing parser and interactive map view",
    status: "Completed",
    summary:
      "A Python application that parses telecom call records, computes customer billing summaries across contract types, and plots call activity on an interactive coordinate map.",
    highlights: [
      "Structured customer, contract, and call history models using object-oriented Python.",
      "Built filtering utilities by customer, duration, and geographic bounding box.",
      "Rendered call endpoints and billing summaries cleanly for quick inspection."
    ],
    stack: ["Python", "OOP", "Data Parsing", "Pygame / Mapping"],
    repo: "https://github.com/umarmal1k",
    archNote:
      "Raw call logs are parsed into customer and contract objects, processed by the billing engine, and mapped onto a 2D spatial viewport.",
    diagram: `
      <svg viewBox="0 0 700 180" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <marker id="arrow3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent)" />
          </marker>
        </defs>
        <g font-family="JetBrains Mono, monospace" font-size="11" fill="var(--text)">
          <rect x="25" y="55" width="150" height="70" fill="var(--surface)" stroke="var(--border-strong)" />
          <text x="100" y="86" text-anchor="middle" font-weight="600">Call Event Logs</text>
          <text x="100" y="104" text-anchor="middle" fill="var(--muted)" font-size="10">JSON / Raw Events</text>

          <rect x="250" y="55" width="195" height="70" fill="var(--surface)" stroke="var(--accent)" stroke-width="1.5" />
          <text x="347" y="86" text-anchor="middle" font-weight="600">Billing &amp; Filter Core</text>
          <text x="347" y="104" text-anchor="middle" fill="var(--muted)" font-size="10">Contracts + Geo Bounds</text>

          <rect x="520" y="55" width="155" height="70" fill="var(--surface)" stroke="var(--border-strong)" />
          <text x="597" y="86" text-anchor="middle" font-weight="600">Spatial Map View</text>
          <text x="597" y="104" text-anchor="middle" fill="var(--muted)" font-size="10">Interactive Plot</text>

          <line x1="175" y1="90" x2="247" y2="90" stroke="var(--accent)" stroke-width="1.5" marker-end="url(#arrow3)" />
          <line x1="445" y1="90" x2="517" y2="90" stroke="var(--accent)" stroke-width="1.5" marker-end="url(#arrow3)" />
        </g>
      </svg>
    `
  }
];

const skills = [
  { name: "Python", cat: "lang", label: "Language" },
  { name: "TypeScript", cat: "lang", label: "Language" },
  { name: "JavaScript", cat: "lang", label: "Language" },
  { name: "C", cat: "lang", label: "Language" },
  { name: "Java", cat: "lang", label: "Language" },
  { name: "SQL", cat: "lang", label: "Language" },
  { name: "Assembly", cat: "lang", label: "Language" },
  { name: "Lisp", cat: "lang", label: "Language" },
  { name: "HTML / CSS", cat: "lang", label: "Language" },

  { name: "React", cat: "framework", label: "Framework" },
  { name: "Next.js", cat: "framework", label: "Framework" },
  { name: "FastAPI", cat: "framework", label: "Framework" },
  { name: "Node.js", cat: "framework", label: "Framework" },
  { name: "Tailwind CSS", cat: "framework", label: "Framework" },
  { name: "Prisma", cat: "framework", label: "Framework" },

  { name: "PostgreSQL", cat: "data", label: "Data & Cloud" },
  { name: "Pandas", cat: "data", label: "Data & Cloud" },
  { name: "AWS S3", cat: "data", label: "Data & Cloud" },
  { name: "Pre-Signed URLs", cat: "data", label: "Data & Cloud" },
  { name: "Git / GitHub", cat: "data", label: "Data & Cloud" },
  { name: "Vercel", cat: "data", label: "Data & Cloud" },

  { name: "JWT", cat: "security", label: "Security & Tools" },
  { name: "RBAC", cat: "security", label: "Security & Tools" },
  { name: "Pydantic", cat: "security", label: "Security & Tools" },
  { name: "API Rate Limiting", cat: "security", label: "Security & Tools" },
  { name: "Linux / Bash", cat: "security", label: "Security & Tools" },
  { name: "Figma", cat: "security", label: "Security & Tools" },
  { name: "PyCharm", cat: "security", label: "Security & Tools" }
];

// Theme toggle
const themeToggle = document.getElementById("theme-toggle");
const themeLabel = document.getElementById("theme-label");

function applyTheme(theme) {
  if (theme === "bone") {
    document.documentElement.setAttribute("data-theme", "bone");
    themeLabel.textContent = "BONE";
  } else {
    document.documentElement.removeAttribute("data-theme");
    themeLabel.textContent = "DARK";
  }
  localStorage.setItem("theme", theme);
}

applyTheme(localStorage.getItem("theme") || "dark");

themeToggle.addEventListener("click", () => {
  const isBone = document.documentElement.getAttribute("data-theme") === "bone";
  applyTheme(isBone ? "dark" : "bone");
});

// Mobile menu
const menuToggle = document.getElementById("menu-toggle");
const mobileNav = document.getElementById("mobile-nav");

menuToggle.addEventListener("click", () => {
  mobileNav.classList.toggle("hidden");
});

mobileNav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => mobileNav.classList.add("hidden"));
});

// Projects selector + architecture modal
const projectListEl = document.getElementById("project-list");
const projectDetailEl = document.getElementById("project-detail");
const modal = document.getElementById("arch-modal");
const modalKicker = document.getElementById("modal-kicker");
const modalTitle = document.getElementById("modal-title");
const modalDiagram = document.getElementById("modal-diagram");
const modalNote = document.getElementById("modal-note");
const modalClose = document.getElementById("modal-close");

let activeProjectId = projects[0].id;

function renderProjects() {
  projectListEl.innerHTML = projects
    .map(
      (p) => `
      <button class="project-tab ${p.id === activeProjectId ? "active" : ""}" data-id="${p.id}" type="button" role="tab">
        <span class="tab-code">${p.code}</span>
        <span class="tab-name">${p.name}</span>
        <span class="tab-sub">${p.shortDesc}</span>
      </button>
    `
    )
    .join("");

  const current = projects.find((p) => p.id === activeProjectId);
  projectDetailEl.innerHTML = `
    <div>
      <div class="detail-top">
        <span class="eyebrow" style="margin:0">${current.code}</span>
        <span class="status-pill">${current.status}</span>
      </div>
      <h3>${current.name}</h3>
      <p>${current.summary}</p>
      <ul class="highlights">
        ${current.highlights.map((item) => `<li>${item}</li>`).join("")}
      </ul>
      <div class="tag-row">
        ${current.stack.map((tech) => `<span class="tag">${tech}</span>`).join("")}
      </div>
    </div>
    <div class="detail-actions">
      <button id="open-arch" class="btn-frame" type="button">
        <span class="btn-fill">Inspect Architecture</span>
      </button>
      <a href="${current.repo}" target="_blank" rel="noopener noreferrer" class="btn-ghost">
        GitHub
      </a>
    </div>
  `;

  projectListEl.querySelectorAll(".project-tab").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeProjectId = btn.dataset.id;
      renderProjects();
    });
  });

  document.getElementById("open-arch").addEventListener("click", () => openModal(current));
}

function openModal(project) {
  modalKicker.textContent = `${project.code} // ARCHITECTURE`;
  modalTitle.textContent = project.name;
  modalDiagram.innerHTML = project.diagram;
  modalNote.textContent = project.archNote;
  modal.classList.remove("hidden");
}

function closeModal() {
  modal.classList.add("hidden");
}

modalClose.addEventListener("click", closeModal);
modal.addEventListener("click", (e) => {
  if (e.target === modal) closeModal();
});

// Loadout filter + keyboard shortcuts
const skillGridEl = document.getElementById("skill-grid");
const filterBtns = document.querySelectorAll(".filter-btn");

function renderSkills(filter = "all") {
  const list = filter === "all" ? skills : skills.filter((s) => s.cat === filter);
  skillGridEl.innerHTML = list
    .map(
      (s) => `
      <div class="skill-card">
        <span class="skill-name">${s.name}</span>
        <span class="skill-cat">${s.label}</span>
      </div>
    `
    )
    .join("");

  filterBtns.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.filter === filter);
  });
}

filterBtns.forEach((btn) => {
  btn.addEventListener("click", () => renderSkills(btn.dataset.filter));
});

const keyToFilter = {
  a: "all",
  q: "lang",
  e: "framework",
  c: "data",
  x: "security"
};

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !modal.classList.contains("hidden")) {
    closeModal();
    return;
  }

  // Ignore shortcuts when typing or holding modifier keys
  if (e.metaKey || e.ctrlKey || e.altKey || !modal.classList.contains("hidden")) return;
  const tag = document.activeElement?.tagName;
  if (tag === "INPUT" || tag === "TEXTAREA") return;

  const filter = keyToFilter[e.key.toLowerCase()];
  if (filter) renderSkills(filter);
});

// Copy email + toast
const copyBtn = document.getElementById("copy-email");
const toast = document.getElementById("toast");
let toastTimer;

copyBtn.addEventListener("click", async () => {
  const email = copyBtn.dataset.email;
  try {
    await navigator.clipboard.writeText(email);
    toast.textContent = `Copied ${email}`;
  } catch {
    toast.textContent = email;
  }
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
});

renderProjects();
renderSkills("all");