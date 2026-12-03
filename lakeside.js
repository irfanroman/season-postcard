// All scenery is drawn on an integer pixel grid. Cache the landscape so that
// only the breeze, water, weather and swing need painting between frames.
const Lakeside = (() => {
  const width = 400;
  const height = 308;
  const horizon = 157;
  const palettes = {
    winter: {
      sky: ['#91aab8','#a9bec8','#c4d4da','#dce5e4'], sun: '#eff1e9',
      hills: ['#b8c7d1','#9baebf','#8197ab'], pines: ['#748896','#536b80','#384f64'],
      lake: ['#9babb6','#7f96a6','#677e91','#50677f','#405871'], glint: '#cedae0',
      bank: ['#edf1ee','#dce6e9','#c8d6e0','#acbed0'], 
      bark: ['#292a2c','#423c39','#5a5048','#77695a'], leaves: [], particle: '#f5f6ee'
    },
    summer: {
      sky: ['#78aeb8','#a1c9c7','#d5d6b0','#fae0aa'], sun: '#fff2c2',
      hills: ['#b7c8ae','#92b4a3','#71978d'], pines: ['#74978a','#547a70','#375e59'],
      lake: ['#a8c6b5','#86b3ac','#689f9b','#518b8b','#417978'], glint: '#eddda9',
      bank: ['#a8b969','#97ab5f','#849958','#6e8751'],
      bark: ['#342f2c','#4a3d33','#67543e','#89704c'], leaves: ['#364f42','#527046','#789448','#a9af5e'], particle: '#fff0a2'
    },
    autumn: {
      sky: ['#ab96a1','#c9a9a3','#eabca2','#f6d5ad'], sun: '#ffe4af',
      hills: ['#c8aeaa','#b1989c','#9c8588'], pines: ['#978783','#7a6869','#614f52'],
      lake: ['#c7a99e','#b39a99','#9b8991','#857d86','#717782'], glint: '#efcda7',
      bank: ['#d4a263','#c28b53','#ae764d','#946649'],
      bark: ['#392e31','#523e3b','#6e5145','#936951'], leaves: ['#824b40','#ac5941','#d77a42','#ecac59'], particle: '#df8541'
    },
    spring: {
      sky: ['#94bccd','#b4d4d7','#d7e3d9','#f3e8ce'], sun: '#fff4d5',
      hills: ['#c1cecc','#a8bdbd','#8da8a8'], pines: ['#82a29a','#698e83','#51756e'],
      lake: ['#bed1c8','#9cbfba','#81abae','#6a979e','#588a94'], glint: '#e8e8cc',
      bank: ['#b4c98a','#a1bb80','#91ab75','#799569'],
      bark: ['#393337','#544346','#715753','#987469'], leaves: ['#84646d','#b78190','#dea2b1','#f3cbd1'], particle: '#f7c6d2'
    }
  };

  function randomSource(seed) {
    return () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }

  function pixel(g, x, y, w, h, color) {
    g.fillStyle = color;
    g.fillRect(Math.round(x), Math.round(y), w, h);
  }

  function stroke(g, x, y, endX, endY, color, size = 1) {
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(endX - x), Math.abs(endY - y))));
    for (let i = 0; i <= steps; i++) {
      pixel(g, x + (endX - x) * i / steps, y + (endY - y) * i / steps, size, size, color);
    }
  }

  function band(g, top, bottom, colors, rand) {
    for (let y = top; y < bottom; y++) {
      const shade = (y - top) / (bottom - top) * (colors.length - 1);
      const base = Math.floor(shade);
      pixel(g, 0, y, width, 1, colors[base]);
      for (let x = 0; x < width; x++) {
        const threshold = ((x % 2) * 2 + ((x + y) % 2) + rand() * 0.8) / 4;
        if (shade - base > threshold) pixel(g, x, y, 1, 1, colors[base + 1]);
      }
    }
  }

  function shore(x) {
    return 250 + 2 * Math.sin(x / 19) + 3 * Math.sin(x / 56) - 18 * (x / width) ** 3;
  }

  function distance(g, p, rand) {
    band(g, 0, horizon, p.sky, rand);
    // Stepped solar disc and thin streaks of high cloud.
    for (let y = -9; y <= 9; y++) {
      const r = Math.floor(Math.sqrt(91 - y * y));
      pixel(g, 87 - r, 82 + y, 2 * r + 1, 1, p.sun);
    }
    g.globalAlpha = 0.34;
    for (let i = 0; i < 42; i++) {
      pixel(g, rand() * width, 62 + rand() * 36, Math.floor(4 + rand() * 31), 1, p.sky[3]);
    }
    g.globalAlpha = 1;
    p.hills.forEach((color, layer) => {
      let rough = 0;
      for (let x = 0; x < width; x++) {
        rough = rough * 0.86 + (rand() - 0.5) * 1.3;
        const ridge = Math.abs(Math.sin(x / 56 + layer * 2.7)) * 16 + Math.sin(x / 17 + layer) * 3;
        const y = Math.floor(100 + 15 * layer + ridge + rough);
        pixel(g, x, y, 1, horizon - y, color);
      }
    });
    p.pines.forEach((color, layer) => {
      const base = horizon - 8 + 4 * layer;
      for (let x = -5; x < width; x += 1 + rand() * 2.8) {
        const h = Math.floor(4 + rand() * 7 + 3 * Math.sin(x / 31 + layer));
        for (let k = 0; k < h; k++) {
          const r = Math.floor(k * (0.18 + rand() * 0.16));
          pixel(g, x - r, base - h + k, 1 + r * 2, 1, color);
        }
      }
    });
    band(g, horizon, height, p.lake, rand);
    // Break the reflected treeline into irregular horizontal slices.
    g.globalAlpha = 0.35;
    for (let y = 0; y < 38; y++) {
      const shift = Math.round(Math.sin(y * 0.9) * y / 7);
      g.drawImage(g.canvas, 0, horizon - 1 - y, width, 1, shift, horizon + y, width, 1);
    }
    g.globalAlpha = 1;
    for (let i = 0; i < 3100; i++) {
      const x = rand() * width;
      const y = horizon + rand() * 103;
      g.globalAlpha = 0.09 + rand() * 0.22;
      pixel(g, x, y, Math.floor(1 + rand() ** 2 * (y - horizon + 8) / 9), 1,
        i % 3 ? p.glint : p.pines[2]);
    }
    g.globalAlpha = 1;
  }

  function ground(g, p, season, rand) {
    for (let x = 0; x < width; x++) {
      const y = Math.round(shore(x) + rand() * 2);
      pixel(g, x, y, 1, height - y, p.bank[1]);
      pixel(g, x, y - 1, 1, 4, p.bank[0]);
    }
    for (let i = 0; i < 4300; i++) {
      const x = rand() * width;
      const y = rand() * 76 + 234;
      if (y < shore(x) + 3) continue;
      const shade = Math.sin(y / 4 + x / 27) + Math.sin(x / 12 + y / 6);
      const color = p.bank[shade > 0.9 ? 3 : shade < -0.6 ? 0 : 2];
      pixel(g, x, y, Math.floor(rand() * 4 + 1), 1, color);
      if (season !== 'winter' && i % 8 === 0) {
        stroke(g, x, y, x + 1, y - 2 - rand() * 3, p.bank[3]);
        if (i % 24 === 0) pixel(g, x + 1, y - 4, 2, 1, p.leaves[3]);
      }
    }
  }

  function tree(g, p, season, rand) {
    // Connected tapering limbs. Each control point is [x, y, radius].
    const limbs = [
      [[335,262,4],[360,247,15],[369,209,16],[374,141,17],[381,83,18],[394,25,22],[401,-18,28]],
      [[361,249,12],[381,253,7],[406,263,2]],
      [[380,107,13],[354,91,9],[327,77,7],[291,64,5],[254,59,4],[209,58,3],[166,54,3],[119,56,2],[80,66,2],[47,71,1],[17,84,1],[-5,103,1]],
      [[389,49,17],[350,32,12],[303,21,8],[258,17,6],[220,8,5],[174,4,4],[127,8,3],[72,4,2],[-6,12,2]],
      [[330,78,5],[308,61,4],[283,42,2],[260,32,1],[244,15,1]],
      [[211,58,3],[194,47,2],[181,34,1],[166,24,1]],
      [[121,56,2],[104,67,2],[85,84,1],[67,97,1]],
      [[351,33,7],[339,15,4],[322,-7,2]],
      [[260,17,4],[230,24,2],[194,25,1],[158,33,1]]
    ];
    function leaves(x, y) {
      if (!p.leaves.length) return;
      for (let l = 0; l < 32; l++) {
        const dx = (rand() + rand() - 1) * 12;
        const dy = (rand() + rand() - 1) * 7;
        const shade = Math.max(0, Math.min(3, Math.floor(1.6 - dy / 3 + rand() - 0.5)));
        pixel(g, x + dx, y + dy, 2 + Math.floor(rand() * 3), 2, p.leaves[shade]);
      }
    }
    // Slender trailing willow shoots leave the centre open around the swing.
    for (const limb of limbs.slice(2)) {
      for (let i = 1; i < limb.length; i++) {
        const [x,y] = limb[i];
        for (let j = 0; j < 4; j++) {
          const t = rand();
          let tx = x + (limb[i - 1][0] - x) * t;
          let ty = y + (limb[i - 1][1] - y) * t;
          const dir = rand() < 0.75 ? -1 : 1;
          const length = 2 + Math.floor(rand() * 5);
          for (let k = 0; k < length; k++) {
            const nx = tx + dir * (k === 0 ? 4 + rand() * 8 : rand() * 3);
            const ny = ty + (k === 0 ? rand() * 12 - 6 : 2 + rand() * 6);
            stroke(g, tx, ty, nx, ny, k < 2 ? p.bark[1] : p.bark[3]);
            if (k % 2 === 0) leaves(nx, ny);
            tx = nx; ty = ny;
          }
        }
      }
    }
    for (const limb of limbs) {
      for (let i = 1; i < limb.length; i++) {
        const [x,y,r] = limb[i - 1], [ex,ey,er] = limb[i];
        const dx = ex - x, dy = ey - y, len = Math.hypot(dx,dy);
        for (let j = 0; j <= Math.ceil(len * 1.3); j++) {
          const t = j / Math.ceil(len * 1.3);
          const radius = r + (er - r) * t;
          for (let a = -Math.ceil(radius); a <= radius; a++) {
            const grain = Math.sin(a * 1.7 + Math.sin(t * 4)) + Math.sin(a * 0.8);
            const shade = (a / radius + 1) * 0.75 + grain * 0.7 + rand() * 0.65;
            const color = season === 'winter' && i > 0 && dx < -8 && a > radius - 1.5 && rand() > 0.22
              ? p.bank[1] : p.bark[Math.max(0, Math.min(3, Math.floor(shade)))];
            pixel(g, x + dx * t - dy / len * a, y + dy * t + dx / len * a, 2, 2, color);
          }
        }
      }
    }
  }

  const cache = new Map();
  function build(season) {
    const surface = document.createElement('canvas');
    surface.width = width;
    surface.height = height;
    const g = surface.getContext('2d');
    const rand = randomSource(8417);
    const p = palettes[season];
    distance(g, p, rand);
    if (season === 'winter') {
      band(g, horizon, height, ['#b9cbd3', '#a4c0cf', '#a2bdce', '#c5d8de'], rand);
      for (let i = 0; i < 240; i++) {
        const x = rand() * width, y = horizon + 1 + rand() * 98;
        const length = (y - horizon) * (0.05 + rand() * 0.18);
        stroke(g, x, y, x + length, y - length * 0.14, i % 4 ? '#bed2db' : '#96b3c2');
      }
    }
    const foreground = surface.cloneNode(false);
    const front = foreground.getContext('2d');
    ground(front, p, season, rand);
    tree(front, p, season, randomSource(352));
    const motes = Array.from({length: season === 'winter' ? 100 : 32}, () => ({
      x: rand() * width, y: rand() * height, speed: 0.4 + rand(), phase: rand() * 6.28
    }));
    return {surface, foreground, motes};
  }

  const outfits = {
    spring: {coat: '#c57f91', trim: '#ffe2b6', flag: '#eaa7ba', speed: 0.055},
    summer: {coat: '#328e91', trim: '#ffcf83', flag: '#f5b757', speed: 0.075},
    autumn: {coat: '#ac5744', trim: '#efad58', flag: '#b85f47', speed: 0.049},
    winter: {coat: '#4d728e', trim: '#d98769', flag: '#accbd7', speed: 0.031}
  };

  function stamp(g, x, y, rows, colors) {
    rows.forEach((row, dy) => {
      for (let dx = 0; dx < row.length; dx++) {
        const color = colors[row[dx]];
        if (color) pixel(g, x + dx, y + dy, 1, 1, color);
      }
    });
  }

  // A shared silhouette keeps the child recognizable from the first step to the seat.
  const coatBack = [
    '   hhhh   ', '  hHHhhh  ', ' hHHhhhhh ', ' hhhhhhhh ',
    ' shhhhhhS ', '  shhhhs  ', '   ssss   ', '  tttttt  ',
    ' cCCCCCCc ', ' cCCccCCc ', ' ccCccCcc ', ' ccCccCcc ',
    ' ccCccCcc ', ' ccCCCCcc ', '  dddddd  '
  ];

  function person(g, season, x, hips, options) {
    const {parent, stride, riding, sideView} = options;
    const outfit = outfits[season];
    const coat = options.color || (parent ? palettes[season].pines[2] : outfit.coat);
    const trim = parent ? palettes[season].bank[2] : outfit.trim;
    g.save();
    g.translate(Math.round(x), Math.round(hips));
    const size = perspective(options.groundY ?? hips + 10) * (options.height ?? (parent ? 1.3 : 1));
    g.scale(size, size);
    const hair = '#453936', trousers = '#424e5b';
    for (const side of [-1, 1]) {
      const outward = riding ? side : side * stride;
      const heel = side * 2 + outward;
      const ankle = riding ? 5 + Math.cos(stride) : 8 - Math.max(0, outward) * 0.4;
      stroke(g, side * 2, -1, heel, ankle, trousers, 2);
      pixel(g, heel - 1, ankle, 4, 2, '#524440');
    }
    stamp(g, -5, -15, coatBack, {
      h:hair, H:'#755344', s:'#d9a381', S:'#bd856b', c:coat, C:coat, t:trim, d:trousers
    });
    if (sideView) {
      pixel(g, -4, -12, 2, 3, '#e6b28d');
      pixel(g, -5, -11, 1, 1, '#e6b28d');
    }
    for (const side of [-1, 1]) {
      const handX = options.thinking ? side * 2 : riding ? side * 7 : side * 4 + stride * side * 0.4;
      const handY = options.thinking ? (side > 0 ? -11 : -1) : riding ? -10 : -2;
      stroke(g, side * 3, -7, handX, handY, coat, 2);
      pixel(g, handX, handY, 2, 2, '#dbac87');
    }
    if (season === 'summer' || season === 'winter') {
      const hat = season === 'summer' ? '#dcb77d' : trim;
      pixel(g, -3, -17, 6, 3, hat);
      pixel(g, -5, -15, 10, 2, hat);
      if (season === 'winter') pixel(g, -1, -19, 2, 2, '#e5dad1');
    } else if (season === 'spring' && !parent) {
      stamp(g, 1, -14, [' p ', 'pop', ' p '], {p:'#fbc3ce', o:'#ffd174'});
    } else if (season === 'autumn') {
      pixel(g, 2, -8, 2, 5, trim);
    }
    g.restore();
  }

  function ease(t) {
    t = Math.min(1, Math.max(0, t));
    return t * t * (3 - 2 * t);
  }

  function perspective(groundY) {
    return (groundY - horizon) / 100;
  }

  const players = [
    {x: 145, y: 256, color: '#e8b765'},
    {x: 215, y: 268, color: '#528a9a'},
    {x: 179, y: 278, color: '#bf6552'}
  ];

  function football(g, time) {
    const pass = time / 2.4;
    const sender = Math.floor(pass) % players.length;
    const next = (sender + 1) % players.length;
    const t = pass % 1;
    const ballX = players[sender].x + (players[next].x - players[sender].x) * t;
    const ballY = players[sender].y + (players[next].y - players[sender].y) * t;
    const actors = players.map((player, i) => ({
      y: player.y, draw() {
        const approach = Math.sin(Math.PI * t);
        const x = player.x + Math.sign(ballX - player.x) * 5 * approach;
        const kick = i === sender ? 6 * (1 - ease(t * 4)) : 0;
        person(g, 'summer', x, player.y - 9 * perspective(player.y), {
          groundY: player.y, stride: Math.sin(time * 7 + i) * approach * 2 + kick,
          sideView: x > ballX, color: player.color
        });
      }
    }));
    actors.push({y: ballY + 0.1, draw() {
      const size = perspective(ballY);
      const bounce = Math.abs(Math.sin(t * Math.PI * 2)) * 6 * (1 - t);
      pixel(g, ballX - 3 * size, ballY, Math.round(6 * size), 1, '#788552');
      g.save();
      g.translate(Math.round(ballX), Math.round(ballY - size * (5 + bounce)));
      g.scale(size, size);
      stamp(g, -2, 0, [' www ', 'wwdww', 'wddww', 'wwwdw', ' dww '], {w:'#f4e8c9', d:'#454849'});
      g.restore();
    }});
    actors.sort((a, b) => a.y - b.y).forEach(actor => actor.draw());
  }

  const skateRoutes = [
    {x: 102, y: 176, offset: 1.2}, {x: 228, y: 188, offset: 3.1},
    {x: 147, y: 208, offset: 0}, {x: 285, y: 226, offset: 2.3}
  ];

  function skaters(g, time) {
    for (const route of skateRoutes) {
      const phase = time * 0.29 + route.offset;
      const y = route.y + 3 * Math.cos(phase);
      const size = perspective(y);
      const x = route.x + 100 * size * Math.sin(phase);
      const kick = Math.sin(time * 2.8 + route.offset);
      g.save();
      g.translate(Math.round(x), Math.round(y));
      g.scale(Math.cos(phase) > 0 ? size : -size, size);
      pixel(g, -9, 0, 12, 1, '#e0e8e9');
      stroke(g, 0, -9, -2, -2, '#283543', 2);
      stroke(g, 0, -8, -5 - kick * 3, -3 - kick, '#283543', 2);
      pixel(g, -3, 0, 5, 1, '#eff4ed');
      pixel(g, -6 - kick * 3, -2 - kick, 5, 1, '#eff4ed');
      stroke(g, 0, -10, 2, -16, '#283543', 4);
      stroke(g, 3, -14, 9, -13 + kick, '#283543', 2);
      stroke(g, 1, -14, -5, -16 - kick, '#283543', 2);
      pixel(g, 3, -20, 4, 4, '#283543');
      pixel(g, 2, -21, 5, 2, '#283543');
      g.restore();
    }
  }

  function visitors(g, season, time, seatX, seatY, phase) {
    const walk = ease(time / 5.5);
    const climb = ease((time - 5.5) / 1.4);
    const step = Math.sin(time * 7) * Math.sin(Math.PI * walk);
    const feet = 269 - 12 * walk;
    person(g, season, 328 - 54 * walk, feet - 13 - Math.abs(step), {
      parent: true, stride: step * 3, riding: false, sideView: walk < 0.97
    });
    const childX = 312 - 79 * walk;
    const childHips = feet - 9 - Math.abs(step);
    person(g, season, childX + (seatX + 26 - childX) * climb,
      childHips + (seatY - childHips) * climb - 4 * Math.sin(Math.PI * climb), {
        parent: false, stride: climb === 1 ? phase : step * 4,
        riding: climb > 0.55, sideView: walk < 0.97
      });
  }

  // Routes run from the far bank towards the viewer in drawing order.
  // The distance below the horizon sets both hull size and apparent speed.
  const routes = [
    {waterline: 168, start: 0.16, direction: 1},
    {waterline: 175, start: 0.43, direction: -1},
    {waterline: 183, start: 0.78, direction: 1},
    {waterline: 194, start: 0.69, direction: -1},
    {waterline: 208, start: 0.50, direction: 1},
    {waterline: 226, start: 0.22, direction: -1}
  ];

  function drawRowboats(g, season, time) {
    const p = palettes[season];
    const margin = 42;
    const span = width + 2 * margin;
    for (const route of routes) {
      const scale = (route.waterline - horizon) / 57;
      const strokePhase = time * 2.3 + route.start * 29;
      const progress = (route.start * span + time * 9 * scale) % span;
      const x = Math.round((route.direction > 0 ? progress : span - progress) - margin);
      const y = Math.round(route.waterline + Math.sin(strokePhase) * scale * 0.5);
      const ink = route.waterline < 180 ? p.pines[1] : p.pines[2];
      g.save();
      g.translate(x, y);
      g.scale(route.direction * scale, scale);
      for (let i = 0; i < 3; i++) {
        pixel(g, -22 - i * 4 + Math.sin(strokePhase + i), i, 5 - i, 1, p.glint);
      }
      const lean = Math.round(Math.sin(strokePhase) * 2);
      pixel(g, lean - 3, -12, 4, 4, ink);
      stroke(g, lean - 2, -8, -1, -4, ink, 3);
      stroke(g, lean, -7, 4, -6, ink, 2);
      // Low gunwales, pointed bow and a darker band at the waterline.
      pixel(g, -17, -5, 3, 2, ink);
      pixel(g, 14, -6, 4, 3, ink);
      pixel(g, -16, -4, 33, 2, ink);
      pixel(g, -14, -2, 29, 2, ink);
      pixel(g, -10, 0, 21, 1, p.pines[2]);
      const bladeX = 2 + Math.sin(strokePhase) * 10;
      const bladeY = 2 + Math.cos(strokePhase) * 2;
      stroke(g, 4, -6, bladeX, bladeY, p.pines[1]);
      pixel(g, bladeX - 1, bladeY, 3, 2, ink);
      if (bladeY > 3) pixel(g, bladeX + 2, bladeY + 1, 4, 1, p.glint);
      g.restore();
    }
  }
  function draw(g, season, time) {
    if (!cache.has(season)) cache.set(season, build(season));
    const {surface, foreground, motes} = cache.get(season);
    const p = palettes[season];
    g.drawImage(surface, 0, 0);
    const swingTime = season === 'winter' ? Math.max(0, time - 6.9) : time;
    const phase = swingTime * 1.22;
    const amplitude = {summer: 0.08, spring: 0.92, autumn: 0.12, winter: 1}[season];
    const depth = Math.sin(phase) * ease(swingTime / 2) * amplitude;
    const sway = -depth * 2;
    const seatY = 240 - Math.round(depth * 4 + depth * depth * 2);
    const seatX = Math.round(210 + sway);
    for (let i = 0; season !== 'winter' && i < 45; i++) {
      const x = (i * 117.5 + Math.sin(time * 0.5 + i) * 3) % 346;
      const y = horizon + 3 + (i * 37.4) % 84;
      g.globalAlpha = (1 + Math.sin(time * 0.8 + i)) * 0.22;
      pixel(g, x, y, 2 + i % 7, 1, p.glint);
    }
    g.globalAlpha = 1;
    // Short, staggered strokes drift over the lake like a passing breeze.
    for (let gust = 0; gust < 3; gust++) {
      const progress = (time * 0.08 + gust / 3) % 1;
      const breezeX = progress * 420 - 50;
      const breezeY = 185 + gust * 17;
      g.globalAlpha = Math.sin(progress * Math.PI) * 0.18;
      for (let part = 0; part < 4; part++) {
        pixel(g, breezeX + part * 7, breezeY + Math.sin(part + time * 0.4) * 2, 6, 1, p.glint);
      }
    }
    g.globalAlpha = 1;
    if (season === 'winter') skaters(g, time);
    if (season === 'spring' || season === 'autumn') drawRowboats(g, season, time);
    g.drawImage(foreground, 0, 0);
    for (const offset of [0, 52]) {
      const top = offset ? 60 : 58;
      stroke(g, 210 + offset, top, seatX + offset, seatY, '#75654f', 2);
      stroke(g, 210 + offset, top, seatX + offset, seatY, '#c6b38a');
      for (let j = top + 3; j < seatY; j += 5) {
        pixel(g, 210 + offset + sway * (j - top) / (seatY - top), j, 1, 1, '#98815e');
      }
    }
    pixel(g, seatX - 6, seatY, 66, 5, '#51463e');
    pixel(g, seatX - 5, seatY - 1, 64, 2, season === 'winter' ? p.bank[0] : '#c7a67c');
    pixel(g, seatX - 3, seatY + 2, 59, 1, '#90785e');
    switch (season) {
      case 'summer':
        football(g, time);
        break;
      case 'spring':
        person(g, season, seatX + 19, seatY, {height: 1.2, riding: true, stride: phase, groundY: seatY + 13});
        person(g, season, seatX + 33, seatY, {height: 1.25, riding: true, stride: phase + 0.5, color: '#526e70', groundY: seatY + 13});
        break;
      case 'autumn':
        person(g, season, seatX + 25, seatY, {height: 1.25, riding: true, stride: 0, thinking: true, groundY: seatY + 13});
        break;
      case 'winter':
        visitors(g, season, time, seatX, seatY, phase);
        break;
    }
    for (const m of motes) {
      const falling = season !== 'summer';
      const x = (m.x + time * (falling ? 2.5 : 0.8) + Math.sin(time * 0.8 + m.phase) * 3) % width;
      const y = (m.y + (falling ? time * m.speed * 9 : Math.sin(time + m.phase) * 3)) % height;
      g.globalAlpha = falling ? 0.35 + m.speed * 0.42 : 0.35 + 0.3 * Math.sin(time + m.phase);
      pixel(g, x, y, m.speed > 0.96 ? 2 : 1, 1, p.particle);
      if (falling && m.speed > 1.05) pixel(g, x + (season === 'winter' ? 0 : 1), y + 1, 1, 1, p.particle);
    }
    g.globalAlpha = 1;
  }
  return {draw};
})();


