// Semi-realistic atmospheric pixel-art renderer (100% original procedural engine).
// Features:
// - Natural 4-season progression starting from Summer: Panas -> Gugur -> Dingin -> Semi
// - Distinct signature lighting per season (sun elevation, ray clarity, water/grass light pools, dust motes)
// - Old lakeside tree grounded naturally INTO the soil/grass contour (roots buried organically beneath turf)
// - Small wooden swing hanging from the main bough, rocking gently in dappled light
// - Calm perspective lake with horizontal shimmer, canopy mirror, sun glitter & leaping fish with ripples
// - Responsive desktop & portrait-mobile framing, 4x4 Bayer dithering & multi-pass HDR bloom

const PostcardScene = (() => {
  const BAYER4 = new Float32Array([
     0 / 16 - 0.5,  8 / 16 - 0.5,  2 / 16 - 0.5, 10 / 16 - 0.5,
    12 / 16 - 0.5,  4 / 16 - 0.5, 14 / 16 - 0.5,  6 / 16 - 0.5,
     3 / 16 - 0.5, 11 / 16 - 0.5,  1 / 16 - 0.5,  9 / 16 - 0.5,
    15 / 16 - 0.5,  7 / 16 - 0.5, 13 / 16 - 0.5,  5 / 16 - 0.5
  ]);

  // Distinct signature lighting & color palettes for each season!
  // Order: 0 = Summer (Panas), 1 = Autumn (Gugur), 2 = Winter (Dingin), 3 = Spring (Semi)
  const PALETTES = [
    // 0: SUMMER — Brilliant warm golden-white high sunbeams, vivid lime-gold leaf rims, deep emerald shade
    {
      sunPos: [0.15, 0.10],
      skyTop: [0.12, 0.44, 0.72],
      skyMid: [0.38, 0.75, 0.84],
      skyHor: [0.98, 0.96, 0.76],
      sunCol: [1.00, 0.98, 0.82],
      rayCol: [1.00, 0.95, 0.58],
      rayStrength: 0.62,
      mistCol: [0.85, 0.95, 0.88],
      mistAmt: 0.06,
      hillFar: [0.25, 0.50, 0.52],
      hillNear: [0.11, 0.31, 0.27],
      waterDeep: [0.04, 0.18, 0.23],
      waterShallow: [0.10, 0.39, 0.36],
      glint: [1.00, 0.98, 0.80],
      grassDark: [0.05, 0.15, 0.06],
      grassMid: [0.17, 0.44, 0.12],
      grassLit: [0.68, 0.88, 0.24],
      leafShadow: [0.03, 0.11, 0.05],
      leafMid: [0.12, 0.38, 0.11],
      leafBright: [0.46, 0.76, 0.18],
      leafRim: [0.96, 1.00, 0.42],
      barkDark: [0.07, 0.06, 0.05],
      barkLit: [0.38, 0.27, 0.18],
      shadowTint: [0.03, 0.09, 0.15],
      saturation: 1.22,
      exposure: 1.10
    },
    // 1: AUTUMN — Dramatic low golden-hour sunset! Rich amber-copper backlight & plum-indigo shadows
    {
      sunPos: [0.13, 0.24],
      skyTop: [0.18, 0.16, 0.34],
      skyMid: [0.62, 0.38, 0.42],
      skyHor: [1.00, 0.68, 0.34],
      sunCol: [1.00, 0.78, 0.42],
      rayCol: [1.00, 0.66, 0.28],
      rayStrength: 0.68,
      mistCol: [1.00, 0.74, 0.48],
      mistAmt: 0.18,
      hillFar: [0.40, 0.27, 0.36],
      hillNear: [0.25, 0.15, 0.21],
      waterDeep: [0.08, 0.09, 0.19],
      waterShallow: [0.26, 0.17, 0.20],
      glint: [1.00, 0.78, 0.44],
      grassDark: [0.11, 0.07, 0.05],
      grassMid: [0.40, 0.24, 0.09],
      grassLit: [0.88, 0.56, 0.16],
      leafShadow: [0.20, 0.025, 0.05],
      leafMid: [0.65, 0.055, 0.07],
      leafBright: [0.96, 0.16, 0.09],
      leafRim: [1.00, 0.43, 0.20],
      barkDark: [0.08, 0.05, 0.06],
      barkLit: [0.42, 0.24, 0.15],
      shadowTint: [0.09, 0.05, 0.16],
      saturation: 1.24,
      exposure: 1.07
    },
    // 2: WINTER — Crisp icy-blue & silver moonlight/frost glow! Deep cobalt twilight & sparkling snow
    {
      sunPos: [0.17, 0.15],
      skyTop: [0.11, 0.19, 0.36],
      skyMid: [0.30, 0.44, 0.64],
      skyHor: [0.72, 0.84, 0.96],
      sunCol: [0.90, 0.96, 1.00],
      rayCol: [0.68, 0.86, 1.00],
      rayStrength: 0.44,
      mistCol: [0.76, 0.88, 1.00],
      mistAmt: 0.22,
      hillFar: [0.30, 0.41, 0.58],
      hillNear: [0.16, 0.24, 0.38],
      waterDeep: [0.04, 0.09, 0.19],
      waterShallow: [0.10, 0.21, 0.34],
      glint: [0.86, 0.95, 1.00],
      grassDark: [0.26, 0.36, 0.54],
      grassMid: [0.58, 0.70, 0.86],
      grassLit: [0.93, 0.97, 1.00],
      leafShadow: [0.16, 0.22, 0.32],
      leafMid: [0.36, 0.45, 0.58],
      leafBright: [0.70, 0.80, 0.92],
      leafRim: [0.95, 0.99, 1.00],
      barkDark: [0.05, 0.06, 0.09],
      barkLit: [0.22, 0.23, 0.28],
      shadowTint: [0.04, 0.09, 0.22],
      saturation: 0.96,
      exposure: 1.02
    },
    // 3: SPRING — Fresh rosy-peach & pearlescent morning sunlight! Dewy lake mist & glowing sakura
    {
      sunPos: [0.16, 0.16],
      skyTop: [0.24, 0.56, 0.80],
      skyMid: [0.58, 0.81, 0.88],
      skyHor: [1.00, 0.91, 0.86],
      sunCol: [1.00, 0.96, 0.90],
      rayCol: [1.00, 0.88, 0.82],
      rayStrength: 0.54,
      mistCol: [1.00, 0.92, 0.92],
      mistAmt: 0.20,
      hillFar: [0.38, 0.58, 0.59],
      hillNear: [0.20, 0.42, 0.37],
      waterDeep: [0.07, 0.25, 0.31],
      waterShallow: [0.18, 0.46, 0.47],
      glint: [1.00, 0.96, 0.90],
      grassDark: [0.08, 0.22, 0.09],
      grassMid: [0.26, 0.54, 0.18],
      grassLit: [0.68, 0.88, 0.34],
      leafShadow: [0.24, 0.12, 0.18],
      leafMid: [0.72, 0.38, 0.50],
      leafBright: [0.98, 0.70, 0.80],
      leafRim: [1.00, 0.94, 0.97],
      barkDark: [0.08, 0.06, 0.08],
      barkLit: [0.36, 0.27, 0.23],
      shadowTint: [0.06, 0.11, 0.19],
      saturation: 1.16,
      exposure: 1.08
    }
  ];

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function smoothstep(e0, e1, x) {
    const t = clamp((x - e0) / (e1 - e0), 0, 1);
    return t * t * (3 - 2 * t);
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function lerp3(a, b, t) {
    return [
      a[0] + (b[0] - a[0]) * t,
      a[1] + (b[1] - a[1]) * t,
      a[2] + (b[2] - a[2]) * t
    ];
  }

  function hash2(ix, iy) {
    let h = Math.imul(ix, 374761393) + Math.imul(iy, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  function valueNoise(x, y) {
    const ix = Math.floor(x), iy = Math.floor(y);
    const fx = x - ix, fy = y - iy;
    const ux = fx * fx * (3 - 2 * fx);
    const uy = fy * fy * (3 - 2 * fy);
    const a = hash2(ix, iy);
    const b = hash2(ix + 1, iy);
    const c = hash2(ix, iy + 1);
    const d = hash2(ix + 1, iy + 1);
    return a + (b - a) * ux + (c - a + (a - b - c + d) * ux) * uy;
  }

  function fbm(x, y, octaves = 4) {
    let sum = 0, amp = 0.5, freq = 1, norm = 0;
    for (let i = 0; i < octaves; i++) {
      sum += amp * valueNoise(x * freq, y * freq);
      norm += amp;
      amp *= 0.5;
      freq *= 2.03;
    }
    return sum / norm;
  }

  let W = 0, H = 0, horizonY = 0;
  let pixelCanvas = null, pixelCtx = null, imageData = null, pixelU32 = null;
  let bloomCanvas = null, bloomCtx = null, bloomData = null, bloomU32 = null;
  let hazeCanvas = null, hazeCtx = null;
  let gridCanvas = null, gridW = 0, gridH = 0;

  let shoreLine = null;
  let trunkBuryLine = null; // Organic soil/grass contour where trunk roots disappear INTO the ground!
  let farHillTop = null;
  let nearPineTop = null;
  let woodMask = null;      // 0 = none, 1 = solid trunk/bough, 2 = fine winter twig
  let woodShade = null;
  let woodGroundAO = null;  // Soft ambient occlusion right where bark enters the soil
  let woodTopSnow = null;
  let canopyBase = null;
  let canopySun = null;
  let canopyVar = null;
  let reflCanopy = null;
  let waterNoise = null;
  let grassTex = null;
  let flowerSeed = null;
  let rayCanopyGap = null;  // Crisp light-gap transmittance through canopy for vivid sunbeams!

  let swingAnchorL = { x: 0, y: 0 };
  let swingAnchorR = { x: 0, y: 0 };
  let swingRopeLen = 0;

  let drops = [];
  let snowflakes = [];
  let fireflies = [];
  let lightMotes = [];      // Floating dust/pollen motes that sparkle inside sunbeams!
  let ripples = [];
  let splashes = [];
  let fishes = [];
  let nextFishTimer = 1.0;
  let lastOarStrokeIdx = -1;
  let onFishSplash = null;

  // --- SUB-PIXEL SMOOTH HUMAN & PROP RENDERING PRIMITIVES (ANTI-ALIASED + SUN-RIM SHADED) ---

  // Blend a linear-space color smoothly into pixelU32 & bloomU32 with sub-pixel coverage!
  function blendSmoothPixel(ix, iy, r, g, b, alpha, pal) {
    if (ix < 0 || ix >= W || iy < 0 || iy >= H || alpha <= 0.01) return;
    const idx = iy * W + ix;

    let sr = r * pal.exposure, sg = g * pal.exposure, sb = b * pal.exposure;
    const lum = sr * 0.2126 + sg * 0.7152 + sb * 0.0722;
    const sat = 1.0 + (pal.saturation - 1.0) / (1 + lum * 0.52);
    sr = lum + (sr - lum) * sat;
    sg = lum + (sg - lum) * sat;
    sb = lum + (sb - lum) * sat;

    sr = (sr * (1 + sr * 0.24)) / (1 + sr * 0.78);
    sg = (sg * (1 + sg * 0.24)) / (1 + sg * 0.78);
    sb = (sb * (1 + sb * 0.24)) / (1 + sb * 0.78);

    const a = alpha > 1 ? 1 : alpha;
    const existing = pixelU32[idx];
    const er = (existing & 255) / 255;
    const eg = ((existing >>> 8) & 255) / 255;
    const eb = ((existing >>> 16) & 255) / 255;

    const nr = clamp(er + (sr - er) * a, 0, 1);
    const ng = clamp(eg + (sg - eg) * a, 0, 1);
    const nb = clamp(eb + (sb - eb) * a, 0, 1);

    pixelU32[idx] =
      (255 << 24) |
      (((nb * 255 + 0.5) | 0) << 16) |
      (((ng * 255 + 0.5) | 0) << 8) |
      ((nr * 255 + 0.5) | 0);

    const postLum = sr * 0.299 + sg * 0.587 + sb * 0.114;
    if (postLum > 0.62 && a > 0.25) {
      const glow = clamp((postLum - 0.62) * 1.85 * a, 0, 1);
      const prevB = bloomU32[idx];
      const br = Math.max(prevB & 255, clamp((sr * glow * 255) | 0, 0, 255));
      const bg = Math.max((prevB >>> 8) & 255, clamp((sg * glow * 255) | 0, 0, 255));
      const bb = Math.max((prevB >>> 16) & 255, clamp((sb * glow * 255) | 0, 0, 255));
      bloomU32[idx] = (255 << 24) | (bb << 16) | (bg << 8) | br;
    }
  }

  // Sub-pixel tapered capsule with automatic 3D cylindrical seasonal sun-rim shading!
  function drawSmoothLimb(x0, y0, x1, y1, r0, r1, col, alpha, pal, rimBoost = 0.28) {
    if (alpha <= 0.01) return;
    const maxR = Math.max(r0, r1) + 1.2;
    const minX = Math.max(0, Math.floor(Math.min(x0, x1) - maxR));
    const maxX = Math.min(W - 1, Math.ceil(Math.max(x0, x1) + maxR));
    const minY = Math.max(0, Math.floor(Math.min(y0, y1) - maxR));
    const maxY = Math.min(H - 1, Math.ceil(Math.max(y0, y1) + maxR));

    const dx = x1 - x0, dy = y1 - y0;
    const len2 = dx * dx + dy * dy;
    const rayR = pal.rayCol[0], rayG = pal.rayCol[1], rayB = pal.rayCol[2];
    const shR = pal.shadowTint[0], shG = pal.shadowTint[1], shB = pal.shadowTint[2];

    for (let py = minY; py <= maxY; py++) {
      for (let px = minX; px <= maxX; px++) {
        let t = 0;
        if (len2 > 0.0001) {
          t = clamp(((px - x0) * dx + (py - y0) * dy) / len2, 0, 1);
        }
        const cx = x0 + dx * t;
        const cy = y0 + dy * t;
        const ox = px - cx, oy = py - cy;
        const d = Math.hypot(ox, oy);
        const rad = r0 + (r1 - r0) * t;
        const cov = clamp((rad + 0.48 - d) / 0.82, 0, 1);
        if (cov <= 0.01) continue;

        // Cylindrical normal dotted with upper-left sun (-0.76, -0.65)
        const invR = 1 / Math.max(0.5, rad);
        const sunDot = (-ox * 0.76 - oy * 0.65) * invR;
        let cr = col[0], cg = col[1], cb = col[2];
        if (sunDot > 0) {
          const rim = clamp(sunDot * rimBoost, 0, 0.65);
          cr += (rayR - cr) * rim;
          cg += (rayG - cg) * rim;
          cb += (rayB - cb) * rim;
        } else {
          const shade = clamp(-sunDot * 0.38, 0, 0.48);
          cr += (shR - cr) * shade;
          cg += (shG - cg) * shade;
          cb += (shB - cb) * shade;
        }
        blendSmoothPixel(px, py, cr, cg, cb, cov * alpha, pal);
      }
    }
  }

  // Sub-pixel smooth shaded ellipse (heads, hats, parasols, lantern globe, steam puffs)
  function drawSmoothDisc(cx, cy, rx, ry, col, alpha, pal, rimBoost = 0.30) {
    if (alpha <= 0.01) return;
    const minX = Math.max(0, Math.floor(cx - rx - 1));
    const maxX = Math.min(W - 1, Math.ceil(cx + rx + 1));
    const minY = Math.max(0, Math.floor(cy - ry - 1));
    const maxY = Math.min(H - 1, Math.ceil(cy + ry + 1));
    const rayR = pal.rayCol[0], rayG = pal.rayCol[1], rayB = pal.rayCol[2];

    for (let py = minY; py <= maxY; py++) {
      for (let px = minX; px <= maxX; px++) {
        const nx = (px - cx) / Math.max(0.4, rx);
        const ny = (py - cy) / Math.max(0.4, ry);
        const d = Math.hypot(nx, ny);
        const cov = clamp((1.0 + 0.45 / Math.max(1, rx) - d) * Math.max(1.4, rx), 0, 1);
        if (cov <= 0.01) continue;
        const sunDot = clamp(-nx * 0.72 - ny * 0.68, -1, 1);
        let cr = col[0], cg = col[1], cb = col[2];
        if (sunDot > 0) {
          const rim = sunDot * rimBoost;
          cr += (rayR - cr) * rim;
          cg += (rayG - cg) * rim;
          cb += (rayB - cb) * rim;
        } else {
          const sh = -sunDot * 0.28;
          cr *= 1 - sh; cg *= 1 - sh; cb *= 1 - sh;
        }
        blendSmoothPixel(px, py, cr, cg, cb, cov * alpha, pal);
      }
    }
  }

  // Real warm point-light illumination on snow/ground/coats (for Winter Lantern!)
  function addWarmPointLight(lx, ly, radius, lr, lg, lb, strength) {
    if (strength <= 0.01) return;
    const minX = Math.max(0, Math.floor(lx - radius));
    const maxX = Math.min(W - 1, Math.ceil(lx + radius));
    const minY = Math.max(0, Math.floor(ly - radius));
    const maxY = Math.min(H - 1, Math.ceil(ly + radius));
    const invR = 1 / radius;

    for (let py = minY; py <= maxY; py++) {
      for (let px = minX; px <= maxX; px++) {
        const d = Math.hypot(px - lx, py - ly) * invR;
        if (d >= 1) continue;
        const falloff = (1 - d) * (1 - d) * strength;
        const idx = py * W + px;
        const ex = pixelU32[idx];
        const nr = clamp((ex & 255) / 255 + lr * falloff, 0, 1);
        const ng = clamp(((ex >>> 8) & 255) / 255 + lg * falloff, 0, 1);
        const nb = clamp(((ex >>> 16) & 255) / 255 + lb * falloff, 0, 1);
        pixelU32[idx] =
          (255 << 24) |
          (((nb * 255 + 0.5) | 0) << 16) |
          (((ng * 255 + 0.5) | 0) << 8) |
          ((nr * 255 + 0.5) | 0);

        if (d < 0.45) {
          const glow = (1 - d / 0.45) * falloff * 0.85;
          const prevB = bloomU32[idx];
          const br = Math.max(prevB & 255, clamp((lr * glow * 255) | 0, 0, 255));
          const bg = Math.max((prevB >>> 8) & 255, clamp((lg * glow * 255) | 0, 0, 255));
          const bb = Math.max((prevB >>> 16) & 255, clamp((lb * glow * 255) | 0, 0, 255));
          bloomU32[idx] = (255 << 24) | (bb << 16) | (bg << 8) | br;
        }
      }
    }
  }

  // Exact 2-bone Inverse Kinematics for silky-smooth knee/ankle human walking!
  function solveTwoBoneIK(hx, hy, fx, fy, len1, len2, kneeDir) {
    const dx = fx - hx, dy = fy - hy;
    const dist = clamp(Math.hypot(dx, dy), 0.001, len1 + len2 - 0.02);
    const cosA = clamp((len1 * len1 + dist * dist - len2 * len2) / (2 * len1 * dist), -1, 1);
    const baseAngle = Math.atan2(dy, dx);
    const kneeAngle = baseAngle - kneeDir * Math.acos(cosA);
    return [hx + Math.cos(kneeAngle) * len1, hy + Math.sin(kneeAngle) * len1];
  }

  // Smooth articulated human walker with 2-bone IK legs, natural stride bob, coat/dress & optional props
  function drawArticulatedWalker(opts, pal) {
    const {
      x, groundY, scale = 1, dir = 1, walkPhase = 0, walkAmount = 1,
      coatCol, legCol, skinCol = [0.90, 0.72, 0.58], hairCol = [0.20, 0.14, 0.12],
      hatCol = null, scarfCol = null, dress = false, parasolCol = null,
      reachUp = 0, lantern = false, time = 0, alpha = 1
    } = opts;

    if (alpha <= 0.02) return null;

    const thighL = 4.4 * scale;
    const calfL = 4.4 * scale;
    const strideLen = 3.6 * scale * walkAmount;
    const liftH = 1.9 * scale * walkAmount;
    const bob = Math.abs(Math.sin(walkPhase)) * 0.65 * scale * walkAmount;

    const hipX = x;
    const hipY = groundY - (thighL + calfL - 0.5 * scale) - bob;
    const shoulderX = hipX + dir * 0.45 * scale * walkAmount;
    const shoulderY = hipY - 6.6 * scale;
    const headX = shoulderX + dir * (0.3 + reachUp * 0.4) * scale;
    const headY = shoulderY - 2.6 * scale;

    // Soft ground contact shadow
    drawSmoothDisc(x, groundY + 0.4, 3.8 * scale, 1.0 * scale, [0.03, 0.05, 0.07], 0.30 * alpha, pal, 0);

    // Back & front legs via 2-bone IK
    for (let legIdx = 0; legIdx < 2; legIdx++) {
      const ph = walkPhase + legIdx * Math.PI;
      const swing = Math.sin(ph);
      const lift = Math.max(0, Math.cos(ph));
      const fx = hipX + dir * swing * strideLen;
      const fy = groundY - lift * liftH;
      const [kx, ky] = solveTwoBoneIK(hipX, hipY, fx, fy, thighL, calfL, dir);
      const shadeMul = legIdx === 0 ? 0.78 : 1.0;
      const lc = [legCol[0] * shadeMul, legCol[1] * shadeMul, legCol[2] * shadeMul];
      drawSmoothLimb(hipX, hipY, kx, ky, 1.15 * scale, 0.95 * scale, lc, alpha, pal);
      drawSmoothLimb(kx, ky, fx, fy, 0.95 * scale, 0.80 * scale, lc, alpha, pal);
      // Boot / shoe
      drawSmoothLimb(fx, fy, fx + dir * 1.3 * scale, fy, 0.85 * scale, 0.70 * scale, [0.16, 0.12, 0.11], alpha, pal);
    }

    // Back arm swing
    const armSwing = Math.sin(walkPhase) * 2.4 * scale * walkAmount;
    drawSmoothLimb(
      shoulderX, shoulderY + 0.8 * scale,
      shoulderX - dir * armSwing, shoulderY + 4.8 * scale,
      0.95 * scale, 0.75 * scale,
      [coatCol[0] * 0.82, coatCol[1] * 0.82, coatCol[2] * 0.82], alpha, pal
    );

    // Torso / Coat or Flowing Spring Dress
    if (dress) {
      const hemSway = Math.sin(walkPhase) * 1.1 * scale * walkAmount - dir * 0.6 * scale;
      drawSmoothLimb(shoulderX, shoulderY + 0.5 * scale, hipX + hemSway * 0.4, hipY + 3.8 * scale, 1.7 * scale, 3.3 * scale, coatCol, alpha, pal, 0.34);
    } else {
      drawSmoothLimb(shoulderX, shoulderY + 0.5 * scale, hipX, hipY + 1.4 * scale, 1.9 * scale, 2.2 * scale, coatCol, alpha, pal, 0.30);
    }

    // Neck, Head & Hair
    drawSmoothDisc(headX, headY, 2.05 * scale, 2.15 * scale, skinCol, alpha, pal, 0.25);
    // Hair back & crown with gentle breeze sway
    const hairSway = Math.sin(time * 2.4 + x * 0.1) * 0.6 * scale;
    drawSmoothDisc(headX - dir * 0.45 * scale, headY - 0.4 * scale, 2.15 * scale, 2.1 * scale, hairCol, alpha, pal, 0.22);
    if (dress) {
      drawSmoothLimb(headX - dir * 1.1 * scale, headY + 0.5 * scale, headX - dir * (2.2 * scale) + hairSway, headY + 3.6 * scale, 1.1 * scale, 0.6 * scale, hairCol, alpha, pal);
    }

    // Optional Knit Beanie / Hat
    if (hatCol) {
      drawSmoothDisc(headX, headY - 1.2 * scale, 2.2 * scale, 1.3 * scale, hatCol, alpha, pal, 0.32);
      drawSmoothDisc(headX - dir * 0.2 * scale, headY - 2.4 * scale, 0.75 * scale, 0.75 * scale, [0.95, 0.93, 0.88], alpha, pal);
    }

    // Optional Trailing Scarf
    if (scarfCol) {
      const sfWave = Math.sin(time * 3.1 + x * 0.2) * 1.1 * scale;
      drawSmoothLimb(shoulderX, shoulderY + 0.4 * scale, shoulderX - dir * 4.2 * scale, shoulderY + 1.8 * scale + sfWave, 0.95 * scale, 0.65 * scale, scarfCol, alpha, pal);
    }

    // Front Arm (walking swing, holding parasol, reaching toward petals, or carrying warm lantern!)
    let handX = shoulderX + dir * armSwing;
    let handY = shoulderY + 4.8 * scale;

    if (parasolCol) {
      const twirl = Math.sin(time * 1.7) * 0.5 * scale;
      handX = shoulderX + dir * 2.2 * scale;
      handY = shoulderY + 2.4 * scale;
      // Parasol handle & sunlit canopy dome overhead
      const topX = headX - dir * 1.4 * scale + twirl * 0.3;
      const topY = headY - 6.8 * scale;
      drawSmoothLimb(handX, handY, topX, topY, 0.42 * scale, 0.42 * scale, [0.42, 0.30, 0.22], alpha, pal);
      drawSmoothLimb(topX - 6.2 * scale, topY + 1.6 * scale, topX + 6.2 * scale, topY + 0.9 * scale, 1.1 * scale, 1.1 * scale, parasolCol, alpha, pal, 0.45);
      drawSmoothDisc(topX, topY + 0.4 * scale, 5.8 * scale, 1.8 * scale, parasolCol, alpha, pal, 0.48);
    } else if (lantern) {
      handX = shoulderX + dir * 3.4 * scale;
      handY = shoulderY + 2.6 * scale;
    }

    if (reachUp > 0.02) {
      // Second arm gently reaching up toward falling cherry blossom petals!
      const rx = shoulderX + dir * (3.8 * scale * reachUp);
      const ry = shoulderY - (2.6 * scale * reachUp);
      drawSmoothLimb(shoulderX, shoulderY + 0.8 * scale, rx, ry, 0.85 * scale, 0.65 * scale, skinCol, alpha * reachUp, pal);
    }

    drawSmoothLimb(shoulderX, shoulderY + 0.8 * scale, handX, handY, 1.0 * scale, 0.78 * scale, coatCol, alpha, pal);
    drawSmoothDisc(handX, handY, 0.7 * scale, 0.7 * scale, skinCol, alpha, pal);

    return { handX, handY, headX, headY };
  }

  // Draw weathered wooden rowboat on the lake + rippled mirror reflection underneath
  function drawWoodenBoat(bx, by, scale, pitch, alpha, pal) {
    const halfL = 12.5 * scale;
    const leftX = bx - halfL, rightX = bx + halfL;
    const leftY = by - pitch * 1.5, rightY = by + pitch * 1.5;

    // Soft rippled water reflection under the hull
    drawSmoothLimb(leftX + 1, by + 2.2 * scale, rightX - 1, by + 2.2 * scale, 1.2 * scale, 1.2 * scale, [0.12, 0.16, 0.18], 0.36 * alpha, pal, 0);

    // Curved wooden hull & sunlit gunwale
    drawSmoothLimb(leftX + 2 * scale, by + 0.8 * scale, rightX - 2 * scale, by + 0.8 * scale, 1.5 * scale, 1.5 * scale, [0.22, 0.14, 0.09], alpha, pal, 0.22);
    drawSmoothLimb(leftX, leftY - 0.8 * scale, rightX, rightY - 0.8 * scale, 1.1 * scale, 1.1 * scale, [0.48, 0.31, 0.19], alpha, pal, 0.38);
  }

  // --- FOUR SEASONAL HUMAN STORY VIGNETTES ---

  // 1. SUMMER: Angler relaxing in a drifting wooden boat on the lake (child on swing drawn with swing!)
  function renderSummerBoatAngler(time, weight, pal) {
    const alpha = smoothstep(0.06, 0.28, weight);
    if (alpha <= 0.01) return;

    const bx = W * 0.24 + Math.sin(time * 0.26) * (W * 0.035);
    const shoreAtBoat = shoreLine[clamp(Math.round(bx), 0, W - 1)];
    const by = horizonY + (shoreAtBoat - horizonY) * 0.48 + Math.sin(time * 1.8) * 0.65;
    const pitch = Math.cos(time * 1.8) * 0.35;
    const sc = clamp((by - horizonY) / (H * 0.34), 0.60, 0.88);

    drawWoodenBoat(bx, by, sc, pitch, alpha, pal);

    // Seated angler in straw sun-hat leaning peacefully
    const lean = Math.sin(time * 0.7) * 0.4 * sc;
    const hipX = bx - 2.2 * sc, hipY = by - 1.2 * sc;
    const shX = hipX - 0.6 * sc + lean, shY = hipY - 5.2 * sc;
    const hdX = shX + 0.4 * sc, hdY = shY - 2.2 * sc;

    drawSmoothLimb(hipX, hipY, shX, shY, 1.7 * sc, 1.5 * sc, [0.24, 0.50, 0.56], alpha, pal, 0.35);
    drawSmoothDisc(hdX, hdY, 1.8 * sc, 1.8 * sc, [0.88, 0.70, 0.55], alpha, pal);
    // Wide sunlit straw hat!
    drawSmoothLimb(hdX - 3.4 * sc, hdY - 0.8 * sc, hdX + 3.4 * sc, hdY - 1.0 * sc, 0.7 * sc, 0.7 * sc, [0.92, 0.78, 0.44], alpha, pal, 0.45);
    drawSmoothDisc(hdX, hdY - 1.5 * sc, 2.0 * sc, 1.1 * sc, [0.90, 0.74, 0.40], alpha, pal, 0.45);

    // Slender arching bamboo fishing rod + bobber on water
    const handX = shX + 2.6 * sc, handY = shY + 1.8 * sc;
    drawSmoothLimb(shX, shY + 0.6 * sc, handX, handY, 0.8 * sc, 0.65 * sc, [0.88, 0.70, 0.55], alpha, pal);

    const rodTipX = bx + 15.5 * sc;
    const nibble = Math.pow(0.5 + 0.5 * Math.sin(time * 1.3), 8) * 1.6 * sc;
    const rodTipY = by - 9.5 * sc + Math.sin(time * 1.8 + 0.6) * 0.7 + nibble;
    drawSmoothLimb(handX, handY, (handX + rodTipX) * 0.5, rodTipY - 1.5 * sc, 0.48 * sc, 0.36 * sc, [0.68, 0.54, 0.28], alpha, pal);
    drawSmoothLimb((handX + rodTipX) * 0.5, rodTipY - 1.5 * sc, rodTipX, rodTipY, 0.36 * sc, 0.26 * sc, [0.74, 0.60, 0.32], alpha, pal);

    // Ultra-delicate fishing line & floating red-white bobber
    const bobX = rodTipX + 1.2 * sc;
    const bobY = by + 1.6 * sc + Math.sin(time * 2.9) * 0.5 + nibble * 0.8;
    const lineSteps = Math.ceil(Math.abs(bobY - rodTipY));
    for (let s = 0; s <= lineSteps; s++) {
      const lt = s / Math.max(1, lineSteps);
      blendSmoothPixel(Math.round(lerp(rodTipX, bobX, lt)), Math.round(lerp(rodTipY, bobY, lt)), 0.88, 0.92, 0.94, 0.32 * alpha, pal);
    }
    drawSmoothDisc(bobX, bobY, 0.9 * sc, 0.8 * sc, [0.92, 0.24, 0.18], alpha, pal, 0.3);
  }

  // Summer child sitting on the swing facing the lake (3D back-view with natural vertical leg-pumping!)
  function renderSummerSwingChild(seatMidX, seatY, endLX, endRX, zSwing, swingPhase, persp, weight, time, pal) {
    const alpha = smoothstep(0.06, 0.28, weight);
    if (alpha <= 0.01) return;

    const sc = clamp(H / 160, 0.88, 1.25) * persp;
    // kickPhase: +1 when extending legs forward toward the lake, -1 when folding calves back under seat!
    const kickFwd = Math.sin(swingPhase + 0.35);

    // 1. Draw the two parallel vertical calves & shoes UNDERNEATH the seat plank first
    // When kicking forward toward the lake (kickFwd > 0), legs extend away behind the plank.
    // When folding back toward viewer (kickFwd < 0), calves & heels swing cleanly down into view!
    const foldBack = clamp((0.35 - kickFwd) / 1.35, 0.08, 1.0);
    for (let side = -1; side <= 1; side += 2) {
      // Gentle playful vertical toe-wiggle (strictly UP/DOWN, never bending sideways!)
      const playWiggle = Math.sin(time * 3.4 + (side > 0 ? 0 : Math.PI)) * 0.45 * sc;
      const legX = seatMidX + side * 1.55 * sc;
      const topY = seatY + 0.6 * sc;
      const calfLen = (1.1 + foldBack * 4.2) * sc + playWiggle * foldBack;
      const ankleY = topY + calfLen;

      // Calf skin shaded softly under the plank
      drawSmoothLimb(legX, topY, legX, ankleY, 0.85 * sc, 0.72 * sc, [0.82, 0.64, 0.50], alpha, pal, 0.18);
      // Cute red-and-cream sneaker seen from behind/heel!
      drawSmoothLimb(legX, ankleY - 0.2 * sc, legX, ankleY + 0.9 * sc, 0.92 * sc, 0.88 * sc, [0.84, 0.26, 0.22], alpha, pal, 0.22);
      if (foldBack > 0.45) {
        // Cream shoe sole peeking when folded back toward the camera!
        drawSmoothDisc(legX, ankleY + 0.85 * sc, 0.82 * sc, 0.55 * sc, [0.92, 0.88, 0.80], alpha, pal, 0.15);
      }
    }

    // 2. Seated Hips & Back of Torso (leaning naturally forward/back with the 3D swing!)
    const leanY = zSwing * 1.1 * sc;
    const hipX = seatMidX;
    const hipY = seatY - 1.1 * sc;
    const shX = seatMidX;
    const shY = hipY - 5.8 * sc + leanY;
    const hdX = shX;
    const hdY = shY - 2.5 * sc + leanY * 0.35;

    // Warm cream summer tee + denim-blue overalls back & crossed straps
    drawSmoothLimb(shX, shY + 0.6 * sc, hipX, hipY, 2.2 * sc, 2.1 * sc, [0.95, 0.90, 0.78], alpha, pal, 0.34);
    drawSmoothLimb(shX, shY + 2.4 * sc, hipX, hipY + 0.3 * sc, 2.05 * sc, 2.15 * sc, [0.22, 0.46, 0.60], alpha, pal, 0.28);
    // Overall straps on back
    drawSmoothLimb(shX - 1.1 * sc, shY + 0.6 * sc, hipX - 0.9 * sc, shY + 2.8 * sc, 0.48 * sc, 0.48 * sc, [0.22, 0.46, 0.60], alpha, pal);
    drawSmoothLimb(shX + 1.1 * sc, shY + 0.6 * sc, hipX + 0.9 * sc, shY + 2.8 * sc, 0.48 * sc, 0.48 * sc, [0.22, 0.46, 0.60], alpha, pal);

    // 3. Natural relaxed arms sloping gently down from shoulders to grip the cozy nearby ropes!
    const gripY = seatY - 3.6 * sc;
    const elbLY = shY + 2.5 * sc, elbLX = lerp(shX - 2.1 * sc, endLX, 0.55);
    const elbRY = shY + 2.5 * sc, elbRX = lerp(shX + 2.1 * sc, endRX, 0.55);
    // Short sleeves
    drawSmoothLimb(shX - 1.8 * sc, shY + 0.8 * sc, elbLX, elbLY - 0.4 * sc, 0.95 * sc, 0.88 * sc, [0.95, 0.90, 0.78], alpha, pal);
    drawSmoothLimb(shX + 1.8 * sc, shY + 0.8 * sc, elbRX, elbRY - 0.4 * sc, 0.95 * sc, 0.88 * sc, [0.95, 0.90, 0.78], alpha, pal);
    // Forearms & hands holding the ropes
    drawSmoothLimb(elbLX, elbLY, endLX + 0.2, gripY, 0.76 * sc, 0.68 * sc, [0.90, 0.72, 0.57], alpha, pal);
    drawSmoothLimb(elbRX, elbRY, endRX - 0.2, gripY, 0.76 * sc, 0.68 * sc, [0.90, 0.72, 0.57], alpha, pal);

    // 4. Back of Head, Dark Hair & Sunlit Straw Hat with fluttering red ribbons!
    drawSmoothDisc(hdX, hdY, 2.05 * sc, 2.05 * sc, [0.22, 0.15, 0.12], alpha, pal, 0.24);
    // Wide oval straw hat brim tilting slightly with swing angle
    const brimTilt = zSwing * 0.55 * sc;
    drawSmoothDisc(hdX, hdY - 0.5 * sc + brimTilt, 3.6 * sc, 1.45 * sc, [0.94, 0.80, 0.42], alpha, pal, 0.46);
    drawSmoothDisc(hdX, hdY - 1.3 * sc + brimTilt * 0.7, 2.1 * sc, 1.15 * sc, [0.91, 0.75, 0.37], alpha, pal, 0.48);
    // Red hat band & two little fluttering ribbon tails
    drawSmoothLimb(hdX - 1.8 * sc, hdY - 0.7 * sc + brimTilt, hdX + 1.8 * sc, hdY - 0.7 * sc + brimTilt, 0.42 * sc, 0.42 * sc, [0.85, 0.22, 0.19], alpha, pal);
    const ribSway = Math.sin(time * 4.8) * 0.75 * sc;
    drawSmoothLimb(hdX + 0.3 * sc, hdY - 0.5 * sc + brimTilt, hdX + 1.6 * sc + ribSway, hdY + 1.5 * sc, 0.42 * sc, 0.32 * sc, [0.86, 0.24, 0.20], alpha, pal);
  }

  // 2. AUTUMN: Cozy reader leaning against tree trunk with turning book pages & hot tea steam + slow walker
  function renderAutumnScene(time, weight, pal) {
    const alpha = smoothstep(0.06, 0.28, weight);
    if (alpha <= 0.01) return;

    const sc = clamp(H / 160, 0.88, 1.24);
    const readerX = W * 0.79;
    const readerY = shoreLine[clamp(Math.round(readerX), 0, W - 1)] + 6.5 * sc;

    // Warm woven plaid cloth beneath reader & tea mug
    drawSmoothLimb(readerX - 9.5 * sc, readerY + 0.6 * sc, readerX + 4.5 * sc, readerY + 0.2 * sc, 1.1 * sc, 1.1 * sc, [0.56, 0.22, 0.18], 0.85 * alpha, pal, 0.25);

    // Seated reader leaning peacefully against the sunlit side of the tree trunk
    const nod = Math.sin(time * 0.9) * 0.35 * sc;
    const hipX = readerX + 1.2 * sc, hipY = readerY - 1.2 * sc;
    const shX = hipX + 1.4 * sc, shY = hipY - 5.8 * sc;
    const hdX = shX - 0.7 * sc, hdY = shY - 2.3 * sc + nod;

    // Drawn-up cozy knees & boots
    const kneeX = hipX - 3.6 * sc, kneeY = hipY - 1.8 * sc;
    const footX = kneeX - 2.8 * sc, footY = readerY - 0.3 * sc;
    drawSmoothLimb(hipX, hipY, kneeX, kneeY, 1.25 * sc, 1.05 * sc, [0.20, 0.22, 0.28], alpha, pal);
    drawSmoothLimb(kneeX, kneeY, footX, footY, 1.0 * sc, 0.85 * sc, [0.20, 0.22, 0.28], alpha, pal);
    drawSmoothDisc(footX - 0.6 * sc, footY, 1.1 * sc, 0.7 * sc, [0.26, 0.16, 0.12], alpha, pal);

    // Warm camel-ochre autumn coat & burgundy scarf
    drawSmoothLimb(shX, shY + 0.5 * sc, hipX, hipY + 0.6 * sc, 1.95 * sc, 2.2 * sc, [0.70, 0.42, 0.20], alpha, pal, 0.38);
    drawSmoothDisc(hdX, hdY, 1.95 * sc, 2.0 * sc, [0.90, 0.72, 0.58], alpha, pal);
    drawSmoothDisc(hdX + 0.5 * sc, hdY - 0.4 * sc, 2.05 * sc, 1.95 * sc, [0.22, 0.14, 0.12], alpha, pal);
    const scarfLift = Math.sin(time * 2.1) * 0.8 * sc;
    drawSmoothLimb(shX - 0.5 * sc, shY + 0.5 * sc, shX - 3.8 * sc, shY + 2.4 * sc + scarfLift, 0.9 * sc, 0.65 * sc, [0.64, 0.18, 0.18], alpha, pal);

    // Arms holding open cream-paged book + periodic page-turn animation!
    const bookX = kneeX - 0.4 * sc, bookY = kneeY - 1.6 * sc;
    drawSmoothLimb(shX - 0.4 * sc, shY + 1.0 * sc, bookX + 0.6 * sc, bookY + 0.6 * sc, 0.9 * sc, 0.75 * sc, [0.66, 0.38, 0.18], alpha, pal);
    drawSmoothLimb(bookX - 1.8 * sc, bookY - 0.4 * sc, bookX + 1.5 * sc, bookY + 0.5 * sc, 0.95 * sc, 0.85 * sc, [0.96, 0.92, 0.80], alpha, pal, 0.45);
    const turnCycle = (time % 6.0);
    if (turnCycle < 0.75) {
      const pt = turnCycle / 0.75;
      const px = bookX + Math.cos(pt * Math.PI) * 1.5 * sc;
      const py = bookY - Math.sin(pt * Math.PI) * 1.4 * sc;
      drawSmoothLimb(bookX, bookY, px, py, 0.5 * sc, 0.4 * sc, [1.0, 0.97, 0.88], alpha, pal, 0.5);
    }

    // Warm ceramic tea mug + curling wisps of rising steam!
    const mugX = readerX - 7.8 * sc, mugY = readerY - 0.6 * sc;
    drawSmoothLimb(mugX, mugY - 1.6 * sc, mugX, mugY, 1.05 * sc, 0.95 * sc, [0.88, 0.82, 0.74], alpha, pal, 0.4);
    for (let st = 0; st < 4; st++) {
      const sa = ((time * 0.75 + st * 0.25) % 1);
      const sx = mugX + Math.sin(sa * 5.5 + time * 1.8 + st) * 1.3 * sc;
      const sy = mugY - 2.2 * sc - sa * 7.5 * sc;
      const sAlpha = Math.sin(sa * Math.PI) * 0.46 * alpha;
      drawSmoothDisc(sx, sy, (0.65 + sa * 0.5) * sc, 0.65 * sc, [1.0, 0.92, 0.78], sAlpha, pal, 0.3);
    }

    // Contemplative autumn stroller pausing briefly to admire the golden sunset lake
    const loopT = (time * 0.036) % 1; // ~28s unhurried loop
    let wx, walkAmt, dir = 1;
    if (loopT < 0.38) {
      const p = loopT / 0.38;
      wx = lerp(-W * 0.08, W * 0.32, p);
      walkAmt = 1.0 - smoothstep(0.85, 1.0, p);
    } else if (loopT < 0.56) {
      // Quietly standing & gazing at the sunset over the water
      wx = W * 0.32;
      walkAmt = 0.0;
    } else {
      const p = (loopT - 0.56) / 0.44;
      wx = lerp(W * 0.32, -W * 0.10, p);
      dir = -1;
      walkAmt = smoothstep(0.0, 0.14, p);
    }
    if (wx > -15 && wx < W + 15) {
      const wy = shoreLine[clamp(Math.round(wx), 0, W - 1)] + 8.5 * sc;
      drawArticulatedWalker({
        x: wx, groundY: wy, scale: sc * 0.96, dir,
        walkPhase: time * 4.4, walkAmount: walkAmt,
        coatCol: [0.46, 0.24, 0.18], legCol: [0.18, 0.18, 0.22],
        scarfCol: [0.84, 0.56, 0.22], time, alpha
      }, pal);
    }
  }

  // 3. WINTER: Two bundled-up companions strolling & pausing with a REAL glowing warm amber lantern!
  function renderWinterLanternScene(time, weight, pal) {
    const alpha = smoothstep(0.06, 0.28, weight);
    if (alpha <= 0.01) return;

    const sc = clamp(H / 160, 0.88, 1.24);
    const loopT = (time * 0.032) % 1; // ~31s peaceful winter story loop
    let leadX, walkAmt, dir = 1;
    if (loopT < 0.40) {
      const p = loopT / 0.40;
      leadX = lerp(-W * 0.06, W * 0.42, p);
      walkAmt = 1.0 - smoothstep(0.86, 1.0, p);
    } else if (loopT < 0.64) {
      // Pausing together in the snow looking at the swing & twilight lake!
      leadX = W * 0.42;
      walkAmt = 0.0;
    } else {
      const p = (loopT - 0.64) / 0.36;
      leadX = lerp(W * 0.42, -W * 0.08, p);
      dir = -1;
      walkAmt = smoothstep(0.0, 0.15, p);
    }

    if (leadX < -18 || leadX > W + 18) return;

    const compX = leadX - dir * 8.5 * sc;
    const leadY = shoreLine[clamp(Math.round(leadX), 0, W - 1)] + 8.0 * sc;
    const compY = shoreLine[clamp(Math.round(compX), 0, W - 1)] + 9.2 * sc;

    // Pre-illuminate the surrounding snow & air with the warm golden lantern light!
    const estLanternX = leadX + dir * 4.8 * sc;
    const estLanternY = leadY - 11.2 * sc;
    addWarmPointLight(estLanternX, estLanternY + 4 * sc, 26 * sc, 1.0, 0.64, 0.22, 0.34 * alpha);

    // Taller figure holding the warm lantern
    const leadPose = drawArticulatedWalker({
      x: leadX, groundY: leadY, scale: sc * 1.02, dir,
      walkPhase: time * 3.9, walkAmount: walkAmt,
      coatCol: [0.20, 0.32, 0.46], legCol: [0.14, 0.17, 0.24],
      hatCol: [0.68, 0.26, 0.24], scarfCol: [0.84, 0.68, 0.42],
      lantern: true, time, alpha
    }, pal);

    // Smaller companion walking alongside in warm berry-cream winter parka
    const compPose = drawArticulatedWalker({
      x: compX, groundY: compY, scale: sc * 0.82, dir,
      walkPhase: time * 4.4 + 0.8, walkAmount: walkAmt,
      coatCol: [0.64, 0.28, 0.30], legCol: [0.16, 0.19, 0.26],
      hatCol: [0.88, 0.82, 0.70], scarfCol: [0.88, 0.84, 0.76],
      time, alpha
    }, pal);

    // Swinging warm brass lantern & glowing flame core!
    if (leadPose) {
      const sway = Math.sin(time * 2.8) * (0.4 + walkAmt * 0.8) * sc;
      const lx = leadPose.handX + sway;
      const ly = leadPose.handY + 2.6 * sc;
      drawSmoothLimb(leadPose.handX, leadPose.handY, lx, ly - 1.0 * sc, 0.38 * sc, 0.38 * sc, [0.32, 0.26, 0.20], alpha, pal);
      drawSmoothDisc(lx, ly, 1.35 * sc, 1.65 * sc, [1.0, 0.78, 0.32], alpha, pal, 0.5);
      drawSmoothDisc(lx, ly, 0.85 * sc, 1.0 * sc, [1.0, 0.96, 0.80], alpha, pal, 0.6);
      // Warm cast glow onto the characters themselves
      addWarmPointLight(lx, ly, 15 * sc, 1.0, 0.68, 0.26, 0.26 * alpha);
    }

    // Soft rising puffs of warm breath mist in the cold winter air!
    for (const [pose, offset] of [[leadPose, 0], [compPose, 1.7]]) {
      if (!pose) continue;
      const bAge = ((time + offset) % 3.6) / 1.6;
      if (bAge < 1) {
        const bx = pose.headX + dir * (2.2 + bAge * 2.8) * sc;
        const by = pose.headY - 0.3 * sc - bAge * 3.2 * sc;
        const bAlpha = Math.sin(bAge * Math.PI) * 0.36 * alpha;
        drawSmoothDisc(bx, by, (0.8 + bAge * 1.1) * sc, (0.6 + bAge * 0.8) * sc, [0.88, 0.94, 1.0], bAlpha, pal, 0.2);
      }
    }
  }

  // 4. SPRING: Morning rower gliding across the misty lake + graceful parasol stroller among wildflowers!
  function renderSpringScene(time, weight, pal) {
    const alpha = smoothstep(0.06, 0.28, weight);
    if (alpha <= 0.01) return;

    const sc = clamp(H / 160, 0.88, 1.24);

    // 4A. Peaceful sculling rowboat gliding across the morning lake
    const boatSpan = W * 0.66;
    const boatProg = (time * 3.8) % boatSpan;
    const bx = W * 0.05 + boatProg;
    const boatEdgeFade = smoothstep(0, W * 0.08, boatProg) * smoothstep(boatSpan, boatSpan - W * 0.08, boatProg);
    const boatAlpha = alpha * boatEdgeFade;

    if (boatAlpha > 0.02) {
      const shoreAtBoat = shoreLine[clamp(Math.round(bx), 0, W - 1)];
      const by = horizonY + (shoreAtBoat - horizonY) * 0.36 + Math.sin(time * 1.9) * 0.5;
      const bSc = clamp((by - horizonY) / (H * 0.34), 0.52, 0.78);

      drawWoodenBoat(bx, by, bSc, Math.sin(time * 1.6) * 0.25, boatAlpha, pal);

      // Smooth rhythmic rowing cycle (lean forward -> catch -> pull stroke -> ripple -> recovery!)
      const strokeCycle = time * 0.42;
      const strokeIdx = Math.floor(strokeCycle);
      const st = strokeCycle - strokeIdx;
      const rowPhase = st * Math.PI * 2;
      const bodyLean = Math.cos(rowPhase) * 1.8 * bSc;

      const hipX = bx - 1.0 * bSc, hipY = by - 1.1 * bSc;
      const shX = hipX + bodyLean, shY = hipY - 5.0 * bSc;
      drawSmoothLimb(hipX, hipY, shX, shY, 1.6 * bSc, 1.45 * bSc, [0.92, 0.88, 0.82], boatAlpha, pal, 0.35);
      drawSmoothDisc(shX + 0.2 * bSc, shY - 2.0 * bSc, 1.7 * bSc, 1.7 * bSc, [0.88, 0.70, 0.56], boatAlpha, pal);
      drawSmoothDisc(shX - 0.2 * bSc, shY - 2.3 * bSc, 1.8 * bSc, 1.6 * bSc, [0.24, 0.16, 0.13], boatAlpha, pal);

      // Animated wooden oar dipping & sweeping smoothly
      const oarHandX = shX + Math.cos(rowPhase) * 2.4 * bSc;
      const oarHandY = shY + 1.8 * bSc;
      const bladeX = bx - Math.cos(rowPhase) * 7.5 * bSc;
      const bladeY = by + 1.4 * bSc + Math.sin(rowPhase) * 1.8 * bSc;
      drawSmoothLimb(shX, shY + 0.8 * bSc, oarHandX, oarHandY, 0.75 * bSc, 0.65 * bSc, [0.90, 0.86, 0.80], boatAlpha, pal);
      drawSmoothLimb(oarHandX, oarHandY, bladeX, bladeY, 0.48 * bSc, 0.65 * bSc, [0.58, 0.40, 0.24], boatAlpha, pal);

      if (strokeIdx !== lastOarStrokeIdx && st > 0.22 && st < 0.35) {
        lastOarStrokeIdx = strokeIdx;
        spawnRipple(bladeX, by + 1.5 * bSc, 0.52 * boatAlpha, 12 * bSc + 4);
      }
    }

    // 4B. Graceful stroller in pastel spring dress with parasol, pausing to reach toward sakura petals!
    const loopT = (time * 0.035) % 1;
    let wx, walkAmt, reach = 0, dir = 1;
    if (loopT < 0.42) {
      const p = loopT / 0.42;
      wx = lerp(-W * 0.06, W * 0.45, p);
      walkAmt = 1.0 - smoothstep(0.86, 1.0, p);
    } else if (loopT < 0.64) {
      wx = W * 0.45;
      walkAmt = 0.0;
      const subP = (loopT - 0.42) / 0.22;
      reach = Math.sin(subP * Math.PI);
    } else {
      const p = (loopT - 0.64) / 0.36;
      wx = lerp(W * 0.45, W * 1.08, p);
      walkAmt = smoothstep(0.0, 0.15, p);
    }

    if (wx > -16 && wx < W + 16) {
      const wy = shoreLine[clamp(Math.round(wx), 0, W - 1)] + 8.5 * sc;
      drawArticulatedWalker({
        x: wx, groundY: wy, scale: sc * 0.96, dir,
        walkPhase: time * 4.8, walkAmount: walkAmt,
        coatCol: [0.96, 0.88, 0.84], legCol: [0.88, 0.70, 0.58],
        hairCol: [0.24, 0.15, 0.13], dress: true,
        parasolCol: [0.98, 0.72, 0.80], reachUp: reach,
        time, alpha
      }, pal);
    }
  }

  function setFishSplashCallback(fn) {
    onFishSplash = fn;
  }

  function bezierPoint(p0, p1, p2, t) {
    const u = 1 - t;
    return [
      u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0],
      u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1]
    ];
  }

  function buildSceneFields(width, height) {
    W = width;
    H = height;
    const isPortrait = W < H * 0.9;
    horizonY = Math.round(H * (isPortrait ? 0.42 : 0.43));

    pixelCanvas = document.createElement('canvas');
    pixelCanvas.width = W;
    pixelCanvas.height = H;
    pixelCtx = pixelCanvas.getContext('2d');
    imageData = pixelCtx.createImageData(W, H);
    pixelU32 = new Uint32Array(imageData.data.buffer);

    bloomCanvas = document.createElement('canvas');
    bloomCanvas.width = W;
    bloomCanvas.height = H;
    bloomCtx = bloomCanvas.getContext('2d');
    bloomData = bloomCtx.createImageData(W, H);
    bloomU32 = new Uint32Array(bloomData.data.buffer);

    hazeCanvas = document.createElement('canvas');
    hazeCanvas.width = Math.max(36, Math.round(W * 0.28));
    hazeCanvas.height = Math.max(36, Math.round(H * 0.28));
    hazeCtx = hazeCanvas.getContext('2d');

    const N = W * H;
    shoreLine = new Float32Array(W);
    trunkBuryLine = new Float32Array(W);
    farHillTop = new Float32Array(W);
    nearPineTop = new Float32Array(W);
    woodMask = new Uint8Array(N);
    woodShade = new Float32Array(N);
    woodGroundAO = new Float32Array(N).fill(1);
    woodTopSnow = new Float32Array(N);
    canopyBase = new Float32Array(N);
    canopySun = new Float32Array(N);
    canopyVar = new Float32Array(N);
    reflCanopy = new Float32Array(N);
    waterNoise = new Float32Array(N);
    grassTex = new Float32Array(N);
    flowerSeed = new Float32Array(N);
    rayCanopyGap = new Float32Array(N);

    // 1. Horizon ridges & foreground meadow mound (rises gently on right so the tree sits IN the hill!)
    const baseShoreFrac = isPortrait ? 0.755 : 0.785;
    for (let x = 0; x < W; x++) {
      const nx = x / W;
      const hill = fbm(nx * 3.8 + 1.4, 2.1, 4) * (H * 0.115) + Math.sin(nx * 5.0 + 0.5) * (H * 0.02);
      farHillTop[x] = horizonY - H * 0.032 - hill;

      const pine = hash2(x, 71) * 3.0 + fbm(nx * 20, 5.7, 3) * (H * 0.05);
      nearPineTop[x] = horizonY - 2 - pine;

      // Gentle knoll on the right where the tree is planted inside the earth
      const rightKnoll = Math.pow(clamp((nx - 0.52) / 0.48, 0, 1), 1.65) * (H * 0.085);
      const bankWave = Math.sin(nx * 7.2 + 0.4) * (H * 0.01) + (fbm(nx * 14, 9.2, 2) - 0.5) * 2.0;
      shoreLine[x] = H * baseShoreFrac - rightKnoll + bankWave;

      // Irregular grass-blade/soil line slightly down into the knoll where the trunk disappears underground!
      const grassTuft = hash2(x, 91) * 3.2 + Math.sin(x * 0.85) * 1.4 + fbm(nx * 24, 3.3, 2) * 3.0;
      trunkBuryLine[x] = shoreLine[x] + H * 0.068 - grassTuft;
    }

    // 2. Tree Trunk planted naturally INTO the ground (NO surface octopus roots sticking out!)
    const trunkBaseX = isPortrait ? W * 0.885 : W * 0.895;
    const trunkPlantY = shoreLine[Math.min(W - 1, Math.floor(trunkBaseX))] + H * 0.095;
    const trunkW = Math.max(isPortrait ? 9.5 : 11, W * (isPortrait ? 0.082 : 0.062));

    // [p0, p1, p2, rStart, rEnd]
    const limbs = [
      // Main trunk: subtle natural buttress flare entering the soil, tapering up past top of frame
      [[trunkBaseX + W * 0.01, trunkPlantY], [trunkBaseX - W * 0.02, H * 0.44], [trunkBaseX + W * 0.015, -H * 0.08], trunkW * 1.32, trunkW * 0.68],
      // Primary swing-bearing bough arching gracefully left over shore & lake
      [[trunkBaseX - W * 0.01, H * 0.27], [W * 0.60, H * 0.16], [W * 0.22, H * 0.22], trunkW * 0.56, trunkW * 0.10],
      // High overarching crown bough
      [[trunkBaseX, H * 0.14], [W * 0.55, H * 0.04], [W * 0.08, H * 0.09], trunkW * 0.60, trunkW * 0.09],
      // Organic secondary forks & winter branchlets
      [[W * 0.66, H * 0.19], [W * 0.51, H * 0.10], [W * 0.34, H * 0.03], trunkW * 0.30, trunkW * 0.05],
      [[W * 0.48, H * 0.19], [W * 0.36, H * 0.14], [W * 0.19, H * 0.15], trunkW * 0.22, trunkW * 0.05],
      [[W * 0.42, H * 0.20], [W * 0.30, H * 0.25], [W * 0.15, H * 0.28], trunkW * 0.19, trunkW * 0.04],
      [[W * 0.75, H * 0.22], [W * 0.69, H * 0.29], [W * 0.60, H * 0.31], trunkW * 0.20, trunkW * 0.05],
      [[W * 0.56, H * 0.08], [W * 0.42, H * 0.02], [W * 0.26, -H * 0.04], trunkW * 0.25, trunkW * 0.05],
      [[trunkBaseX + W * 0.01, H * 0.21], [W * 0.96, H * 0.14], [W * 1.06, H * 0.09], trunkW * 0.35, trunkW * 0.10]
    ];

    // Anchor cozy single-seat wooden swing cleanly on limb 1 (primary bough)
    const swingT1 = isPortrait ? 0.435 : 0.448;
    const swingT2 = isPortrait ? 0.515 : 0.512;
    const pA = bezierPoint(limbs[1][0], limbs[1][1], limbs[1][2], swingT1);
    const pB = bezierPoint(limbs[1][0], limbs[1][1], limbs[1][2], swingT2);
    swingAnchorL = { x: pB[0], y: pB[1] + 1 };
    swingAnchorR = { x: pA[0], y: pA[1] + 1 };
    swingRopeLen = H * (isPortrait ? 0.425 : 0.455);

    const distBuf = new Float32Array(N).fill(1e6);
    for (let li = 0; li < limbs.length; li++) {
      const [p0, p1, p2, r0, r1] = limbs[li];
      const steps = 155;
      const isHorizontal = li >= 1 && Math.abs(p2[0] - p0[0]) > Math.abs(p2[1] - p0[1]) * 0.8;
      for (let s = 0; s <= steps; s++) {
        const t = s / steps;
        const [cx, cy] = bezierPoint(p0, p1, p2, t);
        // Smooth natural root-collar flare ONLY right near t=0 where trunk enters soil
        const soilFlare = li === 0 ? Math.exp(-t * 9.5) * 0.32 : 0;
        const gnarl = 1 + soilFlare + 0.07 * Math.sin(t * 17 + li * 2.1);
        const rad = Math.max(0.65, lerp(r0 * 0.78, r1, t) * gnarl);

        const x0 = Math.max(0, Math.floor(cx - rad - 1));
        const x1 = Math.min(W - 1, Math.ceil(cx + rad + 1));
        const y0 = Math.max(0, Math.floor(cy - rad - 1));
        const y1 = Math.min(H - 1, Math.ceil(cy + rad + 1));

        for (let y = y0; y <= y1; y++) {
          for (let x = x0; x <= x1; x++) {
            // BURY ROOTS INTO THE SOIL: any wood below trunkBuryLine[x] stays hidden underground!
            if (li === 0 && y > trunkBuryLine[x]) continue;

            const dx = x - cx, dy = y - cy;
            const d = Math.hypot(dx, dy);
            if (d <= rad) {
              const idx = y * W + x;
              if (d < distBuf[idx] || !woodMask[idx]) {
                distBuf[idx] = d;
                woodMask[idx] = 1;
                const nx = dx / Math.max(1, rad);
                const ny = dy / Math.max(1, rad);
                const cylLight = clamp((-nx * 0.78 - ny * 0.52) * 0.60 + 0.40, 0, 1);
                const furrow = fbm(x * 0.46, y * 0.17, 3);
                woodShade[idx] = clamp(cylLight * 0.84 + furrow * 0.30 - 0.06, 0, 1);

                // Soft soil-contact shading right where the trunk emerges from the grass
                if (li === 0) {
                  const distToSoil = trunkBuryLine[x] - y;
                  if (distToSoil < 6) {
                    woodGroundAO[idx] = clamp(0.42 + (distToSoil / 6) * 0.58, 0.42, 1.0);
                  }
                }

                if (isHorizontal && ny < -0.32) {
                  woodTopSnow[idx] = clamp((-ny - 0.32) * 1.8 * (0.65 + 0.35 * hash2(x, y)), 0, 1);
                }
              }
            }
          }
        }
      }
    }

    // Delicate winter twigs fanning off the boughs
    for (let i = 0; i < 120; i++) {
      const limbIdx = 1 + (i % (limbs.length - 1));
      const limb = limbs[limbIdx];
      const t = 0.14 + hash2(i, 19) * 0.82;
      const [bx, by] = bezierPoint(limb[0], limb[1], limb[2], t);
      if (bx > swingAnchorL.x - 8 && bx < swingAnchorR.x + 8 && by > H * 0.16) continue;
      const angle = (hash2(i, 29) < 0.55 ? -1 : 1) * (0.35 + hash2(i, 31) * 0.85) + Math.PI * (hash2(i, 37) < 0.7 ? 1 : 0);
      const len = 5 + hash2(i, 41) * (W * 0.055);
      const curve = (hash2(i, 43) - 0.5) * 0.9;
      const steps = Math.ceil(len * 1.3);
      for (let k = 0; k <= steps; k++) {
        const kt = k / steps;
        const a = angle + curve * kt;
        const tx = Math.round(bx + Math.cos(a) * len * kt);
        const ty = Math.round(by + Math.sin(a) * len * kt * 0.65 + kt * kt * 3.5);
        if (tx >= 0 && tx < W && ty >= 0 && ty < H && ty < trunkBuryLine[tx]) {
          const idx = ty * W + tx;
          if (!woodMask[idx]) {
            woodMask[idx] = 2;
            woodShade[idx] = 0.32 + 0.36 * (1 - kt);
          }
        }
      }
    }

    // Bare pendulous branchlets: connected to the boughs, with irregular forks.
    // Leave the swing ropes clear so the twigs never read as extra suspension lines.
    function traceTwig(p0, p1, p2) {
      const steps = Math.ceil((Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) +
        Math.hypot(p2[0] - p1[0], p2[1] - p1[1])) * 2);
      for (let k = 0; k <= steps; k++) {
        const t = k / steps;
        const [px, py] = bezierPoint(p0, p1, p2, t);
        const x = Math.round(px), y = Math.round(py);
        if (x < 0 || x >= W || y < 0 || y >= H * 0.51) continue;
        if (x > swingAnchorL.x - 5 && x < swingAnchorR.x + 5 && y > swingAnchorL.y) continue;
        const idx = y * W + x;
        if (!woodMask[idx]) {
          woodMask[idx] = 2;
          woodShade[idx] = 0.30 + (1 - t) * 0.25;
        }
      }
    }
    for (let i = 0; i < 64; i++) {
      const limb = limbs[1 + (i % (limbs.length - 1))];
      const start = bezierPoint(limb[0], limb[1], limb[2], 0.20 + hash2(i, 251) * 0.78);
      const length = H * (0.055 + hash2(i, 257) * 0.16);
      const drift = (hash2(i, 263) - 0.5) * W * 0.06;
      const bend = [start[0] + drift, start[1] + length * 0.42];
      const tip = [start[0] + drift * 0.5, start[1] + length];
      traceTwig(start, bend, tip);
      for (let fork = 0; fork < 2; fork++) {
        const root = bezierPoint(start, bend, tip, 0.38 + fork * 0.24);
        const side = (i + fork) % 2 ? 1 : -1;
        traceTwig(root, [root[0] + side * W * 0.014, root[1] + length * 0.10],
          [root[0] + side * W * 0.020, root[1] + length * (0.24 + hash2(i, 271 + fork) * 0.16)]);
      }
    }

    // 3. Layered foliage clusters, retaining small skylights for sunbeams.
    const puffs = [];
    for (let i = 0; i < 145; i++) {
      const limbIdx = i < 56 ? 2 : i < 100 ? 1 : 3 + (i % (limbs.length - 3));
      const limb = limbs[limbIdx];
      const t = Math.pow(hash2(i, 101), 0.86);
      const [lx, ly] = bezierPoint(limb[0], limb[1], limb[2], t);
      const px = lx + (hash2(i, 107) - 0.48) * (W * 0.14);
      const py = ly + (hash2(i, 113) - 0.52) * (H * 0.125);
      if (px > swingAnchorL.x - W * 0.07 && px < swingAnchorR.x + W * 0.05 && py > swingAnchorR.y + H * 0.07) {
        continue;
      }
      puffs.push({
        x: px,
        y: py,
        rx: W * (0.050 + hash2(i, 127) * 0.066),
        ry: H * (0.047 + hash2(i, 131) * 0.060),
        var: hash2(i, 139)
      });
    }

    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const idx = y * W + x;
        grassTex[idx] = fbm(x * 0.36, y * 0.56, 3);
        flowerSeed[idx] = hash2(x * 3 + 7, y * 5 + 13);
        waterNoise[idx] = valueNoise(x * 0.22, y * 0.65) * 6.283;

        if (y < H * 0.64) {
          const leafDetail = fbm(x * 0.42, y * 0.44, 3);
          const microLeaf = hash2(x, y);
          let dens = 0, vSum = 0, wSum = 0;
          for (let p = 0; p < puffs.length; p++) {
            const pf = puffs[p];
            const dx = (x - pf.x) / pf.rx;
            const dy = (y - pf.y) / pf.ry;
            const d2 = dx * dx + dy * dy;
            if (d2 < 1.32) {
              const contrib = Math.max(0, 1 - Math.sqrt(d2) + (leafDetail - 0.48) * 0.54);
              if (contrib > dens) dens = contrib;
              vSum += pf.var * contrib;
              wSum += contrib;
            }
          }
          if (dens > 0 && dens < 0.44 && microLeaf > dens * 2.1) {
            dens *= 0.18;
          }
          canopyBase[idx] = clamp(dens * 1.46, 0, 1);
          canopyVar[idx] = wSum > 0 ? clamp(vSum / wSum + (leafDetail - 0.5) * 0.35, 0, 1) : 0.5;
        }
      }
    }

    // Beaded hanging willow leaf garlands along lower canopy edge
    for (let gx = Math.floor(W * 0.08); gx < Math.floor(W * 0.85); gx += 3) {
      if (gx > swingAnchorL.x - 7 && gx < swingAnchorR.x + 7) continue;
      let bottomY = -1;
      for (let y = Math.floor(H * 0.43); y >= 4; y--) {
        if (canopyBase[y * W + gx] > 0.48) { bottomY = y; break; }
      }
      if (bottomY > 0) {
        const strandLen = Math.floor(4 + hash2(gx, 211) * (H * 0.09));
        for (let k = 1; k <= strandLen; k++) {
          const sy = bottomY + k;
          const sx = clamp(gx + Math.round(Math.sin(k * 0.45 + gx) * 0.8), 0, W - 1);
          if (sy < H * 0.60 && (k % 3 !== 2)) {
            const sIdx = sy * W + sx;
            canopyBase[sIdx] = Math.max(canopyBase[sIdx], clamp(0.76 - (k / strandLen) * 0.45, 0.28, 0.78));
            canopyVar[sIdx] = hash2(gx, sy);
          }
        }
      }
    }

    // Precompute crisp canopy sun-rim & light-shaft aperture map
    const refSunX = W * 0.15;
    const refSunY = H * 0.14;
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const idx = y * W + x;
        if (canopyBase[idx] > 0.05) {
          const sx1 = clamp(x - 5, 0, W - 1), sy1 = clamp(y - 4, 0, H - 1);
          const sx2 = clamp(x - 13, 0, W - 1), sy2 = clamp(y - 10, 0, H - 1);
          const sx3 = clamp(x - 22, 0, W - 1), sy3 = clamp(y - 17, 0, H - 1);
          const blocker =
            canopyBase[sy1 * W + sx1] * 0.42 +
            canopyBase[sy2 * W + sx2] * 0.36 +
            canopyBase[sy3 * W + sx3] * 0.22;
          const distToSun = Math.hypot((x - refSunX) / W, (y - refSunY) / H);
          const sunProx = clamp(1.26 - distToSun * 1.08, 0.14, 1.0);
          canopySun[idx] = clamp((1.16 - blocker * 0.98) * sunProx + (1 - y / (H * 0.52)) * 0.16, 0, 1);
        }

        // Ray-march canopy gaps for sharp, distinct crepuscular sunbeams!
        const dx = x - refSunX;
        const dy = y - refSunY;
        let occ = 0;
        for (let s = 1; s <= 7; s++) {
          const frac = 1 - (s / 7) * 0.72;
          const rx = clamp(Math.round(refSunX + dx * frac), 0, W - 1);
          const ry = clamp(Math.round(refSunY + dy * frac), 0, H - 1);
          const rIdx = ry * W + rx;
          occ += canopyBase[rIdx] * 0.18 + (woodMask[rIdx] === 1 ? 0.28 : 0);
        }
        rayCanopyGap[idx] = clamp(1 - occ, 0.12, 1.0);
      }
    }

    for (let y = horizonY; y < H; y++) {
      const mirrorY = clamp(Math.round(horizonY - (y - horizonY) * 0.88), 0, horizonY - 1);
      for (let x = 0; x < W; x++) {
        reflCanopy[y * W + x] = canopyBase[mirrorY * W + x];
      }
    }

    initParticles();
  }

  function ensureGridOverlay(displayW, displayH, scaleX, scaleY) {
    if (gridW === displayW && gridH === displayH && gridCanvas) return;
    gridW = displayW;
    gridH = displayH;
    gridCanvas = document.createElement('canvas');
    gridCanvas.width = displayW;
    gridCanvas.height = displayH;
    const gCtx = gridCanvas.getContext('2d');
    if (!gCtx.fillRect) return;
    gCtx.clearRect(0, 0, displayW, displayH);
    gCtx.fillStyle = 'rgba(6, 10, 16, 0.10)';
    for (let py = 0; py < H; py++) {
      gCtx.fillRect(0, Math.round(py * scaleY), displayW, 1);
    }
    gCtx.fillStyle = 'rgba(6, 10, 16, 0.06)';
    for (let px = 0; px < W; px++) {
      gCtx.fillRect(Math.round(px * scaleX), 0, 1, displayH);
    }
  }

  function initParticles() {
    drops = Array.from({ length: 120 }, (_, i) => ({
      x: hash2(i, 301) * W,
      y: hash2(i, 307) * H * 0.40,
      fallSpeed: 10 + hash2(i, 311) * 14,
      swayAmp: 5 + hash2(i, 313) * 9,
      swayFreq: 1.1 + hash2(i, 317) * 1.5,
      drift: 4 + hash2(i, 331) * 9,
      phase: hash2(i, 337) * 6.283,
      cycle: 8 + hash2(i, 347) * 7,
      offset: hash2(i, 349) * 15,
      hueShift: hash2(i, 353)
    }));

    snowflakes = Array.from({ length: 135 }, (_, i) => ({
      x: hash2(i, 401) * W,
      y: hash2(i, 409) * H,
      depth: hash2(i, 419),
      speedY: 7 + hash2(i, 421) * 15,
      sway: 3 + hash2(i, 431) * 6,
      phase: hash2(i, 433) * 6.283
    }));

    fireflies = Array.from({ length: 24 }, (_, i) => ({
      x: W * (0.08 + hash2(i, 503) * 0.84),
      y: H * (0.46 + hash2(i, 509) * 0.46),
      phase: hash2(i, 521) * 6.283,
      speed: 0.6 + hash2(i, 523) * 0.9
    }));

    // Shimmering airborne dust/pollen motes illuminated by seasonal sunbeams!
    lightMotes = Array.from({ length: 42 }, (_, i) => ({
      x: W * (0.06 + hash2(i, 601) * 0.72),
      y: H * (0.14 + hash2(i, 607) * 0.72),
      phase: hash2(i, 613) * 6.283,
      driftX: 1.5 + hash2(i, 617) * 2.5,
      driftY: (hash2(i, 619) - 0.5) * 2.2
    }));

    ripples = [];
    splashes = [];
    fishes = [];
  }

  function spawnRipple(x, y, strength = 1.0, maxRadius = 22) {
    ripples.push({ x, y, age: 0, maxAge: 2.4, strength, maxRadius });
  }

  function spawnSplashDroplets(x, y, count, speedScale = 1.0) {
    for (let i = 0; i < count; i++) {
      const angle = -Math.PI * (0.16 + Math.random() * 0.68);
      const spd = (19 + Math.random() * 25) * speedScale;
      splashes.push({
        x,
        y,
        vx: Math.cos(angle) * spd,
        vy: Math.sin(angle) * spd,
        age: 0,
        maxAge: 0.48 + Math.random() * 0.25
      });
    }
  }

  function spawnJumpingFish() {
    if (!shoreLine || W === 0) return;
    const x0 = W * (0.12 + Math.random() * 0.33);
    const maxWaterY = shoreLine[Math.floor(x0)] - 8;
    const minWaterY = horizonY + H * 0.09;
    if (maxWaterY <= minWaterY + 4) return;

    const y0 = minWaterY + Math.random() * (maxWaterY - minWaterY);
    const depthScale = clamp((y0 - horizonY) / (H * 0.34), 0.58, 1.22);
    const dir = x0 < W * 0.30 ? (Math.random() < 0.76 ? 1 : -1) : (Math.random() < 0.72 ? -1 : 1);
    const spanX = (15 + Math.random() * 13) * depthScale * dir;
    const apexH = (12 + Math.random() * 10) * depthScale;
    const duration = 0.74 + Math.random() * 0.20;

    fishes.push({
      x0,
      y0,
      spanX,
      apexH,
      duration,
      age: 0,
      dir,
      depthScale,
      splashedEnd: false,
      variant: Math.random()
    });

    spawnRipple(x0, y0, 1.0 * depthScale, 20 * depthScale + 6);
    spawnSplashDroplets(x0, y0, 7, depthScale);
    if (onFishSplash) onFishSplash(depthScale, false);
  }

  function stepEntities(dt, weights) {
    const winterWeight = weights[2];
    nextFishTimer -= dt;
    if (nextFishTimer <= 0) {
      spawnJumpingFish();
      nextFishTimer = winterWeight > 0.6 ? 4.2 + Math.random() * 4.2 : 1.6 + Math.random() * 2.6;
      if (winterWeight < 0.3 && Math.random() < 0.30) {
        nextFishTimer = 0.60 + Math.random() * 0.50;
      }
    }

    for (let i = fishes.length - 1; i >= 0; i--) {
      const f = fishes[i];
      f.age += dt;
      if (!f.splashedEnd && f.age >= f.duration) {
        f.splashedEnd = true;
        const endX = f.x0 + f.spanX;
        spawnRipple(endX, f.y0, 1.15 * f.depthScale, 24 * f.depthScale + 7);
        spawnSplashDroplets(endX, f.y0, 9, f.depthScale * 1.08);
        if (onFishSplash) onFishSplash(f.depthScale, true);
      }
      if (f.age > f.duration + 0.05) fishes.splice(i, 1);
    }

    for (let i = ripples.length - 1; i >= 0; i--) {
      ripples[i].age += dt;
      if (ripples[i].age >= ripples[i].maxAge) ripples.splice(i, 1);
    }

    for (let i = splashes.length - 1; i >= 0; i--) {
      const s = splashes[i];
      s.age += dt;
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.vy += 90 * dt;
      if (s.age >= s.maxAge) splashes.splice(i, 1);
    }
  }

  function getBlendedSeason(seasonPos) {
    const wrapped = ((seasonPos % 4) + 4) % 4;
    const idxA = Math.floor(wrapped);
    const idxB = (idxA + 1) % 4;
    const rawFrac = wrapped - idxA;
    const blend = smoothstep(0.62, 1.0, rawFrac);

    const weights = [0, 0, 0, 0];
    weights[idxA] = 1 - blend;
    weights[idxB] = blend;

    const pA = PALETTES[idxA];
    const pB = PALETTES[idxB];
    const pal = {
      sunPos: [lerp(pA.sunPos[0], pB.sunPos[0], blend), lerp(pA.sunPos[1], pB.sunPos[1], blend)],
      skyTop: lerp3(pA.skyTop, pB.skyTop, blend),
      skyMid: lerp3(pA.skyMid, pB.skyMid, blend),
      skyHor: lerp3(pA.skyHor, pB.skyHor, blend),
      sunCol: lerp3(pA.sunCol, pB.sunCol, blend),
      rayCol: lerp3(pA.rayCol, pB.rayCol, blend),
      rayStrength: lerp(pA.rayStrength, pB.rayStrength, blend),
      mistCol: lerp3(pA.mistCol, pB.mistCol, blend),
      mistAmt: lerp(pA.mistAmt, pB.mistAmt, blend),
      hillFar: lerp3(pA.hillFar, pB.hillFar, blend),
      hillNear: lerp3(pA.hillNear, pB.hillNear, blend),
      waterDeep: lerp3(pA.waterDeep, pB.waterDeep, blend),
      waterShallow: lerp3(pA.waterShallow, pB.waterShallow, blend),
      glint: lerp3(pA.glint, pB.glint, blend),
      grassDark: lerp3(pA.grassDark, pB.grassDark, blend),
      grassMid: lerp3(pA.grassMid, pB.grassMid, blend),
      grassLit: lerp3(pA.grassLit, pB.grassLit, blend),
      leafShadow: lerp3(pA.leafShadow, pB.leafShadow, blend),
      leafMid: lerp3(pA.leafMid, pB.leafMid, blend),
      leafBright: lerp3(pA.leafBright, pB.leafBright, blend),
      leafRim: lerp3(pA.leafRim, pB.leafRim, blend),
      barkDark: lerp3(pA.barkDark, pB.barkDark, blend),
      barkLit: lerp3(pA.barkLit, pB.barkLit, blend),
      shadowTint: lerp3(pA.shadowTint, pB.shadowTint, blend),
      saturation: lerp(pA.saturation, pB.saturation, blend),
      exposure: lerp(pA.exposure, pB.exposure, blend)
    };

    const foliage = weights[0] * 1.0 + weights[1] * 0.88 + weights[2] * 0.0 + weights[3] * 0.94;
    const snow = weights[2];
    const leafLitter = weights[1] * 1.0 + weights[2] * 0.14;
    const fallingLeaves = weights[1] * 1.0 + weights[3] * 0.58 + weights[0] * 0.10;

    return { pal, weights, foliage, snow, leafLitter, fallingLeaves };
  }

  function commitPixel(idx, x, y, r, g, b, pal) {
    r *= pal.exposure;
    g *= pal.exposure;
    b *= pal.exposure;

    const lum = r * 0.2126 + g * 0.7152 + b * 0.0722;
    const sat = 1.0 + (pal.saturation - 1.0) / (1 + lum * 0.52);
    r = lum + (r - lum) * sat;
    g = lum + (g - lum) * sat;
    b = lum + (b - lum) * sat;

    r = (r * (1 + r * 0.24)) / (1 + r * 0.78);
    g = (g * (1 + g * 0.24)) / (1 + g * 0.78);
    b = (b * (1 + b * 0.24)) / (1 + b * 0.78);

    const postLum = r * 0.299 + g * 0.587 + b * 0.114;
    if (postLum > 0.60) {
      const glow = clamp((postLum - 0.60) * 1.9, 0, 1);
      const br = clamp((r * glow * 255) | 0, 0, 255);
      const bg = clamp((g * glow * 255) | 0, 0, 255);
      const bb = clamp((b * glow * 255) | 0, 0, 255);
      bloomU32[idx] = (255 << 24) | (bb << 16) | (bg << 8) | br;
    } else {
      bloomU32[idx] = 0;
    }

    const dither = BAYER4[((y & 3) << 2) | (x & 3)] * 0.036;
    const qr = clamp(Math.round(clamp(r + dither, 0, 1) * 28) / 28, 0, 1);
    const qg = clamp(Math.round(clamp(g + dither, 0, 1) * 28) / 28, 0, 1);
    const qb = clamp(Math.round(clamp(b + dither, 0, 1) * 28) / 28, 0, 1);

    pixelU32[idx] =
      (255 << 24) |
      (((qb * 255 + 0.5) | 0) << 16) |
      (((qg * 255 + 0.5) | 0) << 8) |
      ((qr * 255 + 0.5) | 0);
  }

  function putOverlaySpritePixel(x, y, r, g, b, alpha, pal) {
    const ix = Math.round(x), iy = Math.round(y);
    if (ix < 0 || ix >= W || iy < 0 || iy >= H) return;
    const idx = iy * W + ix;
    if (alpha >= 0.99) {
      commitPixel(idx, ix, iy, r, g, b, pal);
      return;
    }
    let sr = r * pal.exposure, sg = g * pal.exposure, sb = b * pal.exposure;
    sr = (sr * (1 + sr * 0.24)) / (1 + sr * 0.78);
    sg = (sg * (1 + sg * 0.24)) / (1 + sg * 0.78);
    sb = (sb * (1 + sb * 0.24)) / (1 + sb * 0.78);

    const existing = pixelU32[idx];
    const er = (existing & 255) / 255;
    const eg = ((existing >>> 8) & 255) / 255;
    const eb = ((existing >>> 16) & 255) / 255;
    const nr = clamp(er + (sr - er) * alpha, 0, 1);
    const ng = clamp(eg + (sg - eg) * alpha, 0, 1);
    const nb = clamp(eb + (sb - eb) * alpha, 0, 1);

    pixelU32[idx] =
      (255 << 24) |
      (((nb * 255 + 0.5) | 0) << 16) |
      (((ng * 255 + 0.5) | 0) << 8) |
      ((nr * 255 + 0.5) | 0);

    const postLum = sr * 0.299 + sg * 0.587 + sb * 0.114;
    if (postLum > 0.60 && alpha > 0.35) {
      const glow = clamp((postLum - 0.60) * 1.8 * alpha, 0, 1);
      const br = clamp((sr * glow * 255) | 0, 0, 255);
      const bg = clamp((sg * glow * 255) | 0, 0, 255);
      const bb = clamp((sb * glow * 255) | 0, 0, 255);
      bloomU32[idx] = (255 << 24) | (bb << 16) | (bg << 8) | br;
    }
  }

  function renderFrame(displayCtx, displayW, displayH, time, dt, seasonPos) {
    // Responsive resolution: spacious horizontal framing on portrait phones AND widescreen desktops!
    const aspect = clamp(displayW / Math.max(1, displayH), 0.45, 2.2);
    let targetW, targetH;
    if (aspect < 0.88) {
      targetW = 148;
      targetH = clamp(Math.round(targetW / aspect), 170, 268);
    } else {
      targetH = 156;
      targetW = Math.max(148, Math.round(targetH * aspect));
    }
    if (targetW !== W || targetH !== H) {
      buildSceneFields(targetW, targetH);
      gridCanvas = null;
    }

    const { pal, weights, foliage, snow, leafLitter, fallingLeaves } = getBlendedSeason(seasonPos);
    stepEntities(dt, weights);

    // Season-specific dynamic sun position (high bright Summer sun vs low golden-hour Autumn sun!)
    const sunX = W * pal.sunPos[0];
    const sunY = H * pal.sunPos[1];
    const invW = 1 / W, invH = 1 / H;

    const breeze = Math.sin(time * 0.95) * 1.35 + Math.sin(time * 2.05 + 0.7) * 0.55;
    const activeRipples = ripples.map(rp => {
      const p = rp.age / rp.maxAge;
      const radius = 1.8 + Math.pow(p, 0.70) * rp.maxRadius;
      return {
        x: rp.x,
        y: rp.y,
        radius,
        minX: rp.x - radius - 3,
        maxX: rp.x + radius + 3,
        minY: rp.y - (radius + 3) / 2.4,
        maxY: rp.y + (radius + 3) / 2.4,
        fade: (1 - p) * (1 - p) * rp.strength
      };
    });

    const skyTopR = pal.skyTop[0], skyTopG = pal.skyTop[1], skyTopB = pal.skyTop[2];
    const skyMidR = pal.skyMid[0], skyMidG = pal.skyMid[1], skyMidB = pal.skyMid[2];
    const skyHorR = pal.skyHor[0], skyHorG = pal.skyHor[1], skyHorB = pal.skyHor[2];
    const sunR = pal.sunCol[0], sunG = pal.sunCol[1], sunB = pal.sunCol[2];
    const rayR = pal.rayCol[0], rayG = pal.rayCol[1], rayB = pal.rayCol[2];
    const rayStr = pal.rayStrength;
    // Pre-build 256-entry volumetric ray-shaft lookup table ONCE per frame (zero trig in pixel loop!)
    const rayAngleCenter = 0.58 + (pal.sunPos[1] - 0.10) * 0.45;
    const rayCos = Math.cos(rayAngleCenter), raySin = Math.sin(rayAngleCenter);
    const shaftLut = new Float32Array(256);
    for (let i = 0; i < 256; i++) {
      const ang = (i - 128) / 140;
      const cone = Math.max(0, 1 - ang * ang * 2.6);
      const s1 = 0.5 + 0.5 * Math.sin(ang * 25 - time * 0.24);
      const s2 = 0.5 + 0.5 * Math.sin(ang * 47 + time * 0.17);
      shaftLut[i] = cone * cone * (0.20 + (s1 * s1 * 0.72 + s2 * 0.28) * 0.96) * rayStr;
    }

    for (let y = 0; y < H; y++) {
      const ny = y * invH;
      const isSky = y < horizonY;

      let skyR = 0, skyG = 0, skyB = 0;
      if (isSky) {
        if (y < horizonY * 0.55) {
          const kt = y / (horizonY * 0.55);
          skyR = skyTopR + (skyMidR - skyTopR) * kt;
          skyG = skyTopG + (skyMidG - skyTopG) * kt;
          skyB = skyTopB + (skyMidB - skyTopB) * kt;
        } else {
          const kt = (y - horizonY * 0.55) / (horizonY * 0.45);
          skyR = skyMidR + (skyHorR - skyMidR) * kt;
          skyG = skyMidG + (skyHorG - skyMidG) * kt;
          skyB = skyMidB + (skyHorB - skyMidB) * kt;
        }
      }

      const waterDepth = isSky ? 0 : clamp((y - horizonY) / (H * 0.35), 0, 1);
      const rowWaveFreq = isSky ? 0 : (1 / (0.09 + waterDepth * 0.91)) * 12.5 - time * 2.6;
      const swayOffset = Math.round(breeze * (0.4 + ny * 1.55));
      const dySun = y - sunY;
      const dySunNorm = dySun * invH;
      const mistR = pal.mistCol[0], mistG = pal.mistCol[1], mistB = pal.mistCol[2];
      const mistAmt = pal.mistAmt;

      for (let x = 0; x < W; x++) {
        const idx = y * W + x;
        const nx = x * invW;
        const shoreY = shoreLine[x];
        const dxSun = x - sunX;
        const dxSunNorm = dxSun * invW;

        // Fast LUT volumetric sunbeam intensity at this pixel (zero trig/exp per pixel!)
        let beamVal = 0;
        if (rayStr > 0.01) {
          const vRay = dxSun * rayCos + dySun * raySin;
          if (vRay > -6) {
            const uRay = -dxSun * raySin + dySun * rayCos;
            const lutIdx = (128 + (uRay / (Math.max(18, vRay + 26))) * 140) | 0;
            if (lutIdx >= 0 && lutIdx < 256) {
              const sVal = shaftLut[lutIdx];
              if (sVal > 0.004) {
                const distFade = clamp(1.18 - (dxSunNorm * dxSunNorm + dySunNorm * dySunNorm) * 0.78, 0, 1);
                const gapFactor = foliage < 0.15 ? 0.78 : rayCanopyGap[idx];
                beamVal = sVal * distFade * gapFactor;
              }
            }
          }
        }

        let r = 0, g = 0, b = 0;

        if (isSky) {
          r = skyR; g = skyG; b = skyB;

          if (y < horizonY - 6) {
            const cloud = valueNoise(nx * 5.2 - time * 0.02, ny * 10.5 + 3.1);
            if (cloud > 0.58) {
              const cw = smoothstep(0.58, 0.86, cloud) * 0.30;
              r += (sunR - r) * cw;
              g += (sunG - g) * cw;
              b += (sunB - b) * cw;
            }
          }

          // Seasonal solar orb & radiant corona (shifts lower & amber in Autumn, crisp ice-white in Winter!)
          const sd2 = dxSunNorm * dxSunNorm + dySunNorm * dySunNorm;
          const sg = Math.exp(-sd2 * 30) * 0.92 + Math.exp(-sd2 * 280) * 0.65;
          r += sunR * sg;
          g += sunG * sg;
          b += sunB * sg;

          if (y >= farHillTop[x]) {
            const haze = clamp((y - farHillTop[x]) / (H * 0.12), 0, 1);
            const hm = 0.38 - haze * 0.14;
            r = pal.hillFar[0] + (skyHorR - pal.hillFar[0]) * hm;
            g = pal.hillFar[1] + (skyHorG - pal.hillFar[1]) * hm;
            b = pal.hillFar[2] + (skyHorB - pal.hillFar[2]) * hm;
          }
          if (y >= nearPineTop[x]) {
            const tipShade = clamp((y - nearPineTop[x]) * 0.18, 0, 1);
            const pm = 1.12 - tipShade * 0.34;
            r = pal.hillNear[0] * pm;
            g = pal.hillNear[1] * pm;
            b = pal.hillNear[2] * pm;
          }
        } else if (y < shoreY) {
          // --- LAKE WITH SEASONAL REFLECTIONS, MIST, & SUNBEAM SURFACE POOLS ---
          const wn = waterNoise[idx];
          const wave =
            Math.sin(rowWaveFreq + wn + Math.sin(x * 0.32 + time * 1.4) * 0.85) * 0.6 +
            Math.sin(y * 2.1 - time * 3.1 + x * 0.45) * 0.4;

          const wd = waterDepth * 0.88;
          r = pal.waterShallow[0] + (pal.waterDeep[0] - pal.waterShallow[0]) * wd;
          g = pal.waterShallow[1] + (pal.waterDeep[1] - pal.waterShallow[1]) * wd;
          b = pal.waterShallow[2] + (pal.waterDeep[2] - pal.waterShallow[2]) * wd;

          const fresnel = clamp(0.76 - waterDepth * 0.52 + wave * 0.06, 0.15, 0.84);
          const mirrorX = clamp((x + wave * (1.2 + waterDepth * 2.4)) | 0, 0, W - 1);
          const mSky = clamp(waterDepth * 1.4, 0, 1);
          let reflR = skyHorR + (skyMidR - skyHorR) * mSky;
          let reflG = skyHorG + (skyMidG - skyHorG) * mSky;
          let reflB = skyHorB + (skyMidB - skyHorB) * mSky;

          if (y - horizonY < (horizonY - nearPineTop[mirrorX]) * 1.05) {
            reflR = pal.hillNear[0] * 0.82;
            reflG = pal.hillNear[1] * 0.82;
            reflB = pal.hillNear[2] * 0.82;
          }

          if (foliage > 0.04) {
            const rc = reflCanopy[y * W + mirrorX] * foliage;
            if (rc > 0.14) {
              const mirrorY = clamp(Math.round(horizonY - (y - horizonY) * 0.88), 0, horizonY - 1);
              const reflectedLight = canopySun[mirrorY * W + mirrorX];
              const lightMix = reflectedLight * 0.36 * weights[0];
              const rcMix = clamp(rc * (0.78 + weights[0] * 0.65), 0, 0.94);
              reflR += (lerp(pal.leafMid[0] * 0.65, pal.leafBright[0], lightMix) - reflR) * rcMix;
              reflG += (lerp(pal.leafMid[1] * 0.65, pal.leafBright[1], lightMix) - reflG) * rcMix;
              reflB += (lerp(pal.leafMid[2] * 0.65, pal.leafBright[2], lightMix) - reflB) * rcMix;
            }
          }

          r += (reflR - r) * fresnel;
          g += (reflG - g) * fresnel;
          b += (reflB - b) * fresnel;

          // Summer mirror: branch silhouettes break into horizontal ripples.
          // Fade toward the far shore instead of painting a solid shape over the lake.
          if (weights[0] > 0.01) {
            const mirrorY = clamp(Math.round(horizonY - (y - horizonY) * 0.88 + wave * 0.65), 0, horizonY - 1);
            const reflectedIdx = mirrorY * W + mirrorX;
            const reflectedWood = woodMask[reflectedIdx] === 1 ? 1 : 0;
            const reflectedLeaf = reflCanopy[y * W + mirrorX];
            const rippleBreak = 0.72 + wave * 0.22;
            const mirrorStrength = weights[0] * smoothstep(0.06, 0.42, waterDepth) * rippleBreak;
            const shade = clamp((reflectedLeaf * 0.24 + reflectedWood * 0.25) * mirrorStrength, 0, 0.42);
            r += (pal.leafShadow[0] - r) * shade;
            g += (pal.leafShadow[1] - g) * shade;
            b += (pal.waterDeep[2] * 0.65 - b) * shade;
          }

          // Morning / sunset / winter mist ribbon hovering softly near far shore!
          if (mistAmt > 0.02 && waterDepth < 0.36) {
            const mistBand = (1 - waterDepth / 0.36) * mistAmt * (0.65 + 0.35 * Math.sin(nx * 9 + time * 0.35));
            r += (mistR - r) * mistBand;
            g += (mistG - g) * mistBand;
            b += (mistB - b) * mistBand;
          }

          // Water surface lights up warmly wherever sunbeams touch the water!
          if (beamVal > 0.04) {
            const waterHit = beamVal * 0.42;
            r += rayR * waterHit;
            g += rayG * waterHit;
            b += rayB * waterHit;
          }

          // Sun-glitter column aligned dynamically to this season's sun X!
          const sunColAlign = Math.exp(-Math.pow((nx - (pal.sunPos[0] + waterDepth * 0.12)) * 4.5, 2));
          if (sunColAlign > 0.03 && wave > 0.44) {
            const shimmer = (wave - 0.44) * 2.35 * sunColAlign * (0.3 + 0.7 * hash2(x + ((time * 6) | 0), y));
            if (shimmer > 0.09) {
              r += pal.glint[0] * shimmer;
              g += pal.glint[1] * shimmer;
              b += pal.glint[2] * shimmer;
            }
          }

          if (snow > 0.15 && shoreY - y < 4.5 + (wn * 0.4)) {
            const frost = snow * clamp(1 - (shoreY - y) / 7, 0, 0.85);
            r += (0.84 - r) * frost;
            g += (0.90 - g) * frost;
            b += (0.97 - b) * frost;
          }

          for (let ri = 0; ri < activeRipples.length; ri++) {
            const rp = activeRipples[ri];
            if (x < rp.minX || x > rp.maxX || y < rp.minY || y > rp.maxY) continue;
            const dx = x - rp.x;
            const dy = (y - rp.y) * 2.4;
            const diff = Math.abs(Math.hypot(dx, dy) - rp.radius);
            if (diff < 2.0) {
              const ring = (1 - diff / 2.0) * rp.fade * 0.72;
              r += pal.glint[0] * ring;
              g += pal.glint[1] * ring;
              b += pal.glint[2] * ring;
            }
          }
        } else {
          // --- FOREGROUND GRASSY MEADOW (COVERS BURIED TREE ROOTS NATURALLY!) ---
          const gt = grassTex[idx];
          const swayGrassX = x - Math.round(breeze * 0.65);
          const blade = hash2(swayGrassX, y * 2) * 0.32 + gt * 0.72;
          const shadowZone = smoothstep(0.40, 0.82, nx + (gt - 0.5) * 0.24) * (0.42 + foliage * 0.52);
          // Boost grass illumination directly where seasonal sunbeams land on the meadow!
          const sunPatch = clamp((1 - shadowZone) * (0.46 + blade * 0.68) + beamVal * 0.62, 0, 1);

          if (sunPatch < 0.45) {
            const kt = sunPatch / 0.45;
            r = pal.grassDark[0] + (pal.grassMid[0] - pal.grassDark[0]) * kt;
            g = pal.grassDark[1] + (pal.grassMid[1] - pal.grassDark[1]) * kt;
            b = pal.grassDark[2] + (pal.grassMid[2] - pal.grassDark[2]) * kt;
          } else {
            const kt = (sunPatch - 0.45) / 0.55;
            r = pal.grassMid[0] + (pal.grassLit[0] - pal.grassMid[0]) * kt;
            g = pal.grassMid[1] + (pal.grassLit[1] - pal.grassMid[1]) * kt;
            b = pal.grassMid[2] + (pal.grassLit[2] - pal.grassMid[2]) * kt;
          }

          if (y - shoreY < 2.2) {
            r *= 0.64; g *= 0.66; b *= 0.62;
          }

          const fs = flowerSeed[idx];
          if (weights[3] > 0.2 && fs > 0.985 && y > shoreY + 3) {
            const isPink = fs > 0.992;
            r += (1.0 - r) * weights[3];
            g += ((isPink ? 0.72 : 0.95) - g) * weights[3];
            b += ((isPink ? 0.84 : 0.56) - b) * weights[3];
          }

          if (leafLitter > 0.08 && fs > 1.0 - leafLitter * 0.24 && y > shoreY + 2) {
            const warm = hash2(x + 11, y + 3);
            const lm = clamp(leafLitter * 1.1, 0, 1);
            r += (0.82 + warm * 0.18 - r) * lm;
            g += (0.24 + warm * 0.36 - g) * lm;
            b += (0.09 + warm * 0.07 - b) * lm;
          }

          if (snow > 0.05) {
            const snowDrift = smoothstep(0.12, 0.75, snow + (gt - 0.45) * 0.35);
            const snowLit = clamp(0.66 + sunPatch * 0.36, 0, 1.05);
            r += (0.84 * snowLit - r) * snowDrift;
            g += (0.90 * snowLit - g) * snowDrift;
            b += (0.99 * snowLit - b) * snowDrift;
            // Crisp diamond snow-crystal glints under winter light!
            if (snow > 0.5 && fs > 0.991 && sunPatch > 0.42) {
              r = 1.0; g = 1.0; b = 1.0;
            }
          }
        }

        // --- TREE TRUNK (ROOTS BURIED IN SOIL) & OVERHEAD LIMBS ---
        const wm = woodMask[idx];
        if (wm > 0 && (wm === 1 || foliage < 0.75)) {
          const ws = woodShade[idx];
          const ao = woodGroundAO[idx];
          const barkSun = (wm === 2 ? ws : ws * (1 - foliage * 0.32 * smoothstep(0.45, 0.12, ny))) * ao;
          r = (pal.barkDark[0] + (pal.barkLit[0] - pal.barkDark[0]) * barkSun) * (0.75 + 0.25 * ao);
          g = (pal.barkDark[1] + (pal.barkLit[1] - pal.barkDark[1]) * barkSun) * (0.75 + 0.25 * ao);
          b = (pal.barkDark[2] + (pal.barkLit[2] - pal.barkDark[2]) * barkSun) * (0.75 + 0.25 * ao);

          const moss = (weights[0] + weights[3]) * 0.24 * Math.max(0, ws - 0.50) * ao;
          g += moss * 0.28;

          if (snow > 0.1 && woodTopSnow[idx] > 0.05) {
            const cap = clamp(snow * woodTopSnow[idx] * 1.38, 0, 0.96);
            r += (0.89 - r) * cap;
            g += (0.93 - g) * cap;
            b += (1.00 - b) * cap;
          }
        }

        // --- SWAYING FOLIAGE CROWN & GLOWING SEASONAL RIM LIGHT ---
        let coveredByLeaf = false;
        if (foliage > 0.02 && y < H * 0.66) {
          const swayX = clamp(x - swayOffset, 0, W - 1);
          const sIdx = y * W + swayX;
          const dens = canopyBase[sIdx];
          const threshold = 1.0 - foliage;
          if (dens > threshold + 0.04) {
            coveredByLeaf = dens > threshold + 0.26;
            const lit = canopySun[sIdx];
            const cv = canopyVar[sIdx];

            let lr, lg, lb;
            if (lit < 0.38) {
              const kt = lit / 0.38;
              lr = pal.leafShadow[0] + (pal.leafMid[0] - pal.leafShadow[0]) * kt;
              lg = pal.leafShadow[1] + (pal.leafMid[1] - pal.leafShadow[1]) * kt;
              lb = pal.leafShadow[2] + (pal.leafMid[2] - pal.leafShadow[2]) * kt;
            } else if (lit < 0.70) {
              const kt = (lit - 0.38) / 0.32;
              lr = pal.leafMid[0] + (pal.leafBright[0] - pal.leafMid[0]) * kt;
              lg = pal.leafMid[1] + (pal.leafBright[1] - pal.leafMid[1]) * kt;
              lb = pal.leafMid[2] + (pal.leafBright[2] - pal.leafMid[2]) * kt;
            } else {
              const kt = (lit - 0.70) / 0.30;
              lr = pal.leafBright[0] + (pal.leafRim[0] - pal.leafBright[0]) * kt;
              lg = pal.leafBright[1] + (pal.leafRim[1] - pal.leafBright[1]) * kt;
              lb = pal.leafBright[2] + (pal.leafRim[2] - pal.leafBright[2]) * kt;
            }

            if (weights[3] > 0.1 && cv < 0.40) {
              const sm = weights[3] * 0.75;
              lr += (0.28 + lit * 0.48 - lr) * sm;
              lg += (0.58 + lit * 0.38 - lg) * sm;
              lb += (0.20 + lit * 0.18 - lb) * sm;
            }
            if (weights[1] > 0.1) {
              lr += (cv - 0.5) * 0.22 * weights[1];
              lg += (cv - 0.45) * 0.12 * weights[1];
            }

            const alpha = smoothstep(threshold + 0.04, threshold + 0.20, dens);
            r += (lr - r) * alpha;
            g += (lg - g) * alpha;
            b += (lb - b) * alpha;
          }
        }

        // --- APPLY VOLUMETRIC SEASONAL GOD-RAYS ---
        if (beamVal > 0.005) {
          const rayMult = coveredByLeaf ? 0.38 : 1.0;
          r += rayR * beamVal * rayMult;
          g += rayG * beamVal * rayMult;
          b += rayB * beamVal * rayMult;
        }

        const curLum = r * 0.299 + g * 0.587 + b * 0.114;
        if (curLum < 0.22) {
          const st = (0.22 - curLum) * 0.45;
          r += (pal.shadowTint[0] - r) * st;
          g += (pal.shadowTint[1] - g) * st;
          b += (pal.shadowTint[2] - b) * st;
        }

        commitPixel(idx, x, y, r, g, b, pal);
      }
    }

    // --- FOREGROUND ANIMATED ELEMENTS: HUMAN VIGNETTES, SWING, JUMPING FISH, LEAVES & SNOW ---

    // Midground lake human boats (Summer angler & Spring morning rower)
    if (weights[0] > 0.05) renderSummerBoatAngler(time, weights[0], pal);

    // True 3D Front-to-Back Swing Physics (swings out toward the lake & back toward the viewer!)
    const summerRide = smoothstep(0.06, 0.35, weights[0]);
    const swingFreq = 1.35;
    const swingPhase = time * swingFreq;
    const maxSwingRad = lerp(0.09, 0.34, summerRide);
    const theta3D = Math.sin(swingPhase) * maxSwingRad + Math.sin(time * 0.47) * 0.025;
    const zSwing = Math.sin(theta3D); // + = forward toward lake, - = backward toward camera
    const persp = 1 - zSwing * 0.14;
    const halfSpan = (swingAnchorR.x - swingAnchorL.x) * 0.5 * persp;
    const anchorMidX = (swingAnchorL.x + swingAnchorR.x) * 0.5;
    const midSeatX = anchorMidX - zSwing * 4.2 + Math.sin(time * 0.6) * 0.5;
    const baseHangY = (swingAnchorL.y + swingAnchorR.y) * 0.5 + Math.cos(theta3D) * swingRopeLen;
    const seatY = baseHangY - zSwing * (swingRopeLen * 0.13);

    const endLX = midSeatX - halfSpan;
    const endRX = midSeatX + halfSpan;
    const endLY = seatY;
    const endRY = seatY;

    // Ground shadow glides forward & back across the grass with the 3D swing!
    const baseGroundY = shoreLine[clamp(Math.round(anchorMidX), 0, W - 1)] + 5.5;
    const shadowX = anchorMidX - zSwing * 4.2;
    const shadowY = baseGroundY - zSwing * 4.8;
    const plankHalfW = halfSpan + 2.8 * persp;
    drawSmoothLimb(shadowX - plankHalfW, shadowY, shadowX + plankHalfW, shadowY, 0.95 * persp, 0.95 * persp, [0.03, 0.05, 0.07], 0.28, pal, 0);

    // Draw both taut woven swing ropes
    for (const [ax, ay, ex, ey] of [
      [swingAnchorL.x, swingAnchorL.y, endLX, endLY],
      [swingAnchorR.x, swingAnchorR.y, endRX, endRY]
    ]) {
      const steps = Math.ceil(Math.hypot(ex - ax, ey - ay));
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const knot = (i & 1) ? 0.74 : 0.56;
        putOverlaySpritePixel(ax + (ex - ax) * t, ay + (ey - ay) * t, 0.66 * knot + 0.14, 0.56 * knot + 0.12, 0.40 * knot + 0.09, 0.94, pal);
      }
    }

    // Draw wooden swing plank first when empty, or integrate cleanly with back-view seated child!
    const seatLeft = Math.round(endLX - 2.6 * persp);
    const seatRight = Math.round(endRX + 2.6 * persp);
    for (let sx = seatLeft; sx <= seatRight; sx++) {
      if (snow > 0.28) {
        putOverlaySpritePixel(sx, seatY - 2, 0.92, 0.96, 1.00, clamp(snow * 1.25, 0, 0.96), pal);
      }
      putOverlaySpritePixel(sx, seatY - 1, 0.58 + rayR * 0.22, 0.42 + rayG * 0.16, 0.26 + rayB * 0.10, 1.0, pal);
      putOverlaySpritePixel(sx, seatY, 0.46, 0.32, 0.19, 1.0, pal);
      putOverlaySpritePixel(sx, seatY + 1, 0.24, 0.16, 0.10, 1.0, pal);
    }

    if (weights[0] > 0.05) {
      renderSummerSwingChild(midSeatX, seatY, endLX, endRX, zSwing, swingPhase, persp, weights[0], time, pal);
    }

    // Seasonal human vignettes on the meadow & lake!
    if (weights[1] > 0.05) renderAutumnScene(time, weights[1], pal);
    if (weights[2] > 0.05) renderWinterLanternScene(time, weights[2], pal);
    if (weights[3] > 0.05) renderSpringScene(time, weights[3], pal);

    // Sleek Leaping Fish
    for (let fi = 0; fi < fishes.length; fi++) {
      const f = fishes[fi];
      const u = clamp(f.age / f.duration, 0, 1);
      if (u >= 1) continue;
      const fx = f.x0 + f.spanX * u;
      const arc = 4 * f.apexH * u * (1 - u);
      const fy = f.y0 - arc;

      if (u < 0.18 || u > 0.82) {
        const cx = u < 0.5 ? f.x0 : f.x0 + f.spanX;
        for (let dx = -2; dx <= 2; dx++) {
          putOverlaySpritePixel(cx + dx, f.y0 - (dx === 0 ? 1 : 0), 0.96, 0.98, 1.00, 0.84, pal);
        }
      }

      const vx = f.spanX;
      const vy = -4 * f.apexH * (1 - 2 * u);
      const vLen = Math.max(0.001, Math.hypot(vx, vy));
      const tx = vx / vLen, ty = vy / vLen;
      const nx = -ty, ny = tx;

      const reflY = f.y0 + arc * 0.38;
      if (reflY < shoreLine[clamp(Math.round(fx), 0, W - 1)]) {
        putOverlaySpritePixel(fx, reflY, 0.72, 0.78, 0.82, 0.28, pal);
        putOverlaySpritePixel(fx - tx * 2, reflY, 0.60, 0.68, 0.74, 0.22, pal);
      }

      const lenScale = clamp(f.depthScale * 1.15, 0.78, 1.32);
      const isWarmKoi = f.variant > 0.45;
      for (let seg = -5; seg <= 4; seg++) {
        const wag = seg < -2 ? Math.sin(time * 30 + fi) * 0.8 * (-2 - seg) : 0;
        const bx = fx + tx * seg * lenScale * 0.85 + nx * wag;
        const by = fy + ty * seg * lenScale * 0.85 + ny * wag;

        if (seg === -5) {
          putOverlaySpritePixel(bx + nx * 1.3, by + ny * 1.3, 0.92, 0.88, 0.82, 0.92, pal);
          putOverlaySpritePixel(bx - nx * 1.3, by - ny * 1.3, 0.92, 0.88, 0.82, 0.92, pal);
          continue;
        }

        const backR = isWarmKoi ? 0.92 : 0.24;
        const backG = isWarmKoi ? 0.44 : 0.48;
        const backB = isWarmKoi ? 0.18 : 0.52;
        putOverlaySpritePixel(bx, by, backR, backG, backB, 1.0, pal);
        if (seg >= -2 && seg <= 2) {
          putOverlaySpritePixel(bx + nx * 0.95, by + ny * 0.95, 1.00, 0.97, 0.88, 1.0, pal);
        }
      }
    }

    for (let si = 0; si < splashes.length; si++) {
      const sp = splashes[si];
      const alpha = clamp(1 - sp.age / sp.maxAge, 0, 1);
      putOverlaySpritePixel(sp.x, sp.y, pal.glint[0], pal.glint[1], pal.glint[2], alpha * 0.92, pal);
    }

    // Shimmering Sunbeam Dust/Pollen Motes (glow brightly when drifting inside sun rays!)
    for (let i = 0; i < lightMotes.length; i++) {
      const lm = lightMotes[i];
      const mx = ((lm.x + time * lm.driftX + Math.sin(time * 0.8 + lm.phase) * 5) % W + W) % W;
      const my = ((lm.y + time * lm.driftY + Math.cos(time * 0.7 + lm.phase) * 4) % H + H) % H;
      const angle = Math.atan2(my - sunY, mx - sunX);
      const inCone = Math.exp(-Math.pow((angle - 0.62) * 2.4, 2));
      if (inCone > 0.25) {
        const twinkle = (0.5 + 0.5 * Math.sin(time * 2.6 + lm.phase)) * inCone * rayStr;
        if (twinkle > 0.14) {
          putOverlaySpritePixel(mx, my, rayR, rayG, rayB, clamp(twinkle * 1.25, 0, 0.9), pal);
        }
      }
    }

    // Falling Autumn Leaves & Spring Cherry Petals
    if (fallingLeaves > 0.05) {
      const activeCount = Math.floor(drops.length * clamp(fallingLeaves, 0, 1));
      const isSpringBlossom = weights[3] > weights[1];
      for (let i = 0; i < activeCount; i++) {
        const d = drops[i];
        const age = (time + d.offset) % d.cycle;
        const tFall = Math.min(age, d.cycle * 0.74);
        const lx = ((d.x + tFall * d.drift + Math.sin(tFall * d.swayFreq + d.phase) * d.swayAmp) % W + W) % W;
        const ly = d.y + tFall * d.fallSpeed;
        if (ly >= H - 2) continue;

        const lr = isSpringBlossom ? 0.99 : 0.88 + d.hueShift * 0.12;
        const lg = isSpringBlossom ? 0.75 + d.hueShift * 0.20 : 0.26 + d.hueShift * 0.46;
        const lb = isSpringBlossom ? 0.84 + d.hueShift * 0.14 : 0.09 + d.hueShift * 0.08;
        putOverlaySpritePixel(lx, ly, lr, lg, lb, 0.94, pal);
        if (Math.sin(time * 4.5 + d.phase) > 0.1) {
          putOverlaySpritePixel(lx + 1, ly, lr * 0.92, lg * 0.92, lb * 0.92, 0.85, pal);
        }
      }
    }

    // Winter Snowfall
    if (snow > 0.04) {
      const flakeCount = Math.floor(snowflakes.length * clamp(snow * 1.15, 0, 1));
      for (let i = 0; i < flakeCount; i++) {
        const sf = snowflakes[i];
        const scale = 0.45 + sf.depth * 0.85;
        const sx = ((sf.x + time * (5.5 + sf.depth * 7.5) + Math.sin(time * 1.3 + sf.phase) * sf.sway) % W + W) % W;
        const sy = ((sf.y + time * sf.speedY * scale) % H + H) % H;
        const alpha = (0.40 + sf.depth * 0.56) * clamp(snow * 1.3, 0, 1);
        putOverlaySpritePixel(sx, sy, 0.96, 0.98, 1.00, alpha, pal);
        if (sf.depth > 0.82) {
          putOverlaySpritePixel(sx + 1, sy, 0.92, 0.95, 1.00, alpha * 0.55, pal);
          putOverlaySpritePixel(sx, sy + 1, 0.92, 0.95, 1.00, alpha * 0.55, pal);
        }
      }
    }

    // Summer Fireflies & Spring Butterflies
    if (weights[0] > 0.12) {
      for (let i = 0; i < fireflies.length; i++) {
        const ff = fireflies[i];
        const pulse = Math.pow(0.5 + 0.5 * Math.sin(time * ff.speed * 2.2 + ff.phase), 3);
        if (pulse < 0.18) continue;
        const fx = ff.x + Math.sin(time * 0.7 + ff.phase) * 9;
        const fy = ff.y + Math.cos(time * 0.9 + ff.phase * 1.3) * 6;
        putOverlaySpritePixel(fx, fy, 1.00, 0.95, 0.44, pulse * weights[0] * 0.95, pal);
      }
    }

    if (weights[3] > 0.25) {
      for (let bi = 0; bi < 2; bi++) {
        const bx = W * (0.36 + bi * 0.22) + Math.sin(time * 0.85 + bi * 2.4) * (W * 0.11);
        const by = H * (0.64 + bi * 0.05) + Math.sin(time * 2.6 + bi * 1.7) * 7;
        const wingOpen = Math.sin(time * 15 + bi * 2) > -0.2;
        const alpha = weights[3];
        putOverlaySpritePixel(bx, by, 1.0, 0.95, 0.75, alpha, pal);
        if (wingOpen) {
          putOverlaySpritePixel(bx - 1, by - 1, 1.0, 0.85, 0.90, alpha * 0.95, pal);
          putOverlaySpritePixel(bx + 1, by - 1, 1.0, 0.85, 0.90, alpha * 0.95, pal);
        }
      }
    }

    // --- FINAL MULTI-PASS DISPLAY COMPOSITE ---
    pixelCtx.putImageData(imageData, 0, 0);
    bloomCtx.putImageData(bloomData, 0, 0);

    displayCtx.save();
    displayCtx.imageSmoothingEnabled = false;
    displayCtx.drawImage(pixelCanvas, 0, 0, displayW, displayH);

    const scaleX = displayW / W, scaleY = displayH / H;
    if (scaleX >= 3 && scaleY >= 3) {
      ensureGridOverlay(displayW, displayH, scaleX, scaleY);
      if (gridCanvas) displayCtx.drawImage(gridCanvas, 0, 0);
    }

    hazeCtx.imageSmoothingEnabled = true;
    hazeCtx.clearRect(0, 0, hazeCanvas.width, hazeCanvas.height);
    hazeCtx.drawImage(pixelCanvas, 0, 0, hazeCanvas.width, hazeCanvas.height);

    displayCtx.imageSmoothingEnabled = true;
    displayCtx.globalAlpha = 0.12;
    displayCtx.drawImage(hazeCanvas, 0, 0, displayW, displayH);

    hazeCtx.clearRect(0, 0, hazeCanvas.width, hazeCanvas.height);
    hazeCtx.drawImage(bloomCanvas, 0, 0, hazeCanvas.width, hazeCanvas.height);

    displayCtx.globalCompositeOperation = 'screen';
    displayCtx.globalAlpha = 0.68;
    displayCtx.drawImage(hazeCanvas, 0, 0, displayW, displayH);
    displayCtx.restore();
  }

  return {
    renderFrame,
    setFishSplashCallback,
    triggerManualFishJump: () => spawnJumpingFish()
  };
})();
