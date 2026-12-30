export const SKYLINE_CONFIG = {
  gap: 0.0525,
  width: 0.0205,
  baseY: -0.2,
  heights: [0, 0.085, 0.19, 0.33, 0.5],
  colors: [
    [27, 37, 96],
    [115, 81, 26],
    [171, 120, 27],
    [227, 161, 36],
    [255, 220, 134],
  ],
};

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const smoothstep01 = (v) => {
  const t = clamp01(v);
  return t * t * (3 - 2 * t);
};

export function drawSkylineCanvas({
  canvas,
  ctx,
  levels,
  formState,
  rect,
  viewportHeight,
  isLive,
  cameraDistance,
}) {
  if (!ctx) return;
  if (isLive && (rect.y > viewportHeight || rect.y + rect.h < -40)) return;

  const pad = 90;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const targetWidth = Math.round((rect.w + pad * 2) * dpr);
  const targetHeight = Math.round((rect.h + pad * 2) * dpr);

  if (canvas.width !== targetWidth || canvas.height !== targetHeight) {
    canvas.width = targetWidth;
    canvas.height = targetHeight;
    canvas.style.cssText = `position:absolute;left:${-pad}px;top:${-pad}px;width:${rect.w + pad * 2}px;height:${rect.h + pad * 2}px`;
  }

  const R = formState.R;
  const scale = formState.c[2];
  const offsetX = pad - rect.x;
  const offsetY = pad - rect.y;
  const reveal = isLive
    ? clamp01((viewportHeight * 0.95 - rect.y) / (viewportHeight * 0.75))
    : 1;

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, rect.w + pad * 2, rect.h + pad * 2);

  const project = (x, y, z) => {
    const vx = (R[0] * x + R[3] * y + R[6] * z) * scale;
    const vy = (R[1] * x + R[4] * y + R[7] * z) * scale;
    const vz = (R[2] * x + R[5] * y + R[8] * z) * scale;
    const perspective = cameraDistance / (cameraDistance - vz);
    return [
      formState.c[0] + offsetX + vx * perspective,
      formState.c[1] + offsetY - vy * perspective,
    ];
  };

  const drawFace = (pts, rgb, shade) => {
    let area = 0;
    for (let i = 0; i < 4; i++) {
      const a = pts[i];
      const b = pts[(i + 1) % 4];
      area += a[0] * b[1] - b[0] * a[1];
    }
    if (area <= 0) return;

    const color = `rgb(${rgb.map((v) => Math.round(v * shade)).join()})`;
    ctx.fillStyle = color;
    ctx.strokeStyle = color;
    ctx.lineWidth = 0.5;
    ctx.beginPath();
    pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  };

  const drawBar = (cx, cz, hw, hd, y0, y1, rgb) => {
    const corners = [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ].map(([sx, sz]) => [
      project(cx + sx * hw, y0, cz + sz * hd),
      project(cx + sx * hw, y1, cz + sz * hd),
    ]);

    if (y1 > y0) {
      [
        [3, 2, 0.74],
        [2, 1, 0.56],
        [1, 0, 0.5],
        [0, 3, 0.62],
      ].forEach(([a, b, shade]) => {
        drawFace(
          [corners[a][1], corners[b][1], corners[b][0], corners[a][0]],
          rgb,
          shade
        );
      });
    }

    drawFace(
      [corners[0][1], corners[1][1], corners[2][1], corners[3][1]],
      rgb,
      1
    );
  };

  // Base platform
  drawBar(
    0,
    0,
    1.435,
    0.235,
    SKYLINE_CONFIG.baseY - 0.055,
    SKYLINE_CONFIG.baseY - 0.002,
    [10, 17, 69]
  );

  const cells = [...levels].map((ch, idx) => {
    const x = (Math.floor(idx / 7) - 26) * SKYLINE_CONFIG.gap;
    const z = ((idx % 7) - 3) * SKYLINE_CONFIG.gap;
    const depth = R[2] * x + R[8] * z;
    return [Number(ch) || 0, x, z, depth, Math.floor(idx / 7)];
  });

  // Ground tiles
  cells.forEach(([, x, z]) => {
    drawBar(
      x,
      z,
      SKYLINE_CONFIG.width,
      SKYLINE_CONFIG.width,
      SKYLINE_CONFIG.baseY,
      SKYLINE_CONFIG.baseY,
      SKYLINE_CONFIG.colors[0]
    );
  });

  // Elevated contribution bars sorted back-to-front
  cells
    .filter((cell) => cell[0] > 0)
    .sort((a, b) => a[3] - b[3])
    .forEach(([level, x, z, , weekCol]) => {
      const progress = smoothstep01(reveal * 2 - weekCol / 53);
      if (progress > 0.01) {
        drawBar(
          x,
          z,
          SKYLINE_CONFIG.width,
          SKYLINE_CONFIG.width,
          SKYLINE_CONFIG.baseY,
          SKYLINE_CONFIG.baseY + SKYLINE_CONFIG.heights[level] * progress,
          SKYLINE_CONFIG.colors[level]
        );
      }
    });
}
