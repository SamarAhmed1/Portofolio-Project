/* script.js — Samar Ahmed Portfolio */

document.addEventListener("DOMContentLoaded", () => {
  initCursor();
  initTheme();
  initNav();
  initMatrix();
  initScrollReveal();
  initProjectToggles();
  initSkills();
  initContactForm();
  initGitHubRepos();
  initQuoteAPI();
});

/* ── CUSTOM CURSOR ── */
function initCursor() {
  const cursor = document.getElementById("cursor");
  const trail = document.getElementById("cursor-trail");
  if (!cursor) return;
  let tx = 0, ty = 0;
  document.addEventListener("mousemove", e => {
    tx = e.clientX; ty = e.clientY;
    cursor.style.left = tx + "px";
    cursor.style.top = ty + "px";
    setTimeout(() => {
      trail.style.left = tx + "px";
      trail.style.top = ty + "px";
    }, 80);
  });
}

/* ── THEME ── */
function initTheme() {
  const btn = document.getElementById("theme-btn");
  if (!btn) return;
  if (localStorage.getItem("theme") === "light") document.body.classList.add("light");
  btn.addEventListener("click", () => {
    document.body.classList.toggle("light");
    localStorage.setItem("theme", document.body.classList.contains("light") ? "light" : "dark");
  });
}

/* ── NAV / HAMBURGER ── */
function initNav() {
  const ham = document.getElementById("hamburger");
  const menu = document.getElementById("mobile-menu");
  if (ham) ham.addEventListener("click", () => menu.classList.toggle("open"));
  menu?.querySelectorAll("a").forEach(a => a.addEventListener("click", () => menu.classList.remove("open")));

  // Highlight active section in nav
  const sections = document.querySelectorAll("section[id]");
  const links = document.querySelectorAll(".nav-links a");
  const obs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        links.forEach(l => {
          l.style.color = l.getAttribute("href") === "#" + e.target.id ? "var(--text)" : "";
        });
      }
    });
  }, { threshold: 0.4 });
  sections.forEach(s => obs.observe(s));
}

/* ── MATRIX CANVAS ── */
function initMatrix() {
  const canvas = document.getElementById("matrix-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const resize = () => { canvas.width = canvas.offsetWidth; canvas.height = canvas.offsetHeight; };
  resize();
  window.addEventListener("resize", resize);

  const cols = Math.floor(canvas.width / 18);
  const drops = Array(cols).fill(1);
  const chars = "01アウエイオカキクケコサシスセソタ";

  setInterval(() => {
    ctx.fillStyle = "rgba(10,10,15,0.05)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#7c3aed";
    ctx.font = "14px DM Mono, monospace";
    drops.forEach((y, i) => {
      const c = chars[Math.floor(Math.random() * chars.length)];
      ctx.fillStyle = i % 5 === 0 ? "#c084fc" : "#3b1e6e";
      ctx.fillText(c, i * 18, y * 18);
      if (y * 18 > canvas.height && Math.random() > 0.975) drops[i] = 0;
      drops[i]++;
    });
  }, 50);
}

/* ── SCROLL REVEAL ── */
function initScrollReveal() {
  const els = document.querySelectorAll(".tl-card, .project-card, .edu-card, .repo-card, .about-grid, .skills-container, .contact-grid, .quote-box");
  els.forEach(el => el.setAttribute("data-scroll-reveal", ""));
  const obs = new IntersectionObserver(entries => {
    entries.forEach((e, i) => {
      if (e.isIntersecting) {
        setTimeout(() => e.target.classList.add("visible"), i * 60);
        obs.unobserve(e.target);
      }
    });
  }, { threshold: 0.1 });
  els.forEach(el => obs.observe(el));
}

/* ── PROJECT TOGGLES ── */
function initProjectToggles() {
  document.querySelectorAll(".project-expand").forEach(btn => {
    btn.addEventListener("click", () => {
      const list = btn.nextElementSibling;
      const open = !list.hidden;
      list.hidden = open;
      btn.textContent = open ? "Details ↓" : "Hide ↑";
    });
  });
}

/* ── SKILLS ── */
function initSkills() {
  const input = document.getElementById("skillInput");
  const btn = document.getElementById("addSkillBtn");
  const container = document.getElementById("custom-pills");
  if (!input || !btn) return;

  const add = () => {
    const val = input.value.trim();
    if (!val) return;
    const span = document.createElement("span");
    span.textContent = val;
    container.appendChild(span);
    input.value = "";
    input.focus();
  };
  btn.addEventListener("click", add);
  input.addEventListener("keydown", e => { if (e.key === "Enter") add(); });
}

/* ── CONTACT FORM ── */
function initContactForm() {
  const form = document.getElementById("contactForm");
  if (!form) return;
  form.addEventListener("submit", e => {
    e.preventDefault();
    const name = document.getElementById("contactName").value.trim();
    const email = document.getElementById("contactEmail").value.trim();
    const msg = document.getElementById("contactMessage").value.trim();

    ["nameError","emailError","messageError","formSuccess"].forEach(id => {
      document.getElementById(id).hidden = true;
    });

    let ok = true;
    if (!name) { document.getElementById("nameError").hidden = false; ok = false; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { document.getElementById("emailError").hidden = false; ok = false; }
    if (!msg) { document.getElementById("messageError").hidden = false; ok = false; }
    if (ok) { document.getElementById("formSuccess").hidden = false; form.reset(); }
  });
}

/* ── GITHUB API ── */
async function initGitHubRepos() {
  const loading = document.getElementById("github-loading");
  const errorDiv = document.getElementById("github-error");
  const cards = document.getElementById("github-cards");
  if (!cards) return;

  const fetch_repos = async () => {
    loading.hidden = false; errorDiv.hidden = true; cards.innerHTML = "";
    try {
      const res = await fetch("https://api.github.com/users/SamarAhmed1/repos?sort=updated&per_page=12");
      if (!res.ok) throw new Error();
      const repos = await res.json();
      loading.hidden = true;
      repos.forEach(r => {
        const d = document.createElement("div");
        d.className = "repo-card";
        d.setAttribute("data-scroll-reveal", "");
        d.innerHTML = `<h4><a href="${r.html_url}" target="_blank" rel="noopener">${r.name}</a></h4>
          <p>${r.description || "<em>No description</em>"}</p>
          <div class="repo-meta">
            ${r.language ? `<span class="repo-lang">${r.language}</span>` : ""}
            <span>⭐ ${r.stargazers_count}</span>
          </div>`;
        cards.appendChild(d);
      });
      // Animate newly added cards
      cards.querySelectorAll("[data-scroll-reveal]").forEach((el, i) => {
        setTimeout(() => el.classList.add("visible"), i * 60);
      });
    } catch {
      loading.hidden = true; errorDiv.hidden = false;
    }
  };

  document.getElementById("github-retry")?.addEventListener("click", fetch_repos);
  fetch_repos();
}

/* ── QUOTE API ── */
async function initQuoteAPI() {
  const text = document.getElementById("quote-text");
  const auth = document.getElementById("quote-author");
  const btn = document.getElementById("new-quote-btn");
  if (!text) return;

  const fallbacks = [
    { quote: "The only way to do great work is to love what you do.", author: "Steve Jobs" },
    { quote: "Security is always excessive until it's not enough.", author: "Robbie Sinclair" },
    { quote: "In the middle of difficulty lies opportunity.", author: "Albert Einstein" },
    { quote: "The best time to plant a tree was 20 years ago. The second best time is now.", author: "Chinese Proverb" }
  ];

  const fetchQuote = async () => {
    text.style.opacity = "0.3";
    try {
      const res = await fetch("https://dummyjson.com/quotes/random");
      const data = await res.json();
      text.textContent = data.quote;
      auth.textContent = "— " + data.author;
    } catch {
      const pick = fallbacks[Math.floor(Math.random() * fallbacks.length)];
      text.textContent = pick.quote;
      auth.textContent = "— " + pick.author;
    }
    text.style.opacity = "1";
  };

  btn?.addEventListener("click", fetchQuote);
  fetchQuote();
}
