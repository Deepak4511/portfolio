import Lenis from "lenis";
import {
  BACKDROP_FRAGMENT_SHADER,
  BACKDROP_VERTEX_SHADER,
  MAX_SECTIONS,
  PARTICLE_FRAGMENT_SHADER,
  PARTICLE_VERTEX_SHADER,
  createShaderProgram,
} from "./shaders";
import { buildFormPoints, loadPortraitBinary, packPoints, rand } from "./forms";
import { drawSkylineCanvas } from "./skyline";
import { runKeyframeTween } from "./tween";

const SECTION_THEMES = {
  ultra: ["#1B2FE0", "#F4F7FF", "#FFB726"],
  paper: ["#EEF1FB", "#1B2FE0", "#F08A00"],
  navy: ["#070C33", "#DDE4FF", "#FFB726"],
  gold: ["#FFB726", "#0A1145", "#1B2FE0"],
};

const clamp = (v, min = 0, max = 1) => (v < min ? min : v > max ? max : v);
const smoothstep01 = (v) => {
  const t = clamp(v);
  return t * t * (3 - 2 * t);
};
const hexToRgb01 = (hex) =>
  [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);

const rotationMatrix3 = (rx, ry, rz) => {
  const cx = Math.cos(rx), sx = Math.sin(rx);
  const cy = Math.cos(ry), sy = Math.sin(ry);
  const cz = Math.cos(rz), sz = Math.sin(rz);
  return [
    cy * cz, cx * sz + sx * sy * cz, sx * sz - cx * sy * cz,
    -cy * sz, cx * cz - sx * sy * sz, sx * cz + cx * sy * sz,
    sy, -sx * cy, cx * cy,
  ];
};

export function mountPortfolioScene(root, canvas, { levels = "0", portraitUrl = "/data/portrait.bin" } = {}) {
  if (!root || !canvas) return null;

  const gl = canvas.getContext("webgl", {
    alpha: false,
    antialias: false,
    depth: true,
    preserveDrawingBuffer: true,
    powerPreference: "high-performance",
  });

  const queryAll = (selector, scope = root) => [...scope.querySelectorAll(selector)];
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  const sections = queryAll("[data-sec]");
  const stages = queryAll("[data-stage]");
  const revealTargets = queryAll("[data-v]");
  const passTargets = queryAll("[data-pass]");
  const forms = queryAll("[data-form]").map((el) => ({
    el,
    id: el.dataset.form,
    sec: el.closest("[data-sec]"),
  }));
  const nav = root.querySelector("[data-nav]");

  const isCompact = window.innerWidth < 720;
  const particleCount = isCompact ? 15000 : 36000;

  let isLive = false;
  let rootScrollHeight = 0;
  let prevInnerWidth = 0;
  let viewWidth = 0;
  let viewHeight = 0;
  let dpr = 1;
  let lenis = null;
  let rafId = 0;
  let destroyed = false;
  let activeFormFloat = 0;
  let isFirstFrame = true;
  let elapsed = 0;
  let prevTimestamp = 0;
  let introProgress = reducedMotion.matches ? 1 : 0;
  let scrollVel = 0;
  let prevScrollY = 0;
  let portraitData = null;

  const pointer = { x: -999, y: -999, tx: -999, ty: -999, on: 0, nx: 0, ny: 0 };
  const animState = { energy: 0.035, fly: 0, talk: 0 };
  const activeTweens = new Set();

  let particleProg = null;
  let backdropProg = null;
  let randBuffer = null;
  let quadBuffer = null;
  const formBuffers = {};

  const trackTween = (target, key, keyframes, onUpdate) => {
    const cancel = runKeyframeTween(target, key, keyframes, (val) => {
      onUpdate?.(val);
    });
    activeTweens.add(cancel);
  };

  const getFormBuffer = (id) => {
    if (!formBuffers[id]) {
      const pts = buildFormPoints(id, particleCount, { levels, portraitData });
      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, packPoints(pts), gl.STATIC_DRAW);
      formBuffers[id] = buf;
    }
    return formBuffers[id];
  };

  let compileTimer = 0;
  let portraitTimer = 0;

  if (gl) {
    particleProg = createShaderProgram(gl, PARTICLE_VERTEX_SHADER, PARTICLE_FRAGMENT_SHADER);
    backdropProg = createShaderProgram(gl, BACKDROP_VERTEX_SHADER, BACKDROP_FRAGMENT_SHADER);

    const randData = new Float32Array(particleCount * 4);
    for (let i = 0; i < randData.length; i++) randData[i] = rand();

    randBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, randBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, randData, gl.STATIC_DRAW);

    quadBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quadBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);

    getFormBuffer("dust");
    if (forms[0]) getFormBuffer(forms[0].id);
    root.classList.add("gl-on");

    // Stagger compilation of remaining forms so first paint stays fast
    const queue = forms.map((f) => f.id);
    const compileNext = () => {
      if (destroyed) return;
      const nextId = queue.shift();
      if (nextId) {
        getFormBuffer(nextId);
        compileTimer = window.setTimeout(compileNext, 30);
      }
    };
    compileTimer = window.setTimeout(compileNext, 60);

    // Lazy-fetch portrait point cloud binary
    loadPortraitBinary(portraitUrl).then((data) => {
      if (destroyed || !data) return;
      portraitData = data;
      if (formBuffers.portrait) {
        gl.deleteBuffer(formBuffers.portrait);
        delete formBuffers.portrait;
      }
      getFormBuffer("portrait");
      if (!isLive) renderStill();
    });
  }

  const cameraDist = () => 1300;

  function computeFormState(form) {
    const rect = form.rect;
    const cx = rect.x + rect.w / 2;
    const relY = isLive ? clamp((rect.y + rect.h / 2 - viewHeight / 2) / viewHeight, -1.2, 1.2) : 0;
    let cy = rect.y + rect.h / 2;
    let scale = Math.min(rect.w, rect.h) / 2;
    let depthOffset = 0;
    let rx = 0;
    let ry = 0;
    let rz = 0;
    const extra = [0, 0, 1, 0];
    let scanY = 9;
    const nx = pointer.nx;
    const ny = pointer.ny;
    const raw = form.sec?._raw || 0;

    if (form.fix && isLive) cy = viewHeight * 0.5;

    switch (form.id) {
      case "laptop":
      case "phone": {
        const isPhone = form.id === "phone";
        scale = isPhone ? Math.min(rect.h * 0.455, rect.w * 0.92) : rect.h * (isLive ? 0.392 : 0.405);
        cy += rect.h * (isPhone ? 0 : isLive ? 0.012 : 0.022);
        ry = nx * 0.13;
        rx = ny * 0.05;
        extra[3] = -1;
        if (isLive) {
          depthOffset = (smoothstep01(raw * 1.05) * 0.55 + raw * raw * 0.45) * 1750;
          cy += scale * (isPhone ? 0.12 : 0.2) * smoothstep01(raw * 1.6);
        }
        break;
      }
      case "crane":
        scale = Math.min(rect.w * 0.315, rect.h * (isLive ? 0.385 : 0.32));
        cy -= rect.h * (isLive ? 0.035 : 0.105);
        ry = -0.3 + nx * 0.1 + relY * 0.5;
        rx = 0.1 + ny * 0.04;
        extra[3] = -2;
        break;
      case "dust":
        scale = Math.max(rect.w, 900) * 0.32;
        ry = elapsed * 0.03 + nx * 0.1;
        extra[2] = 1.3;
        break;
      case "portrait":
        scale = Math.min(rect.w / 1.95, rect.h / 2.06);
        cy += scale * 0.04;
        ry = nx * 0.24 + (isLive ? (raw - 0.5) * 0.3 : 0);
        rx = ny * -0.1;
        extra[2] = clamp(scale / 340, 0.72, 1.12);
        scanY = isLive ? 1.25 - ((elapsed * 0.42) % 3.4) : 9;
        break;
      case "browser":
        scale *= 0.86;
        ry = -0.55 + nx * 0.3 + relY * 0.8 + Math.sin(elapsed * 0.4) * 0.06;
        rx = 0.22 + ny * 0.1;
        break;
      case "database":
        scale *= 0.88;
        ry = elapsed * 0.16 + nx * 0.3 + relY;
        rx = 0.32 + ny * 0.1;
        break;
      case "knot":
        ry = elapsed * 0.22 + relY * 1.4;
        rx = 0.5 + Math.sin(elapsed * 0.3) * 0.2 + ny * 0.2;
        break;
      case "rocket":
        scale *= 0.8;
        cy -= scale * 0.12;
        ry = elapsed * 0.35 + relY;
        rz = -0.55 - relY * 0.5;
        rx = 0.12;
        break;
      case "cloud":
        scale *= 0.98;
        ry = Math.sin(elapsed * 0.25) * 0.4 + nx * 0.3 + relY * 0.8;
        rx = 0.14;
        break;
      case "arcade":
        scale = Math.max(rect.h * 0.6, rect.w * 0.36);
        cy += scale * 0.05;
        extra[0] = 0.001 + (isLive ? (form.sec?._sp || 0) * 3 + raw * 0.8 + elapsed * 0.03 : 0.4);
        ry = nx * 0.05;
        rx = ny * 0.03;
        break;
      case "atom":
        scale = Math.min(rect.w, rect.h) * 0.46;
        ry = elapsed * 0.2 + raw * 2.4;
        rx = 0.15 + ny * 0.1;
        rz = raw * 0.6;
        break;
      case "wave":
        scale = Math.max(rect.w * 0.3, 260);
        cy += rect.h * 0.37;
        rx = 0.25;
        extra[1] = 0.13;
        ry = nx * 0.05 + raw * 0.3;
        break;
      case "orb":
        scale *= 0.74;
        ry = elapsed * 0.18 + nx * 0.4;
        rx = 0.2 + ny * 0.2;
        extra[3] = animState.energy + animState.talk;
        break;
      case "skyline":
        scale = Math.max(rect.w * 0.335, 190);
        if (!isLive) scale = rect.w * 0.305;
        cy += scale * (isLive ? -0.02 : 0.04);
        rx = 0.56 + ny * 0.08;
        ry = -0.16 + nx * 0.26 + (isLive ? relY * 0.3 : 0);
        break;
      case "quotes":
        scale *= 0.95;
        ry = -0.4 + nx * 0.4 + relY * 1.2;
        rx = 0.1 + ny * 0.15;
        break;
      case "plane":
        scale *= 0.8;
        ry = 0.55 + nx * 0.3 + relY * 0.8;
        rx = 0.28 + ny * 0.15;
        rz = 0.22 + Math.sin(elapsed * 0.7) * 0.05;
        cy += Math.sin(elapsed * 0.9) * 6;
        break;
    }

    const coords = [cx, cy, scale, depthOffset];
    if (form.id === "plane" && animState.fly) {
      coords[0] += animState.fly * 1500;
      coords[1] -= animState.fly * 620;
      coords[3] += animState.fly * 300;
    }

    return { R: rotationMatrix3(rx, ry, rz), c: coords, X: extra, scan: scanY };
  }

  function updateLayout() {
    if (prevInnerWidth !== window.innerWidth || !isLive) {
      const wasLive = isLive;
      const maxScroll = wasLive && Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const scrollRatio = wasLive ? window.scrollY / maxScroll : 0;

      root.classList.remove("live");
      rootScrollHeight = root.scrollHeight;
      prevInnerWidth = window.innerWidth;
      isLive = !reducedMotion.matches && window.innerHeight < rootScrollHeight * 0.5;
      root.classList.toggle("live", isLive);

      if (wasLive && isLive) {
        window.scrollTo(0, scrollRatio * Math.max(1, document.documentElement.scrollHeight - window.innerHeight));
      }
    } else {
      isLive = !reducedMotion.matches && window.innerHeight < rootScrollHeight * 0.5;
      root.classList.toggle("live", isLive);
    }

    viewWidth = isLive ? window.innerWidth : root.clientWidth;
    viewHeight = isLive ? window.innerHeight : root.scrollHeight;

    const maxBuf = gl ? Math.min(gl.getParameter(gl.MAX_RENDERBUFFER_SIZE), 8192) : 4096;
    dpr = isLive
      ? Math.min(window.devicePixelRatio || 1, isCompact ? 2 : 1.75)
      : Math.min(window.devicePixelRatio || 1, 1.5, maxBuf / viewHeight, maxBuf / viewWidth);

    canvas.style.width = `${viewWidth}px`;
    canvas.style.height = `${viewHeight}px`;

    const bw = Math.round(viewWidth * dpr);
    const bh = Math.round(viewHeight * dpr);
    if (canvas.width !== bw || canvas.height !== bh) {
      canvas.width = bw;
      canvas.height = bh;
    }

    revealTargets.forEach((el) => {
      const sec = el.closest("[data-sec]");
      let top = 0;
      let node = el;
      while (node && node !== sec) {
        top += node.offsetTop;
        node = node.offsetParent;
      }
      el._base = top;
      el._sec = sec;
    });

    stages.forEach((el) => {
      el._pad = parseFloat(getComputedStyle(el).paddingBottom) || 0;
    });

    if (forms[0] && (forms[0].id === "laptop" || forms[0].id === "phone")) {
      forms[0].id = window.innerWidth < window.innerHeight * 1.18 && isLive ? "phone" : "laptop";
    }

    forms.forEach((f) => {
      f.fix = f.el.hasAttribute("data-fix") && window.innerWidth > 860;
    });

    if (isLive && !lenis) {
      lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.95, anchors: true });
    } else if (!isLive && lenis) {
      lenis.destroy();
      lenis = null;
    }

    if (isLive) {
      lenis?.resize();
    } else {
      stages.forEach((el) => {
        el.style.removeProperty("--sp");
        el._sp = el._raw = 0;
      });
      revealTargets.forEach((el) => el.style.removeProperty("--v"));
      introProgress = 1;
    }
  }

  function measureRects() {
    const origin = isLive ? { left: 0, top: 0 } : root.getBoundingClientRect();
    for (const sec of sections) {
      const r = sec.getBoundingClientRect();
      sec._top = r.top - origin.top;
      sec._h = r.height;
    }
    for (const f of forms) {
      const r = f.el.getBoundingClientRect();
      f.rect = { x: r.left - origin.left, y: r.top - origin.top, w: r.width, h: r.height };
      f.mid = f.rect.y + r.height / 2;
    }
  }

  function updateScrollVars() {
    for (const stage of stages) {
      const raw = clamp(-stage._top / Math.max(1, stage._h - viewHeight - stage._pad));
      const steps = Number(stage.dataset.steps) || 0;
      let sp = raw;
      if (steps) {
        const scaled = Math.min(raw * steps, steps - 1e-4);
        const idx = Math.floor(scaled);
        const dwell = Number(stage.dataset.dwell) || 0.5;
        sp = Math.min(
          1,
          (idx + (idx < steps - 1 ? smoothstep01((scaled - idx - dwell) / (1 - dwell)) : 0)) /
            (steps - 1)
        );
      }
      stage._raw = raw;
      if (stage._sp !== sp) {
        stage._sp = sp;
        stage.style.setProperty("--sp", sp.toFixed(4));
      }
    }

    for (const el of revealTargets) {
      const top = el._sec._top + el._base;
      const v = smoothstep01((viewHeight * 1.02 - top) / (viewHeight * 0.62));
      if (el._v !== v) {
        el._v = v;
        el.style.setProperty("--v", v.toFixed(4));
      }
    }

    for (const el of passTargets) {
      const sec = el.closest("[data-sec]");
      const ps = clamp((viewHeight - sec._top) / (viewHeight + sec._h));
      if (el._p !== ps) {
        el._p = ps;
        el.style.setProperty("--ps", ps.toFixed(4));
      }
    }

    const sy = window.scrollY;
    scrollVel += (sy - prevScrollY - scrollVel) * 0.12;
    prevScrollY = sy;

    root.style.setProperty("--vel", clamp(scrollVel / 40, -1, 1).toFixed(3));
    root.style.setProperty("--y", sy.toFixed(1));
    root.style.setProperty("--pg", clamp(sy / Math.max(1, root.scrollHeight - viewHeight)).toFixed(4));

    if (nav) {
      let currentSec = sections[0];
      for (const sec of sections) {
        if (sec._top <= 44) currentSec = sec;
      }
      if (currentSec && nav.dataset.on !== currentSec.dataset.sec) {
        nav.dataset.on = currentSec.dataset.sec;
      }
      const id = currentSec?.id;
      if (id && nav._id !== id) {
        nav._id = id;
        queryAll('a[href^="#"]', nav).forEach((link) => {
          if (link.getAttribute("href") === `#${id}`) link.setAttribute("aria-current", "true");
          else link.removeAttribute("aria-current");
        });
      }
    }
  }

  function buildPaletteStops() {
    const ey = new Float32Array(MAX_SECTIONS).fill(1e6);
    const bg = new Float32Array(MAX_SECTIONS * 3);
    const ink = new Float32Array(MAX_SECTIONS * 3);
    const acc = new Float32Array(MAX_SECTIONS * 3);
    let idx = 0;
    let prevTheme = null;

    for (const sec of sections) {
      const themeKey = sec.dataset.sec;
      if (themeKey === prevTheme) continue;
      prevTheme = themeKey;
      const colors = SECTION_THEMES[themeKey].map(hexToRgb01);
      if (isLive && idx && sec._top < -200) idx = 0;
      ey[idx] = idx ? sec._top : -1e6;
      bg.set(colors[0], idx * 3);
      ink.set(colors[1], idx * 3);
      acc.set(colors[2], idx * 3);
      idx++;
      if (idx >= MAX_SECTIONS) break;
    }

    return { ey, bg, ink, acc };
  }

  function drawParticles(fromForm, toForm, blend, stops) {
    const u = particleProg.uniforms;
    const minScale = Math.min(fromForm.S.c[2], toForm.S.c[2]);
    const strideFactor = isLive ? 1 : minScale < 130 ? 4 : minScale < 210 ? 2 : 1;

    gl.useProgram(particleProg.program);

    [
      ["a", fromForm.id],
      ["b", toForm.id],
    ].forEach(([attr, formId]) => {
      const loc = particleProg.attrib(attr);
      gl.bindBuffer(gl.ARRAY_BUFFER, getFormBuffer(formId));
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 4, gl.SHORT, false, 8 * strideFactor, 0);
    });

    const rLoc = particleProg.attrib("r");
    gl.bindBuffer(gl.ARRAY_BUFFER, randBuffer);
    gl.enableVertexAttribArray(rLoc);
    gl.vertexAttribPointer(rLoc, 4, gl.FLOAT, false, 16 * strideFactor, 0);

    gl.uniform2f(u.uRes, viewWidth, viewHeight);
    gl.uniform1f(u.uDpr, dpr);
    gl.uniform1f(u.uP, blend);
    gl.uniform1f(u.uT, elapsed);
    gl.uniform1f(u.uD, cameraDist());
    gl.uniform1f(u.uJ, isLive ? 0.8 : 0);
    gl.uniform1f(
      u.uSize,
      (isCompact ? 1.75 : 1.9 * clamp(viewWidth / 1440, 0.85, 1.35)) *
        (isLive ? 1 : clamp(minScale / 250, 0.62, 1))
    );
    gl.uniformMatrix3fv(u.uRa, false, fromForm.S.R);
    gl.uniformMatrix3fv(u.uRb, false, toForm.S.R);
    gl.uniform4fv(u.uCa, fromForm.S.c);
    gl.uniform4fv(u.uCb, toForm.S.c);
    gl.uniform4fv(u.uXa, fromForm.S.X);
    gl.uniform4fv(u.uXb, toForm.S.X);
    gl.uniform2f(u.uScan, fromForm.S.scan ?? 9, toForm.S.scan ?? 9);
    gl.uniform4f(u.uM, pointer.x, pointer.y, isLive ? pointer.on : 0, isLive ? viewHeight : 900);
    gl.uniform1fv(u.uEy, stops.ey);
    gl.uniform3fv(u.uInk, stops.ink);
    gl.uniform3fv(u.uAcc, stops.acc);

    gl.drawArrays(gl.POINTS, 0, Math.floor(particleCount / strideFactor));
  }

  function renderWebGL() {
    if (!gl) return;

    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.depthMask(true);
    gl.clear(gl.DEPTH_BUFFER_BIT);
    gl.depthMask(false);
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);
    for (let i = 0; i < 4; i++) gl.disableVertexAttribArray(i);

    const stops = buildPaletteStops();

    gl.useProgram(backdropProg.program);
    gl.bindBuffer(gl.ARRAY_BUFFER, quadBuffer);
    const pLoc = backdropProg.attrib("p");
    gl.enableVertexAttribArray(pLoc);
    gl.vertexAttribPointer(pLoc, 2, gl.FLOAT, false, 0, 0);
    gl.uniform2f(backdropProg.uniforms.uRes, viewWidth, viewHeight);
    gl.uniform1f(backdropProg.uniforms.uDpr, dpr);
    gl.uniform1f(backdropProg.uniforms.uH, isLive ? Math.min(190, viewHeight * 0.22) : 84);
    gl.uniform1fv(backdropProg.uniforms.uEy, stops.ey);
    gl.uniform3fv(backdropProg.uniforms.uGr, stops.bg);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    if (!isLive) {
      gl.enable(gl.SCISSOR_TEST);
      forms.forEach((f) => {
        f.S = computeFormState(f);
        gl.scissor(0, Math.round((viewHeight - f.sec._top - f.sec._h) * dpr), canvas.width, Math.round(f.sec._h * dpr));
        drawParticles(f, f, 0, stops);
      });
      gl.disable(gl.SCISSOR_TEST);
      return;
    }

    const i0 = clamp(Math.floor(activeFormFloat), 0, forms.length - 1);
    const i1 = Math.min(i0 + 1, forms.length - 1);
    const f0 = forms[i0];
    const f1 = forms[i1];
    if (!f0 || !f1) return;

    f0.S = computeFormState(f0);
    f1.S = computeFormState(f1);

    if (introProgress < 1 && i0 === 0) {
      const dustState = {
        R: rotationMatrix3(0, elapsed * 0.1, 0),
        c: [viewWidth / 2, viewHeight / 2, Math.max(viewWidth, 900) * 0.34, 0],
        X: [0, 0, 1.2, 0],
      };
      drawParticles({ id: "dust", S: dustState }, f0, introProgress, stops);
    } else {
      drawParticles(f0, f1, activeFormFloat - i0, stops);
    }
  }

  const skyCanvas = root.querySelector("[data-sky]");
  const skyForm = skyCanvas && forms.find((f) => f.el.contains(skyCanvas));
  const skyCtx = skyCanvas?.getContext("2d");

  function renderSkyline() {
    if (!skyCtx || !skyForm) return;
    drawSkylineCanvas({
      canvas: skyCanvas,
      ctx: skyCtx,
      levels,
      formState: computeFormState(skyForm),
      rect: skyForm.rect,
      viewportHeight: viewHeight,
      isLive,
      cameraDistance: cameraDist(),
    });
  }

  function findActiveFormIndex() {
    const midY = viewHeight * 0.5;
    let idx = 0;
    for (let i = 0; i < forms.length; i++) {
      if (forms[i].mid <= midY + 2) idx = i;
    }
    if (idx >= forms.length - 1) return forms.length - 1;
    const y0 = Math.min(forms[idx].mid, midY);
    const y1 = forms[idx + 1].mid;
    return idx + smoothstep01(((midY - y0) / Math.max(1, y1 - y0) - 0.2) / 0.62);
  }

  function renderStill() {
    measureRects();
    renderWebGL();
    renderSkyline();
  }

  function tick(now) {
    if (destroyed) return;
    rafId = requestAnimationFrame(tick);

    const dt = Math.min(0.05, (now - prevTimestamp) / 1000 || 0.016);
    prevTimestamp = now;
    if (!isLive) return;

    elapsed += dt;
    lenis?.raf(now);

    pointer.x += (pointer.tx - pointer.x) * 0.16;
    pointer.y += (pointer.ty - pointer.y) * 0.16;
    pointer.nx += ((pointer.on ? (pointer.tx / viewWidth) * 2 - 1 : 0) - pointer.nx) * 0.05;
    pointer.ny += ((pointer.on ? (pointer.ty / viewHeight) * 2 - 1 : 0) - pointer.ny) * 0.05;

    measureRects();
    updateScrollVars();
    renderSkyline();

    const targetIdx = findActiveFormIndex();
    activeFormFloat = isFirstFrame
      ? targetIdx
      : activeFormFloat + (targetIdx - activeFormFloat) * (1 - Math.exp(-dt * 7));
    if (Math.abs(targetIdx - activeFormFloat) < 4e-4) activeFormFloat = targetIdx;
    isFirstFrame = false;

    renderWebGL();
  }

  const onPointerMove = (e) => {
    pointer.tx = e.clientX;
    pointer.ty = e.clientY;
    if (!pointer.on) {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
    }
    pointer.on = e.pointerType === "touch" ? 0 : 1;
  };
  const onPointerLeave = () => {
    pointer.on = 0;
  };

  window.addEventListener("pointermove", onPointerMove, { passive: true });
  document.addEventListener("pointerleave", onPointerLeave);

  let resizeTimer = 0;
  const onResize = () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      if (destroyed) return;
      updateLayout();
      if (!isLive) renderStill();
    }, 60);
  };

  window.addEventListener("resize", onResize);
  reducedMotion.addEventListener?.("change", onResize);
  document.fonts?.ready.then(onResize);

  const resizeObserver = window.ResizeObserver
    ? new ResizeObserver(() => {
        if (!isLive) onResize();
      })
    : null;
  resizeObserver?.observe(root);

  updateLayout();
  if (isLive) {
    measureRects();
    updateScrollVars();
  } else {
    renderStill();
  }

  rafId = requestAnimationFrame(tick);

  if (isLive && gl && !reducedMotion.matches) {
    const introObj = { v: 0 };
    trackTween(introObj, "v", [{ to: 1, duration: 2600, ease: "inOut(2.4)" }], (v) => {
      introProgress = v;
    });
  }

  return {
    talk(duration = 1600) {
      if (!isLive) return;
      trackTween(animState, "talk", [
        { to: 0.22, duration: 260, ease: "out(3)" },
        { to: 0.12, duration: duration * 0.5, ease: "linear" },
        { to: 0, duration: 700, ease: "inOut(2)" },
      ]);
    },
    fly() {
      if (!isLive) return;
      trackTween(animState, "fly", [
        { to: -0.05, duration: 260, ease: "out(2)" },
        { to: 1, duration: 900, ease: "in(3)" },
        { to: 0, duration: 0 },
      ]);
    },
    go(selector) {
      const target = root.querySelector(selector);
      if (!target) return;
      if (lenis) lenis.scrollTo(target, { duration: 1.6 });
      else target.scrollIntoView({ behavior: "smooth" });
    },
    destroy() {
      destroyed = true;
      cancelAnimationFrame(rafId);
      window.clearTimeout(compileTimer);
      window.clearTimeout(portraitTimer);
      window.clearTimeout(resizeTimer);
      activeTweens.forEach((cancel) => cancel());
      activeTweens.clear();
      lenis?.destroy();
      resizeObserver?.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("resize", onResize);
      reducedMotion.removeEventListener?.("change", onResize);
      if (gl) {
        Object.values(formBuffers).forEach((buf) => gl.deleteBuffer(buf));
        if (randBuffer) gl.deleteBuffer(randBuffer);
        if (quadBuffer) gl.deleteBuffer(quadBuffer);
      }
    },
  };
}
