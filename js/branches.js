/* ============================================================
   Scroll-Reactive Stippled Botanical Grove + Instant-Fade Pointer Tracer
   ============================================================ */
(function initBotanicalCanvas() {
  const canvas = document.getElementById("branch-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d", { alpha: true });
  if (!ctx) return;

  const root = document.documentElement;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let W = 0;
  let H = 0;
  let docH = 0;
  let dpr = 1;

  // Document-anchored grove (new, distinct boughs appear as you scroll down)
  let groveDots = [];
  let growStart = performance.now();
  const GROW_DURATION = 2000;

  // Live cursor-grown botanical tracer that vanishes promptly once mouse stops
  let liveDots = [];
  let activeTwigs = [];

  const pointer = {
    active: false,
    rawX: 0,
    rawY: 0,
    x: 0,
    y: 0,
    lastSpawnX: 0,
    lastSpawnY: 0,
    lastMoveTime: 0,
    travelSinceTwig: 0,
    twigSide: 1,
    idleFade: 0
  };

  function smoothstep(edge0, edge1, x) {
    const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
    return t * t * (3 - 2 * t);
  }

  // Strong visibility in outer margins, gentle fade behind centered reading column
  function readabilityMask(x, minCenterAlpha) {
    if (W < 920) return Math.max(minCenterAlpha, 0.50);
    const halfContent = 420;
    const dist = Math.abs(x - W * 0.5);
    const edge = smoothstep(halfContent - 70, halfContent + 110, dist);
    return minCenterAlpha + (1 - minCenterAlpha) * edge;
  }

  function getPalette() {
    const dark = root.getAttribute("data-theme") === "dark";
    return dark
      ? {
          barkDark: [236, 238, 244],
          barkMid: [176, 184, 200],
          leaf: [148, 198, 174],
          blossom: [96, 165, 250]
        }
      : {
          barkDark: [24, 24, 22],
          barkMid: [66, 65, 60],
          leaf: [46, 94, 70],
          blossom: [37, 99, 235]
        };
  }

  function stippleSegment(arr, x0, y0, x1, y1, r0, r1, order, birth, isLive, parallax) {
    const dx = x1 - x0;
    const dy = y1 - y0;
    const len = Math.hypot(dx, dy);
    if (len < 0.5) return;
    const nx = -dy / len;
    const ny = dx / len;
    const stepSize = isLive ? 2.2 : 2.6;
    const steps = Math.max(2, Math.ceil(len / stepSize));

    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const cx = x0 + dx * t;
      const cy = y0 + dy * t;
      const radius = r0 + (r1 - r0) * t;
      const ringCount = Math.max(2, Math.round(radius * (isLive ? 1.85 : 1.75)));

      for (let j = 0; j < ringCount; j++) {
        const u = (Math.random() - 0.5) * 2;
        const offset = u * radius;
        const shade = 0.56 + 0.44 * Math.max(0, Math.min(1, 0.5 + u * 0.65));
        const dotR = (isLive ? 1.05 : 1.0) + Math.random() * (radius > 2.4 ? 1.1 : 0.7);

        arr.push({
          x: cx + nx * offset + (Math.random() - 0.5) * 0.85,
          y: cy + ny * offset + (Math.random() - 0.5) * 0.85,
          r: dotR,
          type: shade > 0.7 ? 0 : 1,
          alpha: (isLive ? 0.88 : 0.86) * shade,
          order,
          phase: Math.random() * Math.PI * 2,
          swayAmp: Math.min(8, order * 1.15),
          birth,
          parallax
        });
      }
    }
  }

  function stippleLeaf(arr, x, y, angle, length, width, order, birth, isLive, parallax) {
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const count = isLive ? 18 : 16;
    for (let i = 0; i < count; i++) {
      const t = Math.random();
      const profile = Math.sin(t * Math.PI);
      const side = (Math.random() - 0.5) * 2 * width * profile;
      arr.push({
        x: x + cos * (t * length) - sin * side,
        y: y + sin * (t * length) + cos * side,
        r: 1.0 + Math.random() * 0.85,
        type: 2,
        alpha: (isLive ? 0.86 : 0.80) * (0.58 + 0.42 * profile),
        order: order + 1,
        phase: Math.random() * Math.PI * 2,
        swayAmp: Math.min(9, (order + 1) * 1.25),
        birth,
        parallax
      });
    }
  }

  function stippleBlossom(arr, x, y, order, birth, isLive, parallax) {
    const count = isLive ? 10 : 8;
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const dist = Math.pow(Math.random(), 0.7) * (isLive ? 7 : 6.2);
      arr.push({
        x: x + Math.cos(a) * dist,
        y: y + Math.sin(a) * dist,
        r: 1.15 + Math.random() * 1.05,
        type: 3,
        alpha: isLive ? 0.92 : 0.86,
        order: order + 1,
        phase: Math.random() * Math.PI * 2,
        swayAmp: Math.min(10, (order + 1) * 1.35),
        birth,
        parallax
      });
    }
  }

  function growBough(x, y, angle, length, radius, depth, maxDepth, delay, parallax, blossomChance) {
    const segs = Math.max(4, Math.round(length / 18));
    let cx = x;
    let cy = y;
    let curAngle = angle;
    let curR = radius;
    const curveBias = (Math.random() - 0.5) * 0.09;

    for (let s = 0; s < segs; s++) {
      const t0 = s / segs;
      const t1 = (s + 1) / segs;
      curAngle += curveBias + (Math.random() - 0.5) * 0.14;
      const stepLen = length / segs;
      const nx = cx + Math.cos(curAngle) * stepLen;
      const ny = cy + Math.sin(curAngle) * stepLen;
      const nextR = radius * (1 - t1 * 0.34);
      const order = maxDepth - depth + t1;
      const revealAt = delay + t0 * 0.22;

      stippleSegment(groveDots, cx, cy, nx, ny, curR, nextR, order, revealAt, false, parallax);

      if (depth > 1 && s >= 1 && s < segs - 1 && Math.random() < 0.44) {
        const side = Math.random() < 0.5 ? 1 : -1;
        growBough(
          nx, ny,
          curAngle + side * (0.42 + Math.random() * 0.42),
          length * (0.56 + Math.random() * 0.16),
          nextR * 0.72,
          depth - 1, maxDepth, revealAt + 0.04, parallax, blossomChance
        );
      }

      if (depth <= 2 && Math.random() < 0.62) {
        const side = Math.random() < 0.5 ? 1 : -1;
        stippleLeaf(
          groveDots, nx, ny,
          curAngle + side * (0.52 + Math.random() * 0.45),
          12 + Math.random() * 10,
          3.8 + Math.random() * 2.4,
          order, revealAt + 0.06, false, parallax
        );
      }

      cx = nx;
      cy = ny;
      curR = nextR;
    }

    if (depth > 1) {
      const spread = 0.28 + Math.random() * 0.24;
      growBough(cx, cy, curAngle - spread, length * 0.72, curR * 0.72, depth - 1, maxDepth, delay + 0.18, parallax, blossomChance);
      growBough(cx, cy, curAngle + spread, length * 0.66, curR * 0.68, depth - 1, maxDepth, delay + 0.20, parallax, blossomChance);
    } else {
      stippleLeaf(groveDots, cx, cy, curAngle + 0.38, 13, 4.2, maxDepth, delay + 0.22, false, parallax);
      if (Math.random() < blossomChance) {
        stippleBlossom(groveDots, cx, cy, maxDepth, delay + 0.24, false, parallax);
      }
    }
  }

  // Build varied document-spanning boughs so scrolling reveals new branch formations
  function buildScrollGrove() {
    groveDots = [];
    growStart = performance.now();
    docH = Math.max(document.documentElement.scrollHeight, H * 2.4);
    const scale = Math.min(1.18, Math.max(0.68, W / 1360));
    const spacing = W >= 960 ? 390 : 480;
    const bands = Math.max(5, Math.ceil(docH / spacing));

    for (let i = 0; i < bands; i++) {
      const baseY = 120 + i * spacing + (Math.random() - 0.5) * 90;
      const leftSide = i % 2 === 0;
      const parallax = 0.58 + (i % 3) * 0.14; // varied depth speeds as you scroll
      const depth = W >= 960 ? (i % 2 === 0 ? 4 : 3) : 3;
      const length = (128 + (i % 3) * 26) * scale;
      const radius = (4.6 + (i % 2) * 1.1) * scale;
      const angle = leftSide
        ? (-0.32 + (i % 3) * 0.26)
        : (Math.PI - 0.28 + (i % 3) * 0.26);

      growBough(
        leftSide ? -18 : W + 18,
        baseY,
        angle,
        length,
        radius,
        depth,
        depth,
        i < 2 ? i * 0.08 : 0, // top boughs animate in; deeper bands are ready on scroll
        parallax,
        i % 2 === 0 ? 0.72 : 0.45
      );

      // Add a smaller counter-branch on the opposite margin every other band for richness
      if (W >= 1040 && i % 2 === 0) {
        const oppY = baseY + 150 + (Math.random() - 0.5) * 60;
        const oppAngle = leftSide ? (Math.PI + 0.22) : -0.22;
        growBough(
          leftSide ? W + 16 : -16,
          oppY,
          oppAngle,
          105 * scale,
          4.0 * scale,
          3, 3, 0,
          0.76,
          0.6
        );
      }
    }
  }

  function spawnLiveTwig(x, y, angle, length, radius, depth, now) {
    activeTwigs.push({
      x, y,
      curAngle: angle,
      curve: (Math.random() - 0.5) * 0.15,
      stepLen: 6.2,
      stepsLeft: Math.max(3, Math.round(length / 6.2)),
      totalSteps: Math.max(3, Math.round(length / 6.2)),
      radius,
      depth,
      born: now
    });
  }

  function stepActiveTwigs(now) {
    for (let i = activeTwigs.length - 1; i >= 0; i--) {
      const tw = activeTwigs[i];
      tw.curAngle += tw.curve + (Math.random() - 0.5) * 0.12;
      const nx = tw.x + Math.cos(tw.curAngle) * tw.stepLen;
      const ny = tw.y + Math.sin(tw.curAngle) * tw.stepLen;
      const nextR = Math.max(0.75, tw.radius * 0.85);

      stippleSegment(liveDots, tw.x, tw.y, nx, ny, tw.radius, nextR, 2.2, now, true, 0);

      if (tw.stepsLeft === Math.floor(tw.totalSteps * 0.55)) {
        const side = Math.random() < 0.5 ? 1 : -1;
        stippleLeaf(liveDots, nx, ny, tw.curAngle + side * 0.62, 12, 3.8, 2, now, true, 0);
      }

      tw.x = nx;
      tw.y = ny;
      tw.radius = nextR;
      tw.stepsLeft--;

      if (tw.stepsLeft <= 0) {
        stippleLeaf(liveDots, tw.x, tw.y, tw.curAngle + 0.4, 11, 3.4, 2.5, now, true, 0);
        if (Math.random() < 0.72) {
          stippleBlossom(liveDots, tw.x, tw.y, 2.5, now, true, 0);
        }
        activeTwigs.splice(i, 1);
      }
    }
  }

  function handlePointerMove(e) {
    const now = performance.now();
    const x = e.clientX;
    const y = e.clientY;
    pointer.lastMoveTime = now;
    pointer.idleFade = 1;

    if (!pointer.active) {
      pointer.active = true;
      pointer.rawX = x;
      pointer.rawY = y;
      pointer.x = x;
      pointer.y = y;
      pointer.lastSpawnX = x;
      pointer.lastSpawnY = y;
      return;
    }
    pointer.rawX = x;
    pointer.rawY = y;
  }

  window.addEventListener("pointermove", handlePointerMove, { passive: true });
  window.addEventListener("mousemove", handlePointerMove, { passive: true });

  function updateLivePointerVine(now) {
    if (!pointer.active) return;

    const idleMs = now - pointer.lastMoveTime;

    // The moment the mouse stops moving (> 85ms), fade the entire tracer rapidly to 0
    if (idleMs > 85) {
      pointer.idleFade = Math.max(0, 1 - (idleMs - 85) / 260);
      if (pointer.idleFade <= 0.01) {
        liveDots.length = 0;
        activeTwigs.length = 0;
        pointer.lastSpawnX = pointer.rawX;
        pointer.lastSpawnY = pointer.rawY;
        pointer.x = pointer.rawX;
        pointer.y = pointer.rawY;
      }
      return;
    }

    pointer.x += (pointer.rawX - pointer.x) * 0.34;
    pointer.y += (pointer.rawY - pointer.y) * 0.34;

    const dx = pointer.x - pointer.lastSpawnX;
    const dy = pointer.y - pointer.lastSpawnY;
    const dist = Math.hypot(dx, dy);

    if (dist > 220) {
      pointer.lastSpawnX = pointer.x;
      pointer.lastSpawnY = pointer.y;
      return;
    }

    if (dist >= 7) {
      const angle = Math.atan2(dy, dx);
      const radius = Math.max(1.7, Math.min(3.3, 3.4 - dist * 0.022));

      stippleSegment(liveDots, pointer.lastSpawnX, pointer.lastSpawnY, pointer.x, pointer.y, radius, radius * 0.88, 1.5, now, true, 0);

      pointer.travelSinceTwig += dist;
      if (pointer.travelSinceTwig >= 34) {
        pointer.travelSinceTwig = 0;
        pointer.twigSide *= -1;
        spawnLiveTwig(
          pointer.x, pointer.y,
          angle + pointer.twigSide * (0.50 + Math.random() * 0.42),
          26 + Math.random() * 20,
          radius * 0.84,
          1,
          now
        );
      }

      pointer.lastSpawnX = pointer.x;
      pointer.lastSpawnY = pointer.y;

      if (liveDots.length > 2600) {
        liveDots.splice(0, liveDots.length - 2600);
      }
    }
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = Math.floor(W * dpr);
    canvas.height = Math.floor(H * dpr);
    canvas.style.width = `${W}px`;
    canvas.style.height = `${H}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    buildScrollGrove();
  }

  window.addEventListener("resize", resize);
  resize();

  function render(now) {
    ctx.clearRect(0, 0, W, H);
    const pal = getPalette();
    const tSec = now * 0.001;
    const scrollY = window.scrollY || 0;
    const growProgress = reducedMotion ? 2 : (now - growStart) / GROW_DURATION;

    const px = pointer.active ? ((pointer.rawX / W) - 0.5) * -12 : 0;

    // 1. Draw scroll-reactive botanical grove (culling off-screen dots for 60fps)
    for (let i = 0; i < groveDots.length; i++) {
      const d = groveDots[i];
      const screenY = d.y - scrollY * d.parallax;
      if (screenY < -60 || screenY > H + 60) continue;

      const localReveal = d.birth === 0 ? 1 : Math.max(0, Math.min(1, (growProgress - d.birth) * 5.2));
      if (localReveal <= 0) continue;

      const sway = reducedMotion ? 0 : Math.sin(tSec * 0.9 + d.phase) * d.swayAmp;
      const x = d.x + px + sway;
      const y = screenY + sway * 0.3;

      const alpha = d.alpha * localReveal * readabilityMask(x, 0.14);
      if (alpha < 0.015) continue;

      const rgb = d.type === 0 ? pal.barkDark : d.type === 1 ? pal.barkMid : d.type === 2 ? pal.leaf : pal.blossom;
      ctx.fillStyle = `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(x, y, d.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 2. Step and draw live mouse tracer (clearly visible while moving, vanishes on stop)
    if (!reducedMotion) {
      updateLivePointerVine(now);
      if (pointer.idleFade > 0.01) {
        stepActiveTwigs(now);
      }
    }

    const tracerLife = 1350;
    for (let i = liveDots.length - 1; i >= 0; i--) {
      const d = liveDots[i];
      const age = now - d.birth;
      if (age >= tracerLife) {
        liveDots.splice(i, 1);
        continue;
      }

      const ageFade = age > tracerLife * 0.5 ? 1 - (age - tracerLife * 0.5) / (tracerLife * 0.5) : 1;
      const alpha = d.alpha * ageFade * pointer.idleFade * readabilityMask(d.x, 0.42);
      if (alpha < 0.015) continue;

      const rgb = d.type === 0 ? pal.barkDark : d.type === 1 ? pal.barkMid : d.type === 2 ? pal.leaf : pal.blossom;
      ctx.fillStyle = `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fill();
    }

    if (!reducedMotion) {
      requestAnimationFrame(render);
    }
  }

  requestAnimationFrame(render);
})();
