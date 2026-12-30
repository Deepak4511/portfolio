import { SKYLINE_CONFIG } from "./skyline";

const TAU = Math.PI * 2;
const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const clamp = (v, min = 0, max = 1) => (v < min ? min : v > max ? max : v);

let prngState = 11;
export const rand = () =>
  (prngState = (prngState * 1664525 + 1013904223) >>> 0) / 4294967296;

const INV_PLASTIC = [1, 2, 3, 4].map((p) => 1 / 1.1673039782614187 ** p);
let qIndex = 0;
let qDim = 9;
let qSeed = 0;

export const quasiRand = () =>
  qDim < 4 ? (qSeed + qIndex * INV_PLASTIC[qDim++]) % 1 : rand();

const triRand = () => (rand() + rand() + rand() - 1.5) / 1.5;

const lerp3 = (a, b, t) => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];

function sampleSphere(center, radius, u = quasiRand(), v = quasiRand()) {
  const z = 1 - 2 * u;
  const r = Math.sqrt(1 - z * z);
  const phi = v * TAU;
  return [
    center[0] + radius * r * Math.cos(phi),
    center[1] + radius * z,
    center[2] + radius * r * Math.sin(phi),
  ];
}

function sampleCapsule(t, r, yMin, yMax, ecc, offset = 0) {
  const R = r * (1 + ecc);
  const angle = Math.acos(ecc / (1 + ecc));
  const arc = R * angle;
  const seg = yMax - yMin;
  const total = 2 * (arc + seg);
  let d = t * total;
  const out = R + offset;

  if (d < seg) return [-r - offset, yMin + d, -1, 0];
  d -= seg;
  if (d < arc) {
    const a = d / R;
    return [r * ecc - out * Math.cos(a), yMax + out * Math.sin(a), -Math.cos(a), Math.sin(a)];
  }
  d -= arc;
  if (d < arc) {
    const a = angle - d / R;
    return [-r * ecc + out * Math.cos(a), yMax + out * Math.sin(a), Math.cos(a), Math.sin(a)];
  }
  d -= arc;
  return [r + offset, yMax - d, 1, 0];
}

const latheSampler = (profile, slices, rings) => () => {
  if (quasiRand() < 0.6) {
    const s = quasiRand();
    const theta = (Math.floor(quasiRand() * slices) / slices) * TAU;
    const [rad, y] = profile(s);
    return [rad * Math.cos(theta), y, rad * Math.sin(theta), 0.5];
  }
  const s = Math.round(quasiRand() * rings) / rings;
  const theta = quasiRand() * TAU;
  const [rad, y] = profile(s);
  return [rad * Math.cos(theta), y, rad * Math.sin(theta), 0.55];
};

function distributeParts(count, parts) {
  const totalWeight = parts.reduce((sum, [w]) => sum + w, 0);
  const points = [];

  parts.forEach(([weight, generator], idx) => {
    const partCount =
      idx === parts.length - 1
        ? count - points.length
        : Math.round((count * weight) / totalWeight);
    qSeed = 0.5;
    for (let i = 0; i < partCount; i++) {
      qIndex = i + 1;
      qDim = 0;
      const p = generator(i, partCount);
      points.push([p[0], p[1], p[2], p[3] ?? 0.5, p[4] ?? 0]);
    }
  });

  qDim = 9;
  return points;
}

export function packPoints(points) {
  let minX = 1e9;
  let maxX = -1e9;
  for (const p of points) {
    if (p[0] < minX) minX = p[0];
    if (p[0] > maxX) maxX = p[0];
  }
  const bucketSize = (maxX - minX) / 34 || 1;
  points.sort(
    (a, b) =>
      Math.floor((a[0] - minX) / bucketSize) - Math.floor((b[0] - minX) / bucketSize) ||
      a[1] - b[1]
  );

  const packed = new Int16Array(points.length * 4);
  points.forEach((p, idx) => {
    for (let j = 0; j < 3; j++) {
      packed[idx * 4 + j] = clamp(p[j], -4, 4) * 8000;
    }
    packed[idx * 4 + 3] = Math.round(clamp01(p[3]) * 100) + (p[4] ? 1000 : 0);
  });
  return packed;
}

export function buildFormPoints(id, count, { levels = "0", portraitData = null } = {}) {
  switch (id) {
    case "laptop": {
      const codeLines = [];
      let seed = 5;
      const next = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      [
        [-1.5, 0],
        [0.8, 1],
      ].forEach(([startX, wide]) => {
        let indent = 0;
        for (let row = 0; row < 20; row++) {
          if (next() < 0.12) {
            indent = Math.max(0, indent - 1);
            continue;
          }
          let x = startX + 0.07 + indent * 0.065;
          const tokens = 1 + Math.floor(next() * 3);
          for (let t = 0; t < tokens; t++) {
            const len = 0.07 + next() * 0.2;
            if (x + len > startX + (wide ? 0.72 : 0.6)) break;
            codeLines.push([x, 0.77 - row * 0.0855, len, next() < 0.24 ? 1 : 0]);
            x += len + 0.035;
          }
          indent = Math.max(0, Math.min(3, indent + (next() < 0.5 ? 1 : next() < 0.5 ? -1 : 0)));
        }
      });
      const totalCode = codeLines.reduce((s, l) => s + l[2], 0);
      const sampleCode = () => {
        let pick = quasiRand() * totalCode;
        for (const l of codeLines) {
          if (pick < l[2]) {
            return [l[0] + pick, l[1] + (Math.floor(quasiRand() * 3) - 1) * 0.009, -0.03, 0.5, l[3]];
          }
          pick -= l[2];
        }
        return [0, 0, 0, 0.3];
      };
      const roundedRect = (hw, hh, r, z, pad = 0) => {
        const perim = 4 * (hw - r) + 4 * (hh - r) + TAU * r;
        let d = quasiRand() * perim;
        const sx = hw - r;
        const sy = hh - r;
        const arc = (Math.PI / 2) * r;
        const pt = (x, y, nx, ny) => [x + nx * pad, y + ny * pad, z];
        const segs = [
          [2 * sx, (u) => pt(-sx + u, hh, 0, 1)],
          [arc, (u) => { const a = Math.PI / 2 - u / r; return pt(sx + Math.cos(a) * r, sy + Math.sin(a) * r, Math.cos(a), Math.sin(a)); }],
          [2 * sy, (u) => pt(hw, sy - u, 1, 0)],
          [arc, (u) => { const a = -u / r; return pt(sx + Math.cos(a) * r, -sy + Math.sin(a) * r, Math.cos(a), Math.sin(a)); }],
          [2 * sx, (u) => pt(sx - u, -hh, 0, -1)],
          [arc, (u) => { const a = -Math.PI / 2 - u / r; return pt(-sx + Math.cos(a) * r, -sy + Math.sin(a) * r, Math.cos(a), Math.sin(a)); }],
          [2 * sy, (u) => pt(-hw, -sy + u, -1, 0)],
          [arc, (u) => { const a = Math.PI - u / r; return pt(-sx + Math.cos(a) * r, sy + Math.sin(a) * r, Math.cos(a), Math.sin(a)); }],
        ];
        for (const [len, fn] of segs) {
          if (d < len) return fn(d);
          d -= len;
        }
        return pt(0, hh, 0, 1);
      };
      const stroke = (a, b, w) => () => {
        const t = quasiRand();
        const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
        const off = (Math.floor(quasiRand() * 7) / 6 - 0.5) * w;
        return [
          a[0] + (b[0] - a[0]) * t - ((b[1] - a[1]) / len) * off,
          a[1] + (b[1] - a[1]) * t + ((b[0] - a[0]) / len) * off,
          0.12 - Math.floor(quasiRand() * 3) * 0.05,
          0.62,
          1,
        ];
      };
      const deck = (x, z) => [x * (1 + z * 0.012), -1.075 - z * 0.02, z];
      const floatingCards = [
        [-1.79, 0.47, 0.16, 0.25, 0.19],
        [1.79, 0.26, 0.2, 0.23, 0.24],
        [-1.79, -0.4, 0.2, 0.24, 0.17],
        [1.79, -0.5, 0.16, 0.26, 0.19],
      ];

      return distributeParts(count, [
        [9, () => { const l = Math.floor(quasiRand() * 4); return [...roundedRect(1.62, 1, 0.07, [0, 0, -0.05, -0.05][l], [0, 0.014, 0.05, 0.064][l]), 0.68]; }],
        [4, () => [...roundedRect(1.56, 0.94, 0.03, -0.01), 0.45]],
        [2.4, () => [(quasiRand() * 2 - 1) * 1.56, 0.845 - Math.floor(quasiRand() * 2) * 0.01, -0.01, 0.45]],
        [1.6, () => { const d = Math.floor(quasiRand() * 3); const a = quasiRand() * TAU; const rr = Math.sqrt(quasiRand()) * 0.02; return [-1.49 + d * 0.068 + Math.cos(a) * rr, 0.893 + Math.sin(a) * rr, 0, 0.6, 1]; }],
        [1.4, () => { const p = roundedRect(0.5, 0.026, 0.025, 0); return [p[0], p[1] + 0.893, 0, 0.4]; }],
        [19, sampleCode],
        [3.2, stroke([-0.27, 0.69], [-0.44, 0.52], 0.045)],
        [3.2, stroke([-0.44, 0.52], [-0.27, 0.35], 0.045)],
        [4.4, stroke([-0.08, 0.3], [0.08, 0.74], 0.045)],
        [3.2, stroke([0.27, 0.69], [0.44, 0.52], 0.045)],
        [3.2, stroke([0.44, 0.52], [0.27, 0.35], 0.045)],
        [3, () => [(quasiRand() * 2 - 1) * 1.3, -1.05 - Math.floor(quasiRand() * 3) * 0.014, 0.02, 0.55]],
        [6, () => { const t = quasiRand() * 7.06; const z = Math.floor(quasiRand() * 2) * 0.02; return t < 3.36 ? [...deck(-1.68 + t, 0.04 + z), 0.55] : [...deck((t < 5.21 ? -1 : 1) * (1.68 + z), 0.04 + quasiRand() * 1.8), 0.6]; }],
        [19, () => { const row = Math.floor(Math.pow(quasiRand(), 1.35) * 5); const col = Math.floor(quasiRand() * 14); const w = 0.196; const h = row ? 0.25 : 0.14; const y = 0.2 + (row ? 0.19 + (row - 1) * 0.29 : 0); const t = quasiRand() * 2 * (w - 0.035 + h); const s = w - 0.035; let x, z; if (t < s) { x = t; z = 0; } else if (t < s + h) { x = s; z = t - s; } else if (t < 2 * s + h) { x = t - s - h; z = h; } else { x = 0; z = t - 2 * s - h; } return [...deck(-1.372 + col * w + x, y + z), 0.5, row === 2 && col > 0 && col < 5 ? 1 : 0]; }],
        ...floatingCards.map(([cx, cy, cz, cw, ch], idx) => [2.7, () => {
          const pad = Math.floor(quasiRand() * 2) * 0.012;
          if (quasiRand() < 0.55) { const p = roundedRect(cw / 2, ch / 2, 0.035, cz, pad); return [p[0] + cx, p[1] + cy, cz, 0.6]; }
          const t = quasiRand();
          if (idx === 0) return [cx - cw * 0.36 + Math.floor(quasiRand() * 5) * cw * 0.18, cy - ch * 0.33 + t * ch * [0.28, 0.5, 0.36, 0.62, 0.44][Math.floor(quasiRand() * 5)], cz + 0.02, 0.5, 1];
          if (idx === 1) { const ln = Math.floor(quasiRand() * 4); return [cx - cw * 0.36 + t * cw * [0.4, 0.7, 0.6, 0.5][ln], cy + ch * (0.27 - ln * 0.18), cz + 0.02, 0.5, ln === 0 ? 1 : 0]; }
          if (idx === 2) { const a = t * TAU; return quasiRand() < 0.7 ? [cx + cw * 0.17 + Math.cos(a) * ch * 0.22, cy + Math.sin(a) * ch * 0.22, cz + 0.02, 0.6, 1] : [cx - cw * 0.3 + Math.cos(a) * ch * 0.05, cy, cz + 0.02, 0.5]; }
          return quasiRand() < 0.7
            ? [cx - cw * 0.38 + t * cw * 0.76, cy - ch * 0.3 + ch * 0.42 * Math.max(0, 1 - Math.abs(t - 0.38) * 2.6, 0.7 - Math.abs(t - 0.74) * 2.4), cz + 0.02, 0.55, 1]
            : [cx + cw * 0.26 + Math.cos(t * TAU) * 0.022, cy + ch * 0.28 + Math.sin(t * TAU) * 0.022, cz + 0.02, 0.5];
        }]),
        [5, () => [(rand() * 2 - 1) * 1.5, (rand() * 2 - 1) * 0.9, 3 + rand() * 1.6 - 0.8, 0.2 + rand() * 0.5, rand() < 0.3]],
        [4, () => [triRand() * 2.8, triRand() * 1.7, -0.9 + triRand() * 1.1, 0.2 + rand() * 0.5, rand() < 0.12]],
      ]);
    }

    case "phone": {
      const outline = (off) => {
        const r = 0.11;
        const sx = 0.49 - r;
        const sy = 1 - r;
        const arc = (Math.PI / 2) * r;
        const segs = [2 * sx, arc, 2 * sy, arc, 2 * sx, arc, 2 * sy, arc];
        let d = quasiRand() * (5.08 + TAU * 0.11);
        let idx = 0;
        while (idx < 7 && d > segs[idx]) {
          d -= segs[idx];
          idx++;
        }
        const a = d / r;
        return [
          [-sx + d, 1 + off],
          [sx + Math.sin(a) * (r + off), sy + Math.cos(a) * (r + off)],
          [0.49 + off, sy - d],
          [sx + Math.cos(a) * (r + off), -sy - Math.sin(a) * (r + off)],
          [sx - d, -1 - off],
          [-sx - Math.sin(a) * (r + off), -sy - Math.cos(a) * (r + off)],
          [-0.49 - off, -sy + d],
          [-sx - Math.cos(a) * (r + off), sy + Math.sin(a) * (r + off)],
        ][idx];
      };
      const stroke = (a, b, w) => () => {
        const t = quasiRand();
        const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
        const off = (Math.floor(quasiRand() * 5) / 4 - 0.5) * w;
        return [
          a[0] + (b[0] - a[0]) * t - ((b[1] - a[1]) / len) * off,
          a[1] + (b[1] - a[1]) * t + ((b[0] - a[0]) / len) * off,
          0.08,
          0.62,
          1,
        ];
      };
      let seed = 9;
      const next = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      const lines = [];
      for (let row = 0; row < 5; row++) {
        let x = -0.33 + [0, 1, 2, 2, 1][row] * 0.06;
        for (let k = 0; k < 3; k++) {
          const len = 0.07 + next() * 0.14;
          if (x + len > 0.35) break;
          lines.push([x, 0.33 - row * 0.052, len, next() < 0.3 ? 1 : 0]);
          x += len + 0.03;
        }
      }
      const total = lines.reduce((s, l) => s + l[2], 0);
      return distributeParts(count, [
        [24, () => { const l = Math.floor(quasiRand() * 4); const p = outline([0, 0.012, -0.035, 0.03][l]); return [p[0], p[1], l === 3 ? -0.06 : 0, 0.62]; }],
        [3.4, () => { if (quasiRand() < 0.46) return [(quasiRand() * 2 - 1) * 0.06, 0.9 + (quasiRand() < 0.5 ? -1 : 1) * 0.022, 0, 0.5]; const a = quasiRand() * TAU; return [(Math.cos(a) > 0 ? 1 : -1) * 0.06 + Math.cos(a) * 0.022, 0.9 + Math.sin(a) * 0.022, 0, 0.5]; }],
        [7, stroke([-0.17, 0.72], [-0.29, 0.6], 0.03)],
        [7, stroke([-0.29, 0.6], [-0.17, 0.48], 0.03)],
        [9, stroke([-0.055, 0.45], [0.055, 0.75], 0.03)],
        [7, stroke([0.17, 0.72], [0.29, 0.6], 0.03)],
        [7, stroke([0.29, 0.6], [0.17, 0.48], 0.03)],
        [12, () => { let p = quasiRand() * total; for (const l of lines) { if (p < l[2]) return [l[0] + p, l[1] + (Math.floor(quasiRand() * 3) - 1) * 0.006, 0, 0.5, l[3]]; p -= l[2]; } return [0, 0.9, 0, 0.3]; }],
        [3, () => [(quasiRand() * 2 - 1) * 0.15, -0.945 - Math.floor(quasiRand() * 2) * 0.008, 0, 0.55]],
        ...[0.13, 0.28, 0.47].map((off, idx) => [[7, 5, 4][idx], () => { const p = outline(off); return [p[0], p[1], -0.3 - idx * 0.25, 0.4 - idx * 0.06]; }]),
        [6, () => [(rand() * 2 - 1) * 0.5, (rand() * 2 - 1) * 0.95, 3 + rand() * 1.6 - 0.8, 0.2 + rand() * 0.5, rand() < 0.3]],
        [6, () => [triRand() * 1.1, triRand() * 1.6, -0.6 + triRand() * 0.7, 0.2 + rand() * 0.5, rand() < 0.15]],
      ]);
    }

    case "dust":
      return distributeParts(count, [
        [1, () => [(rand() * 2 - 1) * 2.3, (rand() * 2 - 1) * 1.35, (rand() * 2 - 1) * 1.7, 0.15 + rand() * 0.7, rand() < 0.07]],
      ]);

    case "portrait": {
      const points = [];
      if (portraitData) {
        const available = portraitData.length / 4;
        const limit = Math.min(available, Math.round(count * 0.85));
        for (let i = 0; i < limit; i++) {
          points.push([
            portraitData[i * 4] / 16000,
            portraitData[i * 4 + 1] / 16000,
            portraitData[i * 4 + 2] / 16000,
            ((portraitData[i * 4 + 3] % 1000) / 100) * 0.8,
            portraitData[i * 4 + 3] >= 1000 ? 1 : 0,
          ]);
        }
      }
      const line = (a, b) => (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
      const glyph = [
        line([-0.12, 0.1], [-0.22, 0]),
        line([-0.22, 0], [-0.12, -0.1]),
        line([-0.05, -0.14], [0.05, 0.14]),
        line([0.12, 0.1], [0.22, 0]),
        line([0.22, 0], [0.12, -0.1]),
      ];
      qSeed = 0.5;
      const remaining = count - points.length;
      for (let i = 0; i < remaining; i++) {
        qIndex = i + 1;
        qDim = 0;
        const pick = quasiRand();
        const u = quasiRand();
        const v = quasiRand();
        if (pick < 0.62) {
          const ring = Math.floor(v * 3);
          const rad = [0.8, 0.88, 1][ring] + Math.floor(quasiRand() * (ring === 1 ? 3 : 1)) * 0.012;
          const gap = [[0.08, 0.55], [0.62, 0.97], [0.2, 0.42]][ring];
          let t = u;
          if (t > gap[0] && t < gap[1]) {
            t = gap[1] + ((t - gap[0]) / (gap[1] - gap[0])) * (1 - gap[1]);
          }
          points.push([Math.cos(t * TAU) * rad, 0.28 + Math.sin(t * TAU) * rad, -0.55, 0.55, ring === 1 ? 1 : 0]);
        } else if (pick < 0.74) {
          const tick = Math.floor(u * 72);
          const a = (tick / 72) * TAU;
          const rad = 1.03 + v * (tick % 6 ? 0.025 : 0.065);
          points.push([Math.cos(a) * rad, 0.28 + Math.sin(a) * rad, -0.55, 0.5, 0]);
        } else if (pick < 0.86) {
          const seg = glyph[Math.floor(v * 5)](u);
          const off = Math.floor(rand() * 4) * 0.008;
          points.push([-0.8 + seg[0] + off, 0.88 + seg[1], 0.1, 0.8, 1]);
        } else {
          points.push([triRand() * 1.5, 0.1 + triRand() * 1.2, triRand() * 0.8, 0.2 + rand() * 0.4, rand() < 0.12 ? 1 : 0]);
        }
      }
      qDim = 9;
      return points;
    }

    case "browser": {
      const box = (x, y, w, h, z, size, acc) => () => {
        const perim = 2 * (w + h);
        const d = quasiRand() * perim;
        let pt;
        if (d < w) pt = [x + d, y];
        else if (d < w + h) pt = [x + w, y - (d - w)];
        else if (d < 2 * w + h) pt = [x + w - (d - w - h), y - h];
        else pt = [x, y - h + (d - 2 * w - h)];
        const off = Math.floor(quasiRand() * 3) * 0.012;
        return [
          pt[0] + (pt[0] > x + w / 2 ? off : -off),
          pt[1] + (pt[1] > y - h / 2 ? off : -off),
          z - Math.floor(quasiRand() * 2) * 0.05,
          size,
          acc,
        ];
      };
      const grid = (x, y, w, h, z, step, size, acc) => () => [
        x + Math.floor((quasiRand() * w) / step + 0.5) * step,
        y - Math.floor((quasiRand() * h) / step + 0.5) * step,
        z,
        size,
        acc,
      ];
      return distributeParts(count, [
        [16, box(-1, 0.72, 2, 1.42, -0.2, 0.65)],
        [6, () => [-1 + quasiRand() * 2, 0.52 - Math.floor(quasiRand() * 2) * 0.012, -0.2, 0.5]],
        [4, () => { const d = Math.floor(quasiRand() * 3); const a = quasiRand() * TAU; const rr = Math.sqrt(quasiRand()) * 0.035; return [-0.88 + d * 0.11 + Math.cos(a) * rr, 0.62 + Math.sin(a) * rr, -0.18, 0.6, 1]; }],
        [18, grid(-0.88, 0.4, 1.76, 0.36, 0.08, 0.03, 0.45)],
        [7, box(-0.9, 0.42, 1.8, 0.4, 0.08, 0.5)],
        ...[0, 1, 2].flatMap((col) => [
          [7, box(-0.9 + col * 0.62, -0.12, 0.56, 0.5, 0.34 + col * 0.12, 0.6)],
          [6, grid(-0.86 + col * 0.62, -0.16, 0.48, 0.22, 0.34 + col * 0.12, 0.026, 0.5, col === 1)],
          [2, () => [-0.86 + col * 0.62 + quasiRand() * (0.46 - 0.1 * col), -0.46 - Math.floor(quasiRand() * 2) * 0.07, 0.34 + col * 0.12, 0.5]],
        ]),
        [6, () => {
          const poly = [[0, 0], [0, -0.42], [0.1, -0.33], [0.18, -0.5], [0.25, -0.46], [0.17, -0.3], [0.3, -0.29]];
          const idx = Math.floor(quasiRand() * 7);
          const a = poly[idx];
          const b = poly[(idx + 1) % 7];
          const t = quasiRand();
          return [0.62 + (a[0] + (b[0] - a[0]) * t) * 1.1, 0.1 + (a[1] + (b[1] - a[1]) * t) * 1.1, 0.85 - Math.floor(quasiRand() * 4) * 0.02, 0.75, 1];
        }],
      ]);
    }

    case "database": {
      const nodes = [[1.02, 0.62, 0.1], [-1.02, 0.3, 0.35], [0.95, -0.45, 0.45], [-0.92, -0.62, -0.3]];
      return distributeParts(count, [
        ...[0.52, 0, -0.52].flatMap((y, idx) => [
          [10, () => { const a = quasiRand() * TAU; const r = 0.55 + Math.floor(quasiRand() * 2) * 0.012; return [Math.cos(a) * r, y + (quasiRand() < 0.5 ? 0.17 : -0.17), Math.sin(a) * r, 0.7]; }],
          [9, () => { const a = (Math.floor(quasiRand() * 60) / 60) * TAU; return [Math.cos(a) * 0.55, y + (quasiRand() - 0.5) * 0.34, Math.sin(a) * 0.55, 0.35]; }],
          [6, () => { const r = (Math.ceil(quasiRand() * 6) / 6) * 0.5; const a = quasiRand() * TAU; return [Math.cos(a) * r, y + 0.17, Math.sin(a) * r, 0.35]; }],
          [1.5, () => { const a = 1.2 + idx * 0.1 + quasiRand() * 0.16; return [Math.cos(a) * 0.565, y + (quasiRand() - 0.5) * 0.07, Math.sin(a) * 0.565, 0.7, 1]; }],
        ]),
        [8, (i) => [...sampleSphere(nodes[i % 4], 0.13), 0.55, 1]],
        [7, (i) => {
          const idx = i % 4;
          const end = nodes[idx];
          const t = quasiRand();
          const start = [Math.sign(end[0]) * 0.55, [0.52, 0, -0.52, -0.52][idx], 0];
          const pt = lerp3(start, end, Math.floor(t * 26) / 26);
          return [pt[0], pt[1] + Math.sin(t * Math.PI) * 0.12, pt[2], 0.6];
        }],
      ]);
    }

    case "knot":
      return distributeParts(count, [
        [1, () => {
          const u = quasiRand() * TAU;
          const v = quasiRand() < 0.7 ? Math.floor(quasiRand() * 14) / 14 : quasiRand();
          const curve = (t) => {
            const rad = 0.62 + 0.26 * Math.cos(3 * t);
            return [rad * Math.cos(2 * t), 0.34 * Math.sin(3 * t) * 1.25, rad * Math.sin(2 * t)];
          };
          const p0 = curve(u);
          const p1 = curve(u + 0.01);
          const T = [p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]];
          const tLen = Math.hypot(...T);
          T[0] /= tLen; T[1] /= tLen; T[2] /= tLen;
          let N = [-T[2], 0, T[0]];
          const nLen = Math.hypot(...N);
          N = N.map((x) => x / nLen);
          const B = [T[1] * N[2] - T[2] * N[1], T[2] * N[0] - T[0] * N[2], T[0] * N[1] - T[1] * N[0]];
          const phi = v * TAU + u * 2;
          const tubeR = 0.19;
          return [0, 1, 2]
            .map((k) => p0[k] + tubeR * (Math.cos(phi) * N[k] + Math.sin(phi) * B[k]))
            .concat([0.5, Math.abs(v - 3 / 14) < 0.01 || Math.abs(v - 4 / 14) < 0.01 ? 1 : 0]);
        }],
      ]);

    case "rocket":
      return distributeParts(count, [
        [46, latheSampler((t) => { const y = -0.55 + t * 1.5; return [y > 0.1 ? 0.3 * Math.sqrt(clamp01(1 - ((y - 0.1) / 0.85) ** 2)) : 0.3 - (0.1 - y) * 0.1, y]; }, 26, 13)],
        [16, (i) => {
          const a = ((i % 4) / 4) * TAU + 0.4;
          const s = quasiRand();
          const u = quasiRand();
          const edge = quasiRand() < 0.5;
          const f = edge && quasiRand() < 0.5 ? 1 : s;
          const top = -0.15 - f * 0.5;
          const bot = -0.55 - f * 0.28;
          const rad = 0.25 + f * 0.34;
          const y = edge ? (quasiRand() < 0.5 ? top : bot) : top + (bot - top) * u;
          return [Math.cos(a) * rad, y, Math.sin(a) * rad, 0.5];
        }],
        [5, () => { const a = quasiRand() * TAU; const r = 0.1 + Math.floor(quasiRand() * 2) * 0.02; return [Math.cos(a) * r, 0.3 + Math.sin(a) * r, 0.285, 0.8, 1]; }],
        [24, () => { const d = quasiRand() ** 1.5; const a = quasiRand() * TAU; const r = (0.16 + d * 0.34) * Math.sqrt(quasiRand()); return [Math.cos(a) * r, -0.62 - d * 1.05, Math.sin(a) * r, 0.85 - d * 0.6, quasiRand() < 0.7 ? 1 : 0]; }],
        [8, () => [triRand() * 1.4, triRand() * 1.3, triRand() * 0.9, 0.3]],
      ]);

    case "cloud": {
      const puffs = [[-0.6, 0.12, 0, 0.4], [0, 0.36, 0, 0.56], [0.58, 0.16, 0, 0.46], [0.15, 0.08, 0.36, 0.4], [-0.25, 0.1, -0.36, 0.4], [0.25, 0.12, -0.34, 0.38], [-0.3, 0.1, 0.32, 0.36]];
      const floorY = -0.08;
      return distributeParts(count, [
        [62, () => {
          for (let attempt = 0; attempt < 60; attempt++) {
            const p = puffs[Math.floor(quasiRand() * puffs.length)];
            const s = sampleSphere(p, p[3]);
            if (!puffs.some((other) => other !== p && Math.hypot(s[0] - other[0], s[1] - other[1], s[2] - other[2]) < other[3] - 0.002)) {
              if (s[1] < floorY) s[1] = floorY;
              return [...s, 0.45];
            }
          }
          return [0, 0.9, 0, 0.4];
        }],
        [14, () => { const col = Math.floor(quasiRand() * 5); return [-0.6 + col * 0.3, floorY - (Math.floor(quasiRand() * 26) / 26) * 0.56, Math.sin(col * 2) * 0.2, 0.6, 1]; }],
        [24, () => {
          const col = Math.floor(quasiRand() * 5);
          const cx = -0.6 + col * 0.3;
          const cz = Math.sin(col * 2) * 0.2;
          const perm = [[0, 1, 2], [1, 0, 2], [2, 0, 1]][Math.floor(quasiRand() * 3)];
          const v = [0, 0, 0];
          v[perm[0]] = quasiRand() * 2 - 1;
          v[perm[1]] = quasiRand() < 0.5 ? -1 : 1;
          v[perm[2]] = quasiRand() < 0.5 ? -1 : 1;
          return [cx + v[0] * 0.11, -0.78 + v[1] * 0.13, cz + v[2] * 0.11, 0.6];
        }],
      ]);
    }

    case "arcade": {
      const sliceZ = (idx) => -3 + idx * 0.25;
      return distributeParts(count, [
        [66, () => { const idx = Math.floor(quasiRand() * 16); const p = sampleCapsule(quasiRand(), 1.16, -0.82, -0.05, 0.1, [0, 0.02, 0.075, 0.09][Math.floor(quasiRand() * 4)]); return [p[0], p[1] - 0.08, sliceZ(idx), 0.55, idx % 4 === 0]; }],
        [14, () => { const idx = Math.floor(quasiRand() * 16); const step = Math.floor(quasiRand() * 17); const a = quasiRand() * TAU; const p = sampleCapsule(0.5 + (step / 16 - 0.5) * 0.6 + Math.cos(a) * 0.008, 1.16, -0.82, -0.05, 0.1, 0.15 + Math.sin(a) * 0.035); return [p[0], p[1] - 0.08, sliceZ(idx), 0.5, idx % 4 === 0]; }],
        [20, () => quasiRand() < 0.5 ? [(Math.round((quasiRand() * 2 - 1) * 7) / 7) * 1.16, -0.9, -3 + quasiRand() * 4, 0.3] : [(quasiRand() * 2 - 1) * 1.16, -0.9, -3 + (Math.floor(quasiRand() * 32) / 32) * 4, 0.3]],
      ]);
    }

    case "atom": {
      const orbit = (ring, t, jitter) => {
        const a = t * TAU;
        const x = Math.cos(a) * (1 + jitter);
        const y = Math.sin(a) * (0.36 + jitter);
        const ca = Math.cos((ring * TAU) / 6);
        const sa = Math.sin((ring * TAU) / 6);
        return [x * ca - y * sa, x * sa + y * ca, Math.sin(a) * 0.5 * (ring - 1) + Math.cos(a) * 0.25 * (ring === 1 ? 1 : 0)];
      };
      return distributeParts(count, [
        [70, () => { const ring = Math.floor(quasiRand() * 3); return [...orbit(ring, quasiRand(), Math.floor(quasiRand() * 3) * 0.016 + triRand() * 0.006), 0.5]; }],
        [16, () => [...sampleSphere([0, 0, 0], 0.17), 0.6, 1]],
        [9, (i) => [...sampleSphere(orbit(i % 3, 0.13 + (i % 3) * 0.29, 0), 0.06), 0.7, 1]],
        [5, () => [triRand() * 1.7, triRand() * 1.2, triRand(), 0.3]],
      ]);
    }

    case "wave":
      return distributeParts(count, [
        [1, () => quasiRand() < 0.62 ? [(quasiRand() * 2 - 1) * 2.8, 0, -1.6 + (Math.floor(quasiRand() * 46) / 46) * 3.2, 0.4, 0] : [-2.8 + (Math.floor(quasiRand() * 90) / 90) * 5.6, 0, -1.6 + quasiRand() * 3.2, 0.3, quasiRand() < 0.03]],
      ]);

    case "orb":
      return distributeParts(count, [
        [82, (i, total) => { const p = sampleSphere([0, 0, 0], 1, (i + 0.5) / total, i * 0.6180339887); return [...p, 0.4, Math.abs(p[1] - p[0] * 0.5) < 0.035]; }],
        [18, () => { const a = quasiRand() * TAU; const r = 1.28 + Math.floor(quasiRand() * 5) * 0.035; return [Math.cos(a) * r, Math.sin(a) * r * 0.22, Math.sin(a) * r, 0.3]; }],
      ]);

    case "skyline":
      return distributeParts(count, [
        [46, () => {
          const ring = Math.floor(quasiRand() * 6);
          const hw = 1.49 + ring * 0.075;
          const hd = 0.28 + ring * 0.1;
          const w2 = 2 * hw;
          const d2 = 2 * hd;
          const t = quasiRand() * 2 * (w2 + d2);
          const pt = t < w2 ? [t - hw, -hd] : t < w2 + d2 ? [hw, t - w2 - hd] : t < 2 * w2 + d2 ? [hw - (t - w2 - d2), hd] : [-hw, hd - (t - 2 * w2 - d2)];
          return [pt[0], -0.24, pt[1], 0.55 - ring * 0.045, ring === 0];
        }],
        [14, () => {
          const idx = Math.floor(rand() * 365);
          const lvl = Number(levels[idx] || 0);
          return [(Math.floor(idx / 7) - 26) * SKYLINE_CONFIG.gap + triRand() * 0.02, -0.2 + SKYLINE_CONFIG.heights[lvl] + rand() ** 2 * 0.5 * (lvl ? 1 : 0), ((idx % 7) - 3) * SKYLINE_CONFIG.gap + triRand() * 0.02, 0.35, lvl > 2];
        }],
        [6, () => [triRand() * 2.4, rand() * 1.1 - 0.2, triRand() * 1.1, 0.3, rand() < 0.3]],
      ]);

    case "quotes": {
      const inQuote = (x, y) => {
        if (Math.hypot(x, y) < 0.3) return true;
        const a = Math.atan2(y - 0.02, x - 0.28);
        const r = Math.hypot(x - 0.28, y - 0.02);
        return a > 1.55 && a < Math.PI + 0.1 && r < 0.58 && r > 0.58 - (0.05 + ((a - 1.55) / 1.6) * 0.5);
      };
      const sampleQuote = () => {
        for (let attempt = 0; attempt < 200; attempt++) {
          const x = quasiRand() * 0.75 - 0.35;
          const y = quasiRand() * 0.95 - 0.33;
          if (inQuote(x, y)) return [x, y];
        }
        return [0, 0];
      };
      return distributeParts(count, [
        [94, (i) => {
          const side = i % 2;
          const [x, y] = sampleQuote();
          const edge = !inQuote(x + 0.02, y) || !inQuote(x - 0.02, y) || !inQuote(x, y + 0.02) || !inQuote(x, y - 0.02);
          const z = edge ? quasiRand() * 0.36 - 0.18 : quasiRand() < 0.5 ? 0.18 : -0.18;
          const q = edge ? 0 : 0.026;
          const snap = (v) => (q ? Math.round(v / q) * q : v);
          return [(snap(x) + (side ? 0.48 : -0.44)) * 1.25, (snap(y) - 0.13) * 1.25, z, edge ? 0.55 : 0.45, 0];
        }],
        [6, () => [triRand() * 2, triRand() * 1.2, triRand() * 0.8, 0.4, 1]],
      ]);
    }

    case "plane": {
      const nose = [1.05, 0.22, 0];
      const wingL = [-0.82, 0.42, 0.82];
      const wingR = [-0.82, 0.42, -0.82];
      const tail = [-0.62, 0.16, 0];
      const creaseL = [-0.7, 0.2, 0.16];
      const creaseR = [-0.7, 0.2, -0.16];
      const keel = [-0.6, -0.28, 0];
      const tri = (a, b, c, snap = 0) => () => {
        let u = quasiRand();
        let v = quasiRand();
        if (u + v > 1) { u = 1 - u; v = 1 - v; }
        if (snap) u = Math.round(u / snap) * snap;
        return [0, 1, 2].map((k) => a[k] + (b[k] - a[k]) * u + (c[k] - a[k]) * v);
      };
      const edge = (a, b) => () => [...lerp3(a, b, quasiRand()).map((v) => v + triRand() * 0.006), 0.85];
      return distributeParts(count, [
        [22, () => [...tri(nose, wingL, creaseL, 0.05)(), 0.4]],
        [22, () => [...tri(nose, wingR, creaseR, 0.05)(), 0.4]],
        [8, () => [...tri(nose, creaseL, keel, 0.08)(), 0.4]],
        [8, () => [...tri(nose, creaseR, keel, 0.08)(), 0.4]],
        ...[
          [nose, wingL], [nose, wingR], [nose, creaseL], [nose, creaseR],
          [nose, keel], [wingL, creaseL], [wingR, creaseR], [creaseL, keel], [creaseR, keel],
        ].map((seg) => [2.6, edge(...seg)]),
        [12, () => { const t = Math.floor(quasiRand() * 60) / 60; const a = t * 5.2; return [-0.75 - t * 1.25 + Math.sin(a) * 0.16, -0.1 - t * 0.4 + Math.sin(a * 1.1) * 0.3, Math.cos(a) * 0.2 * t, 0.8 - t * 0.3, 1]; }],
        [3, () => [triRand() * 1.9, triRand() * 1.2, triRand(), 0.3]],
      ]);
    }

    case "crane": {
      const segs = [];
      const addSeg = (a, b, weight = 1, acc = 0) =>
        segs.push([a, b, Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * weight, acc]);
      const step = 1.72 / 13;
      for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
        addSeg([-0.62 + sx * 0.075, -1, sz * 0.075], [-0.62 + sx * 0.075, 0.72, sz * 0.075], 1.7);
      }
      for (let i = 0; i < 13; i++) {
        const y = -1 + i * step;
        const s = i % 2 ? 1 : -1;
        for (const z of [-0.075, 0.075]) {
          addSeg([-0.62 - 0.075 * s, y, z], [-0.62 + 0.075 * s, y + step, z], 1);
          addSeg([-0.62 - 0.075, y, z], [-0.62 + 0.075, y, z], 0.8);
        }
        addSeg([-0.62 - 0.075, y, 0.075 * s], [-0.62 - 0.075, y + step, -0.075 * s], 0.8);
        addSeg([-0.62 + 0.075, y, -0.075 * s], [-0.62 + 0.075, y + step, 0.075 * s], 0.8);
      }
      const jibStart = -1.2;
      const jibEnd = 1.5;
      const jibSegs = 22;
      const jibStep = (jibEnd - jibStart) / jibSegs;
      for (const z of [-0.06, 0.06]) addSeg([jibStart, 0.8, z], [jibEnd, 0.8, z], 1.7);
      addSeg([-0.52, 0.92, 0], [jibEnd - 0.06, 0.87, 0], 1.6);
      for (let i = 0; i < jibSegs; i++) {
        const x0 = jibStart + i * jibStep;
        const x1 = x0 + jibStep;
        addSeg([x0, 0.8, i % 2 ? 0.06 : -0.06], [x1, 0.8, i % 2 ? -0.06 : 0.06], 0.8);
        if (x0 > -0.57) {
          for (const z of [-0.06, 0.06]) {
            const topY = 0.915 - (x0 - -0.62) * 0.02;
            addSeg([x0, 0.8, z], [x0 + jibStep / 2, topY, 0], 0.8);
            addSeg([x0 + jibStep / 2, topY, 0], [x1, 0.8, z], 0.8);
          }
        }
      }
      const apex = [-0.62, 1.17, 0];
      for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
        addSeg([-0.62 + sx * 0.075, 0.8, sz * 0.075], apex, 1.6);
      }
      addSeg(apex, [0.32, 0.9, 0], 1.3);
      addSeg(apex, [1.12, 0.88, 0], 1.3);
      addSeg(apex, [-1.12, 0.8, 0], 1.3);
      const addBox = (cx, cy, cz, w, h, d, weight = 1.3, acc = 0) => {
        const c = (sx, sy, sz) => [cx + (sx * w) / 2, cy + (sy * h) / 2, cz + (sz * d) / 2];
        for (const a of [-1, 1]) {
          for (const b of [-1, 1]) {
            addSeg(c(-1, a, b), c(1, a, b), weight, acc);
            addSeg(c(a, -1, b), c(a, 1, b), weight, acc);
            addSeg(c(a, b, -1), c(a, b, 1), weight, acc);
          }
        }
      };
      addBox(-0.46, 0.7, 0.04, 0.14, 0.17, 0.13, 1.6);
      addBox(-1.1, 0.7, 0, 0.17, 0.2, 0.12, 2.2);
      addBox(-0.62, -1, 0, 0.42, 0.07, 0.42, 1.8);
      const bx = 0.62;
      addBox(bx, -0.93, 0, 1.3, 0.14, 0.3, 1.6);
      [-0.45, 0, 0.45].forEach((dx) => addBox(bx + dx, -0.68, 0, 0.4, 0.32, 0.3, 1.6));
      addBox(bx - 0.36, -0.31, 0, 0.58, 0.36, 0.3, 1.6);
      const hx = 0.98;
      addSeg([hx, 0.8, 0], [hx, 0.27, 0], 1.4, 1);
      addSeg([hx, 0.27, 0], [hx - 0.3, 0.13, 0], 1.2, 1);
      addSeg([hx, 0.27, 0], [hx + 0.3, 0.13, 0], 1.2, 1);
      addBox(hx, -0.06, 0, 0.64, 0.38, 0.28, 2.4, 1);
      addSeg([hx - 0.32, 0.06, 0.14], [hx + 0.32, 0.06, 0.14], 2, 1);
      addSeg([hx - 0.24, -0.05, 0.14], [hx + 0.1, -0.05, 0.14], 2, 1);
      addSeg([hx - 0.24, -0.12, 0.14], [hx + 0.2, -0.12, 0.14], 2, 1);

      const total = segs.reduce((s, l) => s + l[2], 0);
      const cdf = [];
      let acc = 0;
      for (const s of segs) cdf.push((acc += s[2] / total));
      const sampleWire = () => {
        const u = quasiRand();
        let lo = 0;
        let hi = cdf.length - 1;
        while (lo < hi) {
          const mid = (lo + hi) >> 1;
          if (cdf[mid] < u) lo = mid + 1;
          else hi = mid;
        }
        const [a, b, , accent] = segs[lo];
        const t = quasiRand();
        const j = (Math.floor(quasiRand() * 2) - 0.5) * 0.009;
        return [a[0] + (b[0] - a[0]) * t + j - 0.3, a[1] + (b[1] - a[1]) * t + j, a[2] + (b[2] - a[2]) * t, 0.5, accent];
      };
      const gridFace = (cx, cy, w, h, step) => () => [
        cx - 0.3 - w / 2 + (Math.floor((quasiRand() * w) / step) + 0.5) * step,
        cy - h / 2 + (Math.floor((quasiRand() * h) / step) + 0.5) * step,
        0.15,
        0.36,
      ];
      return distributeParts(count, [
        [66, sampleWire],
        [4, gridFace(bx - 0.45, -0.68, 0.32, 0.24, 0.032)],
        [4, gridFace(bx, -0.68, 0.32, 0.24, 0.032)],
        [4, gridFace(bx + 0.45, -0.68, 0.32, 0.24, 0.032)],
        [4, gridFace(bx - 0.36, -0.31, 0.48, 0.27, 0.034)],
        [3, gridFace(bx, -0.93, 1.2, 0.06, 0.03)],
        [12, () => {
          const along = quasiRand() < 0.5;
          const u = Math.round((quasiRand() * 2 - 1) * 12) / 12;
          const v = quasiRand() * 2 - 1;
          return along ? [u * 1.75, -1.04, v * 0.8 - 0.15, 0.32] : [v * 1.75, -1.04, u * 0.8 - 0.15, 0.32];
        }],
        [5, () => [triRand() * 2.3, rand() * 2.3 - 0.95, triRand() * 1.3, 0.2 + rand() * 0.5, 0]],
      ]);
    }

    default:
      return distributeParts(count, [
        [1, () => [triRand(), triRand(), triRand(), 0.4, 0]],
      ]);
  }
}

export async function loadPortraitBinary(url = "/data/portrait.bin") {
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const buffer = await res.arrayBuffer();
    return new Int16Array(buffer);
  } catch {
    return null;
  }
}
