/**
 * JE. — INTERACTIVE CERTIFICATES & SEMINARS CAROUSEL
 * Auto-rotating 3D orbital coverflow with touch/mouse drag & swipe,
 * horizontal trackpad support, keyboard navigation, category filters,
 * Grid view toggle, and accessible <dialog> certificate lightbox.
 */
(() => {
  "use strict";

  const stageShell = document.getElementById("cert-stage-shell");
  const stage = document.getElementById("cert-stage");
  const track = document.getElementById("cert-track");
  const grid = document.getElementById("cert-grid");
  const liveStatusEl = document.getElementById("cert-live-status");

  if (!stageShell || !stage || !track) return;

  /**
   * Certificate entries.
   * Drop real scanned JPG/PNG/WebP images into picture/certificates/ and set
   * `image: "picture/certificates/cert-1.jpg"` on any item to display the photo
   * automatically inside both the rotating carousel and the full-screen modal.
   */
  const CERTIFICATES = [
    {
      id: "wvsu-masterkey-2026",
      topic: "Data & ICT",
      title: "MASTERKEY: Governing Data, Ensuring Quality, Mastering Information",
      issuer: "West Visayas State University — College of Information and Communications Technology",
      date: "October 24, 2026",
      location: "West Visayas State University (via Zoom)",
      hours: "Webinar · Certificate of Participation",
      signatories: "Mr. Neiljan C. Raborar (Course Instructor) · Dr. Ma. Beth S. Concepcion (Dean, College of ICT)",
      summary: "Actively participated in the West Visayas State University College of ICT webinar focused on governing data, ensuring quality across systems, and mastering structured information practices.",
      takeaways: ["Data Governance", "Data Quality Assurance", "Information Management", "WVSU College of ICT"],
      image: "picture/certificates/wvsu-masterkey-2026.jpg"
    },
    {
      id: "sac-ite-cybersecurity-2026",
      topic: "Cybersecurity",
      title: "Securing the User Experience: The Role of Cybersecurity in Modern Web and Mobile Application Design",
      issuer: "St. Anthony’s College — Information Technology Department",
      date: "October 13, 2026",
      location: "The ATRIUM, Dalipe, San Jose, Antique",
      hours: "ITE Seminar · Certificate of Participation",
      signatories: "Odette Mae E. Santos, LPT (ITE 101 Instructor) · Ana Margarita D. Sitchon, MIT (Dean, Information Technology Department)",
      summary: "Actively participated in the St. Anthony’s College Information Technology Department ITE Seminar on integrating cybersecurity practices into modern web and mobile user experience design.",
      takeaways: ["Web & Mobile Security", "Secure UX Design", "Application Hardening", "SAC IT Department"],
      image: "picture/certificates/sac-ite-cybersecurity-2026.jpg"
    },
    {
      id: "sac-picture-perfect-2026",
      topic: "Photography",
      title: "Picture Perfect: Foundations of Photography and Creative Editing",
      issuer: "St. Anthony’s College — Information Technology Department",
      date: "September 25, 2026",
      location: "DW204–205, St. Anthony’s College, San Jose, Antique",
      hours: "ITE 101 Seminar · Certificate of Participation",
      signatories: "Odette Mae E. Santos, LPT (ITE 101 Instructor) · Ana Margarita D. Sitchon, MIT (Dean, Information Technology Department)",
      summary: "I attended this ITE 101 seminar on the foundations of photography and creative editing at St. Anthony’s College.",
      takeaways: ["Photography", "Creative Editing"],
      image: "picture/certificates/sac-picture-perfect-2026.jpg"
    }
  ];

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const filters = document.querySelector(".cert-filters");
  const topicSelect = document.querySelector(".cert-topic-select");
  const viewButtons = document.querySelectorAll("[data-cert-view]");
  const dialog = document.getElementById("cert-dialog");
  const preview = document.getElementById("cert-dialog-preview");
  const dialogPrev = document.getElementById("cert-dialog-prev");
  const dialogNext = document.getElementById("cert-dialog-next");

  let items = CERTIFICATES;
  let current = Math.max(0, items.findIndex(cert => cert.id === "sac-picture-perfect-2026"));
  let position = current;
  let frame = 0;
  let countdown = null;
  let keyboardBrowsing = false;
  let inspecting = false;
  let inView = false;
  let drag = null;

  const pad2 = n => String(n).padStart(2, "0");
  const wrap = n => ((n % items.length) + items.length) % items.length;

  function makeCard(cert, index, isGrid) {
    const card = document.createElement("button");
    card.type = "button";
    card.className = isGrid ? "cert-grid-card" : "cert-card";
    // The stage is a single keyboard stop. Arrow keys select, Enter inspects.
    if (!isGrid) card.tabIndex = -1;
    card.innerHTML = `
      <img class="cert-sheet" alt="" draggable="false">
      <span class="cert-card-meta">
        <span class="cert-card-row">
          <span class="cert-cat-pill">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-label="Verified" role="img"><circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/></svg>
            <span></span>
          </span>
          <span class="cert-card-date"></span>
        </span>
        <strong class="cert-card-title"></strong>
        <span class="cert-card-issuer"></span>
      </span>`;
    card.querySelector("img").src = cert.image;
    card.querySelector(".cert-cat-pill span").textContent = cert.topic;
    card.querySelector(".cert-card-date").textContent = cert.date;
    card.querySelector(".cert-card-title").textContent = cert.title.split(":")[0];
    card.querySelector(".cert-card-issuer").textContent = cert.issuer.split(" — ")[0];
    card.setAttribute("aria-label", `Inspect ${cert.title}, ${index + 1} of ${items.length}`);
    card.setAttribute("aria-haspopup", "dialog");
    card.addEventListener("click", () => openDialog(index));
    return card;
  }

  function renderCards() {
    cancelAnimationFrame(frame);
    position = current;
    track.replaceChildren(...items.map((cert, i) => makeCard(cert, i, false)));
    grid.replaceChildren(...items.map((cert, i) => makeCard(cert, i, true)));
    dialog.querySelector(".cert-dialog-footer").hidden = items.length < 2;
    stageShell.classList.toggle("is-single", items.length === 1);
    updateSelection();
    draw(position);
    restartCountdown();
  }

  function updateSelection(announce = false) {
    const label = `Certificate ${current + 1} of ${items.length}. ${items[current].title}`;
    stage.setAttribute("aria-description", label);
    if (announce) liveStatusEl.textContent = label;
  }

  // All cards share one continuous position. The rear card travels behind the
  // two foreground cards, including when the index wraps from last to first.
  function draw(value) {
    position = value;
    const count = items.length;
    for (let i = 0; i < count; i++) {
      const card = track.children[i];
      const relative = i - value;
      const offset = relative - count * Math.round(relative / count);
      const distance = Math.abs(offset);
      const angle = offset * 2 * Math.PI / 3;
      const depth = Math.cos(angle);
      const side = Math.sin(angle);
      const x = side * (70 - 15 * depth);
      const scale = .88 + .12 * depth;
      card.style.transform = `translate3d(${x}%, 0, 0) perspective(1200px) rotateY(${-24 * side}deg) scale(${scale})`;
      if (count > 3) {
        card.style.opacity = String(Math.min(1, Math.max(0, 3 - distance * 2)));
        card.inert = distance >= 1.5;
      }
      const layer = distance < .5 ? "3" : distance <= 1 ? "2" : "1";
      const sideName = layer === "3" ? "center" : offset > 0 ? "right" : "left";
      if (card.dataset.side !== sideName) card.dataset.side = sideName;
      if (card.style.zIndex !== layer) {
        card.style.zIndex = layer;
        card.dataset.active = String(layer === "3");
      }
    }
  }

  function goTo(index, automatic = false, released = false) {
    cancelAnimationFrame(frame);
    current = wrap(index);
    updateSelection(!automatic);

    const start = position;
    const delta = current - start;
    const travel = delta - items.length * Math.round(delta / items.length);
    if (reducedMotion.matches || Math.abs(travel) < .001) {
      draw(current);
    } else {
      const duration = automatic ? 980 : released ? 460 : 660;
      const startTime = performance.now();
      function tick(now) {
        const t = Math.max(0, Math.min(1, (now - startTime) / duration));
        const eased = released ? 1 - (1 - t) ** 3 : t * t * (3 - 2 * t);
        if (t < 1) {
          draw(start + travel * eased);
          frame = requestAnimationFrame(tick);
        } else {
          draw(current);
        }
      }
      frame = requestAnimationFrame(tick);
    }
    restartCountdown();
  }

  // Schedule one advance at a time so interactions reset the viewing time.
  function restartCountdown() {
    window.clearTimeout(countdown);
    const playing = inView && !document.hidden && !stageShell.hidden && items.length > 1
      && !reducedMotion.matches && !keyboardBrowsing && !drag && !dialog.open;
    stageShell.classList.toggle("is-playing", playing);
    if (playing) countdown = window.setTimeout(() => goTo(current + 1, true), 4800);
  }

  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    restartCountdown();
  }).observe(stageShell);
  document.addEventListener("visibilitychange", restartCountdown);
  reducedMotion.addEventListener("change", () => {
    if (reducedMotion.matches) {
      cancelAnimationFrame(frame);
      draw(current);
    }
    restartCountdown();
  });

  // Pause while navigating by keyboard, but keep rotating after a preview closes.
  stage.addEventListener("focus", () => {
    keyboardBrowsing = !inspecting && stage.matches(":focus-visible");
    restartCountdown();
  });
  stage.addEventListener("focusout", () => {
    keyboardBrowsing = false;
    restartCountdown();
  });
  stageShell.addEventListener("keydown", event => {
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      keyboardBrowsing = true;
      goTo(current + (event.key === "ArrowLeft" ? -1 : 1));
    } else if (event.target === stage && (event.key === "Enter" || event.key === " ")) {
      event.preventDefault();
      openDialog(current);
    }
  });

  // Wait for horizontal intent so taps still inspect and vertical swipes scroll.
  stage.addEventListener("pointerdown", event => {
    if (!event.isPrimary || event.button !== 0 || items.length < 2) return;
    keyboardBrowsing = false;
    // A moving card can slide away between pointer down and up.
    // Keep the tap on the original card until a horizontal drag takes over.
    const target = event.target.closest(".cert-card") || stage;
    target.setPointerCapture(event.pointerId);
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, moved: false,
      spacing: track.children[0].offsetWidth * .85 };
    restartCountdown();
  });
  stage.addEventListener("pointermove", event => {
    if (event.pointerId !== drag?.id) return;
    const dx = event.clientX - drag.x;
    if (!drag.moved) {
      if (Math.abs(dx) < 7 || Math.abs(dx) < Math.abs(event.clientY - drag.y)) return;
      stage.setPointerCapture(event.pointerId);
      stage.classList.add("is-dragging");
      drag.moved = true;
      drag.start = position;
    }
    cancelAnimationFrame(frame);
    drag.offset = Math.max(-1, Math.min(1, -dx / drag.spacing));
    if (!reducedMotion.matches) {
      frame = requestAnimationFrame(() => draw(drag.start + drag.offset));
    }
  });
  function finishDrag(event) {
    if (event.pointerId !== drag?.id) return;
    const { moved, offset, start } = drag;
    drag = null;
    stage.classList.remove("is-dragging");
    if (moved) {
      const step = event.type === "pointerup" && Math.abs(offset) >= .16 ? Math.sign(offset) : 0;
      goTo(Math.round(start) + step, false, true);
    } else {
      restartCountdown();
    }
  }
  window.addEventListener("pointerup", finishDrag);
  window.addEventListener("pointercancel", finishDrag);
  stage.addEventListener("lostpointercapture", event => {
    if (event.target === stage) finishDrag(event);
  });

  let wheelLockUntil = 0;
  stage.addEventListener("wheel", event => {
    if (items.length < 2 || drag || event.ctrlKey) return;
    const horizontal = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : (event.shiftKey ? event.deltaY : 0);
    if (Math.abs(horizontal) < 12) return;
    event.preventDefault();
    if (performance.now() < wheelLockUntil) return;
    wheelLockUntil = performance.now() + 600;
    goTo(current + Math.sign(horizontal));
  }, { passive: false });

  function filterBy(topic) {
    const selected = items[current];
    items = topic ? CERTIFICATES.filter(cert => cert.topic === topic) : CERTIFICATES;
    current = Math.max(0, items.indexOf(selected));
    topicSelect.value = topic;
    for (const button of filters.children) {
      button.setAttribute("aria-pressed", String(button.value === topic));
    }
    renderCards();
    liveStatusEl.textContent = topic ? `Showing ${items.length} for ${topic}` : `Showing all ${items.length} certificates`;
  }
  const topics = new Set(CERTIFICATES.map(cert => cert.topic));
  for (const topic of ["", ...topics]) {
    const label = topic || `All (${CERTIFICATES.length})`;
    const button = document.createElement("button");
    button.type = "button";
    button.className = "cert-filter-btn";
    button.value = topic;
    button.textContent = label;
    button.setAttribute("aria-pressed", String(!topic));
    button.addEventListener("click", () => filterBy(topic));
    filters.append(button);
    topicSelect.add(new Option(label, topic));
  }
  topicSelect.addEventListener("change", () => filterBy(topicSelect.value));
  viewButtons.forEach(button => button.addEventListener("click", () => {
    viewButtons.forEach(other => other.setAttribute("aria-pressed", String(other === button)));
    stageShell.hidden = button.dataset.certView === "grid";
    grid.hidden = !stageShell.hidden;
    restartCountdown();
  }));

  function openDialog(index) {
    cancelAnimationFrame(frame);
    current = wrap(index);
    updateSelection();
    draw(current);
    const cert = items[current];
    preview.href = cert.image;
    preview.querySelector("img").src = cert.image;
    const fields = {
      title: cert.title,
      category: `${cert.topic.toUpperCase()} · VERIFIED · ${pad2(current + 1)} / ${pad2(items.length)}`,
      summary: cert.summary, issuer: cert.issuer, date: cert.date,
      location: cert.location, hours: cert.hours, signatories: cert.signatories
    };
    for (const [name, value] of Object.entries(fields)) {
      document.getElementById("cert-dialog-" + name).textContent = value;
    }
    document.getElementById("cert-dialog-takeaways").replaceChildren(...cert.takeaways.map(topic => {
      const li = document.createElement("li");
      li.textContent = topic;
      return li;
    }));
    inspecting = true;
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
    restartCountdown();
  }
  document.getElementById("cert-dialog-close").addEventListener("click", () => dialog.close());
  dialog.addEventListener("close", () => {
    if (track.contains(document.activeElement)) stage.focus({ preventScroll: true });
    inspecting = false;
    restartCountdown();
  });
  dialogPrev.addEventListener("click", () => openDialog(current - 1));
  dialogNext.addEventListener("click", () => openDialog(current + 1));
  dialog.addEventListener("keydown", event => {
    if (items.length < 2 || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
    event.preventDefault();
    openDialog(current + (event.key === "ArrowLeft" ? -1 : 1));
  });

  renderCards();
})();
