(() => {
  const { projects, skills, experience, education, renderIconHTML } = window.PORTFOLIO_DATA;
  const root = document.documentElement;

  // Theme toggle
  const themeToggle = document.getElementById("theme-toggle");
  const themeText = document.getElementById("theme-text");
  const themeIcon = document.getElementById("theme-icon");

  function applyTheme(theme) {
    const isDark = theme === "dark";
    root.setAttribute("data-theme", isDark ? "dark" : "light");
    themeText.textContent = isDark ? "Light" : "Dark";
    themeIcon.innerHTML = isDark
      ? `<circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>`
      : `<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>`;
    localStorage.setItem("umar-theme", isDark ? "dark" : "light");
  }

  applyTheme(localStorage.getItem("umar-theme") || "light");
  themeToggle.addEventListener("click", () => {
    applyTheme(root.getAttribute("data-theme") === "dark" ? "light" : "dark");
  });

  // Mobile nav drawer
  const menuToggle = document.getElementById("menu-toggle");
  const mobileDrawer = document.getElementById("mobile-drawer");
  menuToggle.addEventListener("click", () => {
    const open = mobileDrawer.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(open));
  });
  mobileDrawer.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      mobileDrawer.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
    });
  });

  // Scroll progress & active nav highlight
  const progressEl = document.getElementById("scroll-progress");
  const navAnchors = Array.from(document.querySelectorAll(".nav-links a"));
  const sections = navAnchors
    .map((a) => document.querySelector(a.getAttribute("href")))
    .filter(Boolean);

  function onScroll() {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    progressEl.style.width = maxScroll > 0 ? `${Math.min(100, (window.scrollY / maxScroll) * 100)}%` : "0%";

    let activeId = "";
    for (const sec of sections) {
      if (sec.getBoundingClientRect().top <= 170) activeId = sec.id;
    }
    navAnchors.forEach((a) => {
      a.classList.toggle("active", a.getAttribute("href") === `#${activeId}`);
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Projects accordion
  const projectListEl = document.getElementById("project-list");
  let openProjectId = projects[0].id;

  function renderProjects() {
    projectListEl.innerHTML = projects.map((p) => {
      const isOpen = p.id === openProjectId;
      return `
        <article class="project-row ${isOpen ? "open" : ""}" data-id="${p.id}">
          <button class="project-trigger" type="button" aria-expanded="${isOpen}">
            <span class="project-emblem" aria-hidden="true">${p.emblem}</span>
            <span class="project-meta">
              <span class="project-title-line">
                <span class="project-name">${p.name}</span>
                <span class="project-role">${p.role}</span>
              </span>
              <span class="project-short">${p.shortDesc}</span>
            </span>
            <span class="project-right">
              <span>${p.status}</span>
              <svg class="chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <polyline points="6 9 12 15 18 9"/>
              </svg>
            </span>
          </button>
          <div class="project-panel">
            <div class="project-panel-inner">
              <div class="project-body">
                <p class="project-summary">${p.summary}</p>
                <ul class="project-bullets">
                  ${p.highlights.map((h) => `<li>${h}</li>`).join("")}
                </ul>
                <div class="stack-strip">
                  ${p.stack.map((tech) => `<span class="stack-item">${renderIconHTML(tech)}<span>${tech}</span></span>`).join("")}
                </div>
                <div class="project-actions">
                  <button class="glass-btn open-arch-btn" data-id="${p.id}" type="button">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/><path d="M10 6.5h4a3.5 3.5 0 0 1 3.5 3.5v4"/></svg>
                    Inspect architecture
                  </button>
                  <a href="${p.repo}" target="_blank" rel="noopener noreferrer" class="text-link">GitHub</a>
                </div>
              </div>
            </div>
          </div>
        </article>
      `;
    }).join("");

    projectListEl.querySelectorAll(".project-trigger").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.closest(".project-row").dataset.id;
        openProjectId = openProjectId === id ? null : id;
        renderProjects();
      });
    });

    projectListEl.querySelectorAll(".open-arch-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const proj = projects.find((item) => item.id === btn.dataset.id);
        if (proj) openArchModal(proj);
      });
    });
  }

  // Architecture modal
  const archModal = document.getElementById("arch-modal");
  const modalTitle = document.getElementById("modal-title");
  const modalDiagram = document.getElementById("modal-diagram");
  const archInspector = document.getElementById("arch-inspector");
  const modalClose = document.getElementById("modal-close");

  function openArchModal(project) {
    modalTitle.textContent = `${project.name} architecture`;
    archInspector.innerHTML = `<strong>Overview:</strong> ${project.defaultNote}`;

    const edgesSVG = project.edges.map((e) => `
      <line class="arch-edge" data-from="${e.from}" data-to="${e.to}"
        x1="${e.x1}" y1="${e.y1}" x2="${e.x2}" y2="${e.y2}"
        stroke="var(--accent)" stroke-width="1.75" marker-end="url(#arch-arrow)" />
    `).join("");

    const nodesSVG = project.nodes.map((n) => `
      <g class="arch-node" data-node="${n.id}" tabindex="0" role="button" aria-label="${n.title}">
        <rect x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" rx="10"
          fill="var(--surface-solid)"
          stroke="${n.accent ? "var(--accent)" : "var(--border-strong)"}"
          stroke-width="${n.accent ? "1.8" : "1.2"}" />
        <text x="${n.x + n.w / 2}" y="${n.y + 26}" text-anchor="middle"
          font-family="Plus Jakarta Sans, sans-serif" font-size="11.5" font-weight="600" fill="var(--text)">${n.title}</text>
        <text x="${n.x + n.w / 2}" y="${n.y + 44}" text-anchor="middle"
          font-family="Plus Jakarta Sans, sans-serif" font-size="10" fill="var(--faint)">${n.sub}</text>
      </g>
    `).join("");

    modalDiagram.innerHTML = `
      <svg viewBox="0 0 700 206" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <marker id="arch-arrow" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="var(--accent)" />
          </marker>
        </defs>
        ${edgesSVG}
        ${nodesSVG}
      </svg>
    `;

    const nodeEls = modalDiagram.querySelectorAll(".arch-node");
    const edgeEls = modalDiagram.querySelectorAll(".arch-edge");

    function focusNode(nodeId) {
      const node = project.nodes.find((n) => n.id === nodeId);
      if (!node) return;
      nodeEls.forEach((el) => el.classList.toggle("active", el.dataset.node === nodeId));
      edgeEls.forEach((el) => {
        const connected = el.dataset.from === nodeId || el.dataset.to === nodeId;
        el.classList.toggle("dim", !connected);
      });
      archInspector.innerHTML = `<strong>${node.title}:</strong> ${node.desc}`;
    }

    nodeEls.forEach((el) => {
      el.addEventListener("mouseenter", () => focusNode(el.dataset.node));
      el.addEventListener("click", () => focusNode(el.dataset.node));
      el.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          focusNode(el.dataset.node);
        }
      });
    });

    archModal.classList.add("open");
    archModal.setAttribute("aria-hidden", "false");
  }

  function closeArchModal() {
    archModal.classList.remove("open");
    archModal.setAttribute("aria-hidden", "true");
  }

  modalClose.addEventListener("click", closeArchModal);
  archModal.addEventListener("click", (e) => {
    if (e.target === archModal) closeArchModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && archModal.classList.contains("open")) closeArchModal();
  });

  // Loadout tabs
  const skillMatrixEl = document.getElementById("skill-matrix");
  const segTabs = document.querySelectorAll(".seg-tab");

  function renderSkills(filter = "lang") {
    const items = skills.filter((s) => s.cat === filter);
    skillMatrixEl.innerHTML = items.map((s) => `
      <div class="skill-cell">
        <span class="skill-icon" aria-hidden="true">${renderIconHTML(s.name)}</span>
        <div>
          <span class="skill-name">${s.name}</span>
          <span class="skill-cat">${s.label}</span>
        </div>
      </div>
    `).join("");

    segTabs.forEach((tab) => {
      const active = tab.dataset.filter === filter;
      tab.classList.toggle("active", active);
      tab.setAttribute("aria-selected", String(active));
    });
  }

  segTabs.forEach((tab) => {
    tab.addEventListener("click", () => renderSkills(tab.dataset.filter));
  });

  // Experience & education lists
  function renderEntry(item) {
    return `
      <article class="entry">
        <div class="org-logo ${item.darkTile ? "full-bleed" : ""}" title="${item.org}">
          <img src="${item.logo}" alt="${item.org} logo"
            onerror="this.replaceWith(Object.assign(document.createElement('span'), { className: 'logo-fallback', textContent: '${item.fallback}' }))" />
        </div>
        <div>
          <div class="entry-top">
            <h3>${item.org}</h3>
            <span class="entry-date tabular">${item.date}</span>
          </div>
          <p class="entry-role">${item.role}</p>
          <p class="entry-desc">${item.desc}</p>
          ${item.courses ? `<p class="course-line">${item.courses}</p>` : ""}
        </div>
      </article>
    `;
  }

  document.getElementById("experience-list").innerHTML = experience.map(renderEntry).join("");
  document.getElementById("education-list").innerHTML = education.map(renderEntry).join("");

  // Copy email + toast
  const copyBtn = document.getElementById("copy-email");
  const copyLabel = document.getElementById("copy-label");
  const toast = document.getElementById("toast");
  let toastTimer;

  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
  }

  copyBtn.addEventListener("click", async () => {
    const email = copyBtn.dataset.email;
    try {
      await navigator.clipboard.writeText(email);
      copyLabel.textContent = "Copied!";
      showToast(`Copied ${email}`);
      setTimeout(() => { copyLabel.textContent = "Copy email"; }, 1800);
    } catch {
      showToast(email);
    }
  });

  // Toronto clock
  const timeEl = document.getElementById("toronto-time");
  function updateTorontoTime() {
    try {
      timeEl.textContent = new Intl.DateTimeFormat("en-CA", {
        timeZone: "America/Toronto",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true
      }).format(new Date());
    } catch {
      timeEl.textContent = "EST";
    }
  }
  updateTorontoTime();
  setInterval(updateTorontoTime, 30000);

  // Slide-in reveal on scroll & nav jump
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const revealEls = Array.from(document.querySelectorAll(".reveal"));

  if (reducedMotion || !("IntersectionObserver" in window)) {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  } else {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -40px 0px" });

    revealEls.forEach((el) => observer.observe(el));

    // Re-trigger a gentle slide-in when clicking top-bar nav links
    document.querySelectorAll(".nav-links a, .mobile-drawer a").forEach((link) => {
      link.addEventListener("click", () => {
        const target = document.querySelector(link.getAttribute("href"));
        if (!target) return;
        const targets = target.querySelectorAll(".reveal");
        targets.forEach((el, idx) => {
          el.classList.remove("is-visible");
          setTimeout(() => el.classList.add("is-visible"), 140 + idx * 65);
        });
      });
    });
  }

  // Minimal dot cursor on desktop
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  if (finePointer && !reducedMotion) {
    const dot = document.querySelector(".cursor-dot");
    document.body.classList.add("custom-cursor");

    let visible = false;

    window.addEventListener("pointermove", (e) => {
      if (!visible) {
        visible = true;
        dot.classList.add("cursor-visible");
      }
      dot.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
    }, { passive: true });

    document.addEventListener("pointerleave", () => {
      visible = false;
      dot.classList.remove("cursor-visible");
    });

    document.addEventListener("pointerover", (e) => {
      dot.classList.toggle("is-hover", Boolean(e.target.closest("a, button, .arch-node")));
    });
  }

  renderProjects();
  renderSkills("lang");
})();
