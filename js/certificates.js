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
  const dotsWrap = document.getElementById("cert-dots");
  const counterEl = document.getElementById("cert-counter");
  const motionLabelEl = document.getElementById("cert-motion-label");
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
      kind: "CERTIFICATE OF PARTICIPATION",
      status: "verified",
      category: "verified",
      categoryLabel: "Data & ICT · Verified",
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
      id: "pending-seminar-02",
      kind: "ISSUANCE PENDING",
      status: "pending",
      category: "pending",
      categoryLabel: "Coming Soon",
      title: "Recent Seminar Certificate — Awaiting Organizer Release",
      issuer: "Official Digital Copy En Route",
      date: "2026",
      location: "Philippines",
      hours: "Attended Seminar · Pending Copy",
      signatories: "Will be added once released by organizers",
      summary: "Seminar attended and completed. The official digital certificate is currently being prepared by the organizers and will be added to this slot as soon as it arrives.",
      takeaways: ["Seminar Completed", "Awaiting Official Copy"],
      image: null
    },
    {
      id: "pending-seminar-03",
      kind: "ISSUANCE PENDING",
      status: "pending",
      category: "pending",
      categoryLabel: "Coming Soon",
      title: "Additional Seminar & Training Credential",
      issuer: "Upcoming Upload Slot",
      date: "2026",
      location: "Philippines",
      hours: "Attended Seminar · Pending Copy",
      signatories: "Will be added once released by organizers",
      summary: "Reserved carousel slot for additional seminars and technical workshops attended as soon as the official certificates are issued.",
      takeaways: ["Continuous Learning", "Adding Soon"],
      image: null
    }
  ];

  const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

  const state = {
    category: "all",
    view: "carousel",
    activeIndex: 0,
    autoPlay: !reducedMotionQuery.matches,
    isHovering: false,
    isFocusedWithin: false,
    isDragging: false,
    dragStartX: 0,
    dragCurrentX: 0,
    dragMoved: false,
    modalIndex: null,
    timerId: null,
    wheelLockUntil: 0
  };

  const filterButtons = Array.from(document.querySelectorAll("[data-cert-filter]"));
  const viewButtons = Array.from(document.querySelectorAll("[data-cert-view]"));
  const prevBtn = document.getElementById("cert-prev");
  const nextBtn = document.getElementById("cert-next");
  const pauseBtn = document.getElementById("cert-pause");
  const pauseLabelEl = document.getElementById("cert-pause-label");
  const inspectBtn = document.getElementById("cert-inspect-active");

  const dialog = document.getElementById("cert-dialog");
  const dialogPreview = document.getElementById("cert-dialog-preview");
  const dialogTitle = document.getElementById("cert-dialog-title");
  const dialogCategory = document.getElementById("cert-dialog-category");
  const dialogSummary = document.getElementById("cert-dialog-summary");
  const dialogTakeaways = document.getElementById("cert-dialog-takeaways");
  const dialogIssuer = document.getElementById("cert-dialog-issuer");
  const dialogDate = document.getElementById("cert-dialog-date");
  const dialogLocation = document.getElementById("cert-dialog-location");
  const dialogHours = document.getElementById("cert-dialog-hours");
  const dialogSignatories = document.getElementById("cert-dialog-signatories");
  const dialogPrev = document.getElementById("cert-dialog-prev");
  const dialogNext = document.getElementById("cert-dialog-next");
  const dialogClose = document.getElementById("cert-dialog-close");

  function getFiltered() {
    if (state.category === "all") return CERTIFICATES;
    return CERTIFICATES.filter(c => c.category === state.category);
  }

  function wrapIndex(idx, total) {
    if (total <= 0) return 0;
    return ((idx % total) + total) % total;
  }

  function pad2(n) {
    return String(n).padStart(2, "0");
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function buildSheetMarkup(cert, isModal = false) {
    if (cert.image) {
      return `
        <div class="cert-sheet cert-sheet--photo">
          <img class="cert-sheet-img" src="${escapeHtml(cert.image)}" alt="${escapeHtml(cert.title)} — ${escapeHtml(cert.issuer)}" loading="${isModal ? "eager" : "lazy"}">
          ${isModal ? "" : '<span class="cert-inspect-badge">Click to inspect</span>'}
        </div>
      `;
    }
    return `
      <div class="cert-sheet cert-sheet--pending">
        <div class="cert-sheet-top">
          <span class="cert-sheet-kind">${escapeHtml(cert.kind)}</span>
          <span class="cert-seal" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 15"/></svg>
          </span>
        </div>
        <div class="cert-sheet-body">
          <p class="cert-sheet-recipient">JHON KYLHO ESTRABO · SEMINAR ARCHIVE</p>
          <h3 class="cert-sheet-title">${escapeHtml(cert.title)}</h3>
        </div>
        <div class="cert-sheet-bottom">
          <span>${escapeHtml(cert.issuer)}</span>
          <span>${escapeHtml(cert.date)}</span>
        </div>
        ${isModal ? "" : '<span class="cert-inspect-badge">Click to view details</span>'}
      </div>
    `;
  }

  function renderCards() {
    const items = getFiltered();
    state.activeIndex = wrapIndex(state.activeIndex, items.length);

    track.innerHTML = items.map((cert, i) => `
      <article class="cert-card" role="group" aria-roledescription="slide" aria-label="${escapeHtml(cert.title)} (${i + 1} of ${items.length})" tabindex="0" data-index="${i}">
        ${buildSheetMarkup(cert, false)}
        <div class="cert-card-meta">
          <div class="cert-card-row">
            <span class="cert-cat-pill">${escapeHtml(cert.categoryLabel)}</span>
            <span class="cert-card-date">${escapeHtml(cert.date)}</span>
          </div>
          <p class="cert-card-issuer">${escapeHtml(cert.issuer)}</p>
          <div class="cert-card-row">
            <span class="mono" style="color: var(--muted); font-size: 11px;">${escapeHtml(cert.hours)}</span>
            <span class="cert-card-action">Inspect <span aria-hidden="true">→</span></span>
          </div>
        </div>
      </article>
    `).join("");

    if (grid) {
      grid.innerHTML = items.map((cert, i) => `
        <button type="button" class="cert-grid-card" data-grid-index="${i}" aria-label="Inspect ${escapeHtml(cert.title)}">
          ${buildSheetMarkup(cert, false)}
          <div class="cert-card-meta">
            <div class="cert-card-row">
              <span class="cert-cat-pill">${escapeHtml(cert.categoryLabel)}</span>
              <span class="cert-card-date">${escapeHtml(cert.date)}</span>
            </div>
            <p class="cert-card-issuer">${escapeHtml(cert.issuer)}</p>
            <div class="cert-card-row">
              <span class="mono" style="color: var(--muted); font-size: 11px;">${escapeHtml(cert.hours)}</span>
              <span class="cert-card-action">Inspect <span aria-hidden="true">→</span></span>
            </div>
          </div>
        </button>
      `).join("");

      grid.querySelectorAll("[data-grid-index]").forEach(btn => {
        btn.addEventListener("click", () => {
          const idx = Number(btn.dataset.gridIndex);
          state.activeIndex = idx;
          updatePositions();
          openDialog(idx);
        });
      });
    }

    if (dotsWrap) {
      dotsWrap.innerHTML = items.map((cert, i) => `
        <button type="button" class="cert-dot-btn" data-dot-index="${i}" aria-label="Go to certificate ${i + 1}: ${escapeHtml(cert.title)}" aria-current="${i === state.activeIndex ? "true" : "false"}">
          <span aria-hidden="true"></span>
        </button>
      `).join("");

      dotsWrap.querySelectorAll("[data-dot-index]").forEach(btn => {
        btn.addEventListener("click", () => {
          goTo(Number(btn.dataset.dotIndex));
        });
      });
    }

    track.querySelectorAll(".cert-card").forEach(card => {
      const idx = Number(card.dataset.index);
      card.addEventListener("click", () => {
        if (state.dragMoved) return;
        if (idx === state.activeIndex) {
          openDialog(idx);
        } else {
          goTo(idx);
        }
      });
      card.addEventListener("keydown", e => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          if (idx === state.activeIndex) {
            openDialog(idx);
          } else {
            goTo(idx);
          }
        }
      });
    });

    updatePositions();
  }

  function shortestOffset(index, active, total) {
    let diff = index - active;
    if (total <= 1) return 0;
    const half = total / 2;
    if (diff > half) diff -= total;
    if (diff < -half) diff += total;
    return diff;
  }

  function updatePositions(dragDeltaX = 0) {
    const items = getFiltered();
    const total = items.length;
    const cards = track.querySelectorAll(".cert-card");
    const stageWidth = stage.clientWidth || 900;
    const compact = stageWidth < 640;
    const stepX = compact ? Math.min(stageWidth * 0.72, 260) : Math.min(stageWidth * 0.31, 310);

    cards.forEach((card, i) => {
      const offset = shortestOffset(i, state.activeIndex, total);
      const absOff = Math.abs(offset);
      const visibleLimit = compact ? 1 : 2;
      const isVisible = absOff <= visibleLimit;
      const isActive = offset === 0;

      const dragShift = dragDeltaX * 0.85;
      const tx = offset * stepX + dragShift;
      const tz = isActive ? 0 : -110 * absOff;
      const ry = Math.max(-46, Math.min(46, offset * -24 + (dragDeltaX / stepX) * -10));
      const scale = isActive ? 1 : Math.max(0.68, 1 - absOff * 0.16);
      const opacity = !isVisible ? 0 : isActive ? 1 : absOff === 1 ? (compact ? 0.52 : 0.76) : 0.42;
      const z = 20 - Math.round(absOff * 4);

      card.style.setProperty("--tx", `${tx.toFixed(1)}px`);
      card.style.setProperty("--tz", `${tz.toFixed(1)}px`);
      card.style.setProperty("--ry", `${ry.toFixed(1)}deg`);
      card.style.setProperty("--scale", scale.toFixed(3));
      card.style.setProperty("--opacity", opacity.toFixed(2));
      card.style.setProperty("--z", String(z));
      card.dataset.active = String(isActive);
      card.dataset.pos = isVisible ? String(offset) : "hidden";
      card.setAttribute("aria-hidden", isVisible ? "false" : "true");
    });

    if (counterEl) {
      counterEl.textContent = `${pad2(state.activeIndex + 1)} / ${pad2(total)}`;
    }

    if (dotsWrap) {
      dotsWrap.querySelectorAll("[data-dot-index]").forEach(btn => {
        const active = Number(btn.dataset.dotIndex) === state.activeIndex;
        btn.setAttribute("aria-current", active ? "true" : "false");
      });
    }

    if (liveStatusEl && items[state.activeIndex]) {
      liveStatusEl.textContent = `Certificate ${state.activeIndex + 1} of ${total}: ${items[state.activeIndex].title}`;
    }
  }

  function goTo(index) {
    const items = getFiltered();
    if (!items.length) return;
    state.activeIndex = wrapIndex(index, items.length);
    updatePositions(0);
    restartAutoTimer();
  }

  function step(delta) {
    goTo(state.activeIndex + delta);
  }

  function isEffectivelyPaused() {
    return (
      !state.autoPlay ||
      state.view !== "carousel" ||
      state.isHovering ||
      state.isFocusedWithin ||
      state.isDragging ||
      Boolean(dialog && dialog.open) ||
      getFiltered().length <= 1
    );
  }

  function syncMotionUi() {
    const paused = !state.autoPlay;
    stageShell.dataset.paused = String(paused || isEffectivelyPaused());

    if (pauseBtn) {
      pauseBtn.setAttribute("aria-pressed", String(paused));
      pauseBtn.setAttribute("aria-label", paused ? "Resume carousel auto-rotation" : "Pause carousel auto-rotation");
    }
    if (pauseLabelEl) {
      pauseLabelEl.textContent = paused ? "Resume" : "Pause";
    }

    if (motionLabelEl) {
      if (paused) {
        motionLabelEl.textContent = "PAUSED · MANUAL SWIPE";
      } else if (state.isHovering || state.isDragging || state.isFocusedWithin) {
        motionLabelEl.textContent = "HOLDING · INTERACTING";
      } else {
        motionLabelEl.textContent = "AUTO-ROTATING";
      }
    }
  }

  function stopAutoTimer() {
    if (state.timerId !== null) {
      window.clearInterval(state.timerId);
      state.timerId = null;
    }
  }

  function restartAutoTimer() {
    stopAutoTimer();
    syncMotionUi();
    if (isEffectivelyPaused()) return;
    state.timerId = window.setInterval(() => {
      if (!isEffectivelyPaused()) {
        state.activeIndex = wrapIndex(state.activeIndex + 1, getFiltered().length);
        updatePositions(0);
      }
    }, 3400);
  }

  /* Pointer & Touch Swipe / Drag (only capture pointer once drag threshold is crossed so card clicks always fire) */
  let capturedPointerId = null;

  stage.addEventListener("pointerdown", e => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    state.isDragging = true;
    state.dragStartX = e.clientX;
    state.dragCurrentX = e.clientX;
    state.dragMoved = false;
    capturedPointerId = null;
    stopAutoTimer();
    syncMotionUi();
  });

  stage.addEventListener("pointermove", e => {
    if (!state.isDragging) return;
    state.dragCurrentX = e.clientX;
    const dx = state.dragCurrentX - state.dragStartX;
    if (Math.abs(dx) > 8) {
      if (!state.dragMoved) {
        state.dragMoved = true;
        stage.classList.add("is-dragging");
        try {
          stage.setPointerCapture(e.pointerId);
          capturedPointerId = e.pointerId;
        } catch (_) { /* ignore */ }
      }
      updatePositions(dx);
    }
  });

  function finishDrag(e) {
    if (!state.isDragging) return;
    const dx = state.dragCurrentX - state.dragStartX;
    const wasDrag = state.dragMoved;
    state.isDragging = false;
    stage.classList.remove("is-dragging");
    if (capturedPointerId !== null) {
      try { stage.releasePointerCapture(capturedPointerId); } catch (_) { /* ignore */ }
      capturedPointerId = null;
    }

    if (wasDrag) {
      const threshold = 48;
      if (dx <= -threshold) {
        const steps = Math.min(2, Math.max(1, Math.round(Math.abs(dx) / 220)));
        state.activeIndex = wrapIndex(state.activeIndex + steps, getFiltered().length);
      } else if (dx >= threshold) {
        const steps = Math.min(2, Math.max(1, Math.round(Math.abs(dx) / 220)));
        state.activeIndex = wrapIndex(state.activeIndex - steps, getFiltered().length);
      }
      updatePositions(0);
      window.setTimeout(() => { state.dragMoved = false; }, 60);
    }

    restartAutoTimer();
  }

  stage.addEventListener("pointerup", finishDrag);
  stage.addEventListener("pointercancel", finishDrag);

  /* Horizontal trackpad / shift-wheel swipe */
  stage.addEventListener("wheel", e => {
    const horizontal = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : (e.shiftKey ? e.deltaY : 0);
    if (Math.abs(horizontal) < 18) return;
    e.preventDefault();
    const now = Date.now();
    if (now < state.wheelLockUntil) return;
    state.wheelLockUntil = now + 380;
    step(horizontal > 0 ? 1 : -1);
  }, { passive: false });

  /* Pause on hover / focus inside */
  stageShell.addEventListener("mouseenter", () => {
    state.isHovering = true;
    stopAutoTimer();
    syncMotionUi();
  });

  stageShell.addEventListener("mouseleave", () => {
    state.isHovering = false;
    restartAutoTimer();
  });

  stageShell.addEventListener("focusin", () => {
    state.isFocusedWithin = true;
    stopAutoTimer();
    syncMotionUi();
  });

  stageShell.addEventListener("focusout", e => {
    if (!stageShell.contains(e.relatedTarget)) {
      state.isFocusedWithin = false;
      restartAutoTimer();
    }
  });

  /* Keyboard arrows */
  stageShell.addEventListener("keydown", e => {
    if (dialog && dialog.open) return;
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      step(-1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      step(1);
    }
  });

  /* Buttons */
  if (prevBtn) prevBtn.addEventListener("click", () => step(-1));
  if (nextBtn) nextBtn.addEventListener("click", () => step(1));

  if (pauseBtn) {
    pauseBtn.addEventListener("click", () => {
      state.autoPlay = !state.autoPlay;
      restartAutoTimer();
    });
  }

  if (inspectBtn) {
    inspectBtn.addEventListener("click", () => openDialog(state.activeIndex));
  }

  /* Category Filters */
  filterButtons.forEach(btn => {
    btn.addEventListener("click", () => {
      state.category = btn.dataset.certFilter || "all";
      state.activeIndex = 0;
      filterButtons.forEach(b => b.setAttribute("aria-pressed", String(b === btn)));
      renderCards();
      restartAutoTimer();
    });
  });

  /* View Switch (3D Carousel vs Grid) */
  viewButtons.forEach(btn => {
    btn.addEventListener("click", () => {
      const nextView = btn.dataset.certView === "grid" ? "grid" : "carousel";
      state.view = nextView;
      viewButtons.forEach(b => b.setAttribute("aria-pressed", String(b === btn)));
      stageShell.hidden = nextView === "grid";
      if (grid) grid.hidden = nextView !== "grid";
      if (nextView === "carousel") {
        updatePositions(0);
      }
      restartAutoTimer();
    });
  });

  /* Lightbox Dialog */
  function populateDialog(index) {
    const items = getFiltered();
    if (!items.length || !dialog) return;
    const safeIdx = wrapIndex(index, items.length);
    state.modalIndex = safeIdx;
    const cert = items[safeIdx];

    if (dialogPreview) dialogPreview.innerHTML = buildSheetMarkup(cert, true);
    if (dialogTitle) dialogTitle.textContent = cert.title;
    if (dialogCategory) dialogCategory.textContent = `${cert.categoryLabel.toUpperCase()} · ${pad2(safeIdx + 1)} / ${pad2(items.length)}`;
    if (dialogSummary) dialogSummary.textContent = cert.summary;
    if (dialogIssuer) dialogIssuer.textContent = cert.issuer;
    if (dialogDate) dialogDate.textContent = cert.date;
    if (dialogLocation) dialogLocation.textContent = cert.location;
    if (dialogHours) dialogHours.textContent = cert.hours;
    if (dialogSignatories) dialogSignatories.textContent = cert.signatories;
    if (dialogTakeaways) {
      dialogTakeaways.innerHTML = cert.takeaways.map(t => `<li>${escapeHtml(t)}</li>`).join("");
    }
  }

  function openDialog(index) {
    if (!dialog) return;
    populateDialog(index);
    stopAutoTimer();
    if (!dialog.open) {
      dialog.showModal();
      dialog.scrollTop = 0;
    }
    syncMotionUi();
  }

  if (dialog) {
    dialog.addEventListener("close", () => {
      state.modalIndex = null;
      restartAutoTimer();
    });
    dialog.addEventListener("click", e => {
      if (e.target === dialog) dialog.close();
    });
  }

  if (dialogClose) {
    dialogClose.addEventListener("click", () => {
      if (dialog && dialog.open) dialog.close();
    });
  }

  if (dialogPrev) {
    dialogPrev.addEventListener("click", () => {
      const nextIdx = (state.modalIndex ?? state.activeIndex) - 1;
      state.activeIndex = wrapIndex(nextIdx, getFiltered().length);
      updatePositions(0);
      populateDialog(state.activeIndex);
    });
  }

  if (dialogNext) {
    dialogNext.addEventListener("click", () => {
      const nextIdx = (state.modalIndex ?? state.activeIndex) + 1;
      state.activeIndex = wrapIndex(nextIdx, getFiltered().length);
      updatePositions(0);
      populateDialog(state.activeIndex);
    });
  }

  /* Responsive recalculation & reduced motion changes */
  window.addEventListener("resize", () => {
    if (state.view === "carousel") updatePositions(0);
  }, { passive: true });

  reducedMotionQuery.addEventListener("change", () => {
    state.autoPlay = !reducedMotionQuery.matches;
    restartAutoTimer();
  });

  renderCards();
  restartAutoTimer();
})();
