// Background stippled branches along the page margins + subtle pointer trail
(() => {
  const canvas = document.getElementById("branch-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d", { alpha: true });
  if (!ctx) return;

  const root = document.documentElement;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  let width = 0;
  let height = 0;
  let docHeight = 0;
  let dpr = 1;

  let groveDots = [];
  let growStart = performance.now();
  const GROW_DURATION = 1900;

  let trailDots = [];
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

  function marginFade(x, minCenterAlpha) {
    if (width < 920) return Math.max(minCenterAlpha, 0.45);
    const halfContent = 430;
    const dist = Math.abs(x - width * 0.5);
    const edge = smoothstep(halfContent - 60, halfContent + 115, dist);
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

  function stippleSegment(arr, x0, y0, x1, y1, r0, r1, order, birth, isTrail, parallax) {
    const dx = x1 - x0;
    const dy = y1 - y0;
    const len = Math.hypot(dx, dy);
    if (len < 0.5) return;

    const nx = -dy / len;
    const ny = dx / len;
    const stepSize = isTrail ? 3.8 : 2.6;
    const steps = Math.max(2, Math.ceil(len / stepSize));

    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const cx = x0 + dx * t;
      const cy = y0 + dy * t;
      const radius = r0 + (r1 - r0) * t;
      const ringCount = isTrail
        ? Math.max(1, Math.round(radius * 0.95))
        : Math.max(2, Math.round(radius * 1.75));

      for (let j = 0; j < ringCount; j++) {
        const u = (Math.random() - 0.5) * 2;
        const offset = u * radius;
        const shade = 0.56 + 0.44 * Math.max(0, Math.min(1, 0.5 + u * 0.65));
        const dotR = isTrail
          ? 0.68 + Math.random() * 0.45
          : 1.0 + Math.random() * (radius > 2.4 ? 1.1 : 0.7);

        arr.push({
          x: cx + nx * offset + (Math.random() - 0.5) * 0.85,
          y: cy + ny * offset + (Math.random() - 0.5) * 0.85,
          r: dotR,
          type: shade > 0.7 ? 0 : 1,
          alpha: (isTrail ? 0.32 : 0.86) * shade,
          order,
          phase: Math.random() * Math.PI * 2,
          swayAmp: Math.min(8, order * 1.15),
          birth,
          parallax
        });
      }
    }
  }

  function stippleLeaf(arr, x, y, angle, length, widthLeaf, order, birth, isTrail, parallax) {
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const count = isTrail ? 7 : 16;

    for (let i = 0; i < count; i++) {
      const t = Math.random();
      const profile = Math.sin(t * Math.PI);
      const side = (Math.random() - 0.5) * 2 * widthLeaf * profile;
      arr.push({
        x: x + cos * (t * length) - sin * side,
        y: y + sin * (t * length) + cos * side,
        r: isTrail ? 0.75 + Math.random() * 0.4 : 1.0 + Math.random() * 0.85,
        type: 2,
        alpha: (isTrail ? 0.30 : 0.80) * (0.58 + 0.42 * profile),
        order: order + 1,
        phase: Math.random() * Math.PI * 2,
        swayAmp: Math.min(9, (order + 1) * 1.25),
        birth,
        parallax
      });
    }
  }

  function stippleBlossom(arr, x, y, order, birth, isTrail, parallax) {
    const count = isTrail ? 4 : 8;
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const dist = Math.pow(Math.random(), 0.7) * (isTrail ? 4.2 : 6.2);
      arr.push({
        x: x + Math.cos(a) * dist,
        y: y + Math.sin(a) * dist,
        r: isTrail ? 0.8 + Math.random() * 0.45 : 1.15 + Math.random() * 1.05,
        type: 3,
        alpha: isTrail ? 0.36 : 0.86,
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

  function buildScrollGrove() {
    groveDots = [];
    growStart = performance.now();
    docHeight = Math.max(document.documentElement.scrollHeight, height * 2.4);

    const scale = Math.min(1.18, Math.max(0.68, width / 1360));
    const spacing = width >= 960 ? 390 : 480;
    const bands = Math.max(5, Math.ceil(docHeight / spacing));

    for (let i = 0; i < bands; i++) {
      const baseY = 120 + i * spacing + (Math.random() - 0.5) * 90;
      const leftSide = i % 2 === 0;
      const parallax = 0.58 + (i % 3) * 0.14;
      const depth = width >= 960 ? (i % 2 === 0 ? 4 : 3) : 3;
      const length = (128 + (i % 3) * 26) * scale;
      const radius = (4.6 + (i % 2) * 1.1) * scale;
      const angle = leftSide
        ? (-0.32 + (i % 3) * 0.26)
        : (Math.PI - 0.28 + (i % 3) * 0.26);

      growBough(
        leftSide ? -18 : width + 18,
        baseY,
        angle,
        length,
        radius,
        depth,
        depth,
        i < 2 ? i * 0.08 : 0,
        parallax,
        i % 2 === 0 ? 0.72 : 0.45
      );

      if (width >= 1040 && i % 2 === 0) {
        const oppY = baseY + 150 + (Math.random() - 0.5) * 60;
        const oppAngle = leftSide ? (Math.PI + 0.22) : -0.22;
        growBough(
          leftSide ? width + 16 : -16,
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

  function spawnTrailTwig(x, y, angle, length, radius, now) {
    const steps = Math.max(2, Math.round(length / 6));
    activeTwigs.push({
      x,
      y,
      curAngle: angle,
      curve: (Math.random() - 0.5) * 0.14,
      stepLen: 6,
      stepsLeft: steps,
      radius,
      born: now
    });
  }

  function stepActiveTwigs(now) {
    for (let i = activeTwigs.length - 1; i >= 0; i--) {
      const tw = activeTwigs[i];
      tw.curAngle += tw.curve + (Math.random() - 0.5) * 0.1;
      const nx = tw.x + Math.cos(tw.curAngle) * tw.stepLen;
      const ny = tw.y + Math.sin(tw.curAngle) * tw.stepLen;
      const nextR = Math.max(0.55, tw.radius * 0.84);

      stippleSegment(trailDots, tw.x, tw.y, nx, ny, tw.radius, nextR, 2, now, true, 0);

      tw.x = nx;
      tw.y = ny;
      tw.radius = nextR;
      tw.stepsLeft--;

      if (tw.stepsLeft <= 0) {
        stippleLeaf(trailDots, tw.x, tw.y, tw.curAngle + 0.4, 8, 2.5, 2, now, true, 0);
        if (Math.random() < 0.5) {
          stippleBlossom(trailDots, tw.x, tw.y, 2, now, true, 0);
        }
        activeTwigs.splice(i, 1);
      }
    }
  }

  function onPointerMove(e) {
    const now = performance.now();
    pointer.lastMoveTime = now;
    pointer.idleFade = 1;

    if (!pointer.active) {
      pointer.active = true;
      pointer.rawX = e.clientX;
      pointer.rawY = e.clientY;
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.lastSpawnX = e.clientX;
      pointer.lastSpawnY = e.clientY;
      return;
    }

    pointer.rawX = e.clientX;
    pointer.rawY = e.clientY;
  }

  window.addEventListener("pointermove", onPointerMove, { passive: true });

  function updateTrail(now) {
    if (!pointer.active) return;

    const idleMs = now - pointer.lastMoveTime;
    if (idleMs > 60) {
      pointer.idleFade = Math.max(0, 1 - (idleMs - 60) / 180);
      if (pointer.idleFade <= 0.01) {
        trailDots.length = 0;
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

    if (dist > 200) {
      pointer.lastSpawnX = pointer.x;
      pointer.lastSpawnY = pointer.y;
      return;
    }

    if (dist >= 10) {
      const angle = Math.atan2(dy, dx);
      const radius = Math.max(0.95, Math.min(1.65, 1.8 - dist * 0.015));

      stippleSegment(trailDots, pointer.lastSpawnX, pointer.lastSpawnY, pointer.x, pointer.y, radius, radius * 0.88, 1.5, now, true, 0);

      pointer.travelSinceTwig += dist;
      if (pointer.travelSinceTwig >= 64) {
        pointer.travelSinceTwig = 0;
        pointer.twigSide *= -1;
        spawnTrailTwig(
          pointer.x, pointer.y,
          angle + pointer.twigSide * (0.48 + Math.random() * 0.38),
          14 + Math.random() * 12,
          radius * 0.8,
          now
        );
      }

      pointer.lastSpawnX = pointer.x;
      pointer.lastSpawnY = pointer.y;

      if (trailDots.length > 900) {
        trailDots.splice(0, trailDots.length - 900);
      }
    }
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    buildScrollGrove();
  }

  window.addEventListener("resize", resize);
  resize();

  function render(now) {
    ctx.clearRect(0, 0, width, height);
    const pal = getPalette();
    const tSec = now * 0.001;
    const scrollY = window.scrollY || 0;
    const growProgress = reducedMotion ? 2 : (now - growStart) / GROW_DURATION;
    const parallaxX = pointer.active ? ((pointer.rawX / width) - 0.5) * -12 : 0;

    for (let i = 0; i < groveDots.length; i++) {
      const d = groveDots[i];
      const screenY = d.y - scrollY * d.parallax;
      if (screenY < -60 || screenY > height + 60) continue;

      const reveal = d.birth === 0 ? 1 : Math.max(0, Math.min(1, (growProgress - d.birth) * 5.2));
      if (reveal <= 0) continue;

      const sway = reducedMotion ? 0 : Math.sin(tSec * 0.9 + d.phase) * d.swayAmp;
      const x = d.x + parallaxX + sway;
      const y = screenY + sway * 0.3;

      const alpha = d.alpha * reveal * marginFade(x, 0.10);
      if (alpha < 0.015) continue;

      const rgb = d.type === 0 ? pal.barkDark : d.type === 1 ? pal.barkMid : d.type === 2 ? pal.leaf : pal.blossom;
      ctx.fillStyle = `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(x, y, d.r, 0, Math.PI * 2);
      ctx.fill();
    }

    if (!reducedMotion) {
      updateTrail(now);
      if (pointer.idleFade > 0.01) stepActiveTwigs(now);
    }

    const trailLife = 760;
    for (let i = trailDots.length - 1; i >= 0; i--) {
      const d = trailDots[i];
      const age = now - d.birth;
      if (age >= trailLife) {
        trailDots.splice(i, 1);
        continue;
      }

      const ageFade = age > trailLife * 0.45 ? 1 - (age - trailLife * 0.45) / (trailLife * 0.55) : 1;
      const alpha = d.alpha * ageFade * pointer.idleFade * marginFade(d.x, 0.16);
      if (alpha < 0.012) continue;

      const rgb = d.type === 0 ? pal.barkDark : d.type === 1 ? pal.barkMid : d.type === 2 ? pal.leaf : pal.blossom;
      ctx.fillStyle = `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fill();
    }

    if (!reducedMotion) requestAnimationFrame(render);
  }

  requestAnimationFrame(render);
})();
