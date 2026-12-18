/* ==========================================================================
   MIS XV AÑOS — BRIELA | NOCHE CELESTIAL
   Interactive Envelope, Stardust Canvas, Watercolor Breeze, Typewriter,
   Traveling Butterfly & Countdown Logic
   ========================================================================== */

(function () {
  "use strict";

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ------------------------------------------------------------------------
     1. AMBIENT STARFIELD, SHOOTING STARS & STARDUST BURST CANVAS
     ------------------------------------------------------------------------ */
  const canvas = document.getElementById("starfield");
  const ctx = canvas.getContext("2d");
  let width = 0;
  let height = 0;
  let stars = [];
  let burstParticles = [];
  let shootingStars = [];

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const count = Math.min(180, Math.max(75, Math.floor((width * height) / 9200)));
    stars = Array.from({ length: count }, () => {
      const palette = [
        "rgba(255, 245, 210,",
        "rgba(232, 199, 117,",
        "rgba(184, 216, 255,",
        "rgba(255, 255, 255,"
      ];
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        r: Math.random() * 1.7 + 0.4,
        baseAlpha: Math.random() * 0.65 + 0.2,
        speed: Math.random() * 0.018 + 0.005,
        phase: Math.random() * Math.PI * 2,
        color: palette[Math.floor(Math.random() * palette.length)],
        cross: Math.random() > 0.84
      };
    });
  }

  function spawnStardustBurst(originX, originY, count = 64) {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const speed = Math.random() * 5.2 + 1.4;
      burstParticles.push({
        x: originX + (Math.random() - 0.5) * 40,
        y: originY + (Math.random() - 0.5) * 24,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.2,
        size: Math.random() * 3.2 + 1.2,
        alpha: 1,
        decay: Math.random() * 0.014 + 0.011,
        gold: Math.random() > 0.3
      });
    }
  }

  function maybeSpawnShootingStar() {
    if (prefersReducedMotion) return;
    if (shootingStars.length < 1 && Math.random() < 0.0055) {
      shootingStars.push({
        x: Math.random() * width * 0.7 + width * 0.15,
        y: Math.random() * height * 0.32,
        vx: (Math.random() > 0.5 ? 1 : -1) * (Math.random() * 5 + 6),
        vy: Math.random() * 2.8 + 2.4,
        len: Math.random() * 75 + 55,
        alpha: 0.95
      });
    }
  }

  function drawStarfield(time) {
    ctx.clearRect(0, 0, width, height);

    // Twinkling stars
    for (const s of stars) {
      const twinkle = prefersReducedMotion
        ? s.baseAlpha
        : s.baseAlpha * (0.45 + 0.55 * Math.sin(time * s.speed * 0.12 + s.phase));

      ctx.fillStyle = `${s.color}${twinkle.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();

      if (s.cross && twinkle > 0.52) {
        const arm = s.r * 3.4;
        ctx.strokeStyle = `${s.color}${(twinkle * 0.55).toFixed(3)})`;
        ctx.lineWidth = 0.7;
        ctx.beginPath();
        ctx.moveTo(s.x - arm, s.y);
        ctx.lineTo(s.x + arm, s.y);
        ctx.moveTo(s.x, s.y - arm);
        ctx.lineTo(s.x, s.y + arm);
        ctx.stroke();
      }
    }

    // Occasional gentle shooting stars
    maybeSpawnShootingStar();
    for (let i = shootingStars.length - 1; i >= 0; i--) {
      const st = shootingStars[i];
      const grad = ctx.createLinearGradient(
        st.x,
        st.y,
        st.x - st.vx * 8,
        st.y - st.vy * 8
      );
      grad.addColorStop(0, `rgba(255, 246, 212, ${st.alpha})`);
      grad.addColorStop(1, "rgba(184, 216, 255, 0)");

      ctx.strokeStyle = grad;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(st.x, st.y);
      ctx.lineTo(st.x - st.vx * 8, st.y - st.vy * 8);
      ctx.stroke();

      st.x += st.vx;
      st.y += st.vy;
      st.alpha -= 0.016;
      if (st.alpha <= 0) shootingStars.splice(i, 1);
    }

    // Envelope opening golden stardust burst particles
    for (let i = burstParticles.length - 1; i >= 0; i--) {
      const p = burstParticles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.045;
      p.vx *= 0.985;
      p.alpha -= p.decay;

      if (p.alpha <= 0) {
        burstParticles.splice(i, 1);
        continue;
      }

      ctx.fillStyle = p.gold
        ? `rgba(255, 238, 175, ${p.alpha.toFixed(3)})`
        : `rgba(176, 216, 255, ${p.alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }

    requestAnimationFrame(drawStarfield);
  }

  resizeCanvas();
  window.addEventListener("resize", resizeCanvas);
  requestAnimationFrame(drawStarfield);

  /* ------------------------------------------------------------------------
     2. SUBTLE 2D WATERCOLOR HAIR BREEZE DISPLACEMENT LOOP
     ------------------------------------------------------------------------ */
  const hairTurb = document.getElementById("hair-turbulence");
  const hairDisp = document.getElementById("hair-displacement");

  if (hairTurb && hairDisp && !prefersReducedMotion) {
    let breezeTick = 0;
    const animateHairBreeze = () => {
      // Only animate while cover screen is visible for optimal battery/FPS
      if (!document.getElementById("cover-screen").classList.contains("hidden")) {
        breezeTick += 0.018;
        const bfX = 0.012 + Math.sin(breezeTick) * 0.003;
        const bfY = 0.028 + Math.cos(breezeTick * 0.8) * 0.004;
        const scale = 4.2 + Math.sin(breezeTick * 1.15) * 2.1;
        hairTurb.setAttribute("baseFrequency", `${bfX.toFixed(4)} ${bfY.toFixed(4)}`);
        hairDisp.setAttribute("scale", scale.toFixed(2));
      }
      requestAnimationFrame(animateHairBreeze);
    };
    requestAnimationFrame(animateHairBreeze);
  }

  /* ------------------------------------------------------------------------
     3. GENTLE CELESTIAL MUSIC-BOX / HARP AUDIO (WEB AUDIO API)
     ------------------------------------------------------------------------ */
  let audioCtx = null;
  let musicPlaying = false;
  let musicInterval = null;
  const btnAudio = document.getElementById("btn-audio");

  function getAudioContext() {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume();
    }
    return audioCtx;
  }

  function playChimeNote(freq, delay = 0, duration = 2.2, volume = 0.055) {
    const ac = getAudioContext();
    if (!ac) return;
    const now = ac.currentTime + delay;

    const osc = ac.createOscillator();
    const oscHarm = ac.createOscillator();
    const gain = ac.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now);
    oscHarm.type = "triangle";
    oscHarm.frequency.setValueAtTime(freq * 2, now);

    const harmGain = ac.createGain();
    harmGain.gain.setValueAtTime(0.18, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    oscHarm.connect(harmGain);
    harmGain.connect(gain);
    gain.connect(ac.destination);

    osc.start(now);
    oscHarm.start(now);
    osc.stop(now + duration + 0.05);
    oscHarm.stop(now + duration + 0.05);
  }

  function playEnvelopeSparkleChime() {
    // Dreamy rising Dmaj9 celestial harp arpeggio
    const notes = [587.33, 739.99, 880.0, 1108.73, 1318.51, 1479.98];
    notes.forEach((f, idx) => playChimeNote(f, idx * 0.09, 2.1, 0.05));
  }

  const lullabySequence = [
    587.33, 880.0, 739.99, 1108.73, 987.77, 739.99, 659.25, 880.0,
    587.33, 739.99, 987.77, 1174.66, 1108.73, 880.0, 739.99, 659.25
  ];
  let noteIdx = 0;

  function startCelestialMusic() {
    if (musicPlaying) return;
    musicPlaying = true;
    btnAudio.classList.add("playing");
    getAudioContext();
    musicInterval = window.setInterval(() => {
      if (!musicPlaying) return;
      playChimeNote(lullabySequence[noteIdx % lullabySequence.length], 0, 2.4, 0.035);
      noteIdx++;
    }, 950);
  }

  function stopCelestialMusic() {
    musicPlaying = false;
    btnAudio.classList.remove("playing");
    if (musicInterval) {
      clearInterval(musicInterval);
      musicInterval = null;
    }
  }

  btnAudio.addEventListener("click", () => {
    if (musicPlaying) {
      stopCelestialMusic();
    } else {
      startCelestialMusic();
    }
  });

  /* ------------------------------------------------------------------------
     4. ENVELOPE OPENING TRANSITION ("los lazos se abren" -> Inside Invitation)
     ------------------------------------------------------------------------ */
  const coverScreen = document.getElementById("cover-screen");
  const envelope = document.getElementById("envelope");
  const invitationContent = document.getElementById("invitation-content");
  const floatingControls = document.getElementById("floating-controls");
  const btnBackCover = document.getElementById("btn-back-cover");
  const btnReplayEnvelope = document.getElementById("btn-replay-envelope");
  const scrollButterfly = document.getElementById("scroll-butterfly");

  let isOpened = false;
  let isAnimatingOpen = false;

  function openInvitation() {
    if (isOpened || isAnimatingOpen) return;
    isAnimatingOpen = true;

    // 1. Burst stardust right from the center of the envelope
    const rect = envelope.getBoundingClientRect();
    spawnStardustBurst(rect.left + rect.width / 2, rect.top + rect.height * 0.55, 78);

    // 2. Soft opening celestial chime
    try {
      playEnvelopeSparkleChime();
    } catch (_) {
      // Ignore if audio context unavailable
    }

    // 3. Trigger CSS opening sequence (brooch unclasps -> ribbons untie -> flap opens -> card rises)
    envelope.classList.add("opening");

    // 4. Secondary gentle stardust shimmer when the card emerges
    window.setTimeout(() => {
      const r2 = envelope.getBoundingClientRect();
      spawnStardustBurst(r2.left + r2.width / 2, r2.top + r2.height * 0.2, 42);
    }, 680);

    // 5. Cross-fade smoothly into the inside invitation
    window.setTimeout(() => {
      coverScreen.classList.add("fade-out");
    }, 1350);

    window.setTimeout(() => {
      coverScreen.classList.add("hidden");
      document.body.classList.remove("cover-active");

      invitationContent.classList.add("active");
      invitationContent.setAttribute("aria-hidden", "false");
      window.scrollTo({ top: 0, behavior: "instant" });

      // Trigger smooth fade-in
      requestAnimationFrame(() => {
        invitationContent.classList.add("visible");
        floatingControls.classList.add("visible");
        floatingControls.setAttribute("aria-hidden", "false");
        scrollButterfly.classList.add("active");

        isOpened = true;
        isAnimatingOpen = false;

        setupScrollReveals();
        resetButterflyPosition();
      });
    }, 1980);
  }

  function closeBackToCover() {
    if (!isOpened) return;
    stopCelestialMusic();
    isOpened = false;
    isAnimatingOpen = false;

    invitationContent.classList.remove("visible");
    floatingControls.classList.remove("visible");
    floatingControls.setAttribute("aria-hidden", "true");
    scrollButterfly.classList.remove("active", "resting");

    window.setTimeout(() => {
      invitationContent.classList.remove("active");
      invitationContent.setAttribute("aria-hidden", "true");

      // Reset envelope state cleanly so user can enjoy opening it again
      envelope.classList.remove("opening");
      coverScreen.classList.remove("hidden", "fade-out");
      document.body.classList.add("cover-active");
      window.scrollTo({ top: 0, behavior: "instant" });
    }, 450);
  }

  envelope.addEventListener("click", openInvitation);
  envelope.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      openInvitation();
    }
  });
  btnBackCover.addEventListener("click", closeBackToCover);
  btnReplayEnvelope.addEventListener("click", closeBackToCover);

  /* ------------------------------------------------------------------------
     5. SCROLL REVEALS & SEQUENTIAL TYPEWRITER ("TIPEADA") PER SECTION
     ------------------------------------------------------------------------ */
  let observersInitialized = false;

  function typeElement(el) {
    return new Promise((resolve) => {
      if (el.dataset.typed === "true") {
        resolve();
        return;
      }
      const fullText = el.dataset.type || "";
      const speed = parseInt(el.dataset.speed || "32", 10);
      el.dataset.typed = "true";

      if (prefersReducedMotion) {
        el.textContent = fullText;
        resolve();
        return;
      }

      el.textContent = "";
      el.classList.add("typing");

      let i = 0;
      const step = () => {
        if (!isOpened) {
          el.classList.remove("typing");
          resolve();
          return;
        }
        // Type 1 char at a time (or 2 for long quotes if needed, keeping crisp readable cadence)
        const chunk = fullText.length > 180 ? 2 : 1;
        i = Math.min(fullText.length, i + chunk);
        el.textContent = fullText.slice(0, i);

        if (i < fullText.length) {
          window.setTimeout(step, speed);
        } else {
          window.setTimeout(() => {
            el.classList.remove("typing");
            resolve();
          }, 260);
        }
      };

      step();
    });
  }

  async function typeSectionSequentially(section) {
    if (section.dataset.sectionTyped === "true") return;
    section.dataset.sectionTyped = "true";

    const targets = Array.from(section.querySelectorAll(".type-target"));
    for (const target of targets) {
      await typeElement(target);
      await new Promise((r) => window.setTimeout(r, 120));
    }
  }

  function setupScrollReveals() {
    if (observersInitialized) {
      // Ensure Hero is revealed immediately on re-open
      const hero = document.getElementById("sec-hero");
      hero.querySelectorAll(".reveal-up, .reveal-scale, .reveal-fade").forEach((el) => el.classList.add("in-view"));
      return;
    }
    observersInitialized = true;

    const revealObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            revealObs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14, rootMargin: "0px 0px -40px 0px" }
    );

    document.querySelectorAll(".reveal-up, .reveal-scale, .reveal-fade").forEach((el) => {
      revealObs.observe(el);
    });

    const sectionTypeObs = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            typeSectionSequentially(entry.target);
            sectionTypeObs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.2, rootMargin: "0px 0px -30px 0px" }
    );

    document.querySelectorAll(".inv-section").forEach((sec) => {
      sectionTypeObs.observe(sec);
    });

    // Immediately trigger Section 1 hero
    const hero = document.getElementById("sec-hero");
    hero.querySelectorAll(".reveal-up, .reveal-scale, .reveal-fade").forEach((el) => el.classList.add("in-view"));
    typeSectionSequentially(hero);
  }

  /* ------------------------------------------------------------------------
     6. TRAVELING CELESTIAL BUTTERFLY
        Glides smoothly as you scroll Sections 1 & 2, then lands and rests
        gracefully right on top of Briela's photo in Section 3!
     ------------------------------------------------------------------------ */
  const secPortrait = document.getElementById("sec-portrait");
  const butterflyPerch = document.getElementById("butterfly-perch");

  const bfState = {
    x: window.innerWidth * 0.82,
    y: 120,
    rot: -12,
    scale: 1,
    targetX: window.innerWidth * 0.82,
    targetY: 120,
    targetRot: -12,
    targetScale: 1
  };

  function resetButterflyPosition() {
    bfState.x = window.innerWidth * 0.82;
    bfState.y = Math.min(window.innerHeight * 0.24, 190);
    bfState.targetX = bfState.x;
    bfState.targetY = bfState.y;
  }

  function updateButterflyLoop(time) {
    if (isOpened && scrollButterfly.classList.contains("active")) {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const scrollY = window.scrollY;

      const perchRect = butterflyPerch.getBoundingClientRect();
      // Absolute document Y where the perch sits centered-upper in the viewport
      const perchDocY = scrollY + perchRect.top;
      const landingScrollY = Math.max(240, perchDocY - vh * 0.42);

      // Progress from top (0) to reaching Briela's portrait in Section 3 (1)
      const progress = Math.min(1, Math.max(0, scrollY / landingScrollY));

      if (progress < 0.94) {
        // Flying gracefully along a scenic S-curve through Sections 1 & 2
        scrollButterfly.classList.remove("resting");

        const hoverWaveX = Math.sin(time * 0.0024) * 14;
        const hoverWaveY = Math.cos(time * 0.0031) * 10;

        // S-curve path across viewport: starts upper-right -> sweeps left across Sec 2 -> arcs toward Briela's portrait
        const curveX =
          vw * (0.5 + 0.34 * Math.cos(progress * Math.PI * 1.65)) + hoverWaveX;
        const curveY =
          vh * (0.2 + 0.32 * Math.sin(progress * Math.PI)) + hoverWaveY;

        // Smooth blend toward actual perch coordinates during final 25% of approach
        const blend = Math.max(0, (progress - 0.68) / 0.26);
        const smoothBlend = blend * blend * (3 - 2 * blend);

        const perchTargetX = perchRect.left + perchRect.width / 2;
        const perchTargetY = perchRect.top + perchRect.height / 2 - 14;

        bfState.targetX = curveX * (1 - smoothBlend) + perchTargetX * smoothBlend;
        bfState.targetY = curveY * (1 - smoothBlend) + perchTargetY * smoothBlend;

        // Tilt gently in flight direction
        const dx = bfState.targetX - bfState.x;
        bfState.targetRot = Math.max(-28, Math.min(28, dx * 0.32 - 8));
        bfState.targetScale = 1 - smoothBlend * 0.08;
      } else {
        // LANDED & RESTING RIGHT ON TOP OF BRIELA'S PHOTO!
        scrollButterfly.classList.add("resting");

        const perchTargetX = perchRect.left + perchRect.width / 2;
        const perchTargetY = perchRect.top + perchRect.height / 2 - 14;

        // Subtle peaceful perched breathing motion
        bfState.targetX = perchTargetX;
        bfState.targetY = perchTargetY + Math.sin(time * 0.0022) * 2;
        bfState.targetRot = -8 + Math.sin(time * 0.0016) * 2.5;
        bfState.targetScale = 0.94;
      }

      // Smooth spring interpolation (snappier once perched so it stays glued to Briela's photo during scrolling)
      const ease = progress >= 0.94 ? 0.32 : 0.085;
      bfState.x += (bfState.targetX - bfState.x) * ease;
      bfState.y += (bfState.targetY - bfState.y) * ease;
      bfState.rot += (bfState.targetRot - bfState.rot) * 0.1;
      bfState.scale += (bfState.targetScale - bfState.scale) * 0.1;

      const bw = scrollButterfly.offsetWidth || 78;
      const bh = scrollButterfly.offsetHeight || 66;

      // Fade out gently if Briela's portrait scrolls completely above the viewport
      const portraitGone = perchRect.top < -90;
      scrollButterfly.style.opacity = portraitGone ? "0" : "1";

      scrollButterfly.style.transform = `translate3d(${(bfState.x - bw / 2).toFixed(1)}px, ${(bfState.y - bh / 2).toFixed(1)}px, 0) rotate(${bfState.rot.toFixed(1)}deg) scale(${bfState.scale.toFixed(3)})`;
    }

    requestAnimationFrame(updateButterflyLoop);
  }

  requestAnimationFrame(updateButterflyLoop);

  /* ------------------------------------------------------------------------
     7. LIVE SYNCHRONIZED COUNTDOWN (02 DE ENERO DE 2027, 7:00 PM PET)
        + Graceful TickCounter check
     ------------------------------------------------------------------------ */
  const targetDate = new Date("2027-01-02T19:00:00-05:00").getTime();
  const elDays = document.getElementById("cd-days");
  const elHours = document.getElementById("cd-hours");
  const elMins = document.getElementById("cd-mins");
  const elSecs = document.getElementById("cd-secs");

  function pad2(n) {
    return String(Math.max(0, n)).padStart(2, "0");
  }

  function updateCountdown() {
    const now = Date.now();
    const diff = Math.max(0, targetDate - now);

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const mins = Math.floor((diff / (1000 * 60)) % 60);
    const secs = Math.floor((diff / 1000) % 60);

    elDays.textContent = pad2(days);
    elHours.textContent = pad2(hours);
    elMins.textContent = pad2(mins);
    elSecs.textContent = pad2(secs);
  }

  updateCountdown();
  window.setInterval(updateCountdown, 1000);

  // TickCounter iframe cannot load under file:// (shows browser sad-page icon) or if blocked.
  // Show our matching Noche Celestial live countdown automatically in those cases.
  const tcShell = document.getElementById("tickcounter-shell");
  const fallbackCd = document.getElementById("celestial-countdown");

  function activateCelestialFallback() {
    if (tcShell) tcShell.classList.add("fallback-hidden");
    if (fallbackCd) fallbackCd.classList.remove("is-hidden");
  }

  if (window.location.protocol === "file:") {
    activateCelestialFallback();
  } else {
    window.setTimeout(() => {
      const iframe = tcShell ? tcShell.querySelector("iframe") : null;
      if (!iframe || (iframe.src && iframe.src.startsWith("file:"))) {
        activateCelestialFallback();
      }
    }, 4000);
  }

  /* ------------------------------------------------------------------------
     8. ONE-CLICK COPY YAPE NUMBER (904064823) WITH TOAST
     ------------------------------------------------------------------------ */
  const btnCopyYape = document.getElementById("btn-copy-yape");
  const copyYapeLabel = document.getElementById("copy-yape-label");
  const toastEl = document.getElementById("toast");
  let toastTimeout = null;

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    if (toastTimeout) clearTimeout(toastTimeout);
    toastTimeout = window.setTimeout(() => {
      toastEl.classList.remove("show");
    }, 2600);
  }

  btnCopyYape.addEventListener("click", async () => {
    const number = btnCopyYape.dataset.copy || "904064823";
    let copied = false;

    if (navigator.clipboard && navigator.clipboard.writeText) {
      try {
        await navigator.clipboard.writeText(number);
        copied = true;
      } catch (_) {
        copied = false;
      }
    }

    if (!copied) {
      const temp = document.createElement("textarea");
      temp.value = number;
      temp.style.position = "fixed";
      temp.style.opacity = "0";
      document.body.appendChild(temp);
      temp.select();
      try {
        document.execCommand("copy");
        copied = true;
      } catch (_) {
        copied = false;
      }
      document.body.removeChild(temp);
    }

    copyYapeLabel.textContent = "¡Número copiado!";
    showToast("✦ Número Yape 904 064 823 copiado ✦");
    window.setTimeout(() => {
      copyYapeLabel.textContent = "Copiar número Yape";
    }, 2400);
  });
})();
