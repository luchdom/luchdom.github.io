(() => {
  if (!("inert" in HTMLElement.prototype) || !CSS.supports("height", "100svh")) return;
  const experience = document.querySelector(".experience");
  const stage = experience.querySelector(".story-stage");
  const slots = stage.querySelector(".case-captions");
  const art = stage.querySelector(".art-plane");
  const beats = Array.from(experience.querySelectorAll(".beat"));
  const captions = beats.map((beat) => beat.querySelector(".case-copy"));
  const links = Array.from(stage.querySelectorAll(".case-jumps a"));
  const motion = matchMedia(
    "(prefers-reduced-motion: no-preference) and (min-height: 520px) and (min-width: 310px)",
  );
  const narrow = matchMedia("(max-width: 780px)");
  const parts = {};
  for (const name of [
    "purple",
    "hq",
    "machine",
    "foot-shadow",
    "portal",
    "reader-brand",
    "keys",
    "mouth",
    "sidekey",
    "reflection",
    "card",
    "tap",
    "approved",
    "pay",
    "bank",
    "safe",
    "auth",
    "oldphone",
    "destination",
    "transfer",
    "recovery",
    "retry-dial",
    "pos-log",
    "log-feed",
    "log-warn",
    "log-retry",
    "log-ok",
    "bridge",
    "bridge-ring",
    "bridge-check",
    "bridge-lock",
    "bridge-label",
  ])
    parts[name] = stage.querySelector(".ld-" + name);
  for (const name of ["balance", "network", "retry-status"]) {
    parts[name] = stage.querySelector("[data-" + name + "]");
  }

  const clamp = (value, min = 0, max = 1) => Math.max(min, Math.min(max, value));
  const mix = (a, b, t) => a + (b - a) * t;
  function ease(start, end, value) {
    const t = clamp((value - start) / (end - start));
    return t * t * (3 - 2 * t);
  }
  function blend(a, b, t) {
    return "rgb(" + a.map((channel, i) => Math.round(mix(channel, b[i], t))).join(",") + ")";
  }
  function copy(node, value) {
    if (node.textContent !== value) node.textContent = value;
  }
  function opacity(node, value) {
    node.style.opacity = String(Math.round(value * 1000) / 1000);
  }
  // `progress` is the payment clock; `scroll` still decides when the receipt leaves.
  function renderPaymentStatus(progress, scroll) {
    const timeout = progress >= 0.354;
    const retrying = progress >= 0.378;
    const captured = progress >= 0.419;
    opacity(parts.tap, timeout ? 0 : 1);
    opacity(parts.recovery, timeout && !captured ? 1 : 0);
    opacity(parts.approved, captured ? 1 : 0);
    copy(parts["retry-status"], retrying ? "Retrying status" : "Status timeout");
    parts["retry-dial"].style.transform =
      "rotate(" + Math.round(360 * ease(0.375, 0.419, progress)) + "deg)";
    parts.machine.style.setProperty(
      "--led",
      captured ? "#d2f5b5" : timeout ? "#ffd579" : "#652c20",
    );
    const paper =
      ease(0.347, 0.38, progress) * 0.71 +
      ease(0.378, 0.405, progress) * 0.12 +
      ease(0.416, 0.437, progress) * 0.17;
    opacity(parts["pos-log"], ease(0.347, 0.367, progress) * (1 - ease(0.469, 0.51, scroll)));
    parts["log-feed"].style.setProperty("--unprinted", ((1 - paper) * 100).toFixed(1) + "%");
    for (const [line, start, end] of [
      ["log-warn", 0.354, 0.369],
      ["log-retry", 0.378, 0.394],
      ["log-ok", 0.419, 0.437],
    ]) {
      const ink = ease(start, end, progress);
      parts[line].style.clipPath = "inset(0 " + ((1 - ink) * 100).toFixed(1) + "% 0 0)";
    }
  }
  function drawDevice(progress, pay, small) {
    const morph = ease(0.465, 0.665, progress);
    const fold = ease(0.1, 0.76, morph);
    const bridge = ease(0.19, 0.37, morph) * (1 - ease(0.66, 0.82, morph));
    const lock = ease(0.48, 0.65, morph);
    const migration = ease(0.892, 0.963, progress);
    const outside = progress >= 0.73;
    const authenticating = progress >= 0.842;
    const seam = mix(108, -8, morph);
    parts.purple.style.opacity = morph === 0 ? "0" : "1";
    const mask =
      "linear-gradient(to right, transparent " + (seam - 5) + "%, #000 " + (seam + 5) + "%)";
    parts.purple.style.maskImage = mask;
    parts.purple.style.webkitMaskImage = mask;
    opacity(parts.hq, migration);
    parts.hq.style.transform = "scale(" + mix(1.045, 1, migration) + ")";
    const readerArrival = ease(0.254, 0.312, progress);
    const portal = ease(0.142, 0.19, progress) * (1 - ease(0.248, 0.286, progress));
    opacity(parts.portal, portal);
    parts.portal.style.marginTop = 6 * (1 - portal) + "px";
    opacity(parts.machine, readerArrival);
    const bodyWidth = mix(218, 181, morph);
    const glassWidth = mix(184, 168, morph);
    const glassHeight = mix(134, 310, morph);
    const topRim = mix(31, 8, morph);
    const base = mix(152, 10, morph);
    const px = (value) => value.toFixed(2) + "px";
    const machine = parts.machine.style;
    const props = {
      "--body-w": px(bodyWidth),
      "--body-h": px(glassHeight + topRim + base),
      "--case-y": px(-glassHeight / 2 - topRim),
      "--corner": px(mix(27, 29, morph)),
      "--glass-w": px(glassWidth),
      "--glass-h": px(glassHeight),
      "--g-radius": px(mix(12, 24, morph)),
      "--depth": px(mix(17, 4, morph)),
      "--rimlight": blend([255, 142, 101], [209, 172, 238], morph),
      "--plastic": blend([224, 65, 48], [126, 69, 151], morph),
      "--mid": blend([166, 34, 27], [81, 39, 105], morph),
      "--side": blend([111, 22, 20], [53, 28, 69], morph),
      "--ink": blend([50, 17, 14], [34, 22, 43], morph),
    };
    Object.entries(props).forEach(([key, value]) => machine.setProperty(key, value));
    const soloScale = small ? 0.85 : 1.23;
    const pairedScale = small ? 0.69 : 0.99;
    const scale = mix(soloScale, pairedScale, migration) * (1 + 0.045 * Math.sin(Math.PI * morph));
    const separation = small ? 92 : 135;
    machine.transform =
      "translateX(" +
      px(separation * migration) +
      ") perspective(850px) rotateY(" +
      mix(-14, 7, morph) +
      "deg) rotateX(" +
      mix(12, -2, morph) +
      "deg) rotateZ(" +
      mix(-7, 3, morph) +
      "deg) scale(" +
      scale +
      ")";
    const oldScale = mix(soloScale * 0.9, pairedScale * 0.97, migration);
    parts.oldphone.style.transform =
      "translate(" +
      px(-separation * migration) +
      "," +
      px(mix(12, 0, migration)) +
      ") perspective(850px) rotateY(-6deg) rotateZ(-3deg) scale(" +
      oldScale +
      ")";
    opacity(parts.oldphone, ease(0.25, 0.78, migration));
    const sweep = ease(0.59, 1, migration);
    opacity(parts.transfer, ease(0.6, 0.75, migration));
    parts.transfer.style.setProperty("--sweep", sweep);
    parts.transfer.style.setProperty("--tip", 100 * sweep + "%");
    opacity(parts["reader-brand"], 1 - ease(0, 0.4, morph));
    opacity(parts.keys, 1 - ease(0.12, 0.68, morph));
    parts.keys.style.transform =
      "translateY(" + mix(0, -60, fold) + "px) scaleY(" + mix(1, 0.05, fold) + ")";
    opacity(parts.mouth, 1 - ease(0, 0.4, morph));
    opacity(parts.sidekey, ease(0.5, 0.9, morph));
    opacity(parts["foot-shadow"], readerArrival * (1 - ease(0.05, 0.72, morph)) * 0.85);
    renderPaymentStatus(pay, progress);
    opacity(parts.pay, 1 - ease(0.17, 0.35, morph));
    const splash = ease(0.03, 0.47, migration);
    opacity(parts.bank, ease(0.7, 0.83, morph) * (1 - splash));
    opacity(parts.destination, splash);
    opacity(parts.bridge, bridge);
    opacity(parts["bridge-check"], 1 - lock);
    opacity(parts["bridge-lock"], lock);
    parts["bridge-ring"].style.transform = "scale(" + mix(1, 0.82, lock) + ")";
    copy(parts["bridge-label"], lock > 0.5 ? "Investimentos" : "Payment captured");
    opacity(parts.safe, authenticating ? 0 : 1);
    opacity(parts.auth, authenticating ? 1 : 0);
    copy(parts.balance, outside ? "R$ •••••" : "R$ 12.840");
    copy(parts.network, outside ? "Saldo oculto" : "Rede confiável");
    parts.reflection.style.backgroundPosition = 100 * (1 - morph) + "% 50%";
    opacity(parts.reflection, 0.21 + 0.26 * Math.sin(Math.PI * morph));
    const tap = ease(0.298, 0.343, pay);
    const retreat = ease(0.346, 0.372, pay);
    const cardAlpha = tap * (1 - retreat);
    opacity(parts.card, cardAlpha);
    const cardScale = small ? 0.81 : 1.06;
    parts.card.style.transform =
      "translate(" +
      mix(137, 62, tap - retreat) * cardScale +
      "px," +
      mix(-112, -51, tap - retreat) * cardScale +
      "px) rotate(" +
      mix(15, 4, tap - retreat) +
      "deg) scale(" +
      cardScale +
      ")";
  }

  // Document anchors locate each chapter. The intermediate poses share the reader's screen center.
  const poses = [0.216, 0.315, 0.68, 0.968, 0.975];
  let stops = [];
  let lastProgress = -1;
  let lastLeave = -1;
  let frame = 0;
  let printing = false;

  // The tap, timeout, retry and capture play on their own clock once the reader is in
  // place, so the whole sequence reads the same at any scroll speed.
  const PAY = { start: 0.298, end: 0.44, trigger: 0.305, done: 0.46, seconds: 2.8 };
  let payClock = PAY.start;
  let lastTime = 0;

  // Scroll positions where the art is mid-transformation. A visitor who stops inside one
  // is carried to the next chapter in the direction they were scrolling.
  const transitions = [
    [0.25, 0.305],
    [0.47, 0.66],
    [0.89, 0.965],
  ];
  let direction = 1;
  let lastScrollY = window.scrollY;
  let settleTimer = 0;
  let touching = false;
  let settling = false;

  function measure() {
    if (stage.hidden) return;
    const height = stage.offsetHeight;
    const width = stage.offsetWidth;
    const steps = experience.querySelector(".experience-steps");
    stops = [...beats.map((beat) => beat.offsetTop), steps.offsetHeight - height];
    if (narrow.matches) {
      const bottoms = captions.map((caption) => {
        const text = caption.querySelector(".case-text");
        return text.offsetTop + text.offsetHeight;
      });
      const sources = captions.flatMap((caption) => {
        const source = caption.querySelector(".case-source");
        return source ? [source.offsetTop] : [];
      });
      const top = Math.max(...bottoms) + 12;
      const bottom = Math.min(height - 76, ...sources) - 12;
      const scale = Math.min(width / 380, (bottom - top) / 404, 1.38);
      art.style.top = top + (bottom - top - 404 * scale) / 2 + 154 * scale + "px";
      art.style.setProperty("--art-scale", Math.max(scale, 0.1));
    } else {
      art.style.removeProperty("top");
      art.style.setProperty("--art-scale", Math.min(width / 1120, height / 705, 1.55));
    }
    lastProgress = -1;
    paint();
  }

  function tickPayment(p, now) {
    const dt = lastTime ? Math.min((now - lastTime) / 1000, 0.1) : 0;
    lastTime = now;
    if (p >= PAY.done) payClock = PAY.end;
    else if (p < PAY.start) payClock = PAY.start;
    else {
      const rate = (PAY.end - PAY.start) / PAY.seconds;
      const target = p >= PAY.trigger ? PAY.end : PAY.start;
      payClock =
        target > payClock
          ? Math.min(target, payClock + rate * dt)
          : Math.max(target, payClock - rate * 3 * dt);
    }
    const running = p >= PAY.start && p < PAY.done && payClock !== (p >= PAY.trigger ? PAY.end : PAY.start);
    return { pay: p < PAY.start ? p : payClock, running };
  }

  function paint(now = performance.now()) {
    frame = 0;
    if (stage.hidden || stops.length === 0) return;
    const raw = -experience.getBoundingClientRect().top;
    const distance = clamp(raw, 0, stops.at(-1));
    const height = stage.offsetHeight;
    // The GitHub section slides over the last pose; the story dims and recedes under it.
    const leave = clamp((raw - (stops.at(-1) - 0.45 * height)) / height);
    if (Math.abs(leave - lastLeave) > 0.0005) {
      lastLeave = leave;
      stage.style.setProperty("--leave", leave.toFixed(3));
    }
    let segment = 0;
    while (segment < beats.length - 1 && distance >= stops[segment + 1]) segment++;
    const fraction = (distance - stops[segment]) / Math.max(1, stops[segment + 1] - stops[segment]);
    const p = mix(poses[segment], poses[segment + 1], fraction);
    const { pay, running } = tickPayment(p, now);
    if (running) frame = requestAnimationFrame(paint);
    else lastTime = 0;
    if (!running && Math.abs(p - lastProgress) < 0.00002) return;
    lastProgress = p;
    drawDevice(p, pay, narrow.matches);

    const current = p < 0.285 ? 0 : p < 0.56 ? 1 : p < 0.892 ? 2 : 3;
    // The Playlist copy leaves before the purple wipe starts and Nubank arrives after it
    // ends, so the two chapters never overlap.
    const alpha = [
      1 - ease(0.262, 0.285, p),
      ease(0.285, 0.304, p) * (1 - ease(0.468, 0.5, p)),
      ease(0.625, 0.665, p) * (1 - ease(0.875, 0.892, p)),
      ease(0.892, 0.915, p),
    ];
    captions.forEach((caption, i) => {
      const inactive = i !== current;
      caption.inert = inactive;
      if (inactive) caption.setAttribute("aria-hidden", "true");
      else caption.removeAttribute("aria-hidden");
      opacity(caption, alpha[i]);
      if (inactive) links[i].removeAttribute("aria-current");
      else links[i].setAttribute("aria-current", "step");
      const fill = i < segment ? 1 : i > segment ? 0 : clamp(fraction);
      links[i].style.setProperty("--fill", fill.toFixed(3));
    });
    opacity(captions[1].querySelector(".case-metric"), ease(0.405, 0.433, pay));
  }

  function settle() {
    settleTimer = 0;
    if (touching || settling || stage.hidden || stops.length === 0) return;
    const distance = -experience.getBoundingClientRect().top;
    if (distance <= 0 || distance >= stops.at(-1)) return;
    let segment = 0;
    while (segment < beats.length - 1 && distance >= stops[segment + 1]) segment++;
    const fraction = (distance - stops[segment]) / Math.max(1, stops[segment + 1] - stops[segment]);
    const p = mix(poses[segment], poses[segment + 1], fraction);
    if (!transitions.some(([from, to]) => p > from && p < to)) return;
    const stop = stops[direction > 0 ? segment + 1 : segment];
    settling = true;
    window.scrollTo({ top: window.scrollY + stop - distance, behavior: "smooth" });
  }

  function scheduleSettle(delay) {
    clearTimeout(settleTimer);
    settleTimer = setTimeout(settle, delay);
  }

  function onScroll() {
    const y = window.scrollY;
    if (y !== lastScrollY) direction = y > lastScrollY ? 1 : -1;
    lastScrollY = y;
    if (!frame && !stage.hidden) frame = requestAnimationFrame(paint);
    // Browsers without scrollend settle after a short pause instead.
    if (!("onscrollend" in window)) {
      scheduleSettle(240);
      settling = false;
    }
  }

  function setMode() {
    const live = motion.matches && !printing;
    if (live === !stage.hidden) {
      measure();
      return;
    }
    experience.classList.toggle("is-live", live);
    stage.hidden = !live;
    captions.forEach((caption, i) => {
      caption.inert = false;
      caption.removeAttribute("aria-hidden");
      caption.style.removeProperty("opacity");
      if (live) slots.append(caption);
      else beats[i].prepend(caption);
    });
    captions[1].querySelector(".case-metric").style.removeProperty("opacity");
    if (live) measure();
  }

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("scrollend", () => {
    if (settling) settling = false;
    else scheduleSettle(60);
  });
  window.addEventListener("touchstart", () => (touching = true), { passive: true });
  window.addEventListener("touchend", () => {
    touching = false;
    if (!("onscrollend" in window)) scheduleSettle(240);
  });
  window.addEventListener("keydown", () => clearTimeout(settleTimer));
  window.addEventListener("resize", measure);
  window.addEventListener("pageshow", onScroll);
  window.addEventListener("beforeprint", () => {
    printing = true;
    setMode();
  });
  window.addEventListener("afterprint", () => {
    printing = false;
    setMode();
  });
  motion.addEventListener("change", setMode);
  narrow.addEventListener("change", measure);
  setMode();
  document.fonts.ready.then(measure);
  if (window.ResizeObserver) {
    const observer = new ResizeObserver(measure);
    for (const element of stage.querySelectorAll(".case-text, .case-source"))
      observer.observe(element);
  }
})();

(() => {
  const button = document.querySelector(".copy-email");
  const status = document.querySelector(".copy-status");
  if (!button || !navigator.clipboard) return;
  button.hidden = false;
  let reset = 0;
  button.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(button.dataset.email);
      button.textContent = "Copied";
      status.textContent = "Email address copied.";
    } catch {
      status.textContent = "Copy failed. Select the address instead.";
    }
    clearTimeout(reset);
    reset = setTimeout(() => {
      button.textContent = "Copy email";
      status.textContent = "";
    }, 2200);
  });
})();

// The fixed header gets a solid backdrop over the GitHub and contact sections.
(() => {
  const mast = document.querySelector(".mast");
  const projects = document.querySelector(".projects");
  const contact = document.querySelector(".contact");
  if (!mast || !projects || !contact) return;
  let frame = 0;
  function tone() {
    frame = 0;
    const line = mast.offsetHeight / 2;
    const box = projects.getBoundingClientRect();
    mast.classList.toggle("on-light", box.top <= line && box.bottom > line);
    mast.classList.toggle("on-dark", contact.getBoundingClientRect().top <= line);
  }
  window.addEventListener(
    "scroll",
    () => {
      if (!frame) frame = requestAnimationFrame(tone);
    },
    { passive: true },
  );
  window.addEventListener("resize", tone);
  tone();
})();
