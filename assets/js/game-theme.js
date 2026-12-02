/*==============================================================
  Game Developer theme - interactive touches
  Everything here is optional decoration: if this file is removed
  the site still works exactly as before.
==============================================================*/
(function () {
  "use strict";

  const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function storageGet(key) {
    try { return window.sessionStorage.getItem(key); } catch (e) { return null; }
  }
  function storageSet(key, value) {
    try { window.sessionStorage.setItem(key, value); } catch (e) { /* ignore */ }
  }

  /*------------------------------------------------------------
    1. Boot / loading screen (once per browser session)
  ------------------------------------------------------------*/
  function bootScreen() {
    if (reduceMotion || storageGet("gt-booted")) return;
    storageSet("gt-booted", "1");

    const boot = document.createElement("div");
    boot.className = "gt-boot";
    boot.innerHTML =
      '<div class="gt-boot-inner">' +
      '  <div class="gt-boot-title">Danial Shahzad</div>' +
      '  <div class="gt-boot-sub">Gameplay Programmer</div>' +
      '  <div class="gt-boot-bar"><span></span></div>' +
      '  <div class="gt-boot-status">Loading assets <b>0%</b></div>' +
      '  <div class="gt-boot-skip">Click to skip</div>' +
      '</div>';
    document.body.appendChild(boot);

    const fill = boot.querySelector(".gt-boot-bar span");
    const pct = boot.querySelector(".gt-boot-status b");
    const status = boot.querySelector(".gt-boot-status");
    const steps = ["Loading assets", "Compiling shaders", "Spawning player", "Ready"];
    const duration = 1400;
    const start = performance.now();
    let done = false;

    function finish() {
      if (done) return;
      done = true;
      boot.classList.add("gt-boot-out");
      setTimeout(() => boot.remove(), 450);
    }

    function tick(now) {
      if (done) return;
      const p = Math.min(1, (now - start) / duration);
      const value = Math.round(p * 100);
      fill.style.width = value + "%";
      status.firstChild.nodeValue = steps[Math.min(steps.length - 1, Math.floor(p * steps.length))] + " ";
      pct.textContent = value + "%";
      if (p < 1) requestAnimationFrame(tick);
      else setTimeout(finish, 250);
    }

    boot.addEventListener("click", finish);
    requestAnimationFrame(tick);
  }

  /*------------------------------------------------------------
    2. Typewriter that cycles through role titles in the hero
  ------------------------------------------------------------*/
  function roleTyper() {
    const el = document.getElementById("role-typer");
    if (!el) return;
    const roles = ["Gameplay Programmer", "Unity Developer", "Mobile Game Developer", "Android & iOS Developer"];
    if (reduceMotion) return;

    let roleIndex = 0;
    let charIndex = roles[0].length;
    let deleting = true;
    el.classList.add("typing");

    function step() {
      const word = roles[roleIndex];
      if (deleting) {
        charIndex--;
        el.textContent = word.slice(0, charIndex);
        if (charIndex <= 0) {
          deleting = false;
          roleIndex = (roleIndex + 1) % roles.length;
          return setTimeout(step, 300);
        }
        return setTimeout(step, 40);
      }
      const next = roles[roleIndex];
      charIndex++;
      el.textContent = next.slice(0, charIndex);
      if (charIndex >= next.length) {
        deleting = true;
        return setTimeout(step, 2200);
      }
      return setTimeout(step, 75);
    }

    setTimeout(step, 2600);
  }

  /*------------------------------------------------------------
    3. Achievement toasts the first time each section is opened
  ------------------------------------------------------------*/
  const achievements = {
    "#about": { icon: "bx bx-id-card", title: "Character Inspected", text: "Opened the Player Profile" },
    "#resume": { icon: "bx bx-book-open", title: "Lore Seeker", text: "Read the Quest Log" },
    "#portfolio": { icon: "bx bx-joystick", title: "Level Select", text: "Browsed the games I've built" }
  };
  const unlocked = {};
  let toastWrap = null;

  function showToast(a) {
    if (!toastWrap) {
      toastWrap = document.createElement("div");
      toastWrap.className = "gt-toasts";
      toastWrap.setAttribute("aria-live", "polite");
      document.body.appendChild(toastWrap);
    }
    const t = document.createElement("div");
    t.className = "gt-toast";
    t.innerHTML =
      '<i class="' + a.icon + '"></i>' +
      '<div><small>Achievement unlocked</small><b>' + a.title + '</b><span>' + a.text + '</span></div>';
    toastWrap.appendChild(t);
    requestAnimationFrame(() => t.classList.add("show"));
    setTimeout(() => {
      t.classList.remove("show");
      setTimeout(() => t.remove(), 400);
    }, 3200);
  }

  function hookAchievements() {
    document.addEventListener("click", function (e) {
      const link = e.target.closest && e.target.closest("#navbar .nav-link");
      if (!link) return;
      const hash = link.getAttribute("href");
      const a = achievements[hash];
      if (a && !unlocked[hash]) {
        unlocked[hash] = true;
        setTimeout(() => showToast(a), 500);
      }
    });
  }

  /*------------------------------------------------------------
    4. XP-style scroll progress bar under the top bar
  ------------------------------------------------------------*/
  function xpBar() {
    const bar = document.createElement("div");
    bar.className = "gt-xp";
    bar.innerHTML = "<span></span>";
    document.body.appendChild(bar);
    const fill = bar.firstChild;
    const header = document.getElementById("header");

    function update() {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? window.scrollY / max : 0;
      fill.style.width = (p * 100).toFixed(1) + "%";
      bar.classList.toggle("on", !!header && header.classList.contains("header-top"));
    }
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    document.addEventListener("click", () => setTimeout(update, 450));
    update();
  }

  /*------------------------------------------------------------
    5. Colour theme picker (palette button, bottom-left)
  ------------------------------------------------------------*/
  const themes = [
    { id: "cyan", name: "Cyber Cyan", colors: ["#22d3ee", "#ff4fd8"] },
    { id: "green", name: "Toxic Green", colors: ["#18d26e", "#ffd23f"] },
    { id: "crimson", name: "Crimson Strike", colors: ["#ff4655", "#ffc94a"] },
    { id: "purple", name: "Arcade Purple", colors: ["#a855f7", "#fbbf24"] }
  ];

  function applyTheme(id) {
    if (id === "cyan") document.documentElement.removeAttribute("data-theme");
    else document.documentElement.setAttribute("data-theme", id);
    try { window.localStorage.setItem("gt-theme", id); } catch (e) { /* ignore */ }
    document.querySelectorAll(".gt-theme-option").forEach(b => {
      b.setAttribute("aria-pressed", b.dataset.theme === id ? "true" : "false");
    });
  }

  function themePicker() {
    let current = "cyan";
    try { current = window.localStorage.getItem("gt-theme") || "cyan"; } catch (e) { /* ignore */ }

    const wrap = document.createElement("div");
    wrap.className = "gt-theme";
    wrap.innerHTML =
      '<button type="button" class="gt-theme-toggle" aria-expanded="false" title="Change colour theme">' +
      '<i class="bx bx-palette"></i></button>' +
      '<div class="gt-theme-panel" role="group" aria-label="Colour theme">' +
      '<div class="gt-theme-title">Colour Theme</div>' +
      themes.map(t =>
        '<button type="button" class="gt-theme-option" data-theme="' + t.id + '" aria-pressed="false">' +
        '<span class="sw" style="background: linear-gradient(135deg, ' + t.colors[0] + ' 0 55%, ' + t.colors[1] + ' 55% 100%)"></span>' +
        t.name + '</button>'
      ).join("") +
      '</div>';
    document.body.appendChild(wrap);

    const toggle = wrap.querySelector(".gt-theme-toggle");
    toggle.addEventListener("click", () => {
      const open = wrap.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    wrap.querySelectorAll(".gt-theme-option").forEach(b => {
      b.addEventListener("click", () => applyTheme(b.dataset.theme));
    });
    document.addEventListener("click", e => {
      if (!wrap.contains(e.target)) {
        wrap.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });

    applyTheme(current);
  }

  /*------------------------------------------------------------
    6. Press Enter on the home screen = Press Start
  ------------------------------------------------------------*/
  function enterToStart() {
    document.addEventListener("keydown", function (e) {
      if (e.key !== "Enter") return;
      const header = document.getElementById("header");
      if (!header || header.classList.contains("header-top")) return;
      const tag = (document.activeElement && document.activeElement.tagName) || "";
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "A" || tag === "BUTTON") return;
      const start = document.querySelector("#header .press-start");
      if (start) start.click();
    });
  }

  // The script tag sits at the end of <body>, so the boot screen can go up right away (no flash of the page)
  if (document.body) bootScreen();

  document.addEventListener("DOMContentLoaded", function () {
    if (!document.querySelector(".gt-boot") && !storageGet("gt-booted")) bootScreen();
    roleTyper();
    hookAchievements();
    xpBar();
    // Colour theme picker is switched off: the site is locked to Cyber Cyan.
    // Uncomment the next line to bring the palette button back.
    // themePicker();
    enterToStart();
  });
})();
