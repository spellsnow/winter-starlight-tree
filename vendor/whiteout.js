// snowfall-ui/src/defaults.ts
var DEFAULTS = {
  count: 150,
  minSize: 1,
  maxSize: 4,
  minSpeed: 20,
  maxSpeed: 80,
  wind: 0,
  sway: 30,
  swaySpeed: 1,
  type: "classic",
  rotation: false,
  minRotationSpeed: -1,
  maxRotationSpeed: 1,
  opacity: 0.9,
  flicker: false,
  flickerSpeed: 2,
  parallax: true,
  gust: 0,
  gustSpeed: 6,
  color: "#ffffff",
  colors: [],
  glowColor: "#bfe3ff",
  blur: 8,
  customImage: "",
  fps: 0,
  pixelRatio: 2,
  pauseWhenOffscreen: true,
  respectReducedMotion: true,
  onFrame: void 0,
  interactive: false,
  mouseMode: "repel",
  mouseRadius: 100,
  mouseForce: 1,
  zIndex: 0,
  background: "transparent"
};

// snowfall-ui/src/presets.ts
var PRESETS = {
  classic: {
    type: "classic",
    count: 150,
    minSize: 1,
    maxSize: 4,
    minSpeed: 20,
    maxSpeed: 70,
    sway: 25,
    swaySpeed: 0.8,
    rotation: false,
    parallax: true,
    opacity: 0.85,
    color: "#ffffff"
  },
  realistic: {
    type: "realistic",
    count: 80,
    minSize: 6,
    maxSize: 16,
    minSpeed: 15,
    maxSpeed: 50,
    sway: 40,
    swaySpeed: 1.2,
    rotation: true,
    minRotationSpeed: -1.5,
    maxRotationSpeed: 1.5,
    parallax: true,
    opacity: 0.95,
    color: "#ffffff"
  },
  blizzard: {
    type: "blizzard",
    count: 400,
    minSize: 1,
    maxSize: 5,
    minSpeed: 120,
    maxSpeed: 260,
    wind: 120,
    sway: 60,
    swaySpeed: 2,
    rotation: false,
    parallax: true,
    opacity: 0.8,
    color: "#e8f2ff"
  },
  sparkle: {
    type: "sparkle",
    count: 220,
    minSize: 0.5,
    maxSize: 2.5,
    minSpeed: 8,
    maxSpeed: 30,
    sway: 15,
    swaySpeed: 1.5,
    rotation: false,
    flicker: true,
    flickerSpeed: 4,
    parallax: true,
    opacity: 1,
    color: "#fff7cc"
  },
  glow: {
    type: "glow",
    count: 60,
    minSize: 4,
    maxSize: 14,
    minSpeed: 10,
    maxSpeed: 35,
    sway: 35,
    swaySpeed: 0.6,
    rotation: false,
    parallax: true,
    opacity: 0.6,
    color: "#ffffff",
    glowColor: "#aee3ff",
    blur: 12
  },
  custom: {
    type: "custom",
    count: 80,
    minSize: 12,
    maxSize: 28,
    minSpeed: 20,
    maxSpeed: 60,
    sway: 30,
    swaySpeed: 1,
    rotation: true,
    minRotationSpeed: -2,
    maxRotationSpeed: 2,
    parallax: true,
    opacity: 1,
    customImage: ""
  },
  dust: {
    type: "dust",
    count: 320,
    minSize: 0.6,
    maxSize: 2,
    minSpeed: 4,
    maxSpeed: 18,
    wind: 6,
    sway: 22,
    swaySpeed: 0.5,
    gust: 8,
    gustSpeed: 9,
    parallax: true,
    opacity: 0.5,
    color: "#dfe9ff"
  },
  hail: {
    type: "hail",
    count: 180,
    minSize: 2,
    maxSize: 6,
    minSpeed: 260,
    maxSpeed: 520,
    wind: 40,
    sway: 10,
    swaySpeed: 2.5,
    rotation: false,
    parallax: true,
    opacity: 0.9,
    color: "#dcecff",
    mouseMode: "repel",
    mouseRadius: 130,
    mouseForce: 1.6
  },
  aurora: {
    type: "aurora",
    count: 90,
    minSize: 3,
    maxSize: 10,
    minSpeed: 6,
    maxSpeed: 26,
    wind: 14,
    sway: 46,
    swaySpeed: 0.35,
    gust: 22,
    gustSpeed: 11,
    rotation: false,
    flicker: true,
    flickerSpeed: 1.2,
    parallax: true,
    opacity: 0.75,
    color: "#8ef0d8",
    glowColor: "#7f8cff",
    blur: 18
  },
  confetti: {
    type: "confetti",
    count: 160,
    minSize: 5,
    maxSize: 11,
    minSpeed: 60,
    maxSpeed: 170,
    wind: 30,
    sway: 55,
    swaySpeed: 1.8,
    rotation: true,
    minRotationSpeed: -5,
    maxRotationSpeed: 5,
    parallax: true,
    opacity: 1,
    color: "#ffffff",
    colors: ["#ff5d8f", "#ffd166", "#5ce1e6", "#a78bfa", "#7bed9f", "#ff9f68"]
  }
};
function preset(type) {
  return { ...PRESETS[type] };
}
var PRESET_LABELS = {
  classic: "Classic",
  realistic: "Realistic",
  blizzard: "Blizzard",
  sparkle: "Sparkle",
  glow: "Glow",
  dust: "Dust",
  hail: "Hail",
  aurora: "Aurora",
  confetti: "Confetti",
  custom: "Custom"
};
var PRESET_DESCRIPTIONS = {
  classic: "Soft round dots with a gentle sway. The safe default.",
  realistic: "Six-point snowflakes that rotate as they fall.",
  blizzard: "Dense, fast, wind-driven streaks.",
  sparkle: "Tiny flickering glitter.",
  glow: "Soft blurred orbs with bloom.",
  dust: "Barely-there motes for ambient haze.",
  hail: "Hard ice pellets at speed.",
  aurora: "Slow teal and violet light streaks.",
  confetti: "Multicolor chips for celebrations.",
  custom: "Your own image or emoji."
};

// snowfall-ui/src/utils.ts
function clamp(v, min, max) {
  return v < min ? min : v > max ? max : v;
}
function rand(min, max) {
  return min + Math.random() * (max - min);
}
function lerp(a, b, t) {
  return a + (b - a) * t;
}
function damp(value, factor, dt) {
  return value * Math.pow(factor, dt * 60);
}
function withAlpha(color, alpha) {
  if (color.startsWith("rgba") || color.startsWith("hsl")) return color;
  const hex = color.replace("#", "");
  const full = hex.length === 3 ? hex.split("").map((c) => c + c).join("") : hex.length === 8 ? hex.slice(0, 6) : hex;
  if (full.length !== 6) return color;
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}
function isBrowser() {
  return typeof window !== "undefined" && typeof document !== "undefined";
}
var SNOW_TYPES = [
  "classic",
  "realistic",
  "blizzard",
  "sparkle",
  "glow",
  "dust",
  "hail",
  "aurora",
  "confetti",
  "custom"
];
function emojiFlake(emoji, size = 32) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"><text x="50%" y="50%" dominant-baseline="central" text-anchor="middle" font-size="${Math.round(size * 0.82)}">${emoji}</text></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}
function toSnippet(config, indent = 2) {
  const pad = " ".repeat(indent);
  const lines = [];
  for (const [key, value] of Object.entries(config)) {
    if (value === void 0) continue;
    if (Array.isArray(value) && value.length === 0) continue;
    if (key === "onFrame") continue;
    lines.push(`${pad}${key}: ${JSON.stringify(value)}`);
  }
  return `{
${lines.join(",\n")}
}`;
}

// snowfall-ui/src/shapes.ts
function drawFlake(args) {
  const { ctx, type, p, color, glowColor, blur, img, imgReady } = args;
  const paint = p.color || color;
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.globalAlpha = p.opacity;
  switch (type) {
    case "classic":
      drawDot(ctx, p.size, paint);
      break;
    case "realistic":
      ctx.save();
      ctx.rotate(p.rotation);
      drawSnowflake(ctx, p.size, paint);
      ctx.restore();
      break;
    case "blizzard":
      drawStreak(ctx, p.size, paint, p.motionAngle ?? Math.PI / 2);
      break;
    case "sparkle":
      ctx.save();
      ctx.rotate(p.rotation);
      drawSparkle(ctx, p.size, paint);
      ctx.restore();
      break;
    case "glow":
      drawGlow(ctx, p.size, paint, glowColor, blur);
      break;
    case "dust":
      drawDust(ctx, p.size, paint);
      break;
    case "hail":
      drawHail(ctx, p.size, paint);
      break;
    case "aurora":
      ctx.save();
      ctx.rotate(p.rotation);
      drawAurora(ctx, p.size, paint, glowColor, blur);
      ctx.restore();
      break;
    case "confetti":
      ctx.save();
      ctx.rotate(p.rotation);
      drawConfetti(ctx, p.size, paint);
      ctx.restore();
      break;
    case "custom":
      ctx.save();
      ctx.rotate(p.rotation);
      drawImageFlake(ctx, p.size, img, imgReady);
      ctx.restore();
      break;
  }
  ctx.restore();
}
function drawDot(ctx, size, color) {
  const r = size / 2;
  if (r <= 0) return;
  const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
  grad.addColorStop(0, color);
  grad.addColorStop(0.7, color);
  grad.addColorStop(1, withFade(color, 0));
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
}
function drawSnowflake(ctx, size, color) {
  const r = size / 2;
  if (r <= 0) return;
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(0.6, size / 14);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  for (let i = 0; i < 6; i++) {
    ctx.save();
    ctx.rotate(Math.PI / 3 * i);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -r);
    ctx.moveTo(0, -r * 0.55);
    ctx.lineTo(r * 0.24, -r * 0.75);
    ctx.moveTo(0, -r * 0.55);
    ctx.lineTo(-r * 0.24, -r * 0.75);
    ctx.moveTo(0, -r * 0.82);
    ctx.lineTo(r * 0.15, -r * 0.96);
    ctx.moveTo(0, -r * 0.82);
    ctx.lineTo(-r * 0.15, -r * 0.96);
    ctx.stroke();
    ctx.restore();
  }
}
function drawStreak(ctx, size, color, angle) {
  const len = size * 2.4;
  if (len <= 0) return;
  ctx.save();
  ctx.rotate(angle - Math.PI / 2);
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(0.5, size * 0.55);
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(0, len / 2);
  ctx.lineTo(0, -len / 2);
  ctx.stroke();
  ctx.restore();
}
function drawSparkle(ctx, size, color) {
  const r = size;
  if (r <= 0) return;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, -r);
  ctx.lineTo(r * 0.28, -r * 0.28);
  ctx.lineTo(r, 0);
  ctx.lineTo(r * 0.28, r * 0.28);
  ctx.lineTo(0, r);
  ctx.lineTo(-r * 0.28, r * 0.28);
  ctx.lineTo(-r, 0);
  ctx.lineTo(-r * 0.28, -r * 0.28);
  ctx.closePath();
  ctx.fill();
}
function drawGlow(ctx, size, color, glowColor, blur) {
  const r = size;
  if (r <= 0) return;
  ctx.shadowColor = glowColor;
  ctx.shadowBlur = blur;
  const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
  grad.addColorStop(0, color);
  grad.addColorStop(0.45, withFade(glowColor, 0.7));
  grad.addColorStop(1, withFade(glowColor, 0));
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;
}
function drawDust(ctx, size, color) {
  const r = Math.max(0.35, size / 2);
  ctx.fillStyle = withFade(color, 0.55);
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
}
function drawHail(ctx, size, color) {
  const r = Math.max(0.5, size / 2);
  ctx.fillStyle = withFade(color, 0.9);
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = withFade(color, 1);
  ctx.lineWidth = Math.max(0.4, r * 0.28);
  ctx.stroke();
  ctx.fillStyle = withFade("#ffffff", 0.85);
  ctx.beginPath();
  ctx.arc(-r * 0.3, -r * 0.3, Math.max(0.3, r * 0.28), 0, Math.PI * 2);
  ctx.fill();
}
function drawAurora(ctx, size, color, glowColor, blur) {
  const r = Math.max(0.5, size / 2);
  ctx.shadowColor = glowColor;
  ctx.shadowBlur = blur;
  const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
  grad.addColorStop(0, color);
  grad.addColorStop(0.5, withFade(color, 0.55));
  grad.addColorStop(1, withFade(glowColor, 0));
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.ellipse(0, 0, r * 0.55, r * 1.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;
}
function drawConfetti(ctx, size, color) {
  const w = Math.max(1, size * 1.15);
  const h = Math.max(1, size * 0.6);
  ctx.fillStyle = color;
  ctx.fillRect(-w / 2, -h / 2, w, h);
}
function drawImageFlake(ctx, size, img, ready) {
  if (!ready || !img) return;
  const s = size;
  ctx.drawImage(img, -s / 2, -s / 2, s, s);
}
function withFade(color, alpha) {
  if (color.startsWith("rgba") || color.startsWith("rgb(")) {
    return color;
  }
  const hex = color.replace("#", "");
  const full = hex.length === 3 ? hex.split("").map((c) => c + c).join("") : hex.length === 8 ? hex.slice(0, 6) : hex;
  if (full.length !== 6) return color;
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

// snowfall-ui/src/engine.ts
var SnowEngine = class {
  constructor(canvas, config, options) {
    this.config = { ...DEFAULTS };
    this.particles = [];
    this.rafId = 0;
    this.lastTime = 0;
    this.accumulator = 0;
    this.frameInterval = 0;
    this.width = 0;
    this.height = 0;
    this.dpr = 1;
    this.mouse = { x: -9999, y: -9999, active: false };
    this.img = null;
    this.imgReady = false;
    this.running = false;
    this.userPaused = false;
    this.visible = true;
    this.elapsed = 0;
    /** Smoothed FPS for {@link SnowConfig.onFrame}. */
    this.fpsAvg = 0;
    this.pointerVx = 0;
    this.pointerVy = 0;
    this.lastPointer = { x: 0, y: 0, t: 0 };
    this.reducedMotion = false;
    this.mediaQuery = null;
    this.resizeObserver = null;
    this.intersectionObserver = null;
    this.onMotionPreference = (e) => {
      this.reducedMotion = e.matches;
      if (e.matches) {
        this.stop();
        this.render();
      } else if (!this.userPaused && this.visible) {
        this.start();
      }
    };
    // ---- sizing --------------------------------------------------------------
    this.onResize = () => {
      if (!isBrowser()) return;
      const parent = this.canvas.parentElement;
      const rect = parent ? parent.getBoundingClientRect() : this.canvas.getBoundingClientRect();
      this.width = Math.max(1, rect.width);
      this.height = Math.max(1, rect.height);
      this.dpr = Math.min(window.devicePixelRatio || 1, this.config.pixelRatio);
      this.canvas.width = Math.floor(this.width * this.dpr);
      this.canvas.height = Math.floor(this.height * this.dpr);
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      this.adjustCount();
    };
    // ---- input + lifecycle observers ----------------------------------------
    this.onMouse = (e) => {
      if (!this.config.interactive) return;
      const rect = this.canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      this.trackPointer(x, y);
      this.mouse.x = x;
      this.mouse.y = y;
      this.mouse.active = true;
    };
    this.onTouch = (e) => {
      if (!this.config.interactive || !e.touches.length) return;
      const rect = this.canvas.getBoundingClientRect();
      const x = e.touches[0].clientX - rect.left;
      const y = e.touches[0].clientY - rect.top;
      this.trackPointer(x, y);
      this.mouse.x = x;
      this.mouse.y = y;
      this.mouse.active = true;
    };
    this.onLeave = () => {
      this.mouse.active = false;
      this.pointerVx = 0;
      this.pointerVy = 0;
    };
    // ---- loop ----------------------------------------------------------------
    this.loop = (now) => {
      if (!this.running) return;
      if (!this.lastTime) this.lastTime = now;
      let dt = (now - this.lastTime) / 1e3;
      this.lastTime = now;
      if (dt > 0.1) dt = 0.1;
      if (this.frameInterval > 0) {
        this.accumulator += dt * 1e3;
        if (this.accumulator >= this.frameInterval) {
          const stepDt = this.frameInterval / 1e3;
          this.step(stepDt);
          this.render();
          this.accumulator = 0;
        }
      } else {
        this.step(dt);
        this.render();
      }
      if (dt > 0) {
        const instant = 1 / dt;
        this.fpsAvg = this.fpsAvg ? this.fpsAvg * 0.9 + instant * 0.1 : instant;
      }
      this.config.onFrame?.({
        fps: Math.round(this.fpsAvg),
        particles: this.particles.length,
        width: Math.round(this.width),
        height: Math.round(this.height)
      });
      this.rafId = requestAnimationFrame(this.loop);
    };
    this.canvas = canvas;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) throw new Error("whiteout: unable to acquire a 2D canvas context");
    this.ctx = ctx;
    this.opts = { manageStyle: options?.manageStyle ?? true };
    this.applyConfig(config);
    if (!isBrowser()) return;
    this.setupCanvas();
    this.onResize();
    this.spawn();
    this.bindEvents();
    if (this.config.respectReducedMotion && typeof window.matchMedia === "function") {
      this.mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
      this.reducedMotion = this.mediaQuery.matches;
      this.mediaQuery.addEventListener?.("change", this.onMotionPreference);
    }
    if (this.reducedMotion) {
      this.render();
      return;
    }
    this.start();
  }
  // ---- configuration -------------------------------------------------------
  applyConfig(config) {
    const next = { ...DEFAULTS, ...config };
    next.count = clamp(Math.round(next.count), 0, 5e3);
    next.minSize = Math.max(0, next.minSize);
    next.maxSize = Math.max(next.minSize, next.maxSize);
    next.minSpeed = Math.max(0, next.minSpeed);
    next.maxSpeed = Math.max(next.minSpeed, next.maxSpeed);
    next.opacity = clamp(next.opacity, 0, 1);
    next.pixelRatio = Math.max(1, next.pixelRatio);
    next.gust = Math.max(0, next.gust);
    next.gustSpeed = Math.max(0.01, next.gustSpeed);
    if (!Array.isArray(next.colors)) next.colors = [];
    this.config = next;
    this.frameInterval = next.fps > 0 ? 1e3 / next.fps : 0;
    if (next.type === "custom" && next.customImage) {
      this.loadImage(next.customImage);
    } else if (next.type !== "custom") {
      this.img = null;
      this.imgReady = false;
    }
  }
  loadImage(src) {
    if (!isBrowser()) return;
    try {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.decoding = "async";
      img.onload = () => {
        this.img = img;
        this.imgReady = true;
      };
      img.onerror = () => {
        this.imgReady = false;
      };
      img.src = src;
    } catch {
    }
  }
  setupCanvas() {
    if (!this.opts.manageStyle) return;
    const style = this.canvas.style;
    style.position = "absolute";
    style.top = "0";
    style.left = "0";
    style.width = "100%";
    style.height = "100%";
    style.pointerEvents = "none";
    style.zIndex = String(this.config.zIndex);
    if (this.config.background && this.config.background !== "transparent") {
      style.background = this.config.background;
    }
  }
  // ---- particle pool -------------------------------------------------------
  makeParticle(initial) {
    const c = this.config;
    const depth = c.parallax ? rand(0.4, 1) : 1;
    const size = rand(c.minSize, c.maxSize) * (c.parallax ? depth : 1);
    return {
      baseX: Math.random() * this.width,
      y: initial ? Math.random() * this.height : -rand(0, this.height * 0.5) - size,
      size,
      speed: rand(c.minSpeed, c.maxSpeed),
      sway: c.sway,
      swaySpeed: c.swaySpeed * rand(0.7, 1.3),
      swayPhase: Math.random() * Math.PI * 2,
      rotation: Math.random() * Math.PI * 2,
      rotationSpeed: rand(c.minRotationSpeed, c.maxRotationSpeed),
      baseOpacity: c.opacity * (c.parallax ? 0.5 + depth * 0.5 : 1),
      opacity: c.opacity,
      depth,
      vx: 0,
      vy: 0,
      flickerPhase: Math.random() * Math.PI * 2,
      color: c.colors.length ? c.colors[Math.floor(Math.random() * c.colors.length)] : void 0
    };
  }
  spawn() {
    this.particles = [];
    for (let i = 0; i < this.config.count; i++) {
      this.particles.push(this.makeParticle(true));
    }
  }
  adjustCount() {
    const target = this.config.count;
    while (this.particles.length < target) {
      this.particles.push(this.makeParticle(false));
    }
    if (this.particles.length > target) {
      this.particles.length = target;
    }
  }
  // ---- simulation ----------------------------------------------------------
  step(dt) {
    const c = this.config;
    const W = this.width;
    const H = this.height;
    const rotateTypes = c.type === "realistic" || c.type === "custom" || c.type === "sparkle";
    const shouldRotate = c.rotation || rotateTypes;
    this.elapsed += dt;
    const gust = c.gust > 0 ? Math.sin(this.elapsed * (Math.PI * 2 / c.gustSpeed)) * c.gust : 0;
    const wind = c.wind + gust;
    const mode = c.mouseMode;
    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      p.swayPhase += p.swaySpeed * dt;
      p.baseX += wind * p.depth * dt;
      p.y += p.speed * p.depth * dt;
      if (shouldRotate) {
        p.rotation += p.rotationSpeed * dt;
      }
      if (c.flicker) {
        p.flickerPhase += c.flickerSpeed * dt;
        const flick = 0.5 + 0.5 * Math.sin(p.flickerPhase);
        p.opacity = p.baseOpacity * (0.25 + 0.75 * flick);
      } else {
        p.opacity = p.baseOpacity;
      }
      if (c.interactive && this.mouse.active) {
        const displayX = p.baseX + Math.sin(p.swayPhase) * p.sway * p.depth;
        const dx = displayX - this.mouse.x;
        const dy = p.y - this.mouse.y;
        const dist = Math.hypot(dx, dy);
        if (mode === "trail") {
          if (dist < c.mouseRadius && dist > 0.01) {
            const falloff = 1 - dist / c.mouseRadius;
            p.vx += this.pointerVx * falloff * c.mouseForce * dt * 6;
            p.vy += this.pointerVy * falloff * c.mouseForce * dt * 6;
          }
        } else if (dist < c.mouseRadius && dist > 0.01) {
          const force = (1 - dist / c.mouseRadius) * c.mouseForce * 400 * p.depth;
          const sign = mode === "attract" ? -1 : 1;
          p.vx += dx / dist * force * sign * dt;
          p.vy += dy / dist * force * sign * dt;
        }
      }
      p.baseX += p.vx * dt;
      p.y += p.vy * dt;
      p.vx = damp(p.vx, 0.9, dt);
      p.vy = damp(p.vy, 0.9, dt);
      if (p.y - p.size > H) {
        p.y = -p.size;
        p.baseX = Math.random() * W;
        p.vx = 0;
        p.vy = 0;
      }
      if (p.baseX < -100) p.baseX += W + 200;
      else if (p.baseX > W + 100) p.baseX -= W + 200;
    }
  }
  render() {
    const c = this.config;
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.width, this.height);
    if (c.background && c.background !== "transparent") {
      ctx.fillStyle = c.background;
      ctx.fillRect(0, 0, this.width, this.height);
    }
    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      const displayX = p.baseX + Math.sin(p.swayPhase) * p.sway * p.depth;
      const mx = c.wind * p.depth + p.vx;
      const my = p.speed * p.depth + p.vy;
      const flake = {
        x: displayX,
        y: p.y,
        size: p.size,
        rotation: p.rotation,
        opacity: p.opacity,
        color: p.color,
        motionAngle: c.type === "blizzard" && (mx !== 0 || my !== 0) ? Math.atan2(my, mx) : Math.PI / 2
      };
      drawFlake({
        ctx,
        type: c.type,
        p: flake,
        color: c.color,
        glowColor: c.glowColor,
        blur: c.blur,
        img: this.img,
        imgReady: this.imgReady
      });
    }
  }
  /** Derive pointer velocity (px/s) for the `trail` interaction mode. */
  trackPointer(x, y) {
    const now = typeof performance !== "undefined" ? performance.now() : Date.now();
    const dt = (now - this.lastPointer.t) / 1e3;
    if (dt > 0 && dt < 0.25) {
      this.pointerVx = this.pointerVx * 0.6 + (x - this.lastPointer.x) / dt * 0.4;
      this.pointerVy = this.pointerVy * 0.6 + (y - this.lastPointer.y) / dt * 0.4;
    }
    this.lastPointer = { x, y, t: now };
  }
  bindEvents() {
    if (!isBrowser()) return;
    window.addEventListener("resize", this.onResize);
    const parent = this.canvas.parentElement;
    if (typeof ResizeObserver !== "undefined" && parent) {
      this.resizeObserver = new ResizeObserver(this.onResize);
      this.resizeObserver.observe(parent);
    }
    if (this.config.interactive) {
      window.addEventListener("mousemove", this.onMouse, { passive: true });
      window.addEventListener("touchmove", this.onTouch, { passive: true });
      window.addEventListener("touchend", this.onLeave, { passive: true });
      window.addEventListener("mouseout", this.onLeave);
    }
    if (this.config.pauseWhenOffscreen && typeof IntersectionObserver !== "undefined" && parent) {
      this.intersectionObserver = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            this.visible = true;
            if (!this.userPaused) this.start();
          } else {
            this.visible = false;
            this.stop();
          }
        }
      });
      this.intersectionObserver.observe(parent);
    }
  }
  unbindEvents() {
    if (!isBrowser()) return;
    window.removeEventListener("resize", this.onResize);
    window.removeEventListener("mousemove", this.onMouse);
    window.removeEventListener("touchmove", this.onTouch);
    window.removeEventListener("touchend", this.onLeave);
    window.removeEventListener("mouseout", this.onLeave);
    this.resizeObserver?.disconnect();
    this.resizeObserver = null;
    this.intersectionObserver?.disconnect();
    this.intersectionObserver = null;
  }
  // ---- public controller API ----------------------------------------------
  start() {
    if (this.running || !isBrowser()) return;
    this.running = true;
    this.lastTime = 0;
    this.rafId = requestAnimationFrame(this.loop);
  }
  stop() {
    this.running = false;
    if (this.rafId) cancelAnimationFrame(this.rafId);
    this.rafId = 0;
  }
  pause() {
    this.userPaused = true;
    this.stop();
  }
  resume() {
    this.userPaused = false;
    if (this.visible) this.start();
  }
  update(config) {
    this.applyConfig({ ...this.config, ...config });
    if (!isBrowser()) return;
    this.setupCanvas();
    this.unbindEvents();
    this.bindEvents();
    this.onResize();
    if (this.reducedMotion) {
      this.stop();
      this.render();
    } else if (!this.userPaused && this.visible) {
      this.start();
    }
  }
  setCount(count) {
    this.update({ count });
  }
  isRunning() {
    return this.running;
  }
  getConfig() {
    return { ...this.config };
  }
  destroy() {
    this.stop();
    this.unbindEvents();
    this.mediaQuery?.removeEventListener?.("change", this.onMotionPreference);
    this.mediaQuery = null;
    if (isBrowser()) this.ctx.clearRect(0, 0, this.width, this.height);
    this.particles = [];
  }
  getElement() {
    return this.canvas;
  }
};

// snowfall-ui/src/vanilla.ts
function createSnowfall(target, config) {
  if (!isBrowser()) {
    return noopController();
  }
  const el = typeof target === "string" ? document.querySelector(target) : target;
  if (!el) {
    throw new Error(`whiteout: target "${target}" was not found`);
  }
  const computed = window.getComputedStyle(el);
  if (computed.position === "static") {
    el.style.position = "relative";
  }
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  el.appendChild(canvas);
  const engine = new SnowEngine(canvas, config, { manageStyle: true });
  const controller = {
    start: () => engine.start(),
    stop: () => engine.stop(),
    pause: () => engine.pause(),
    resume: () => engine.resume(),
    update: (cfg) => engine.update(cfg),
    setCount: (n) => engine.setCount(n),
    getElement: () => engine.getElement(),
    isRunning: () => engine.isRunning(),
    getConfig: () => engine.getConfig(),
    destroy: () => {
      engine.destroy();
      if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
    }
  };
  return controller;
}
function noopController() {
  const empty = document.createElement("canvas");
  return {
    start: () => {
    },
    stop: () => {
    },
    pause: () => {
    },
    resume: () => {
    },
    update: () => {
    },
    setCount: () => {
    },
    getElement: () => empty,
    isRunning: () => false,
    getConfig: () => ({ ...DEFAULTS }),
    destroy: () => {
    }
  };
}
export {
  DEFAULTS,
  PRESETS,
  PRESET_DESCRIPTIONS,
  PRESET_LABELS,
  SNOW_TYPES,
  SnowEngine,
  clamp,
  createSnowfall,
  damp,
  emojiFlake,
  isBrowser,
  lerp,
  preset,
  rand,
  toSnippet,
  withAlpha
};
