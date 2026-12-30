export const MAX_SECTIONS = 13;

export const PARTICLE_VERTEX_SHADER = `precision highp float;
attribute vec4 a, b;
attribute vec4 r;

uniform vec2 uRes;
uniform float uDpr, uP, uT, uD, uJ, uSize;
uniform mat3 uRa, uRb;
uniform vec4 uCa, uCb, uXa, uXb;
uniform vec4 uM;
uniform vec2 uScan;
uniform float uEy[${MAX_SECTIONS}];
uniform vec3 uInk[${MAX_SECTIONS}], uAcc[${MAX_SECTIONS}];

varying vec4 vC;
varying float vS;

vec3 form(vec4 q, vec4 X) {
  vec3 p = q.xyz / 8000.;
  if (X.x != 0.) p.z = mod(p.z + X.x + 3., 4.) - 3.;
  p.y += X.y * (sin(p.x * 2.1 + uT * .8) * .6 + sin(p.z * 2.7 + p.x * 1.3 - uT * .6) * .6);
  if (X.w < -1.5) {
    float ac = step(999., q.w);
    p.x += ac * (p.y - .8) * .075 * sin(uT * .95);
  } else if (X.w < 0. && p.z > 1.9) {
    p.z = mod(p.z - 2.2 + uT * .13, 1.7) - .9;
  }
  if (X.w > 0.) {
    float n = sin(p.x * 4. + uT * 2.1) * sin(p.y * 5. - uT * 1.7)
            + .6 * sin(p.z * 6. + uT * 2.9) * sin(p.x * 7. - uT * 1.3);
    p += p * n * X.w;
  }
  return p;
}

void main() {
  float k = clamp(uP * 1.7 - r.x * .7, 0., 1.);
  k = k * k * (3. - 2. * k);

  vec3 A = uRa * (form(a, uXa) * uCa.z);
  A.z += uCa.w;
  vec3 B = uRb * (form(b, uXb) * uCb.z);
  B.z += uCb.w;

  vec3 v = mix(A, B, k);
  vec2 c = mix(uCa.xy, uCb.xy, k);
  float w0 = sin(3.14159 * k);
  float amp = .11 * min(uRes.x, uM.w);

  v += w0 * amp * vec3(
    sin(r.y * 9. + v.y * .007 + uT * .5),
    cos(r.z * 9. + v.x * .006 + uT * .4),
    1.4 * sin(r.w * 12. + uT * .3)
  );
  v.xy += uJ * vec2(sin(uT * 1.1 + r.y * 60.), cos(uT * .9 + r.z * 60.));

  float near = smoothstep(uD * .94, uD * .55, v.z);
  float w = uD / (uD - min(v.z, uD * .95));
  vec2 s = c + vec2(v.x, -v.y) * w;

  vec2 d = s - uM.xy;
  float l = length(d);
  s += d / (l + 1.) * uM.z * smoothstep(150., 0., l) * (24. + 30. * r.y);

  float sa = mod(a.w, 1000.) / 100.;
  float sb = mod(b.w, 1000.) / 100.;
  float ta = step(999., a.w);
  float tb = step(999., b.w);
  float sn = mix(
    1. - smoothstep(.008, .034, abs(a.y / 8000. - uScan.x)),
    1. - smoothstep(.008, .034, abs(b.y / 8000. - uScan.y)),
    k
  );

  float sz = uSize * (1. + sn * .55) * mix(uXa.z * (.55 + sa), uXb.z * (.55 + sb), k) * w;
  float sc = mix(uCa.z, uCb.z, k);
  float fog = mix(.34, 1., smoothstep(-1.5 * sc, .15 * sc, v.z - mix(uCa.w, uCb.w, k)));

  vec3 ink = uInk[0], acc = uAcc[0];
  for (int i = 1; i < ${MAX_SECTIONS}; i++) {
    if (s.y >= uEy[i]) {
      ink = uInk[i];
      acc = uAcc[i];
    }
  }

  vC = vec4(mix(ink, acc, max(sn, mix(ta, tb, k))), near * fog / (1. + max(0., w - 1.6) * .5));
  sz = min(sz, 20.) * uDpr;
  vS = max(sz, 1.3);
  if (sz < 1.3) vC.a *= sz / 1.3;

  gl_PointSize = vS + 1.;
  gl_Position = near <= 0.
    ? vec4(2., 2., 2., 1.)
    : vec4(s.x / uRes.x * 2. - 1., 1. - s.y / uRes.y * 2., clamp(-v.z / 4000., -.99, .99), 1.);
}`;

export const PARTICLE_FRAGMENT_SHADER = `precision mediump float;
varying vec4 vC;
varying float vS;

void main() {
  float d = length(gl_PointCoord - .5) * (vS + 1.);
  float a = (1. - smoothstep(vS * .5 - .6, vS * .5 + .4, d)) * vC.a;
  if (a < .01) discard;
  gl_FragColor = vec4(vC.rgb * a, a);
}`;

export const BACKDROP_VERTEX_SHADER = `attribute vec2 p;
void main() {
  gl_Position = vec4(p, .999, 1.);
}`;

export const BACKDROP_FRAGMENT_SHADER = `precision highp float;
uniform vec2 uRes;
uniform float uDpr, uH;
uniform float uEy[${MAX_SECTIONS}];
uniform vec3 uGr[${MAX_SECTIONS}];

void main() {
  vec2 q = vec2(gl_FragCoord.x / uDpr, uRes.y - gl_FragCoord.y / uDpr);
  vec3 c = uGr[0];

  for (int i = 1; i < ${MAX_SECTIONS}; i++) {
    float e = uEy[i];
    if (q.y >= e) {
      c = uGr[i];
    } else if (q.y > e - uH) {
      vec2 g = vec2(q.x, q.y - e);
      float S = 15.;
      mat2 m = mat2(.7071, -.7071, .7071, .7071);
      vec2 z = m * g / S;
      vec2 f = fract(z) - .5;
      vec2 cc = ((z - f) * m) * S;
      float t = clamp(1. + cc.y / uH, 0., 1.);
      float rad = .76 * pow(t, 1.25);
      c = mix(c, uGr[i], 1. - smoothstep(rad - .05, rad + .05, length(f)));
      break;
    } else {
      break;
    }
  }

  gl_FragColor = vec4(c, 1.);
}`;

export function createShaderProgram(gl, vertexSource, fragmentSource) {
  const program = gl.createProgram();
  const stages = [
    [gl.VERTEX_SHADER, vertexSource],
    [gl.FRAGMENT_SHADER, fragmentSource],
  ];

  for (const [type, source] of stages) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      console.warn("WebGL shader compile warning:", gl.getShaderInfoLog(shader));
    }
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }

  gl.linkProgram(program);

  const uniforms = {};
  const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < count; i++) {
    const name = gl.getActiveUniform(program, i).name.replace("[0]", "");
    uniforms[name] = gl.getUniformLocation(program, name);
  }

  return {
    program,
    uniforms,
    attrib: (name) => gl.getAttribLocation(program, name),
  };
}
