// Frame IDs: 0 = master, 1–120 = suite, 121–192 = ocean, 193–195 = architecture.
window.createResortExperience = function (stage, context) {
  const poster = stage.querySelector('.poster');
  const canvas = context.canvas;
  const times = ['day', 'sunset', 'night'];
  const clamp = gsap.utils.clamp(0, 1);
  const ramp = (p, start, end) => clamp((p - start) / (end - start));
  const fade = (p, start, end) => {
    const t = ramp(p, start, end);
    return t * t * (3 - 2 * t);
  };

  function source(id) {
    if (id > 192) return './img/architecture/' + times[id - 193] + '.webp';
    const scene = id <= 120 ? 'suite' : 'ocean';
    const frame = id <= 120 ? id : id - 120;
    return './img/sequences/' + scene + '/frame-' + String(frame).padStart(4, '0') + '.webp';
  }

  // Blend only at explicit edits. Within a shot each scroll position selects one real frame.
  function shot(p) {
    if (p < .035) return [0, 1, fade(p, .006, .035)];
    if (p < .46) return [1 + Math.round(119 * ramp(p, .035, .45))];
    if (p < .51) return [120, 121, fade(p, .46, .51)];
    if (p < .75) return [121 + Math.round(71 * ramp(p, .51, .745))];
    if (p < .78) return [192, 193, fade(p, .75, .78)];
    if (p < .90) return [193, 194, fade(p, .805, .89)];
    return [194, 195, fade(p, .91, .995)];
  }

  const cache = new Map();
  const loading = new Set();
  const failed = new Set();
  const compact = matchMedia('(max-width: 930px)').matches;
  const limit = compact ? 14 : 24;
  const concurrency = compact ? 3 : 4;
  let active = true;
  let pending = [];
  let wanted = new Set();
  let frame = [0];
  let direction = 1;
  let progress = 0;
  let previous = '';
  let raf = 0;
  let lastDraw = '';
  let portrait = false;

  function queueDraw() {
    if (active && !raf) raf = requestAnimationFrame(paint);
  }

  async function load(id) {
    loading.add(id);
    const image = new Image();
    image.decoding = 'async';
    image.src = source(id);
    try {
      await image.decode();
      if (!active || !wanted.has(id)) return;
      cache.set(id, image);
      while (cache.size > limit) {
        const oldest = [...cache.keys()].find(key => !wanted.has(key));
        cache.delete(oldest ?? cache.keys().next().value);
      }
      if (id === frame[0] || id === frame[1] || failed.has(frame[0])) queueDraw();
    } catch {
      failed.add(id);
      if (active) queueDraw();
    } finally {
      loading.delete(id);
      if (active) pump();
    }
  }

  function pump() {
    while (loading.size < concurrency && pending.length) load(pending.shift());
  }

  // Replace obsolete work on every jump. The small reverse buffer makes direction changes immediate.
  function requestFrames(a, b) {
    const focus = a || 1;
    const next = new Set([focus]);
    if (b) next.add(b);
    if (progress < .006) {
      next.add(2);
      next.add(3);
    } else {
      const ahead = compact ? 8 : 14;
      for (let i = 1; i <= ahead; i++) {
        const near = focus + i * direction;
        const back = focus - i * direction;
        if (near >= 1 && near <= 195) next.add(near);
        if (i <= 4 && back >= 1 && back <= 195) next.add(back);
      }
      if (focus >= 193) [193, 194, 195].forEach(id => next.add(id));
    }
    wanted = next;
    pending = [...next].filter(id => !loading.has(id) && !cache.has(id) && !failed.has(id));
    pump();
  }

  function draw(image, id, alpha) {
    const scale = Math.max(canvas.width / image.naturalWidth, canvas.height / image.naturalHeight);
    const w = image.naturalWidth * scale;
    const h = image.naturalHeight * scale;
    let x = .45;
    if (portrait) {
      // Move from the window and flowers to the water. Match the distant sail at the cut.
      x = id <= 120 ? .16 + .26 * fade(id, 5, 115) : .62 - .045 * fade(id, 121, 192);
    }
    context.globalAlpha = alpha;
    context.drawImage(image, (canvas.width - w) * x, (canvas.height - h) / 2, w, h);
  }

  function paint() {
    raf = 0;
    let [a, b, mix = 0] = frame;
    if (a === 0 && mix === 0 && poster.naturalWidth) {
      canvas.style.visibility = 'hidden';
      lastDraw = '';
      return;
    }
    if (a === 0 && !poster.naturalWidth) a = 1;
    if (failed.has(a)) {
      a = [b, a - 1, a + 1, a - 2, a + 2].find(id => cache.has(id));
      b = undefined;
    }
    const base = a === 0 ? poster : cache.get(a);
    const overlay = cache.get(b);
    // Never clear the last image while waiting for a decode, including on a fast jump.
    if (!base || (mix === 1 && !overlay && !failed.has(b))) return;
    const key = [a, overlay ? b : '', overlay ? mix : 0].join('/');
    if (key === lastDraw) return;
    lastDraw = key;
    draw(base, a, 1);
    if (overlay && mix > 0) {
      draw(overlay, b, mix);
      if (a === 120) {
        context.globalAlpha = .46 * Math.sin(Math.PI * mix);
        context.fillStyle = '#e2f8ff';
        context.fillRect(0, 0, canvas.width, canvas.height);
      }
    }
    context.globalAlpha = 1;
    canvas.style.visibility = 'visible';
  }

  function resize() {
    const w = stage.clientWidth;
    const h = stage.clientHeight;
    const ratio = Math.min(devicePixelRatio || 1, 2, 2560 / w, 1440 / h);
    portrait = w <= h;
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
    context.imageSmoothingQuality = 'high';
    lastDraw = '';
    paint();
  }

  function update(p) {
    if (p !== progress) direction = p > progress ? 1 : -1;
    progress = p;
    frame = shot(p);
    const plan = [frame[0], frame[1], direction, p < .006].join('/');
    if (previous !== plan) {
      previous = plan;
      requestFrames(frame[0], frame[1]);
    }
    queueDraw();
  }

  return {
    update, resize,
    destroy() {
      active = false;
      cancelAnimationFrame(raf);
      cache.clear();
      canvas.width = 0;
      canvas.height = 0;
    }
  };
};
