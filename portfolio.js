"use strict";

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const motion = window.matchMedia("(prefers-reduced-motion: reduce)");

/* ----------------------------------------------------
   Audio Synthesizer for tactile UI sound effects
   (Native Web Audio API — zero external dependencies)
---------------------------------------------------- */
let audioCtx = null;
let soundEnabled = false;
try {
  soundEnabled = localStorage.getItem("portfolio-sound") === "true";
} catch { /* Storage optional */ }

const soundButton = $(".sound-toggle");
if (soundButton) {
  soundButton.setAttribute("aria-pressed", String(soundEnabled));
  soundButton.title = soundEnabled ? "Mute UI sound effects" : "Enable UI sound effects";
  soundButton.addEventListener("click", () => {
    soundEnabled = !soundEnabled;
    soundButton.setAttribute("aria-pressed", String(soundEnabled));
    soundButton.title = soundEnabled ? "Mute UI sound effects" : "Enable UI sound effects";
    try { localStorage.setItem("portfolio-sound", String(soundEnabled)); } catch {}
    if (soundEnabled) {
      playSound("success");
      notify("Sound effects enabled! 🔊");
    } else {
      notify("Sound effects muted 🔇");
    }
  });
}

function playSound(type) {
  if (!soundEnabled) return;
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;
    if (!audioCtx) audioCtx = new AudioContextClass();
    if (audioCtx.state === "suspended") audioCtx.resume();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    const now = audioCtx.currentTime;

    if (type === "click") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(750, now);
      osc.frequency.exponentialRampToValueAtTime(380, now + 0.04);
      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
      osc.start(now);
      osc.stop(now + 0.04);
    } else if (type === "water") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(500, now);
      osc.frequency.exponentialRampToValueAtTime(1100, now + 0.07);
      gain.gain.setValueAtTime(0.07, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
      osc.start(now);
      osc.stop(now + 0.08);
    } else if (type === "switch") {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(840, now + 0.06);
      gain.gain.setValueAtTime(0.05, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
      osc.start(now);
      osc.stop(now + 0.06);
    } else if (type === "success") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(440, now);
      osc.frequency.setValueAtTime(659.25, now + 0.07);
      osc.frequency.setValueAtTime(880, now + 0.14);
      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
      osc.start(now);
      osc.stop(now + 0.28);
    }
  } catch { /* Silent fail if audio is blocked */ }
}

/* ----------------------------------------------------
   Themes & Accent Palettes
---------------------------------------------------- */
const themeButton = $(".theme-toggle");
let chosenTheme;
try { chosenTheme = localStorage.getItem("portfolio-theme"); } catch {}

function setTheme(theme, persist = false) {
  const dark = theme === "dark";
  document.documentElement.dataset.theme = dark ? "dark" : "light";
  if (themeButton) {
    themeButton.setAttribute("aria-pressed", String(dark));
    themeButton.setAttribute("aria-label", `Switch to ${dark ? "light" : "dark"} mode`);
    themeButton.title = `Switch to ${dark ? "light" : "dark"} mode`;
  }
  const metaTheme = $("meta[name='theme-color']");
  if (metaTheme) metaTheme.content = dark ? "#0a0e17" : "#f8fafc";
  window.dispatchEvent(new CustomEvent("themechange", { detail: { theme } }));
  if (window.ScrollTrigger) window.ScrollTrigger.refresh();
  if (persist) {
    chosenTheme = theme;
    playSound("switch");
    try { localStorage.setItem("portfolio-theme", theme); } catch {}
  }
}
setTheme(["light", "dark"].includes(chosenTheme) ? chosenTheme : "dark");
if (themeButton) {
  themeButton.addEventListener("click", () => setTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark", true));
}

const accentButtons = $$("[data-accent]").filter(element => element.matches("button"));
const accents = ["sky", "indigo", "coral"];
function setAccent(accent, persist = false) {
  if (!accents.includes(accent)) accent = "sky";
  document.documentElement.dataset.accent = accent;
  accentButtons.forEach(button => button.setAttribute("aria-pressed", String(button.dataset.accent === accent)));
  if (persist) {
    playSound("click");
    try { localStorage.setItem("portfolio-accent", accent); } catch {}
  }
}
let savedAccent;
try { savedAccent = localStorage.getItem("portfolio-accent"); } catch {}
setAccent(accents.includes(savedAccent) ? savedAccent : "sky");
accentButtons.forEach(button => button.addEventListener("click", () => setAccent(button.dataset.accent, true)));

function randomAccent() {
  const current = document.documentElement.dataset.accent;
  const others = accents.filter(a => a !== current);
  const next = others[Math.floor(Math.random() * others.length)];
  setAccent(next, true);
  notify(`Color palette switched to ${next.toUpperCase()}! 🎨`);
}

/* ----------------------------------------------------
   Interactive Playground
---------------------------------------------------- */
const labModes = {
  build: {
    title: "A useful idea, made tangible.",
    description: "I enjoy connecting practical problems with software: clearer records, simpler checks, and a next step people can easily understand.",
    code: '// My building mindset\nconst project = {\n  startWith: "an everyday community need",\n  build: ["Progressive Web Apps", "Android", "Cloud"],\n  aimFor: "tangible, reliable utility"\n};'
  },
  design: {
    title: "Every detail has a job to do.",
    description: "I care about interfaces that explain themselves. Clear typography, immediate feedback, and thoughtful accessibility help people feel in total control.",
    code: '// My interface checklist\nconst experience = {\n  navigation: "effortless to navigate",\n  feedback: "clear, reassuring and timely",\n  details: "thoughtful, never clutter"\n};'
  },
  pwa: {
    title: "AquaFlow Architecture & Cloud Flow.",
    description: "Engineered as an offline-capable PWA with React 18 and Vite. Connected to Firebase Firestore with multi-tenant transactions and WebAuthn passkeys.",
    code: '// AquaFlow production stack\nconst architecture = {\n  frontend: "React 18 + Vite + Tailwind",\n  auth: "Biometric Passkeys (WebAuthn)",\n  database: "Multi-tenant Firestore Transactions",\n  deployment: "Vercel Edge Cloud"\n};'
  },
  learn: {
    title: "Stay curious. Keep building.",
    description: "As an IT senior at St. Anthony’s College, I learn through shipping code, questioning assumptions, and refining what works.",
    code: '// Continuous growth cycle\nconst learning = {\n  explore: "one emerging concept",\n  practice: "ship a working implementation",\n  reflect: "how does this serve the user?"\n};'
  }
};
const labButtons = $$("[data-lab-mode]");
function selectLabMode(mode) {
  const content = labModes[mode];
  const title = $("#lab-title");
  const description = $("#lab-description");
  const code = $("#lab-code");
  if (!content || !title || !description || !code) return;
  labButtons.forEach(button => button.setAttribute("aria-pressed", String(button.dataset.labMode === mode)));
  title.textContent = content.title;
  description.textContent = content.description;
  code.textContent = content.code;
  playSound("switch");
  scheduleScrollUpdate();
}
labButtons.forEach(button => button.addEventListener("click", () => selectLabMode(button.dataset.labMode)));

const labCopyBtn = $("#lab-copy-btn");
if (labCopyBtn) {
  labCopyBtn.addEventListener("click", async () => {
    const code = $("#lab-code");
    if (!code) return;
    try {
      await navigator.clipboard.writeText(code.textContent);
      playSound("success");
      notify("Code snippet copied to clipboard! 📋");
    } catch {
      notify("Select the code to copy.");
    }
  });
}

/* ----------------------------------------------------
   Mobile Navigation Menu
---------------------------------------------------- */
const menuButton = $(".menu-toggle");
const navigation = $("#primary-links");
function setMenu(open) {
  if (!menuButton || !navigation) return;
  menuButton.setAttribute("aria-expanded", String(open));
  menuButton.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
  navigation.classList.toggle("is-open", open);
}
if (menuButton && navigation) {
  menuButton.addEventListener("click", () => setMenu(menuButton.getAttribute("aria-expanded") !== "true"));
  navigation.addEventListener("click", event => { if (event.target.closest("a")) setMenu(false); });
  document.addEventListener("click", event => { if (!event.target.closest(".site-header")) setMenu(false); });
  window.matchMedia("(max-width: 600px)").addEventListener("change", () => setMenu(false));
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && menuButton.getAttribute("aria-expanded") === "true") { setMenu(false); menuButton.focus(); }
  });
}

/* ----------------------------------------------------
   Project Tabs, Filters & Pagination
---------------------------------------------------- */
const projectTabs = $$("[data-project]");
function selectProject(id, focus = false, silent = false) {
  if (!projectTabs.some(tab => tab.dataset.project === id)) return;
  projectTabs.forEach(tab => {
    const active = tab.dataset.project === id;
    tab.setAttribute("aria-selected", String(active));
    tab.tabIndex = active ? 0 : -1;
    const panel = $(`#${tab.getAttribute("aria-controls")}`);
    if (panel) panel.hidden = !active;
    if (active && focus) tab.focus();
  });
  const currentIndex = projectTabs.findIndex(tab => tab.dataset.project === id);
  const posElem = $("#project-position");
  if (posElem) {
    posElem.textContent = `${String(currentIndex + 1).padStart(2, "0")} / ${String(projectTabs.length).padStart(2, "0")}`;
    posElem.setAttribute("aria-label", `Project ${currentIndex + 1} of ${projectTabs.length}: ${$("strong", projectTabs[currentIndex]).textContent}`);
  }
  if (!silent) {
    playSound("click");
    scheduleScrollUpdate();
  }
}

projectTabs.forEach((tab, index) => {
  tab.addEventListener("click", () => selectProject(tab.dataset.project));
  tab.addEventListener("keydown", event => {
    if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const next = event.key === "Home" ? 0 : event.key === "End" ? projectTabs.length - 1 : (index + (event.key === "ArrowRight" ? 1 : -1) + projectTabs.length) % projectTabs.length;
    selectProject(projectTabs[next].dataset.project, true);
  });
});

$$("[data-project-step]").forEach(button => button.addEventListener("click", () => {
  const current = projectTabs.findIndex(tab => tab.getAttribute("aria-selected") === "true");
  const next = (current + Number(button.dataset.projectStep) + projectTabs.length) % projectTabs.length;
  selectProject(projectTabs[next].dataset.project);
}));

/* Work Category Filter Pills */
const workFilterBtns = $$(".work-filter-btn");
workFilterBtns.forEach(btn => {
  btn.addEventListener("click", () => {
    const filter = btn.dataset.filter;
    workFilterBtns.forEach(b => b.setAttribute("aria-pressed", String(b === btn)));
    playSound("switch");

    if (filter === "all") {
      projectTabs.forEach(t => { t.hidden = false; });
    } else {
      projectTabs.forEach(t => {
        const categories = (t.dataset.category || "").split(" ");
        const matches = categories.includes(filter);
        t.hidden = !matches;
      });
      // If current tab is hidden, switch to the first visible one
      const currentTab = projectTabs.find(t => t.getAttribute("aria-selected") === "true");
      if (currentTab && currentTab.hidden) {
        const firstVisible = projectTabs.find(t => !t.hidden);
        if (firstVisible) selectProject(firstVisible.dataset.project);
      }
    }
  });
});

/* ----------------------------------------------------
   Interactive AquaFlow Simulator
---------------------------------------------------- */
let afContainerPrice = 35;
let afContainerType = "slim";
let afQuantity = 2;
let afSimulatorTimer = null;

const afProductBtns = $$(".af-product-btn");
afProductBtns.forEach(btn => {
  btn.addEventListener("click", () => {
    afProductBtns.forEach(b => {
      b.classList.remove("active");
      b.setAttribute("aria-checked", "false");
    });
    btn.classList.add("active");
    btn.setAttribute("aria-checked", "true");
    afContainerType = btn.dataset.afType;
    afContainerPrice = Number(btn.dataset.price);
    playSound("water");
    updateAfTotal();
  });
});

const afMinusBtn = $("#af-minus");
const afPlusBtn = $("#af-plus");
const afQtyElem = $("#af-qty");
const afTotalElem = $("#af-total");

function updateAfTotal() {
  if (afQtyElem) afQtyElem.textContent = String(afQuantity);
  if (afTotalElem) afTotalElem.textContent = `₱${(afQuantity * afContainerPrice).toFixed(2)}`;
}

if (afMinusBtn && afPlusBtn) {
  afMinusBtn.addEventListener("click", () => {
    if (afQuantity > 1) {
      afQuantity -= 1;
      playSound("click");
      updateAfTotal();
    }
  });
  afPlusBtn.addEventListener("click", () => {
    if (afQuantity < 20) {
      afQuantity += 1;
      playSound("click");
      updateAfTotal();
    }
  });
}

const afOrderTrigger = $("#af-order-trigger");
const afStatusTitle = $("#af-status-title");
const afStatusDesc = $("#af-status-desc");
const afResetDemo = $("#af-reset-demo");
const afSteps = [$("#af-step-1"), $("#af-step-2"), $("#af-step-3"), $("#af-step-4")];

if (afOrderTrigger) {
  afOrderTrigger.addEventListener("click", () => {
    playSound("water");
    afOrderTrigger.disabled = true;
    afOrderTrigger.innerHTML = '<span>Processing Order...</span> <span aria-hidden="true">⏳</span>';
    clearTimeout(afSimulatorTimer);

    // Step 1: Placed
    afSteps.forEach(s => s && s.classList.remove("done", "current"));
    if (afSteps[0]) afSteps[0].classList.add("done");
    if (afStatusTitle) afStatusTitle.textContent = "Order Placed & Confirmed!";
    if (afStatusDesc) afStatusDesc.textContent = `Allocated ${afQuantity}x ${afContainerType === "slim" ? "Slim 5-Gal" : "Round 5-Gal"} (₱${(afQuantity * afContainerPrice).toFixed(2)})`;

    // Step 2: Station preparing (after 700ms)
    afSimulatorTimer = setTimeout(() => {
      playSound("click");
      if (afSteps[1]) afSteps[1].classList.add("done");
      if (afStatusTitle) afStatusTitle.textContent = "Water Refilling in Progress";
      if (afStatusDesc) afStatusDesc.textContent = "Multi-stage filtration & bottle sanitization completed.";

      // Step 3: Rider Dispatched (after 1500ms)
      afSimulatorTimer = setTimeout(() => {
        playSound("click");
        if (afSteps[2]) afSteps[2].classList.add("done");
        if (afStatusTitle) afStatusTitle.textContent = "Rider Dispatched to Address";
        if (afStatusDesc) afStatusDesc.textContent = "Driver is on transit in San Jose de Buenavista queue.";

        // Step 4: Delivered (after 2300ms)
        afSimulatorTimer = setTimeout(() => {
          playSound("success");
          if (afSteps[3]) {
            afSteps[3].classList.add("done", "current");
          }
          if (afStatusTitle) afStatusTitle.textContent = "Delivered to Customer! 🎉";
          if (afStatusDesc) afStatusDesc.textContent = "Order completed in simulated queue. Try the live Vercel app!";
          afOrderTrigger.innerHTML = '<span>Order Completed!</span> <span aria-hidden="true">✓</span>';
          if (afResetDemo) afResetDemo.hidden = false;
        }, 800);
      }, 800);
    }, 700);
  });
}

if (afResetDemo) {
  afResetDemo.addEventListener("click", () => {
    clearTimeout(afSimulatorTimer);
    afSteps.forEach(s => s && s.classList.remove("done", "current"));
    if (afStatusTitle) afStatusTitle.textContent = "Ready to order";
    if (afStatusDesc) afStatusDesc.textContent = "Cash on delivery · Standard refill queue";
    if (afOrderTrigger) {
      afOrderTrigger.disabled = false;
      afOrderTrigger.innerHTML = '<span>Place Refill Order</span> <span aria-hidden="true">💧</span>';
    }
    afResetDemo.hidden = true;
    playSound("click");
  });
}

/* ----------------------------------------------------
   Interactive TODA Municipal Fare Calculator
---------------------------------------------------- */
const todaRouteSelect = $("#toda-route-select");
const todaChips = $$(".toda-chip");
const todaSpecialCheckbox = $("#toda-special-trip");
const todaFareElem = $("#toda-calculated-fare");
const todaNoteElem = $("#toda-fare-note");
const todaReportBtn = $("#toda-report-btn");

let todaPassengerType = "regular";

function updateTodaFare() {
  if (!todaRouteSelect || !todaFareElem) return;
  const selectedOption = todaRouteSelect.selectedOptions[0];
  if (!selectedOption) return;

  const regFare = parseFloat(selectedOption.dataset.reg) || 15;
  const discFare = parseFloat(selectedOption.dataset.disc) || 12;
  const isSpecial = todaSpecialCheckbox ? todaSpecialCheckbox.checked : false;

  let finalFare = todaPassengerType === "regular" ? regFare : discFare;
  if (isSpecial) {
    // Pakyaw / Solo charter ride: 3x regular standard fare
    finalFare = regFare * 3;
  }

  todaFareElem.textContent = `₱${finalFare.toFixed(2)}`;
  if (todaNoteElem) {
    if (isSpecial) {
      todaNoteElem.textContent = "Special Trip / Pakyaw (Solo Charter — 3x base rate)";
    } else if (todaPassengerType !== "regular") {
      todaNoteElem.textContent = `20% Statutory Discount applied (${todaPassengerType.toUpperCase()})`;
    } else {
      todaNoteElem.textContent = "Regulated standard rate (MO 2022-18 & 2024-01)";
    }
  }
}

if (todaRouteSelect) {
  todaRouteSelect.addEventListener("change", () => {
    playSound("click");
    updateTodaFare();
  });
}

todaChips.forEach(chip => {
  chip.addEventListener("click", () => {
    todaChips.forEach(c => c.classList.remove("active"));
    chip.classList.add("active");
    todaPassengerType = chip.dataset.ptype || "regular";
    playSound("click");
    updateTodaFare();
  });
});

if (todaSpecialCheckbox) {
  todaSpecialCheckbox.addEventListener("change", () => {
    playSound("click");
    updateTodaFare();
  });
}

if (todaReportBtn) {
  todaReportBtn.addEventListener("click", () => {
    playSound("switch");
    notify("Simulated Incident: Hotlines for San Jose TMO (0917-XXX-TODA) & San Jose MPS ready.");
  });
}

/* ----------------------------------------------------
   Interactive SAC ISPSO ScholarLink Grant Switcher
---------------------------------------------------- */
const ispsoGrantBtns = $$(".ispso-grant-btn");
const ispsoTitleElem = $("#ispso-grant-title");
const ispsoAmountElem = $("#ispso-grant-amount");

const ispsoGrantsData = {
  tes: {
    title: "UniFAST Tertiary Education Subsidy (TES)",
    amount: "₱20,000.00 / sem",
    color: "#780000"
  },
  tdp: {
    title: "Tulong Dunong Program for TES (TDP-TES)",
    amount: "₱7,500.00 / sem",
    color: "#780000"
  },
  caritas: { title: "Caritas Manila Youth Servant Leadership (YSLLP)", amount: "₱15,000.00 / sem", color: "#991b1b" },
  cas: {
    title: "College of Arts & Sciences Working Scholar",
    amount: "100% Tuition Waiver",
    color: "#0f766e"
  }
};

ispsoGrantBtns.forEach(btn => {
  btn.addEventListener("click", () => {
    ispsoGrantBtns.forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    const grantKey = btn.dataset.grant;
    const grant = ispsoGrantsData[grantKey];
    if (grant) {
      if (ispsoTitleElem) ispsoTitleElem.textContent = grant.title;
      if (ispsoAmountElem) {
        ispsoAmountElem.textContent = grant.amount;
        ispsoAmountElem.style.color = grant.color;
      }
    }
    playSound("click");
  });
});

/* ----------------------------------------------------
   Interactive MotoRelease Yamaha Verification Simulator
---------------------------------------------------- */
const mrRecordSelect = $("#mr-record-select");
const mrModelName = $("#mr-model-name");
const mrOwnerInfo = $("#mr-owner-info");
const mrOverallBadge = $("#mr-overall-badge");
const mrOrcrStatus = $("#mr-orcr-status");
const mrPlateStatus = $("#mr-plate-status");

const mrRecordsData = {
  rec1: {
    model: "Yamaha NMAX 155 ABS",
    owner: "Owner: J*** D** · Engine: G3M•••••56 · Acquired: Sep 2026",
    overallText: "Ready for Release ✓",
    overallClass: "ready",
    orcrHtml: "Verified Available ✓",
    plateHtml: "Metal Plate Ready ✓"
  },
  rec2: {
    model: "Yamaha Aerox 155 S-Version",
    owner: "Owner: M**** C**** S***** · Engine: B65•••••40 · Acquired: Aug 2026",
    overallText: "Documents Claimed ✓",
    overallClass: "ready",
    orcrHtml: "Released to Owner ✓",
    plateHtml: "Plate Installed ✓"
  },
  rec3: {
    model: "Yamaha Mio Fazzio 125 Hybrid",
    owner: "Owner: P**** R**** · Engine: E3R•••••21 · Acquired: Oct 2026",
    overallText: "In LTO Registration ⏳",
    overallClass: "pending",
    orcrHtml: "LTO Processing (Day 8/14) ⏳",
    plateHtml: "Production Queue ⏳"
  },
  rec4: { model: "Yamaha Sniper 155R", owner: "Owner: A*** G****** · Engine: G3N•••••12 · Acquired: Oct 2026", overallText: "Metal Plate Ready ✓", overallClass: "ready", orcrHtml: "Verified Available ✓", plateHtml: "Metal Plate Ready ✓" }
};

if (mrRecordSelect) {
  mrRecordSelect.addEventListener("change", () => {
    const rec = mrRecordsData[mrRecordSelect.value];
    if (rec) {
      if (mrModelName) mrModelName.textContent = rec.model;
      if (mrOwnerInfo) mrOwnerInfo.textContent = rec.owner;
      if (mrOverallBadge) {
        mrOverallBadge.textContent = rec.overallText;
        mrOverallBadge.className = `mr-badge ${rec.overallClass}`;
      }
      if (mrOrcrStatus) mrOrcrStatus.textContent = rec.orcrHtml;
      if (mrPlateStatus) mrPlateStatus.textContent = rec.plateHtml;
    }
    playSound("click");
  });
}

/* ----------------------------------------------------
   Interactive EcoCollect SJ Waste Operations Simulator
---------------------------------------------------- */
const ecoBarangaySelect = $("#eco-barangay-select");
const ecoBarangayName = $("#eco-barangay-name");
const ecoStatusTag = $("#eco-status-tag");
const ecoScheduleMeta = $("#eco-schedule-meta");
const ecoChips = $$(".eco-chip");
const ecoCatTitle = $("#eco-cat-title");
const ecoCatDetails = $("#eco-cat-details");

const ecoBarangayData = {
  funda: {
    name: "Barangay Funda-Dalipe Collection",
    tagText: "Awaiting Confirmation ⏳",
    tagClass: "pending",
    meta: "Schedule: Mon (Madunot) · Wed (Mabaligya) · Fri (Di-madunot) — Awaiting MENRO signed executive reference."
  },
  atabay: {
    name: "Barangay Atabay Collection",
    tagText: "MENRO Verified ✓",
    tagClass: "ready",
    meta: "Schedule: Tue & Sat 6:00 AM · Truck SJ-02 — Verified under MENRO-RES-2026-088."
  }
};

const ecoCategoryData = {
  bio: {
    title: "Madunot (Biodegradable Waste)",
    desc: "Food leftovers, fruit peels, garden cuttings, vegetable scraps. Collection: Mondays 6:00 AM – 9:00 AM."
  },
  rec: {
    title: "Mabaligya (Recyclable Waste)",
    desc: "Clean cardboard, PET bottles, scrap metal, glass bottles, tin cans. Brought to Funda MRF or junk shops."
  },
  res: {
    title: "Di-madunot (Residual Waste)",
    desc: "Sachets, single-use plastics, candy wrappers, dirty packaging. Scheduled for municipal sanitary landfill."
  },
  haz: {
    title: "Delikado (Special / Hazardous Waste)",
    desc: "Broken glass, e-waste, expired medicine, household chemicals, batteries. Requires special MENRO handling."
  }
};

if (ecoBarangaySelect) {
  ecoBarangaySelect.addEventListener("change", () => {
    const data = ecoBarangayData[ecoBarangaySelect.value];
    if (data) {
      if (ecoBarangayName) ecoBarangayName.textContent = data.name;
      if (ecoStatusTag) {
        ecoStatusTag.textContent = data.tagText;
        ecoStatusTag.className = `eco-verify-tag ${data.tagClass}`;
      }
      if (ecoScheduleMeta) {
        const parts = data.meta.split(" — ");
        ecoScheduleMeta.innerHTML = `<strong>${parts[0]}</strong><br><span style="color: ${data.tagClass === 'ready' ? '#059669' : '#64748b'};">${parts[1]}</span>`;
      }
    }
    playSound("click");
  });
}

ecoChips.forEach(chip => {
  chip.addEventListener("click", () => {
    ecoChips.forEach(c => c.classList.remove("active"));
    chip.classList.add("active");
    const cat = ecoCategoryData[chip.dataset.cat];
    if (cat) {
      if (ecoCatTitle) ecoCatTitle.textContent = cat.title;
      if (ecoCatDetails) ecoCatDetails.textContent = cat.desc;
    }
    playSound("click");
  });
});

/* ----------------------------------------------------
   Interactive AntiqueSupply B2B Procurement Simulator
---------------------------------------------------- */
let asQuantity = 2;
let asCurrentPrice = 4250;
let asCurrentUnit = "50kg Sack";
let asCurrentMoq = 2;
let asPipelineTimer = null;

const asProdBtns = $$(".as-prod-btn");
const asCoopName = $("#as-coop-name");
const asProdUnitPrice = $("#as-prod-unit-price");
const asQtyVal = $("#as-qty-val");
const asTotalVal = $("#as-total-val");
const asQtyMinus = $("#as-qty-minus");
const asQtyPlus = $("#as-qty-plus");
const asTriggerOrder = $("#as-trigger-order");
const asResetOrder = $("#as-reset-order");
const asStatusLabel = $("#as-status-label");
const asSteps = [$("#as-step-1"), $("#as-step-2"), $("#as-step-3"), $("#as-step-4"), $("#as-step-5")];

function updateAsCalculations() {
  const freight = 350; // standard Panay freight allocation
  const total = (asQuantity * asCurrentPrice) + freight;
  if (asQtyVal) asQtyVal.textContent = String(asQuantity);
  if (asTotalVal) asTotalVal.textContent = `₱${total.toLocaleString("en-PH", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

asProdBtns.forEach(btn => {
  btn.addEventListener("click", () => {
    asProdBtns.forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    asCurrentPrice = Number(btn.dataset.price);
    asCurrentUnit = btn.dataset.unit;
    asCurrentMoq = Number(btn.dataset.moq) || 1;
    asQuantity = Math.max(asQuantity, asCurrentMoq);
    if (asCoopName) asCoopName.textContent = btn.dataset.coop;
    if (asProdUnitPrice) asProdUnitPrice.textContent = `₱${asCurrentPrice.toLocaleString("en-PH", { minimumFractionDigits: 2 })} / ${asCurrentUnit}`;
    playSound("click");
    updateAsCalculations();
  });
});

if (asQtyMinus && asQtyPlus) {
  asQtyMinus.addEventListener("click", () => {
    if (asQuantity > asCurrentMoq) {
      asQuantity -= 1;
      playSound("click");
      updateAsCalculations();
    }
  });
  asQtyPlus.addEventListener("click", () => {
    if (asQuantity < 50) {
      asQuantity += 1;
      playSound("click");
      updateAsCalculations();
    }
  });
}

if (asTriggerOrder) {
  asTriggerOrder.addEventListener("click", () => {
    playSound("click");
    asTriggerOrder.disabled = true;
    asTriggerOrder.innerHTML = '<span>Locking Inventory in Supabase...</span> <span aria-hidden="true">⏳</span>';
    clearTimeout(asPipelineTimer);

    // Step 1: Submit PO
    asSteps.forEach(s => s && s.classList.remove("done", "current"));
    if (asSteps[0]) asSteps[0].classList.add("done");
    if (asStatusLabel) asStatusLabel.textContent = "PO Submitted · Stock Reserved";

    // Step 2: Supplier Confirmed (700ms)
    asPipelineTimer = setTimeout(() => {
      playSound("click");
      if (asSteps[1]) asSteps[1].classList.add("done");
      if (asStatusLabel) asStatusLabel.textContent = "Cooperative Accepted PO ✓";

      // Step 3: Preparing (1500ms)
      asPipelineTimer = setTimeout(() => {
        playSound("click");
        if (asSteps[2]) asSteps[2].classList.add("done");
        if (asStatusLabel) asStatusLabel.textContent = "Packing & Freight Verification";

        // Step 4: Dispatched (2300ms)
        asPipelineTimer = setTimeout(() => {
          playSound("click");
          if (asSteps[3]) asSteps[3].classList.add("done");
          if (asStatusLabel) asStatusLabel.textContent = "In Transit (Panay Freight Line)";

          // Step 5: Delivered (3100ms)
          asPipelineTimer = setTimeout(() => {
            playSound("success");
            if (asSteps[4]) asSteps[4].classList.add("done", "current");
            if (asStatusLabel) asStatusLabel.textContent = "Delivered to Receiving Dock! 🎉";
            asTriggerOrder.innerHTML = '<span>PO Completed!</span> <span aria-hidden="true">✓</span>';
            if (asResetOrder) asResetOrder.hidden = false;
          }, 800);
        }, 800);
      }, 800);
    }, 700);
  });
}

if (asResetOrder) {
  asResetOrder.addEventListener("click", () => {
    clearTimeout(asPipelineTimer);
    asSteps.forEach(s => s && s.classList.remove("done", "current"));
    if (asStatusLabel) asStatusLabel.textContent = "Ready to Submit PO";
    if (asTriggerOrder) {
      asTriggerOrder.disabled = false;
      asTriggerOrder.innerHTML = '<span>Simulate B2B PO Dispatch</span> <span aria-hidden="true">⚡</span>';
    }
    asResetOrder.hidden = true;
    playSound("click");
  });
}

/* ----------------------------------------------------
   Interactive AntiqueRide Smart Tricycle Dispatch Simulator
---------------------------------------------------- */
const arRouteSelect = $("#ar-route-select");
const arChips = $$(".ar-chip");
const arTodaName = $("#ar-toda-name");
const arPinDisplay = $("#ar-pin-display");
const arFareRule = $("#ar-fare-rule");
const arFareDisplay = $("#ar-fare-display");
const arStatusLabel = $("#ar-status-label");
const arSteps = [$("#ar-step-1"), $("#ar-step-2"), $("#ar-step-3"), $("#ar-step-4")];
const arTriggerDispatch = $("#ar-trigger-dispatch");
const arResetDispatch = $("#ar-reset-dispatch");

let arPassengerType = "regular";
let arDispatchTimer = null;

function updateArFare() {
  if (!arRouteSelect || !arFareDisplay) return;
  const opt = arRouteSelect.selectedOptions[0];
  if (!opt) return;

  const baseFare = parseFloat(opt.dataset.fare) || 15.00;
  const discFare = parseFloat(opt.dataset.disc) || 12.00;
  const toda = opt.dataset.toda || "Tradetown TODA (TTODA)";
  if (arTodaName) arTodaName.textContent = toda;

  let calculated = baseFare;
  if (arPassengerType === "pakyaw") {
    calculated = 50.00;
    if (arFareRule) arFareRule.textContent = "Special Charter / Solo Pakyaw Rate";
  } else if (arPassengerType !== "regular") {
    calculated = discFare;
    if (arFareRule) arFareRule.textContent = `20% Statutory Discount (${arPassengerType.toUpperCase()})`;
  } else {
    calculated = baseFare;
    if (arFareRule) arFareRule.textContent = "Municipal Tariff (MO No. 2023-014)";
  }

  arFareDisplay.textContent = `₱${calculated.toFixed(2)}`;
}

if (arRouteSelect) {
  arRouteSelect.addEventListener("change", () => {
    playSound("click");
    updateArFare();
  });
}

arChips.forEach(chip => {
  chip.addEventListener("click", () => {
    arChips.forEach(c => c.classList.remove("active"));
    chip.classList.add("active");
    arPassengerType = chip.dataset.ptype || "regular";
    playSound("click");
    updateArFare();
  });
});

if (arTriggerDispatch) {
  arTriggerDispatch.addEventListener("click", () => {
    playSound("switch");
    arTriggerDispatch.disabled = true;
    arTriggerDispatch.innerHTML = '<span>Broadcasting to Terminal Queue...</span> <span aria-hidden="true">📡</span>';
    clearTimeout(arDispatchTimer);

    // Generate random 4-digit security PIN
    const generatedPin = Math.floor(1000 + Math.random() * 9000);
    if (arPinDisplay) arPinDisplay.textContent = `PIN: ${generatedPin}`;

    // Step 1: Dispatch
    arSteps.forEach(s => s && s.classList.remove("done", "current"));
    if (arSteps[0]) arSteps[0].classList.add("done");
    if (arStatusLabel) arStatusLabel.textContent = "Searching nearby drivers...";

    // Step 2: Matched (700ms)
    arDispatchTimer = setTimeout(() => {
      playSound("click");
      if (arSteps[1]) arSteps[1].classList.add("done");
      if (arStatusLabel) arStatusLabel.textContent = "Matched: Unit #204 (TTODA)";

      // Step 3: Arrived (1500ms)
      arDispatchTimer = setTimeout(() => {
        playSound("click");
        if (arSteps[2]) arSteps[2].classList.add("done");
        if (arStatusLabel) arStatusLabel.textContent = "Driver Arrived at Pickup!";

        // Step 4: Started (2300ms)
        arDispatchTimer = setTimeout(() => {
          playSound("success");
          if (arSteps[3]) {
            arSteps[3].classList.add("done", "current");
          }
          if (arStatusLabel) arStatusLabel.textContent = "PIN Verified ✓ Trip in Progress!";
          arTriggerDispatch.innerHTML = '<span>Ride Active</span> <span aria-hidden="true">🛵</span>';
          if (arResetDispatch) arResetDispatch.hidden = false;
        }, 800);
      }, 800);
    }, 700);
  });
}

if (arResetDispatch) {
  arResetDispatch.addEventListener("click", () => {
    clearTimeout(arDispatchTimer);
    arSteps.forEach(s => s && s.classList.remove("done", "current"));
    if (arStatusLabel) arStatusLabel.textContent = "Ready to Book";
    if (arTriggerDispatch) {
      arTriggerDispatch.disabled = false;
      arTriggerDispatch.innerHTML = '<span>Request Tricycle Dispatch</span> <span aria-hidden="true">⚡</span>';
    }
    arResetDispatch.hidden = true;
    playSound("click");
  });
}

/* --- SAC QueueFlow Simulator --- */
let qfCurrentServing = 36;
let qfAheadCount = 3;
let qfDeferred = false;

const qfOfficeSelect = $("#qf-office-select");
const qfServingDisplay = $("#qf-serving-display");
const qfAheadDisplay = $("#qf-ahead-display");
const qfStatusDisplay = $("#qf-status-display");
const qfBtnCall = $("#qf-btn-call");
const qfBtnDefer = $("#qf-btn-defer");

const qfOfficeDetails = {
  R: { name: "Registrar's Office (Room 102)", officer: "Mrs. M. Tondo", windowAvg: "4.2 mins", prefix: "R" },
  A: { name: "Cashier's Office (Room 105)", officer: "Mr. A. Villavert", windowAvg: "3.0 mins", prefix: "C" },
  D: { name: "Dean of Students / DSA (Room 201)", officer: "Dean R. Pe", windowAvg: "6.5 mins", prefix: "D" }
};

function updateQfOffice() {
  if (!qfOfficeSelect || !qfServingDisplay) return;
  const offKey = qfOfficeSelect.value || "R";
  const off = qfOfficeDetails[offKey] || qfOfficeDetails.R;
  const prefix = off.prefix;
  qfServingDisplay.textContent = prefix + "-" + String(qfCurrentServing).padStart(3, "0");
  const upNext1 = $("#qf-upnext-1");
  const upNext2 = $("#qf-upnext-2");
  if (upNext1) upNext1.textContent = prefix + "-" + String(qfCurrentServing + 1).padStart(3, "0");
  if (upNext2) upNext2.textContent = prefix + "-" + String(qfCurrentServing + 2).padStart(3, "0");
  const officerElem = $("#qf-officer-name");
  if (officerElem) officerElem.textContent = off.officer;
  const myTicketElem = $("#qf-my-ticket");
  if (myTicketElem) myTicketElem.textContent = `Your Ticket: ${prefix}-${String(qfCurrentServing + qfAheadCount).padStart(3, "0")}`;
  const avgWindowElem = $("#qf-avg-window");
  if (avgWindowElem) avgWindowElem.textContent = `Average Window: ${off.windowAvg}`;
}

if (qfOfficeSelect) {
  qfOfficeSelect.addEventListener("change", () => {
    playSound("click");
    updateQfOffice();
  });
}

if (qfBtnCall) {
  qfBtnCall.addEventListener("click", () => {
    qfCurrentServing++;
    if (qfAheadCount > 0) qfAheadCount--;
    updateQfOffice();
    if (qfAheadDisplay) qfAheadDisplay.textContent = "~" + (qfAheadCount * 4) + " mins (" + qfAheadCount + " ahead)";
    if (qfStatusDisplay && qfAheadCount === 0) {
      qfStatusDisplay.textContent = "YOUR TURN NOW!";
      qfStatusDisplay.style.color = "#34d399";
    }
    playSound("click");
  });
}

if (qfBtnDefer) {
  qfBtnDefer.addEventListener("click", () => {
    if (qfDeferred) return;
    qfDeferred = true;
    qfAheadCount += 5;
    if (qfAheadDisplay) qfAheadDisplay.textContent = "DEFERRED +45m (~" + (qfAheadCount * 4) + " mins)";
    if (qfStatusDisplay) {
      qfStatusDisplay.textContent = "CLASS-CONFLICT DEFERRED (45m)";
      qfStatusDisplay.style.color = "#fbbf24";
    }
    qfBtnDefer.textContent = "✓ Deferment Active";
    qfBtnDefer.disabled = true;
    playSound("click");
  });
}

/* --- Pak na Pak Simulator --- */
let pnpPrice = 99.00;
let pnpMealName = "Pak Meal (3 pcs + Rice)";
let pnpGlaze = "Garlic Parmesan";

const pnpTierBtns = $$(".pnp-tier-btn");
const pnpGlazeBtns = $$(".pnp-glaze-btn");
const pnpOrderMeal = $("#pnp-order-meal");
const pnpOrderGlaze = $("#pnp-order-glaze");
const pnpOrderTotal = $("#pnp-order-total");
const pnpBtnMessenger = $("#pnp-btn-messenger");

pnpTierBtns.forEach(btn => {
  btn.addEventListener("click", () => {
    pnpTierBtns.forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    pnpPrice = parseFloat(btn.dataset.price) || 99.00;
    pnpMealName = btn.dataset.name || "Pak Meal";
    if (pnpOrderMeal) pnpOrderMeal.textContent = pnpMealName;
    if (pnpOrderTotal) pnpOrderTotal.textContent = "₱" + pnpPrice.toFixed(2);
    playSound("click");
  });
});

pnpGlazeBtns.forEach(btn => {
  btn.addEventListener("click", () => {
    pnpGlazeBtns.forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    pnpGlaze = btn.dataset.glaze || "Garlic Parmesan";
    if (pnpOrderGlaze) pnpOrderGlaze.textContent = pnpGlaze;
    playSound("click");
  });
});

if (pnpBtnMessenger) {
  pnpBtnMessenger.addEventListener("click", () => {
    const orderText = encodeURIComponent(`Hello Pak na Pak! I would like to order: ${pnpMealName} (${pnpGlaze} Glaze) - Total: ₱${pnpPrice.toFixed(2)}. Delivery via SUGO Express / Mr. Cartman.`);
    pnpBtnMessenger.innerHTML = '<span>✓ Opening Messenger Bridge...</span>';
    playSound("click");
    setTimeout(() => {
      window.open(`https://m.me/pork.ever?text=${orderText}`, "_blank", "noopener,noreferrer");
      pnpBtnMessenger.innerHTML = '<span>Bridge to Messenger Order <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display:inline;vertical-align:-1px;margin-left:4px;" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg></span>';
    }, 600);
  });
}

/* --- WE GOT YOU Simulator --- */
let wgyDispatching = false;
let wgyCurrentIssue = "tire";
const wgyIssueBtns = $$(".wgy-issue-btn");
const wgyLocationSelect = $("#wgy-location-select");
const wgyBtnDispatch = $("#wgy-btn-dispatch");
const wgySteps = [$("#wgy-step-1"), $("#wgy-step-2"), $("#wgy-step-3")];
const wgyMatchedShop = $("#wgy-matched-shop");
const wgyEtaBadge = $("#wgy-eta-badge");
const wgyProximity = $("#wgy-proximity");

const wgyProviders = {
  tire: {
    shop: "ARS Welding & Vulcanizing",
    rates: {
      dalipe: { dist: "0.7 km", eta: "5 MINS" },
      poblacion: { dist: "1.4 km", eta: "8 MINS" },
      sanpedro: { dist: "2.8 km", eta: "14 MINS" },
      atabay: { dist: "2.1 km", eta: "11 MINS" }
    }
  },
  battery: {
    shop: "Rapidé San Jose Fast-Rescue",
    rates: {
      dalipe: { dist: "1.2 km", eta: "7 MINS" },
      poblacion: { dist: "0.6 km", eta: "4 MINS" },
      sanpedro: { dist: "3.1 km", eta: "15 MINS" },
      atabay: { dist: "1.9 km", eta: "10 MINS" }
    }
  },
  engine: {
    shop: "Yamaha 3S Des Marketing & Diagnostics",
    rates: {
      dalipe: { dist: "1.1 km", eta: "6 MINS" },
      poblacion: { dist: "0.9 km", eta: "5 MINS" },
      sanpedro: { dist: "2.9 km", eta: "13 MINS" },
      atabay: { dist: "2.4 km", eta: "12 MINS" }
    }
  },
  tow: {
    shop: "Antique Central Heavy Flatbed Towing",
    rates: {
      dalipe: { dist: "2.4 km", eta: "12 MINS" },
      poblacion: { dist: "1.8 km", eta: "9 MINS" },
      sanpedro: { dist: "4.2 km", eta: "19 MINS" },
      atabay: { dist: "3.5 km", eta: "16 MINS" }
    }
  }
};

function updateWgySimulation() {
  const loc = wgyLocationSelect ? (wgyLocationSelect.value || "dalipe") : "dalipe";
  const provider = wgyProviders[wgyCurrentIssue] || wgyProviders.tire;
  const metrics = provider.rates[loc] || { dist: "0.8 km", eta: "7 MINS" };
  
  if (wgyMatchedShop) wgyMatchedShop.textContent = `Nearest: ${provider.shop}`;
  if (wgyEtaBadge) wgyEtaBadge.textContent = `ETA: ${metrics.eta}`;
  if (wgyProximity) wgyProximity.textContent = `Proximity: ${metrics.dist} (Haversine PostGIS)`;
}

wgyIssueBtns.forEach(btn => {
  btn.addEventListener("click", () => {
    wgyIssueBtns.forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    wgyCurrentIssue = btn.dataset.issue || "tire";
    updateWgySimulation();
    playSound("click");
  });
});

if (wgyLocationSelect) {
  wgyLocationSelect.addEventListener("change", () => {
    updateWgySimulation();
    playSound("click");
  });
}

if (wgyBtnDispatch) {
  wgyBtnDispatch.addEventListener("click", () => {
    if (wgyDispatching) return;
    wgyDispatching = true;
    wgyBtnDispatch.disabled = true;
    wgyBtnDispatch.textContent = "Scanning Nearest Verified Techs...";

    if (wgySteps[0]) wgySteps[0].classList.add("current");

    setTimeout(() => {
      if (wgySteps[0]) { wgySteps[0].classList.remove("current"); wgySteps[0].classList.add("done"); }
      if (wgySteps[1]) wgySteps[1].classList.add("current");
      
      const provider = wgyProviders[wgyCurrentIssue] || wgyProviders.tire;
      const loc = wgyLocationSelect ? (wgyLocationSelect.value || "dalipe") : "dalipe";
      const metrics = provider.rates[loc] || { dist: "0.8 km", eta: "7 MINS" };
      if (wgyMatchedShop) wgyMatchedShop.textContent = `${provider.shop} (${metrics.dist})`;
      if (wgyEtaBadge) wgyEtaBadge.textContent = `ETA: ${metrics.eta}`;

      setTimeout(() => {
        if (wgySteps[1]) { wgySteps[1].classList.remove("current"); wgySteps[1].classList.add("done"); }
        if (wgySteps[2]) wgySteps[2].classList.add("current");
        wgyBtnDispatch.innerHTML = '<span>✓ Tech En Route · Live Radar Active <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display:inline;vertical-align:-1px;margin-left:4px;" aria-hidden="true"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg></span>';
        playSound("click");
        setTimeout(() => {
          wgyDispatching = false;
          wgyBtnDispatch.disabled = false;
          wgyBtnDispatch.innerHTML = '<span>Request Roadside Rescue <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display:inline;vertical-align:-1px;margin-left:4px;" aria-hidden="true"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg></span>';
        }, 3500);
      }, 900);
    }, 800);
  });
}

/* ----------------------------------------------------
   Projects Detailed Dialog Data
---------------------------------------------------- */
const projects = {
  aquaflow: {
    title: "AquaFlow — Water Refill & Station Operations PWA",
    category: "01 / PWA · COMMERCE & LOGISTICS",
    intro: "A mobile-first Progressive Web App modernizing water refill station operations, customer reordering, and route dispatch.",
    need: "Water refill stations throughout local communities traditionally rely on manual SMS messages and physical logbooks. This leads to missed delivery windows, bottle deposit discrepancies, and stock bottlenecks without visibility for customers.",
    approach: "Engineered an offline-capable PWA with React 18, TypeScript, and Vite. Designed an Express + Firebase Firestore backend with strict tenant isolation, biometric passkey authentication (WebAuthn), real-time inventory ledgering, and automatic delivery status synchronization. Deployed in production on Vercel with Firestore Cloud database.",
    tools: ["React 18", "TypeScript", "Firebase Firestore", "Node.js & Express", "Tailwind CSS", "WebAuthn / Passkeys", "Zustand", "PWA", "Vercel"],
    live: "https://aqua-flow-ochre.vercel.app",
    repo: "https://github.com/kylho1231/AquaFlow"
  },
  toda: {
    title: "San Jose TODA — Municipal Fare Calculator & Matrix",
    category: "02 / ANDROID · MUNICIPAL MOBILITY",
    intro: "An Android application implementing the official San Jose de Buenavista TODA Fare Matrix (Municipal Ordinances 2022-18 & 2024-01).",
    need: "Commuters, students, and tricycle operators frequently face disputes over unregulated fares, confusing per-kilometer increments, and unauthorized special trip rates across San Jose de Buenavista barangays.",
    approach: "Engineered a native Kotlin Android application (target API 37) utilizing Material Design 3 and ViewBinding. Features real-time route calculations, automatic 20% statutory discounts for students, senior citizens, and PWDs, transparent pakyaw/solo ride rates, offline fare matrices, and direct reporting channels to San Jose Traffic Management Office (TMO) and PNP.",
    tools: ["Kotlin", "Android Studio (API 37)", "Material Design 3", "ViewBinding", "MO 2022-18", "MO 2024-01", "Municipal Ordinances"],
    live: "https://kylho1231.github.io/TODA/",
    repo: "https://github.com/kylho1231/TODA"
  },
  scholarship: {
    title: "SAC ISPSO ScholarLink — Scholarship Portal & Stipend Manager",
    category: "03 / NEXT.JS · CAMPUS LOGISTICS",
    intro: "A production scholarship management portal for St. Anthony's College (SAC) in Antique, streamlining UniFAST and institutional grants.",
    need: "Students and scholarship coordinators previously relied on unorganized Facebook announcement comments and crowded in-person queues at the SAC Gymnasium to check stipend releases, causing confusion, missed payout batches, and verification fraud.",
    approach: "Built a full-stack Next.js 14 Progressive Web App with React 18, TypeScript, and Tailwind CSS. Features anti-fraud 12-digit DepEd LRN validation, dynamic digital QR stipend claiming passes for SAC Gym verification, live schedule alerts for UniFAST TES (₱20,000/sem) and TDP-TES (₱7,500/sem), an AI guidance advisor (Schola), and an administrative console deployed on Vercel.",
    tools: ["Next.js 14", "React 18", "TypeScript", "Tailwind CSS", "Lucide React", "PWA", "Vercel", "DepEd LRN Validation", "AI Advisor"],
    live: "https://sac-ispso.vercel.app",
    repo: "https://github.com/kylho1231/ISPSO"
  },
  motorelease: {
    title: "MotoRelease — Yamaha OR/CR & License Plate Tracking System",
    category: "04 / LARAVEL 11 & PWA · DEALERSHIP LOGISTICS",
    intro: "A full-stack dealership logistics and customer self-service platform for Yamaha San Jose de Buenavista, Antique, tracking OR/CR document releases and LTO license plate lifecycles.",
    need: "Motorcycle buyers endure months of anxious uncertainty, repetitive dealership visits, and jammed phone lines inquiring if their Land Transportation Office (LTO) Official Receipt (OR), Certificate of Registration (CR), or physical license plates have arrived.",
    approach: "Built with Laravel 11 LTS, PHP 8.2+, Tailwind CSS, and Alpine.js. Implements RA 10173 (Data Privacy Act) compliant public tracking by tracking number (TRK-YAM-YYYY-XXXX) and last 4 engine digits, automated Semaphore SMS dispatch upon physical vault intake, dual-custody digital turnover logs, QR verification, and role-based staff administration. Deployed live on Vercel with passing automated test suite.",
    tools: ["Laravel 11 LTS", "PHP 8.2+", "Tailwind CSS", "Alpine.js", "MySQL", "Semaphore SMS API", "Pure PHP QR Engine", "RA 10173 Compliance", "Vercel"],
    live: "https://motorelease.vercel.app/track",
    repo: "https://github.com/kylho1231/motorelease"
  },
  ecocollect: {
    title: "EcoCollect SJ — Municipal Solid Waste Collection & MENRO Portal",
    category: "05 / ANDROID & NEXT.JS 15 · CIVIC GOVERNANCE",
    intro: "A civic solid waste collection, scheduling, tracking, and governance platform for San Jose de Buenavista, Antique, featuring a native Android citizen app and Next.js 15 web administration portal.",
    need: "Unpredictable municipal waste collection schedules cause garbage accumulation, stray animal foraging, and illegal dumping across residential barangays (pilot: Funda-Dalipe). Citizens lack verified collection times and clear RA 9003 segregation instructions in their local language.",
    approach: "Engineered a native Kotlin Android application with Jetpack Compose and Material Design 3 for citizens, paired with a Next.js 15 (React 19, TypeScript) administrative and MENRO portal. Backed by Google Cloud Firestore with real-time route updates, honest unverified schedule flagging, localized Kinaray-a segregation guides (Madunot, Mabaligya, Di-madunot, Delikado), and photo-verified illegal dumping incident ticketing.",
    tools: ["Kotlin", "Jetpack Compose", "Next.js 15", "TypeScript", "Tailwind CSS", "Cloud Firestore", "Material Design 3", "RA 9003 Compliance", "Clean Architecture"],
    live: "https://github.com/kylho1231/ecocollect-sj",
    repo: "https://github.com/kylho1231/ecocollect-sj"
  },
  antiquesupply: {
    title: "AntiqueSupply — B2B Regional Marketplace & Supplier Hub",
    category: "06 / NEXT.JS 15, ANDROID & SUPABASE · REGIONAL COMMERCE",
    intro: "A full-stack B2B marketplace, procurement manager, and cooperative operations hub connecting Antique Province agricultural producers and artisans with commercial buyers across Panay Island and Boracay.",
    need: "Smallholder agricultural cooperatives (Laua-an Muscovado, Bugasong Patadyong weavers, Tibiao VCO, Pandan Bariw crafts) struggle with isolated local distribution and predatory middlemen, while Boracay eco-resorts and Panay restaurants lack verified direct procurement channels.",
    approach: "Built a Next.js 15 (React 19, TypeScript) web portal with Tailwind CSS and GetLayers-inspired cinematic design, paired with a native Kotlin Android application with offline Room draft caching. Engineered a normalized PostgreSQL/Supabase database featuring Row Level Security (RLS) tenant isolation, ACID row-level atomic inventory locking to eliminate overselling, multi-item Request for Quotation (RFQ) pipelines, and an immutable 6-stage order lifecycle state machine. Deployed in production on Vercel.",
    tools: ["Next.js 15", "React 19", "Kotlin (Compose)", "Supabase / PostgreSQL", "TypeScript", "Tailwind CSS", "Room Database", "Vercel", "RA 10173 Compliance"],
    live: "https://antiquesupply.vercel.app",
    repo: "https://github.com/kylho1231/antiquesupply"
  },
  antiqueride: {
    title: "AntiqueRide — Smart Transportation and Tricycle Booking Platform",
    category: "07 / NEXT.JS 16, LEAFLET GIS & PWA · SMART MOBILITY",
    intro: "A full-stack Progressive Web Application modernizing public tricycle transport, dispatch operations, and commuter safety in San Jose de Buenavista, Antique.",
    need: "Commuters struggle with finding available tricycles in rural barangays and uncoordinated terminal queues, face fare ambiguity without transparent ordinance tariff enforcement, and lack safety verification during evening transit.",
    approach: "Engineered an installable Progressive Web Application (PWA) with Next.js 16 (Turbopack), React 19, TypeScript, and Tailwind CSS v4. Features Leaflet/OpenStreetMap GIS spatial routing, PostGIS spatial driver proximity queries, Sangguniang Bayan fare matrix enforcement (MO No. 2023-014), statutory 20% discounts for students, seniors, and PWDs, 4-digit pickup PIN matching, and dedicated isolated role portals for Commuters, TODA Drivers, and Super Administrators. Verified by 35/35 automated acceptance tests and deployed on Vercel.",
    tools: ["Next.js 16 (Turbopack)", "React 19", "TypeScript", "Tailwind CSS v4", "Leaflet GIS", "OpenStreetMap", "PostGIS / Supabase", "PWA (WebAPK)", "RA 10173", "Vercel"],
    live: "https://antiqueride.vercel.app",
    repo: "https://github.com/kylho1231/antiqueride"
  },
  queueflow: {
    title: "SAC QueueFlow — Smart Queuing & Student Notification System",
    category: "08 / NEXT.JS 16, SUPABASE & PWA · CAMPUS LOGISTICS",
    intro: "A modern, real-time queuing and student notification platform tailored for the Registrar, Accounting, and Dean's offices of St. Anthony's College (SAC) in Antique.",
    need: "Students previously spent hours inside crowded administrative hallways or constantly ran out of lectures to check physical queue bulletin boards, leading to missed transactions, class disruption, and lack of line transparency.",
    approach: "Engineered with Next.js 16 (App Router), TypeScript, and Tailwind CSS v4, backed by Supabase / PostgreSQL with Row-Level Security (RLS) and real-time broadcast channels. Implements dynamic wait time estimation, Class-Conflict Deferments (allowing students to pause tickets for 45 minutes to attend lectures), opaque cryptographically signed QR passes (SAC-PASS), and high-visibility TV lobby monitors with synthetic voice calling. Fully compliant with the Philippine Data Privacy Act (RA 10173).",
    tools: ["Next.js 16", "React 19", "TypeScript", "Supabase / PostgreSQL", "Tailwind CSS v4", "PWA", "Framer Motion", "QR Code Engine", "RA 10173", "Vercel"],
    live: "https://sac-queueflow.vercel.app",
    repo: "https://github.com/kylho1231/sac-queueflow"
  },
  paknapak: {
    title: "Pak na Pak — Restaurant & Digital Ordering Web Platform",
    category: "09 / NEXT.JS 16 & TAILWIND V4 · FOOD COMMERCE",
    intro: "An official modern digital ordering, menu showcase, and customer engagement web platform for Pak na Pak in San Jose de Buenavista, Antique.",
    need: "A beloved fast-casual chicken and Korean grill restaurant in Antique needed a branded, responsive digital ordering presence to showcase 12 signature glazes, manage ₱99 Sulit value meals and unli-samgyupsal sets, and streamline direct ordering without heavy third-party delivery commissions.",
    approach: "Built with Next.js 16 (Turbopack), React 19, TypeScript, and Tailwind CSS v4. Features an interactive flavor tasting selector for 12 glazes, live customizable order bag with dynamic subtotal calculations, 1-click automated Facebook Messenger order summary bridging, high-resolution zoomable printed menu archive, and a protected store manager price/inventory editor. Deployed in production on Vercel.",
    tools: ["Next.js 16 (Turbopack)", "React 19", "TypeScript", "Tailwind CSS v4", "Lucide React", "Canvas Confetti", "Framer Motion", "PWA", "Vercel"],
    live: "https://pak-na-pak.vercel.app",
    repo: "https://github.com/kylho1231/pak-na-pak"
  },
  wegotyou: {
    title: "WE GOT YOU — Local Repair, Roadside Assistance & Emergency Service Discovery Platform",
    category: "10 / NEXT.JS 15, MAPLIBRE GL & POSTGIS · EMERGENCY & UTILITY",
    intro: "A hyperlocal repair discovery, emergency roadside rescue, and technician dispatch platform for San Jose de Buenavista, Antique.",
    need: "Commuters, drivers, and households face high vulnerability during sudden roadside breakdowns (flat tires, dead batteries, stalled engines) across Antique's provincial corridors, with no centralized directory of verified active repair shops or emergency towing services.",
    approach: "Engineered a Next.js 15.5 application with TypeScript, Tailwind CSS, MapLibre GL spatial mapping, and PostgreSQL / PostGIS geolocation. Features 3 dedicated portals: Customer Rescue Wizard, Provider Dashboard with active Roadside Dispatch toggle, and Super Admin verification control center. Calculates nearest providers via Haversine distance formulas, provides direct one-touch 911 / Antique PNP integration, and includes an AI triage assistant understanding English, Tagalog, and Kinaray-a.",
    tools: ["Next.js 15.5", "React 19", "TypeScript", "Tailwind CSS", "MapLibre GL", "PostgreSQL / PostGIS", "PWA", "Haversine Proximity", "Vercel"],
    live: "https://we-got-you.vercel.app",
    repo: "https://github.com/kylho1231/we-got-you"
  }
};

const projectDialog = $(".project-dialog");
function openProject(id) {
  const project = projects[id];
  if (!project || !projectDialog) return;
  $("#project-dialog-title").textContent = project.title;
  $("#project-dialog-category").textContent = project.category;
  $("#project-dialog-intro").textContent = project.intro;
  $("#project-dialog-need").textContent = project.need;
  $("#project-dialog-approach").textContent = project.approach;
  $("#project-dialog-tags").replaceChildren(...project.tools.map(tool => {
    const item = document.createElement("li"); item.textContent = tool; return item;
  }));

  const liveLink = $("#project-dialog-live");
  if (liveLink) {
    if (project.live) {
      liveLink.href = project.live;
      liveLink.hidden = false;
    } else {
      liveLink.hidden = true;
    }
  }

  const repoLink = $("#project-dialog-repo");
  if (repoLink) {
    if (project.repo) {
      repoLink.href = project.repo;
      repoLink.hidden = false;
    } else {
      repoLink.hidden = true;
    }
  }

  playSound("click");
  projectDialog.showModal();
  projectDialog.scrollTop = 0;
}

$$("[data-open-project]").forEach(button => button.addEventListener("click", () => openProject(button.dataset.openProject)));
$$(".dialog-close").forEach(button => button.addEventListener("click", () => {
  playSound("click");
  const dlg = button.closest("dialog") || projectDialog;
  if (dlg && dlg.open) dlg.close();
}));

$$("dialog").forEach(dialog => dialog.addEventListener("click", event => {
  const bounds = dialog.getBoundingClientRect();
  if (event.target === dialog && (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom)) {
    playSound("click");
    dialog.close();
  }
}));

/* ----------------------------------------------------
   Interactive Skills Explorer & Tool Map
---------------------------------------------------- */
const skillStories = {
  laravel: {
    desc: "Architected MotoRelease with Laravel 11 LTS, Eloquent ORM, dual-gate physical custody verification, and automated Semaphore SMS dispatch.",
    project: "motorelease"
  },
  nextjs: {
    desc: "Powers AntiqueRide (Next.js 16 Turbopack), AntiqueSupply (Next.js 15), and SAC ISPSO ScholarLink (Next.js 14).",
    project: "antiqueride"
  },
  react: {
    desc: "Used in AquaFlow to architect a responsive, state-driven water refill ordering PWA with Vite, component hooks, and optimistic UI updates.",
    project: "aquaflow"
  },
  kotlin: {
    desc: "Engineered native Android applications for AntiqueSupply (Jetpack Compose, Room offline cache), San Jose TODA, and EcoCollect SJ.",
    project: "antiquesupply"
  },
  typescript: {
    desc: "Provides strict type contracts across AquaFlow's API requests, order state management, and Firestore data documents.",
    project: "aquaflow"
  },
  javascript: {
    desc: "Foundation for DOM interactions, asynchronous fetch flows, and animation coordination across web applications.",
    project: "aquaflow"
  },
  tailwind: {
    desc: "Employed across AquaFlow, MotoRelease, and SAC ISPSO ScholarLink for clean, mobile-first utility design systems.",
    project: "aquaflow"
  },
  htmlcss: {
    desc: "Core semantic markup, CSS custom properties, responsive flexbox/grid layouts, and WCAG accessibility standards.",
    project: "scholarship"
  },
  java: {
    desc: "Core foundation for Android application development, object-oriented architecture, and backend systems.",
    project: "toda"
  },
  php: {
    desc: "Used in MotoRelease (PHP 8.2+) with strict typing, custom Form Requests, service layer architecture, and pure-PHP SVG QR code rendering.",
    project: "motorelease"
  },
  firebase: {
    desc: "Cloud Firestore real-time data persistence and security rules powering AquaFlow and EcoCollect SJ municipal collections.",
    project: "ecocollect"
  },
  mysql: {
    desc: "Configured relational schema design, migrations, and indexing for MotoRelease vehicle dossiers and TODA records.",
    project: "motorelease"
  },
  postgresql: {
    desc: "PostgreSQL with PostGIS spatial geography indexing in AntiqueRide, and Supabase RLS in AntiqueSupply.",
    project: "antiqueride"
  },
  leaflet: {
    desc: "Implemented interactive OpenStreetMap GIS routing, terminal pins, and live driver telemetry in AntiqueRide.",
    project: "antiqueride"
  },
  passkeys: {
    desc: "Integrated WebAuthn biometric passkey authentication in AquaFlow for seamless, passwordless customer sign-ins.",
    project: "aquaflow"
  },
  vercel: {
    desc: "Production cloud deployment platform for AntiqueRide (antiqueride.vercel.app), AntiqueSupply, MotoRelease, and AquaFlow.",
    project: "antiqueride"
  },
  android: {
    desc: "Native Android Studio IDE environment utilized for compiling, testing, and debugging San Jose TODA and EcoCollect SJ mobile apps.",
    project: "ecocollect"
  },
  git: {
    desc: "Version control workflows, commit history, branch strategies, and CI/CD deployment pipelines on GitHub.",
    project: "aquaflow"
  },
  figma: {
    desc: "UI/UX wireframing, component tokens, user journey flows, and design system prototyping before writing code.",
    project: "aquaflow"
  }
};

const skillItems = $$("#skills-list li");
const skillInsight = $("#skill-insight");
const skillInsightText = $("#skill-insight-text");
const skillInsightLink = $("#skill-insight-link");

skillItems.forEach(item => {
  item.addEventListener("click", () => {
    const tech = item.dataset.tech;
    const story = skillStories[tech];
    skillItems.forEach(i => i.classList.remove("is-selected"));
    item.classList.add("is-selected");
    playSound("click");

    if (story && skillInsightText) {
      if (skillInsight) skillInsight.classList.add("has-focus");
      skillInsightText.innerHTML = `<strong>${item.textContent}:</strong> ${story.desc}`;
      if (skillInsightLink && story.project) {
        skillInsightLink.hidden = false;
        skillInsightLink.textContent = `Jump to ${projects[story.project].title.split("—")[0]} →`;
        skillInsightLink.onclick = () => {
          if (projectTabs.length) {
            selectProject(story.project);
            const workSection = $("#work");
            if (workSection) workSection.scrollIntoView({ behavior: "smooth" });
          } else {
            window.location.href = `projects.html?project=${encodeURIComponent(story.project)}`;
          }
        };
      }
    }
  });
});

$$("[data-skill-filter]").forEach(button => button.addEventListener("click", () => {
  const filter = button.dataset.skillFilter;
  $$("[data-skill-filter]").forEach(item => item.setAttribute("aria-pressed", String(item === button)));
  $$("[data-skill]").forEach(item => { item.hidden = filter !== "all" && item.dataset.skill !== filter; });
  const count = $$("[data-skill]:not([hidden])").length;
  $("#skill-status").textContent = `Showing ${count} ${filter === "all" ? "tools" : `${filter} tools`}.`;
  playSound("switch");
  scheduleScrollUpdate();
}));

/* ----------------------------------------------------
   Interactive Contact Topics & Email Helper
---------------------------------------------------- */
const contactEmailBtn = $("#contact-email-btn");
const topicPills = $$(".topic-pill");
const topicConfigs = {
  collab: {
    subject: "Project Collaboration Inquiry — Jhon Estrabo",
    body: "Hi Jhon,%0D%0A%0D%0AI came across your portfolio and would like to discuss a project collaboration on..."
  },
  hiring: {
    subject: "Job / Internship Opportunity — Jhon Estrabo",
    body: "Hi Jhon,%0D%0A%0D%0AWe are interested in discussing an engineering role / internship opportunity with you..."
  },
  hello: {
    subject: "Hello from your portfolio — Jhon Estrabo",
    body: "Hi Jhon,%0D%0A%0D%0AJust wanted to reach out and say hello! I was checking out your work on AquaFlow and..."
  }
};

topicPills.forEach(pill => {
  pill.addEventListener("click", () => {
    topicPills.forEach(p => p.classList.remove("active"));
    pill.classList.add("active");
    playSound("click");
    const topic = pill.dataset.topic;
    const config = topicConfigs[topic];
    if (config && contactEmailBtn) {
      contactEmailBtn.href = `mailto:jhonkylhoestraboofficial@gmail.com?subject=${config.subject}&body=${config.body}`;
    }
  });
});

const copyEmailBtn = $("#copy-email-btn");
if (copyEmailBtn) {
  copyEmailBtn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText("jhonkylhoestraboofficial@gmail.com");
      playSound("success");
      notify("Email address copied: jhonkylhoestraboofficial@gmail.com ✉️");
    } catch {
      notify("Email: jhonkylhoestraboofficial@gmail.com");
    }
  });
}

/* ----------------------------------------------------
   Shareable Portfolio Link Copier
---------------------------------------------------- */
let toastTimer;
function notify(message) {
  const toast = $(".toast");
  if (!toast) return;
  clearTimeout(toastTimer);
  toast.textContent = message;
  toast.classList.add("is-visible");
  toastTimer = setTimeout(() => toast.classList.remove("is-visible"), 3500);
}

async function copyPortfolio() {
  const url = new URL(window.location.href);
  url.hash = "";
  if (!/^https?:$/.test(url.protocol) || /^(localhost|127\.0\.0\.1|\[::1\])$/.test(url.hostname)) {
    notify("Open the published portfolio to copy its shareable link.");
    return;
  }
  try {
    await navigator.clipboard.writeText(url.href);
    playSound("success");
    notify("Portfolio link copied to clipboard. Thanks for sharing!");
  } catch {
    notify("Copy the portfolio address from your browser to share it.");
  }
}
$$(".copy-link").forEach(btn => btn.addEventListener("click", copyPortfolio));

/* ----------------------------------------------------
   Command Palette (Ctrl+K / Cmd+K)
---------------------------------------------------- */
const commandDialog = $(".command-dialog");
const commandSearch = $("#command-search");
const commandButtons = $$("[data-command]");

const pageRoutes = {
  home: "index.html",
  top: "index.html",
  about: "about.html",
  skills: "skills.html",
  work: "projects.html",
  aerial: "aerial.html",
  contact: "contact.html"
};

function openCommands() {
  if (!commandDialog || projectDialog?.open || commandDialog.open) return;
  if (commandSearch) commandSearch.value = "";
  commandButtons.forEach(button => { button.hidden = false; });
  const emptyMsg = $(".command-empty");
  if (emptyMsg) emptyMsg.hidden = true;
  updateCommandStatus();
  playSound("switch");
  commandDialog.showModal();
  if (commandSearch) commandSearch.focus();
}

if (commandDialog) {
  $$(".command-trigger").forEach(button => button.addEventListener("click", openCommands));
  $(".command-close")?.addEventListener("click", () => {
    playSound("click");
    commandDialog.close();
  });

  document.addEventListener("keydown", event => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
      event.preventDefault();
      if (commandDialog.open) commandDialog.close(); else openCommands();
    }
  });
}

function updateCommandStatus() {
  const status = $("#command-status");
  if (!status) return;
  const count = commandButtons.filter(button => !button.hidden).length;
  status.textContent = count ? `${count} ${count === 1 ? "action" : "actions"} available. Use the arrow keys to browse.` : "No matching actions. Try another search.";
}

if (commandSearch) {
  commandSearch.addEventListener("input", () => {
    const query = commandSearch.value.toLowerCase().trim();
    commandButtons.forEach(button => { button.hidden = !button.textContent.toLowerCase().includes(query); });
    const emptyMsg = $(".command-empty");
    if (emptyMsg) emptyMsg.hidden = commandButtons.some(button => !button.hidden);
    updateCommandStatus();
  });
}

if (commandDialog) {
  commandDialog.addEventListener("keydown", event => {
    const visible = commandButtons.filter(button => !button.hidden);
    if (!visible.length) return;
    if (event.key === "Enter" && document.activeElement === commandSearch) { event.preventDefault(); visible[0].click(); return; }
    if (!["ArrowDown", "ArrowUp"].includes(event.key)) return;
    event.preventDefault();
    const current = visible.indexOf(document.activeElement);
    const next = current === -1 ? (event.key === "ArrowDown" ? 0 : visible.length - 1) : (current + (event.key === "ArrowDown" ? 1 : -1) + visible.length) % visible.length;
    visible[next].focus();
  });
}

commandButtons.forEach(button => button.addEventListener("click", () => {
  const action = button.dataset.command;
  if (commandDialog) commandDialog.close();
  if (action === "theme") { themeButton?.click(); return; }
  if (action === "sound") { soundButton?.click(); return; }
  if (action === "random-accent") { randomAccent(); return; }
  if (action === "copy") { copyPortfolio(); return; }
  if (action === "github") { window.open("https://github.com/kylho1231", "_blank", "noopener,noreferrer"); return; }

  const section = projects[action] ? "work" : action;
  const target = projects[action] ? $(`#tab-${action}`) : $(`#${section}`);
  if (target) {
    if (projects[action]) selectProject(action);
    window.location.hash = section;
    if (!projects[action]) target.setAttribute("tabindex", "-1");
    target.focus({ preventScroll: true });
    return;
  }

  if (projects[action]) {
    window.location.href = `projects.html?project=${encodeURIComponent(action)}`;
    return;
  }

  if (pageRoutes[section]) {
    window.location.href = pageRoutes[section];
  }
}));

if (!/Mac|iPhone|iPad/.test(navigator.platform)) $$("kbd").forEach(key => { key.textContent = "Ctrl K"; });

/* ----------------------------------------------------
   Real-Time Clock & Year (Manila, Philippines UTC+8)
---------------------------------------------------- */
function updateClock() {
  const now = new Date();
  const time = new Intl.DateTimeFormat("en-PH", { timeZone: "Asia/Manila", hour: "numeric", minute: "2-digit", hour12: true }).format(now);
  $$("#local-clock, [data-local-time]").forEach(clock => {
    clock.textContent = clock.id === "local-clock" ? `${time} · Philippines` : time;
    if (clock.matches("time")) clock.dateTime = now.toISOString();
  });
  $$("[data-year]").forEach(item => { item.textContent = new Intl.DateTimeFormat("en", { timeZone: "Asia/Manila", year: "numeric" }).format(now); });
}
updateClock();
setInterval(updateClock, 60000);

/* ----------------------------------------------------
   Scroll Progress & Active Navigation State
---------------------------------------------------- */
const sections = $$("main > section[id]");
let scrollScheduled = false;
function updateScroll() {
  scrollScheduled = false;
  const max = document.documentElement.scrollHeight - window.innerHeight;
  const progress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
  const scrollBar = $(".scroll-progress span");
  if (scrollBar) scrollBar.style.transform = `scaleX(${progress})`;
  const current = sections.filter(section => section.getBoundingClientRect().top <= window.innerHeight * .35).at(-1);
  $$(".nav-links a").forEach(link => {
    if (link.getAttribute("aria-current") === "page") return;
    if (current && link.hash === `#${current.id}`) link.setAttribute("aria-current", "location"); else link.removeAttribute("aria-current");
  });
}
function scheduleScrollUpdate() {
  if (!scrollScheduled) { scrollScheduled = true; requestAnimationFrame(updateScroll); }
}
window.addEventListener("scroll", scheduleScrollUpdate, { passive: true });
window.addEventListener("resize", scheduleScrollUpdate);
window.addEventListener("load", scheduleScrollUpdate);
if ("ResizeObserver" in window) new ResizeObserver(scheduleScrollUpdate).observe(document.body);
updateScroll();
selectLabMode("build");

if (projectTabs.length) {
  const params = new URLSearchParams(window.location.search);
  const deepLinkedProject = params.get("project") || (window.location.hash ? window.location.hash.slice(1) : "");
  if (deepLinkedProject && projectTabs.some(tab => tab.dataset.project === deepLinkedProject)) {
    selectProject(deepLinkedProject, false, true);
  }
}

/* ----------------------------------------------------
   Intersection Observer Reveals
---------------------------------------------------- */
let revealObserver;
function setupReveals() {
  revealObserver?.disconnect();
  document.documentElement.classList.remove("js-motion");
  if (motion.matches || !("IntersectionObserver" in window)) return;
  revealObserver = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) { entry.target.classList.add("is-visible"); revealObserver.unobserve(entry.target); }
  }), { threshold: .08 });
  $$("[data-reveal]").forEach(item => revealObserver.observe(item));
  document.documentElement.classList.add("js-motion");
}
setupReveals();
motion.addEventListener("change", setupReveals);
document.addEventListener("focusin", event => event.target.closest("[data-reveal]")?.classList.add("is-visible"));

/* ----------------------------------------------------
   Interactive Portrait Tilt
---------------------------------------------------- */
const portrait = $("[data-tilt]");
const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
if (portrait) {
  portrait.addEventListener("pointermove", event => {
    if (motion.matches || !finePointer.matches || event.pointerType !== "mouse") return;
    const rect = portrait.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - .5;
    const y = (event.clientY - rect.top) / rect.height - .5;
    portrait.style.transform = `perspective(900px) rotateY(${x * 7}deg) rotateX(${-y * 7}deg) rotate(1deg)`;
  });
  portrait.addEventListener("pointerleave", () => { portrait.style.transform = ""; });
  motion.addEventListener("change", () => { portrait.style.transform = ""; });
}


/* ----------------------------------------------------
   Aerial Cinematography & Drone Reel Showcase
---------------------------------------------------- */
const aerialShots = [
  {
    src: "videos/drone-1.mp4",
    poster: "videos/poster-1.jpg",
    counter: "SHOT 01 / 05",
    specs: "1280×720 · 0:25",
    cat: "MOUNTAIN & VALLEY REEL",
    title: "Mountain Ridge & Rice Terraces",
    desc: "Golden-hour aerial flight climbing past sunlit Antique mountain ridges, terraced rice fields, and morning valley mist.",
    capture: "4K Source · 720p Web",
    duration: "0:25",
    audio: "Edited Score (AAC)",
    hasAudio: true,
    focus: "Landscape Reveal"
  },
  {
    src: "videos/drone-2.mp4",
    poster: "videos/poster-2.jpg",
    counter: "SHOT 02 / 05",
    specs: "1280×720 · 0:29",
    cat: "TWILIGHT COASTAL",
    title: "Twilight Coastline & Horizon Glow",
    desc: "Dramatic dusk aerial sequence framing warm twilight clouds and evening reflections over the Antique sea horizon.",
    capture: "4K Source · 720p Web",
    duration: "0:29",
    audio: "Edited Score (AAC)",
    hasAudio: true,
    focus: "Twilight Grading"
  },
  {
    src: "videos/drone-3.mp4",
    poster: "videos/poster-3.jpg",
    counter: "SHOT 03 / 05",
    specs: "1280×720 · 0:26",
    cat: "COASTAL & HORIZON",
    title: "Coastal Town & Sea Panorama",
    desc: "High aerial sweep tracing the coastal shoreline, waterfront rooftops, green plains, and mountain skyline in one fluid take.",
    capture: "4K Source · 720p Web",
    duration: "0:26",
    audio: "Edited Score (AAC)",
    hasAudio: true,
    focus: "Aerial Panorama"
  },
  {
    src: "videos/drone-4.mp4",
    poster: "videos/poster-4.jpg",
    counter: "SHOT 04 / 05",
    specs: "1280×720 · 0:18",
    cat: "EVENT COVERAGE",
    title: "Match Action Orbit",
    desc: "Low-altitude aerial coverage tracking player movement across a live campus football match.",
    capture: "4K Source · 720p Web",
    duration: "0:18",
    audio: "Visual Only (Muted)",
    hasAudio: false,
    focus: "Sports Tracking"
  },
  {
    src: "videos/drone-5.mp4",
    poster: "videos/poster-5.jpg",
    counter: "SHOT 05 / 05",
    specs: "1280×720 · 0:59",
    cat: "CAMPUS & COAST",
    title: "Campus Field & Coast Sweep",
    desc: "Altitude descent sweeping from the Antique coastline breakwaters across campus buildings onto the open athletic pitch.",
    capture: "4K Source · 720p Web",
    duration: "0:59",
    audio: "Visual Only (Muted)",
    hasAudio: false,
    focus: "Altitude Transition"
  }
];

const aerialSection = $("#aerial");
const aerialPlayer = $("#aerial-player");
const aerialPlayOverlay = $("#aerial-play-overlay");
const aerialAudioBtn = $("#aerial-audio-btn");
const aerialAudioLabel = $("#aerial-audio-label");
const aerialPrevBtn = $("#aerial-prev-btn");
const aerialNextBtn = $("#aerial-next-btn");
const aerialThumbBtns = $$(".aerial-thumb-btn");
let aerialActiveIndex = 0;

function syncAerialAudioUi() {
  if (!aerialAudioBtn || !aerialAudioLabel || !aerialPlayer) return;
  const shot = aerialShots[aerialActiveIndex];
  if (!shot || !shot.hasAudio) {
    aerialPlayer.muted = true;
    aerialAudioBtn.disabled = true;
    aerialAudioBtn.setAttribute("aria-pressed", "false");
    aerialAudioBtn.title = "This clip is visual-only (no audio track)";
    aerialAudioLabel.textContent = "VISUAL ONLY";
    return;
  }
  aerialAudioBtn.disabled = false;
  const unmuted = !aerialPlayer.muted;
  aerialAudioBtn.setAttribute("aria-pressed", String(unmuted));
  aerialAudioBtn.title = unmuted ? "Mute aerial clip audio" : "Unmute aerial clip audio";
  aerialAudioLabel.textContent = unmuted ? "AUDIO ON" : "MUTED · UNMUTE";
}

function selectAerialShot(index, shouldPlay = false) {
  const safeIndex = ((index % aerialShots.length) + aerialShots.length) % aerialShots.length;
  aerialActiveIndex = safeIndex;
  const shot = aerialShots[safeIndex];
  if (!shot || !aerialPlayer) return;

  const wasPlaying = !aerialPlayer.paused && !aerialPlayer.ended;
  aerialPlayer.pause();
  aerialPlayer.src = shot.src;
  aerialPlayer.poster = shot.poster;
  aerialPlayer.load();

  const counterEl = $("#aerial-shot-counter");
  const specsEl = $("#aerial-shot-specs");
  const catEl = $("#aerial-shot-cat");
  const titleEl = $("#aerial-shot-title");
  const descEl = $("#aerial-shot-desc");
  const capEl = $("#aerial-meta-capture");
  const durEl = $("#aerial-meta-duration");
  const audEl = $("#aerial-meta-audio");
  const focEl = $("#aerial-meta-focus");
  const overlayCap = $(".aerial-play-caption");

  if (counterEl) counterEl.textContent = shot.counter;
  if (specsEl) specsEl.textContent = shot.specs;
  if (catEl) catEl.textContent = shot.cat;
  if (titleEl) titleEl.textContent = shot.title;
  if (descEl) descEl.textContent = shot.desc;
  if (capEl) capEl.textContent = shot.capture;
  if (durEl) durEl.textContent = shot.duration;
  if (audEl) audEl.textContent = shot.audio;
  if (focEl) focEl.textContent = shot.focus;
  if (overlayCap) overlayCap.textContent = `PLAY DRONE SHOT · ${shot.duration}`;
  if (aerialPlayOverlay) aerialPlayOverlay.setAttribute("aria-label", `Play ${shot.counter.replace("/", "of")}: ${shot.title}`);

  aerialThumbBtns.forEach((btn, idx) => {
    const active = idx === safeIndex;
    btn.classList.toggle("active", active);
    btn.setAttribute("aria-pressed", String(active));
  });

  syncAerialAudioUi();

  if (shouldPlay || wasPlaying) {
    if (aerialPlayOverlay) aerialPlayOverlay.hidden = true;
    aerialPlayer.play().catch(() => {
      if (aerialPlayOverlay) aerialPlayOverlay.hidden = false;
    });
  } else if (aerialPlayOverlay) {
    aerialPlayOverlay.hidden = false;
  }
}

if (aerialPlayer) {
  if (aerialPlayOverlay) {
    aerialPlayOverlay.addEventListener("click", () => {
      aerialPlayOverlay.hidden = true;
      aerialPlayer.play().catch(() => {
        aerialPlayOverlay.hidden = false;
      });
      playSound("click");
    });
  }

  aerialPlayer.addEventListener("play", () => {
    if (aerialPlayOverlay) aerialPlayOverlay.hidden = true;
  });

  aerialPlayer.addEventListener("ended", () => {
    if (aerialPlayOverlay) aerialPlayOverlay.hidden = false;
  });

  aerialPlayer.addEventListener("error", () => {
    if (aerialPlayOverlay) aerialPlayOverlay.hidden = false;
    notify("Could not load video clip. Check connection and retry.");
  });

  aerialPlayer.addEventListener("volumechange", syncAerialAudioUi);

  if (aerialAudioBtn) {
    aerialAudioBtn.addEventListener("click", () => {
      const shot = aerialShots[aerialActiveIndex];
      if (!shot || !shot.hasAudio) return;
      aerialPlayer.muted = !aerialPlayer.muted;
      syncAerialAudioUi();
      playSound("click");
    });
  }

  aerialThumbBtns.forEach((btn, idx) => {
    btn.addEventListener("click", () => {
      const shotIdx = Number.isInteger(Number(btn.dataset.shot)) ? Number(btn.dataset.shot) : idx;
      selectAerialShot(shotIdx, true);
      playSound("click");
    });
  });

  if (aerialPrevBtn) {
    aerialPrevBtn.addEventListener("click", () => {
      selectAerialShot(aerialActiveIndex - 1, !aerialPlayer.paused);
      playSound("click");
    });
  }

  if (aerialNextBtn) {
    aerialNextBtn.addEventListener("click", () => {
      selectAerialShot(aerialActiveIndex + 1, !aerialPlayer.paused);
      playSound("click");
    });
  }

  if ("IntersectionObserver" in window && aerialSection) {
    const aerialObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting && !aerialPlayer.paused) {
          aerialPlayer.pause();
        }
      });
    }, { threshold: 0.05 });
    aerialObserver.observe(aerialSection);
  }

  document.addEventListener("visibilitychange", () => {
    if (document.hidden && !aerialPlayer.paused) {
      aerialPlayer.pause();
    }
  });

  syncAerialAudioUi();
}

document.documentElement.classList.add("js-ready");
