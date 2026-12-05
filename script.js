const ASSETS = {
  objects: "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261129_065201_5f234c18-f194-4fc7-941a-c358f76ec427.png&w=2048&q=85",
  label: "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261129_065157_1d27b468-18ed-43be-a2d2-63b0f32f9e67.png&w=2048&q=85",
  tacos: "https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20261129_065207_06042526-4adf-4f97-b070-5680e90b813e.png&w=1400&q=85"
};

const COLORS = {
  stage: "#14120b", mustard: "#e6c254", slate: "#626a8a", ink: "#eeede8",
  label: "#8790b0", divider: "#3f4145", badge: "#606485"
};

const FLAVORS = {
  solar: {
    name: "SOLAR", bg: "#14120b", word: "#e6c254", copy: "#eeede8",
    badge: "#606485", nav: "#626a8a", logo: "#e6c254", pill: "#e6c254",
    sauce: "#f06414", attenuation: "#b0400e", emissive: "#ff3c00",
    attenuationDistance: 3.2, label: "#e6c254",
    copy1: "Bright heat. Deep flavour. Solar is our signature hot sauce,",
    copy2: "crafted for people who like things a little hotter."
  },
  flare: {
    name: "FLARE", bg: "#e6c254", word: "#14120b", copy: "#14120b",
    badge: "#14120b", nav: "#3a3420", logo: "#14120b", pill: "#14120b",
    sauce: "#ffb020", attenuation: "#d98a12", emissive: "#ff9a00",
    attenuationDistance: 3.8, label: "#14120b",
    copy1: "Golden heat. Sharp habanero. Flare is our sunniest hot sauce,",
    copy2: "made for people who like their mornings a little louder."
  }
};

const OBJECTS = [
  { section: 0, cell: 0, x: 880, y: 220, width: 205, rotation: -2.34, parallax: 1, hero: true },
  { section: 1, cell: 0, x: 697, y: 177, width: 205, rotation: 0.05, parallax: 1.5 },
  { section: 1, cell: 2, x: 805, y: 166, width: 44, rotation: 0, parallax: 1.5 },
  { section: 1, cell: 2, x: 888, y: 244, width: 50, rotation: 1.2, parallax: 1.5 },
  { section: 1, cell: 2, x: 1248, y: 588, width: 50, rotation: 2, parallax: 1.5 },
  { section: 1, cell: 2, x: 1025, y: 669, width: 50, rotation: 0.6, parallax: 1.5 },
  { section: 1, cell: 2, x: 1265, y: 726, width: 52, rotation: 2.6, parallax: 1.5 },
  { section: 1, cell: 1, x: 1084, y: 738, width: 150, rotation: 0.1, parallax: 1.5 },
  { section: 2, cell: 0, x: 812, y: 732, width: 160, rotation: 0.1, parallax: 1.5 },
  { section: 2, cell: 1, x: 1360, y: 664, width: 120, rotation: 0.5, parallax: 1.5 },
  { section: 2, cell: 2, x: 1208, y: 727, width: 44, rotation: 0.3, parallax: 1.5 },
  { section: 3, cell: 0, x: 825, y: 173, width: 180, rotation: 3.14, parallax: 1.5 },
  { section: 3, cell: 0, x: 404, y: 762, width: 290, rotation: 3.3, parallax: 1.5 },
  { section: 3, cell: 2, x: 187, y: 786, width: 32, rotation: 0, parallax: 1.5 }
];

const CELLS = [
  { x: 0.079, y: 0.114, w: 0.358, h: 0.308 },
  { x: 0.586, y: 0.136, w: 0.341, h: 0.286 },
  { x: 0.160, y: 0.617, w: 0.213, h: 0.219 },
  { x: 0.584, y: 0.649, w: 0.324, h: 0.171 }
];

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const canvas = document.querySelector("#stage");
const veil = document.querySelector(".loading-veil");
const statusMessage = document.querySelector("#render-status");
const flavourAnnouncement = document.querySelector("#flavour-announcement");
let renderer;
let animationFrame = 0;
let scrollToSection = null;
let antonCapRatio = 0.735;

function loadImage(url) {
  return new Promise((resolve) => {
    const image = new Image();
    image.crossOrigin = "anonymous";
    image.onload = () => resolve(image);
    image.onerror = () => {
      console.warn("Optional Helio & Co. artwork could not be loaded:", url);
      resolve(null);
    };
    image.src = url;
  });
}

function measureFrame() {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const mobile = vw < 820 || vw / vh < 0.9;
  const width = mobile ? 390 : 1440;
  const height = mobile ? 844 : 900;
  const scale = Math.min(vw / width, vh / height);
  return { vw, vh, width, height, scale, ox: (vw - width * scale) / 2, oy: (vh - height * scale) / 2, mobile };
}

function fitCanvas(target, pixelRatio) {
  const width = Math.max(1, Math.round(window.innerWidth * pixelRatio));
  const height = Math.max(1, Math.round(window.innerHeight * pixelRatio));
  if (target.width !== width || target.height !== height) {
    target.width = width;
    target.height = height;
  }
  const context = target.getContext("2d");
  context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  return context;
}

function antonFont(capHeight) {
  return `${capHeight / antonCapRatio}px Anton, Impact, sans-serif`;
}

function drawAnton(ctx, text, x, capCenterY, capHeight, color, align = "left", stroke = false, strokeWidth = 1.7, maxWidth = 0) {
  ctx.save();
  ctx.font = antonFont(capHeight);
  ctx.textAlign = align;
  ctx.textBaseline = "alphabetic";
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  const metrics = ctx.measureText("H");
  const ascent = metrics.actualBoundingBoxAscent || capHeight;
  const baseline = capCenterY + ascent - capHeight / 2;
  if (stroke) {
    ctx.strokeStyle = color;
    ctx.lineWidth = strokeWidth;
    if (maxWidth) ctx.strokeText(text, x, baseline, maxWidth);
    else ctx.strokeText(text, x, baseline);
  } else {
    ctx.fillStyle = color;
    ctx.fillText(text, x, baseline);
  }
  ctx.restore();
}

function fittedWord(ctx, word, frame, color = "#fff") {
  const mobile = frame.mobile;
  const cap = mobile ? 222 : 480;
  const centerX = mobile ? 195 : 725;
  const centerY = mobile ? 470 : 453;
  const targetWidth = mobile ? 350 : 1209;
  ctx.save();
  ctx.font = antonFont(cap);
  const measured = ctx.measureText(word).width;
  const metrics = ctx.measureText("H");
  const baseline = centerY + (metrics.actualBoundingBoxAscent || cap) - cap / 2;
  ctx.translate(centerX, baseline);
  ctx.scale(targetWidth / measured, 1);
  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = color;
  ctx.fillText(word, 0, 0);
  ctx.restore();
}

function drawStar(ctx, x, y, radius, fill, wordColor) {
  const points = 22;
  const inner = radius * 0.86;
  ctx.save();
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const angle = -Math.PI / 2 + i * Math.PI / points;
    const r = i % 2 === 0 ? radius : inner;
    const px = x + Math.cos(angle) * r;
    const py = y + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  drawAnton(ctx, "NEW", x, y, radius * 0.42, wordColor, "center");
  ctx.restore();
}

function drawRoundedImage(ctx, image, x, y, width, height, radius) {
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, radius);
  ctx.clip();
  if (image) {
    const scale = Math.max(width / image.width, height / image.height);
    const w = image.width * scale;
    const h = image.height * scale;
    ctx.drawImage(image, x + (width - w) / 2, y + (height - h) / 2, w, h);
  } else {
    const gradient = ctx.createLinearGradient(x, y, x + width, y + height);
    gradient.addColorStop(0, "#8c3d22");
    gradient.addColorStop(1, "#372016");
    ctx.fillStyle = gradient;
    ctx.fillRect(x, y, width, height);
    ctx.fillStyle = "#e6c254";
    ctx.font = "600 15px 'Archivo Narrow', sans-serif";
    ctx.fillText("TACOS, WITH A LITTLE MORE SUN.", x + 24, y + height - 24);
  }
  ctx.restore();
}

function drawWrappedText(ctx, text, x, baseline, maxWidth, lineHeight) {
  const words = text.split(/\s+/);
  let line = "";
  let lineNumber = 0;
  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (line && ctx.measureText(candidate).width > maxWidth) {
      ctx.fillText(line, x, baseline + lineNumber * lineHeight);
      line = word;
      lineNumber++;
    } else {
      line = candidate;
    }
  }
  if (line) ctx.fillText(line, x, baseline + lineNumber * lineHeight);
}

function drawSectionTexture(ctx, index, frame, tacoImage) {
  const { width, height, scale, ox, oy, mobile } = frame;
  ctx.fillStyle = COLORS.stage;
  ctx.fillRect(0, 0, frame.vw, frame.vh);
  ctx.save();
  ctx.translate(ox, oy);
  ctx.scale(scale, scale);
  if (index === 0) {
    return () => ctx.restore();
  }
  ctx.fillStyle = COLORS.stage;
  ctx.fillRect(0, 0, width, height);
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = COLORS.ink;
  ctx.strokeStyle = COLORS.ink;
  ctx.lineJoin = "round";
  if (index === 1) {
    const cap = mobile ? 66 : 163;
    const ys = mobile ? [190, 270, 350] : [222, 412, 603];
    const textX = mobile ? 20 : 55;
    ["YUP, IT", "BITES", "BACK."].forEach((line, i) => drawAnton(ctx, line, textX, ys[i], cap, COLORS.ink, "left", true, 1.7, mobile ? width - 40 : 0));
    ctx.fillStyle = COLORS.ink;
    ctx.font = `${mobile ? 15 : 23}px Newsreader, Georgia, serif`;
    ctx.fillText("Real chillies. Black pepper. A slow build", textX, mobile ? 730 : 754);
    ctx.fillText("of heat that keeps you coming back.", textX, mobile ? 754 : 789);
  } else if (index === 2) {
    const cap = mobile ? 50 : 124;
    const ys = mobile ? [120, 180, 240] : [203, 354, 506];
    const textX = mobile ? 20 : 55;
    ["MADE IN SMALL", "BATCHES, FELT", "FOR HOURS."].forEach((line, i) => drawAnton(ctx, line, textX, ys[i], cap, COLORS.ink, "left", true, 1.7, mobile ? width - 40 : 0));
    ctx.fillStyle = COLORS.ink;
    ctx.font = `${mobile ? 15 : 23}px Newsreader, Georgia, serif`;
    ctx.fillText("Small batches, big flavour. We let time,", textX, mobile ? 300 : 686);
    ctx.fillText("real ingredients and patience do the work.", textX, mobile ? 324 : 721);
    if (mobile) drawRoundedImage(ctx, tacoImage, 20, 460, 350, 300, 26);
    else drawRoundedImage(ctx, tacoImage, 763, 175, 622, 555, 40);
  } else {
    const cap = mobile ? 50 : 124;
    const ys = mobile ? [120, 180, 240] : [177, 321, 456];
    ["NOT YOUR", "AVERAGE", "DRIZZLE."].forEach((line, i) => drawAnton(ctx, line, mobile ? 20 : 55, ys[i], cap, COLORS.ink, "left", true, 1.7, mobile ? width - 40 : 0));
    if (mobile) {
      const groups = [
        ["REAL INGREDIENTS", "No shortcuts. Just pure, bold flavour."],
        ["SMALL BATCHES", "Crafted in small batches for maximum taste."],
        ["LASTING HEAT", "A slow burn that sticks around."]
      ];
      groups.forEach((group, i) => {
        const y = 600 + i * 60;
        ctx.fillStyle = COLORS.label;
        ctx.font = "600 13px 'Archivo Narrow', sans-serif";
        ctx.fillText(group[0], 20, y);
        ctx.fillStyle = COLORS.ink;
        ctx.font = "16px Newsreader, Georgia, serif";
        ctx.fillText(group[1], 20, y + 20);
      });
    } else {
      ctx.fillStyle = COLORS.divider;
      ctx.fillRect(420, 572, 1, 92);
      ctx.fillRect(768, 572, 1, 92);
      const items = [
        { x: 55, title: "REAL INGREDIENTS", line1: "No shortcuts. Just pure,", line2: "bold flavour." },
        { x: 477, title: "SMALL BATCHES", line1: "Crafted in small batches", line2: "for maximum taste." },
        { x: 825, title: "LASTING HEAT", line1: "A slow burn that", line2: "sticks around." }
      ];
      items.forEach((item) => {
        ctx.fillStyle = COLORS.label;
        ctx.font = "600 13px 'Archivo Narrow', sans-serif";
        ctx.fillText(item.title, item.x, 587);
        ctx.fillStyle = COLORS.ink;
        ctx.font = "16px Newsreader, Georgia, serif";
        ctx.fillText(item.line1, item.x, 618);
        ctx.fillText(item.line2, item.x, 647);
      });
    }
  }
  ctx.restore();
  return null;
}

function drawHeroState(baseCtx, wordCtx, overlayCtx, frame, flavor, tacoImage) {
  const { vw, vh, width, height, scale, ox, oy, mobile } = frame;
  const base = fitCanvas(baseCtx.canvas, Math.min(window.devicePixelRatio || 1, 2));
  base.fillStyle = flavor.bg;
  base.fillRect(0, 0, vw, vh);
  base.save();
  base.translate(ox, oy);
  base.scale(scale, scale);
  base.fillStyle = flavor.bg;
  base.fillRect(0, 0, width, height);
  fittedWord(base, flavor.name, frame, flavor.word);
  base.fillStyle = flavor.copy;
  base.font = `${mobile ? 17 : 23}px Newsreader, Georgia, serif`;
  if (mobile) {
    drawWrappedText(base, `${flavor.copy1} ${flavor.copy2}`, 20, 650, width - 40, 26);
  } else {
    base.fillText(flavor.copy1, 55, 770);
    base.fillText(flavor.copy2, 55, 803);
  }
  base.restore();

  const word = fitCanvas(wordCtx.canvas, Math.min(window.devicePixelRatio || 1, 2));
  word.clearRect(0, 0, vw, vh);
  word.save();
  word.translate(ox, oy);
  word.scale(scale, scale);
  fittedWord(word, flavor.name, frame);
  word.restore();

  const overlay = fitCanvas(overlayCtx.canvas, Math.min(window.devicePixelRatio || 1, 2));
  overlay.clearRect(0, 0, vw, vh);
  overlay.save();
  overlay.translate(ox, oy);
  overlay.scale(scale, scale);
  drawStar(overlay, mobile ? 300 : 137, mobile ? 300 : 252, mobile ? 40 : 70, flavor.badge, COLORS.mustard);
  overlay.restore();
  return tacoImage;
}

function placeAt(element, x, y, frame, align = "left") {
  element.style.left = `${frame.ox + x * frame.scale}px`;
  element.style.top = `${frame.oy + y * frame.scale}px`;
  element.style.transform = `translate(${align === "right" ? "-100%" : align === "center" ? "-50%" : "0"}, -50%)`;
}

function setFrontLayout(frame) {
  const mobile = frame.mobile;
  const setFont = (selector, cap) => {
    document.querySelectorAll(selector).forEach((element) => { element.style.fontSize = `${cap / antonCapRatio * frame.scale}px`; });
  };
  const brand = document.querySelector(".brand");
  placeAt(brand, mobile ? 20 : 56, mobile ? 34 : 58, frame);
  setFont(".brand", mobile ? 20 : 34);
  const cart = document.querySelector(".cart");
  placeAt(cart, mobile ? 300 : 1270, mobile ? 34 : 58, frame);
  cart.style.width = `${(mobile ? 70 : 114) * frame.scale}px`;
  cart.style.height = `${(mobile ? 34 : 48) * frame.scale}px`;
  cart.style.minWidth = "0";
  document.querySelectorAll(".nav-link").forEach((link, index) => {
    placeAt(link, [490, 612, 744, 860][index], 58, frame);
  });
  setFont(".nav-link", 17);
  const nav = document.querySelector(".navigation");
  nav.style.display = mobile ? "none" : "block";
  const wordHit = document.querySelector(".word-hit");
  const hitWidth = mobile ? 350 : 1209;
  const hitHeight = mobile ? 100 : 480;
  placeAt(wordHit, mobile ? 195 : 725, mobile ? 470 : 453, frame, "center");
  wordHit.style.width = `${hitWidth * frame.scale}px`;
  wordHit.style.height = `${hitHeight * frame.scale}px`;
  const heroOrder = document.querySelector(".hero-order");
  placeAt(heroOrder, mobile ? 20 : 1225, mobile ? 781 : 775, frame);
  heroOrder.style.width = `${(mobile ? 130 : 159) * frame.scale}px`;
  heroOrder.style.height = `${(mobile ? 42 : 52) * frame.scale}px`;
  heroOrder.style.minWidth = "0";
  const orderOne = document.querySelector(".section-one-order");
  placeAt(orderOne, mobile ? 20 : 840, mobile ? 821 : 676, frame, mobile ? "left" : "center");
  orderOne.style.width = `${(mobile ? 130 : 160) * frame.scale}px`;
  orderOne.style.height = `${(mobile ? 42 : 52) * frame.scale}px`;
  orderOne.style.minWidth = "0";
  const orderThree = document.querySelector(".section-three-order");
  placeAt(orderThree, mobile ? 20 : 1226, mobile ? 816 : 616, frame);
  orderThree.style.width = `${(mobile ? 130 : 158) * frame.scale}px`;
  orderThree.style.height = `${(mobile ? 42 : 50) * frame.scale}px`;
  orderThree.style.minWidth = "0";
  setFont(".pill", mobile ? 13 : 14);
  document.querySelector(".hero-order").style.fontSize = `${(mobile ? 13 : 15) * frame.scale}px`;
  const solidSettings = mobile
    ? [[".slow", 370, 585, 66, "right"], [".burn", 370, 662, 66, "right"], [".all-good", 370, 330, 54, "right"], [".heat", 370, 392, 54, "right"]]
    : [[".slow", 1338, 222, 163, "right"], [".burn", 1388, 417, 160, "right"], [".all-good", 1384, 244, 132, "right"], [".heat", 1036, 401, 139, "left"]];
  solidSettings.forEach(([selector, x, y, cap, align]) => {
    const element = document.querySelector(selector);
    placeAt(element, x, y, frame, align);
    element.style.fontSize = `${cap / antonCapRatio * frame.scale}px`;
  });
  document.body.classList.toggle("mobile-layout", mobile);
}

async function loadThree() {
  const THREE = await import("three");
  const { RoomEnvironment } = await import("three/addons/environments/RoomEnvironment.js");
  return { THREE, RoomEnvironment };
}

function startFallback(error) {
  console.error("WebGL scene could not be initialized; using the accessible 2D fallback.", error);
  statusMessage.hidden = false;
  statusMessage.textContent = "3D rendering is unavailable in this browser. The page is showing its lightweight 2D fallback.";
  let fallbackCanvas = canvas;
  let ctx = fallbackCanvas.getContext("2d");
  if (!ctx) {
    fallbackCanvas = document.createElement("canvas");
    fallbackCanvas.id = "stage-fallback";
    fallbackCanvas.setAttribute("aria-hidden", "true");
    canvas.after(fallbackCanvas);
    ctx = fallbackCanvas.getContext("2d");
    if (!ctx) {
      veil.classList.add("is-ready");
      return;
    }
  }
  setFrontLayout(measureFrame());
  const render = () => {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const frame = measureFrame();
    fitCanvas(fallbackCanvas, ratio);
    ctx.fillStyle = COLORS.stage;
    ctx.fillRect(0, 0, frame.vw, frame.vh);
    ctx.save();
    ctx.translate(frame.ox, frame.oy);
    ctx.scale(frame.scale, frame.scale);
    ctx.fillStyle = COLORS.mustard;
    ctx.font = antonFont(frame.mobile ? 20 : 34);
    ctx.fillText("HELIO&CO", frame.mobile ? 20 : 56, frame.mobile ? 42 : 70);
    fittedWord(ctx, "SOLAR", frame, COLORS.mustard);
    ctx.fillStyle = COLORS.ink;
    ctx.font = `${frame.mobile ? 17 : 23}px Newsreader, Georgia, serif`;
    if (frame.mobile) drawWrappedText(ctx, "Bright heat. Deep flavour. Solar is our signature hot sauce, crafted for people who like things a little hotter.", 20, 650, frame.width - 40, 26);
    else {
      ctx.fillText("Bright heat. Deep flavour. Solar is our signature hot sauce,", 55, 770);
      ctx.fillText("crafted for people who like things a little hotter.", 55, 803);
    }
    const cx = frame.mobile ? 195 : 735;
    const cy = frame.mobile ? 470 : 450;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.035);
    const length = frame.mobile ? 330 : 864;
    const r = frame.mobile ? 40 : 90;
    const gradient = ctx.createLinearGradient(0, -r, 0, r);
    gradient.addColorStop(0, "rgba(255,255,255,.72)");
    gradient.addColorStop(.24, "#f06414");
    gradient.addColorStop(.72, "#b0400e");
    gradient.addColorStop(1, "rgba(255,255,255,.42)");
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.roundRect(-length / 2, -r, length, r * 2, r * .42);
    ctx.fill();
    ctx.fillStyle = "#a50f17";
    ctx.beginPath();
    ctx.roundRect(length / 2 - r * .75, -r * .48, r * 1.7, r * .96, r * .2);
    ctx.fill();
    ctx.fillStyle = COLORS.mustard;
    ctx.fillRect(-length * .18, -r * .78, length * .35, r * 1.56);
    ctx.fillStyle = COLORS.stage;
    ctx.font = `400 ${Math.max(14, r * .25)}px Anton, Impact, sans-serif`;
    ctx.textAlign = "center";
    ctx.fillText("HELIO & CO.", 0, 0);
    ctx.restore();
    ctx.restore();
    if (!fallbackReady) {
      fallbackReady = true;
      requestAnimationFrame(() => veil.classList.add("is-ready"));
    }
    animationFrame = requestAnimationFrame(render);
  };
  let fallbackReady = false;
  window.addEventListener("resize", () => setFrontLayout(measureFrame()), { passive: true });
  render();
}

async function boot() {
  try {
    const { THREE, RoomEnvironment } = await loadThree();
    await document.fonts.ready;
    await Promise.all([
      document.fonts.load('400 100px "Anton"'),
      document.fonts.load('400 20px "Newsreader"'),
      document.fonts.load('600 15px "Archivo Narrow"')
    ]);
    const fontProbe = document.createElement("canvas").getContext("2d");
    fontProbe.font = '400 100px "Anton"';
    antonCapRatio = fontProbe.measureText("H").actualBoundingBoxAscent / 100 || 0.735;
    const [objectImage, labelImage, tacoImage] = await Promise.all([
      loadImage(ASSETS.objects), loadImage(ASSETS.label), loadImage(ASSETS.tacos)
    ]);
    initializeScene(THREE, RoomEnvironment, { objectImage, labelImage, tacoImage });
  } catch (error) {
    startFallback(error);
  }
}

function initializeScene(THREE, RoomEnvironment, images) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(COLORS.stage);
  let frame = measureFrame();
  let cameraZ = (frame.vh / 2) / Math.tan(THREE.MathUtils.degToRad(9));
  const camera = new THREE.PerspectiveCamera(18, frame.vw / frame.vh, 1, 7000);
  camera.position.z = cameraZ;
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(frame.vw, frame.vh, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.toneMappingExposure = 1;
  renderer.setClearColor(COLORS.stage, 1);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = environment;
  pmrem.dispose();
  scene.add(new THREE.AmbientLight(0xffffff, 0.35));
  const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
  keyLight.position.set(-0.6, 1, 0.9);
  scene.add(keyLight);

  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const heroCanvasSets = ["solar", "flare"].map(() => ({
    base: document.createElement("canvas"),
    word: document.createElement("canvas"),
    overlay: document.createElement("canvas")
  }));
  const sectionCanvases = [1, 2, 3].map(() => document.createElement("canvas"));
  const objectTextures = CELLS.map((cell) => {
    const textureCanvas = document.createElement("canvas");
    textureCanvas.width = 512;
    textureCanvas.height = Math.max(1, Math.round(512 * cell.h / cell.w));
    const ctx = textureCanvas.getContext("2d");
    if (images.objectImage) {
      ctx.drawImage(images.objectImage,
        cell.x * images.objectImage.width, cell.y * images.objectImage.height,
        cell.w * images.objectImage.width, cell.h * images.objectImage.height,
        0, 0, textureCanvas.width, textureCanvas.height);
    } else {
      ctx.fillStyle = cell === CELLS[2] ? "#27231b" : "#b7341d";
      ctx.beginPath();
      ctx.ellipse(textureCanvas.width / 2, textureCanvas.height / 2, textureCanvas.width * .42, textureCanvas.height * .3, -.35, 0, Math.PI * 2);
      ctx.fill();
    }
    const texture = new THREE.CanvasTexture(textureCanvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
    return texture;
  });
  const sectionTextures = sectionCanvases.map((sectionCanvas) => {
    const texture = new THREE.CanvasTexture(sectionCanvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
    return texture;
  });
  const heroTextures = heroCanvasSets.map((set) => Object.fromEntries(
    Object.entries(set).map(([key, source]) => {
      const texture = new THREE.CanvasTexture(source);
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
      return [key, texture];
    })
  ));

  function makePlane(texture, z) {
    const material = new THREE.MeshBasicMaterial({ map: texture, depthWrite: true, toneMapped: false });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), material);
    mesh.position.z = z;
    scene.add(mesh);
    return mesh;
  }

  const heroUniforms = {
    uBaseA: { value: heroTextures[0].base },
    uBaseB: { value: heroTextures[1].base },
    uWordA: { value: heroTextures[0].word },
    uWordB: { value: heroTextures[1].word },
    uOverlayA: { value: heroTextures[0].overlay },
    uOverlayB: { value: heroTextures[1].overlay },
    uColorA: { value: new THREE.Color(FLAVORS.solar.word) },
    uColorB: { value: new THREE.Color(FLAVORS.flare.word) },
    uProgress: { value: 0 },
    uWordBaseline: { value: frame.mobile ? 1 - 470 / frame.height : 1 - 453 / frame.height },
    uWordCapHeight: { value: frame.mobile ? 222 / frame.height : 480 / frame.height }
  };
  const heroMaterial = new THREE.ShaderMaterial({
    uniforms: heroUniforms,
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform sampler2D uBaseA;
      uniform sampler2D uBaseB;
      uniform sampler2D uWordA;
      uniform sampler2D uWordB;
      uniform sampler2D uOverlayA;
      uniform sampler2D uOverlayB;
      uniform vec3 uColorA;
      uniform vec3 uColorB;
      uniform float uProgress;
      uniform float uWordBaseline;
      uniform float uWordCapHeight;
      varying vec2 vUv;
      void main() {
        float p = clamp(uProgress, 0.0, 1.0);
        float wave = 0.045 * sin(vUv.y * 7.0 + p * 6.2831853) + 0.025 * sin(vUv.y * 15.0 - p * 9.0);
        float finishFade = 1.0 - smoothstep(0.85, 1.0, p);
        float edge = mix(1.12, -0.12, p) + wave * smoothstep(0.0, 0.15, p) * finishFade;
        float onNew = step(edge, vUv.x);
        float nearEdge = exp(-pow((vUv.x - edge) / 0.16, 2.0));
        float bendWave = sin(((vUv.y - uWordBaseline) / max(uWordCapHeight, 0.001)) * 6.2831853 + 1.2);
        float bend = 0.07 * nearEdge * bendWave * smoothstep(0.0, 0.12, p) * (1.0 - smoothstep(0.88, 1.0, p));
        vec2 oldUv = vUv + vec2(p * 0.30 + bend, 0.0);
        vec2 newUv = vUv + vec2(-(1.0 - p) * 0.22 + bend, 0.0);
        float oldMask = oldUv.x >= 0.0 && oldUv.x <= 1.0 ? texture2D(uWordA, oldUv).a : 0.0;
        float newMask = newUv.x >= 0.0 && newUv.x <= 1.0 ? texture2D(uWordB, newUv).a : 0.0;
        vec2 baseUv = clamp(vUv + vec2(bend * 0.25, 0.0), vec2(0.0), vec2(1.0));
        vec4 baseColor = mix(texture2D(uBaseA, baseUv), texture2D(uBaseB, baseUv), onNew);
        vec3 wordColor = mix(uColorA, uColorB, onNew);
        float wordMask = mix(oldMask * (1.0 - onNew), newMask * onNew, 1.0);
        vec3 color = mix(baseColor.rgb, wordColor, clamp(wordMask, 0.0, 1.0));
        vec4 overlay = mix(texture2D(uOverlayA, vUv), texture2D(uOverlayB, vUv), onNew);
        color = mix(color, overlay.rgb, overlay.a);
        gl_FragColor = vec4(color, 1.0);
        #include <colorspace_fragment>
      }
    `,
    depthWrite: true,
    toneMapped: false
  });
  const heroPlane = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), heroMaterial);
  heroPlane.position.z = -1100;
  scene.add(heroPlane);

  const sectionPlanes = sectionTextures.map((texture) => makePlane(texture, -1100));
  const objectMeshes = OBJECTS.map((item, index) => {
    const texture = objectTextures[item.cell];
    const material = new THREE.MeshBasicMaterial({ map: texture, alphaTest: 0.5, transparent: false, side: THREE.DoubleSide, depthWrite: true, toneMapped: false });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), material);
    mesh.userData = { ...item, phase: Math.random() * Math.PI * 2, baseRotation: item.rotation };
    mesh.position.z = -1096 + index * 0.05;
    scene.add(mesh);
    return mesh;
  });

  const shadowCanvas = document.createElement("canvas");
  shadowCanvas.width = 256;
  shadowCanvas.height = 96;
  const shadowContext = shadowCanvas.getContext("2d");
  const shadowGradient = shadowContext.createRadialGradient(128, 48, 4, 128, 48, 126);
  shadowGradient.addColorStop(0, "rgba(0,0,0,.85)");
  shadowGradient.addColorStop(.55, "rgba(0,0,0,.35)");
  shadowGradient.addColorStop(1, "rgba(0,0,0,0)");
  shadowContext.fillStyle = shadowGradient;
  shadowContext.fillRect(0, 0, 256, 96);
  const shadowTexture = new THREE.CanvasTexture(shadowCanvas);
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.MeshBasicMaterial({ map: shadowTexture, transparent: true, opacity: 0.5, depthWrite: false, toneMapped: false })
  );
  shadow.position.z = -1097;
  scene.add(shadow);

  const profilePoints = [
    [0, .1], [2, 30], [3, 58], [5, 74], [9, 84], [16, 89], [30, 90], [296, 90],
    [316, 87.5], [336, 83], [356, 78], [376, 71], [416, 59], [456, 47],
    [496, 40], [536, 34.6], [576, 33], [590, 33.3]
  ];
  function rawRadius(u) {
    for (let i = 1; i < profilePoints.length; i++) {
      if (u <= profilePoints[i][0]) {
        const [u0, r0] = profilePoints[i - 1];
        const [u1, r1] = profilePoints[i];
        return r0 + (r1 - r0) * (u - u0) / (u1 - u0);
      }
    }
    return 33.3;
  }
  function radiusAt(u) {
    if (u < 20) return rawRadius(u);
    let total = 0, weight = 0;
    for (let offset = -30; offset <= 30; offset += 2) {
      const sample = Math.max(20, Math.min(590, u + offset));
      const w = Math.exp(-(offset * offset) / (2 * 9 * 9));
      total += rawRadius(sample) * w;
      weight += w;
    }
    return total / weight;
  }
  const outerProfile = [];
  for (let u = 0; u <= 590; u += 2) {
    let radius = radiusAt(u);
    if (u < 58) radius -= 14 * Math.pow(1 - u / 58, 2);
    outerProfile.push(new THREE.Vector2(Math.max(.1, radius), u));
  }
  const innerProfile = [];
  for (let u = 12; u <= 586; u += 2) {
    innerProfile.push(new THREE.Vector2(Math.max(.1, radiusAt(u) - 2.2), u));
  }
  innerProfile.unshift(new THREE.Vector2(.1, 12));
  innerProfile.push(new THREE.Vector2(.1, 586));
  const bottlePivot = new THREE.Group();
  const axisGroup = new THREE.Group();
  bottlePivot.add(axisGroup);
  axisGroup.rotation.z = -Math.PI / 2;
  scene.add(bottlePivot);

  const glass = new THREE.Mesh(
    new THREE.LatheGeometry(outerProfile, 128),
    new THREE.MeshPhysicalMaterial({
      color: 0x000000, roughness: 0.02, metalness: 0, transparent: true, opacity: 1,
      blending: THREE.AdditiveBlending, envMapIntensity: 0.55, depthWrite: false,
      side: THREE.DoubleSide
    })
  );
  axisGroup.add(glass);
  const sauceMaterial = new THREE.MeshPhysicalMaterial({
    color: FLAVORS.solar.sauce, roughness: 0.06, metalness: 0, transmission: 0.96, ior: 1.38,
    thickness: 180, attenuationColor: FLAVORS.solar.attenuation,
    attenuationDistance: 90 * FLAVORS.solar.attenuationDistance,
    emissive: FLAVORS.solar.emissive, emissiveIntensity: 0.4,
    envMapIntensity: 0.35, specularIntensity: 1, side: THREE.DoubleSide
  });
  sauceMaterial.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <emissivemap_fragment>",
      "#include <emissivemap_fragment>\n totalEmissiveRadiance *= pow(clamp(dot(normalize(normal), normalize(vViewPosition)), 0.0, 1.0), 2.6);"
    );
  };
  const sauce = new THREE.Mesh(new THREE.LatheGeometry(innerProfile, 128), sauceMaterial);
  axisGroup.add(sauce);

  function dripStart(theta) {
    const bumps = [[.4, 22, .42], [1.9, 14, .36], [3, 26, .45], [4.5, 17, .4], [5.6, 11, .35]];
    let drip = 6;
    for (const [center, length, width] of bumps) {
      const deltaRaw = Math.abs(theta - center);
      const delta = Math.min(deltaRaw, Math.PI * 2 - deltaRaw);
      drip = Math.max(drip, length * Math.exp(-(delta * delta) / (2 * width * width)));
    }
    return 590 - drip;
  }
  function capRadius(u, start) {
    if (u < 592) return rawRadius(Math.min(590, Math.max(576, u))) + 2.6 * Math.min(1, (u - start) / 7 + .25);
    if (u < 600) return 33.3 + (39.8 - 33.3) * ((u - 592) / 8);
    if (u <= 668) return 39.8 + 2.6 * Math.sin(((u - 600) / 68) * Math.PI);
    const e = Math.min(1, (u - 668) / 18);
    return 39.8 * Math.sqrt(Math.max(.02, 1 - .92 * e * e));
  }
  const angleSteps = 160, axialSteps = 60;
  const capVertices = [], capIndices = [];
  for (let a = 0; a <= angleSteps; a++) {
    const theta = a / angleSteps * Math.PI * 2;
    const start = dripStart(theta);
    for (let j = 0; j <= axialSteps; j++) {
      const u = start + (686 - start) * j / axialSteps;
      const bead = .9 * Math.exp(-Math.pow((u - start - 4) / 3, 2));
      const radius = capRadius(u, start) + bead;
      capVertices.push(Math.cos(theta) * radius, u, Math.sin(theta) * radius);
      if (a < angleSteps && j < axialSteps) {
        const current = a * (axialSteps + 1) + j;
        capIndices.push(current, current + axialSteps + 1, current + 1);
        capIndices.push(current + 1, current + axialSteps + 1, current + axialSteps + 2);
      }
    }
  }
  const capGeometry = new THREE.BufferGeometry();
  capGeometry.setAttribute("position", new THREE.Float32BufferAttribute(capVertices, 3));
  capGeometry.setIndex(capIndices);
  capGeometry.computeVertexNormals();
  const wax = new THREE.Mesh(capGeometry, new THREE.MeshPhysicalMaterial({
    color: "#a50f17", roughness: .3, clearcoat: 1, clearcoatRoughness: .12, sheen: .3,
    sheenColor: "#ff5a5a", envMapIntensity: 1.2, side: THREE.DoubleSide
  }));
  axisGroup.add(wax);

  const labelTextures = {};
  function makeLabelTexture(flavorKey) {
    const labelCanvas = document.createElement("canvas");
    labelCanvas.width = 2048;
    labelCanvas.height = 1360;
    const labelContext = labelCanvas.getContext("2d", { willReadFrequently: true });
    labelContext.clearRect(0, 0, labelCanvas.width, labelCanvas.height);
    if (images.labelImage) labelContext.drawImage(images.labelImage, 0, 0, labelCanvas.width, labelCanvas.height);
    else {
      labelContext.fillStyle = "#000";
      labelContext.fillRect(0, 0, labelCanvas.width, labelCanvas.height);
      labelContext.fillStyle = "#fff";
      labelContext.font = 'bold 120px "Anton"';
      labelContext.fillText("HELIO & CO.", 260, 230);
      labelContext.fillText("SOLAR", 670, 620);
      labelContext.fillText("SMALL BATCH HOT SAUCE", 280, 1000);
    }
    if (flavorKey === "flare") {
      labelContext.fillStyle = "#000";
      labelContext.fillRect(655, 274, 736, 392);
      labelContext.fillStyle = "#fff";
      labelContext.font = antonFont(368);
      const textWidth = labelContext.measureText("FLARE").width;
      labelContext.save();
      labelContext.translate(669, 652);
      labelContext.scale(708 / textWidth, 1);
      labelContext.textBaseline = "alphabetic";
      labelContext.fillText("FLARE", 0, 0);
      labelContext.restore();
    }
    const imageData = labelContext.getImageData(0, 0, labelCanvas.width, labelCanvas.height);
    for (let i = 0; i < imageData.data.length; i += 4) {
      const luminance = (imageData.data[i] * .2126 + imageData.data[i + 1] * .7152 + imageData.data[i + 2] * .0722);
      imageData.data[i] = imageData.data[i + 1] = imageData.data[i + 2] = luminance > 34 ? 255 : 0;
      imageData.data[i + 3] = 255;
    }
    labelContext.putImageData(imageData, 0, 0);
    const texture = new THREE.CanvasTexture(labelCanvas);
    texture.colorSpace = THREE.NoColorSpace;
    texture.needsUpdate = true;
    return texture;
  }
  labelTextures.solar = makeLabelTexture("solar");
  labelTextures.flare = makeLabelTexture("flare");
  const labelMaterial = new THREE.MeshStandardMaterial({
    color: FLAVORS.solar.label, alphaMap: labelTextures.solar, transparent: true,
    roughness: .45, depthWrite: false, side: THREE.DoubleSide
  });
  const labelMesh = new THREE.Mesh(new THREE.CylinderGeometry(90.8, 90.8, 230, 128, 1, true, THREE.MathUtils.degToRad(-125), THREE.MathUtils.degToRad(250)), labelMaterial);
  labelMesh.position.y = 165;
  axisGroup.add(labelMesh);

  const heroButtons = [...document.querySelectorAll(".ui-color")];
  const heroCenters = new Map([
    [document.querySelector(".brand"), 180], [document.querySelector(".cart"), 1327],
    ...[...document.querySelectorAll(".nav-link")].map((element, index) => [element, [530, 650, 780, 885][index]]),
    [document.querySelector(".hero-order"), 1304]
  ]);
  let currentFlavor = "solar";
  let transition = null;
  let lenis = null;
  let nextAutoplay = performance.now() + 4000;
  let previousSection = 0;
  const flavorIndex = (key) => key === "solar" ? 0 : 1;

  function setHeroPair(from, to) {
    const oldTextures = heroTextures[flavorIndex(from)];
    const newTextures = heroTextures[flavorIndex(to)];
    heroUniforms.uBaseA.value = oldTextures.base;
    heroUniforms.uWordA.value = oldTextures.word;
    heroUniforms.uOverlayA.value = oldTextures.overlay;
    heroUniforms.uBaseB.value = newTextures.base;
    heroUniforms.uWordB.value = newTextures.word;
    heroUniforms.uOverlayB.value = newTextures.overlay;
    heroUniforms.uColorA.value.set(FLAVORS[from].word);
    heroUniforms.uColorB.value.set(FLAVORS[to].word);
    heroUniforms.uProgress.value = 0;
  }

  function drawTextures() {
    frame = measureFrame();
    setFrontLayout(frame);
    for (let i = 0; i < 2; i++) {
      const flavor = i === 0 ? FLAVORS.solar : FLAVORS.flare;
      drawHeroState(heroCanvasSets[i].base.getContext("2d"), heroCanvasSets[i].word.getContext("2d"), heroCanvasSets[i].overlay.getContext("2d"), frame, flavor, images.tacoImage);
      Object.values(heroTextures[i]).forEach((texture) => { texture.needsUpdate = true; });
    }
    sectionCanvases.forEach((sectionCanvas, i) => {
      const context = fitCanvas(sectionCanvas, dpr);
      drawSectionTexture(context, i + 1, frame, images.tacoImage);
      sectionTextures[i].needsUpdate = true;
    });
    heroUniforms.uWordBaseline.value = frame.mobile ? 1 - 470 / frame.height : 1 - 453 / frame.height;
    heroUniforms.uWordCapHeight.value = frame.mobile ? 222 / frame.height : 480 / frame.height;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(frame.vw, frame.vh, false);
    camera.aspect = frame.vw / frame.vh;
    cameraZ = (frame.vh / 2) / Math.tan(THREE.MathUtils.degToRad(9));
    camera.position.z = cameraZ;
    camera.updateProjectionMatrix();
  }

  function setFlavour(key) {
    const flavor = FLAVORS[key];
    sauceMaterial.color.set(flavor.sauce);
    sauceMaterial.attenuationColor.set(flavor.attenuation);
    sauceMaterial.attenuationDistance = 90 * flavor.attenuationDistance;
    sauceMaterial.emissive.set(flavor.emissive);
    labelMaterial.color.set(flavor.label);
    labelMaterial.alphaMap = labelTextures[key];
    labelMaterial.needsUpdate = true;
    flavourAnnouncement.textContent = `${flavor.name === "SOLAR" ? "Solar" : "Flare"} hot sauce`;
    document.querySelector("#accessible-flavor-heading").textContent = `${flavor.name} hot sauce`;
    document.querySelector("#accessible-hero-copy").textContent = `${flavor.copy1} ${flavor.copy2}`;
  }

  function syncUIFlavor(key) {
    heroButtons.forEach((element) => element.classList.toggle("is-flare", key === "flare"));
  }

  function beginSwitch(now) {
    if (transition || reducedMotion.matches) return;
    const next = currentFlavor === "solar" ? "flare" : "solar";
    setHeroPair(currentFlavor, next);
    transition = { start: now, from: currentFlavor, to: next, swapped: false, changedUI: new Set() };
  }

  function cubicIn(value) { return value * value * value; }
  function cubicOut(value) { return 1 - Math.pow(1 - value, 3); }
  function smoothstep(a, b, value) {
    const x = THREE.MathUtils.clamp((value - a) / (b - a), 0, 1);
    return x * x * (3 - 2 * x);
  }
  function easeInOut(value) {
    return value < .5 ? 4 * value * value * value : 1 - Math.pow(-2 * value + 2, 3) / 2;
  }

  function updateTransition(now) {
    if (!transition) {
      heroUniforms.uProgress.value = 0;
      return 0;
    }
    const elapsed = Math.max(0, (now - transition.start) / 1000);
    if (!transition.swapped && elapsed >= .43) {
      transition.swapped = true;
      setFlavour(transition.to);
    }
    const progress = elapsed < .23 ? 0 : elapsed >= 1.07 ? 1 : easeInOut((elapsed - .23) / .84);
    heroUniforms.uProgress.value = progress;
    const wave = .045 * Math.sin(.5 * 7 + progress * Math.PI * 2) + .025 * Math.sin(.5 * 15 - progress * 9);
    const edge = 1.12 + (-.12 - 1.12) * progress + wave * smoothstep(0, .15, progress) * (1 - smoothstep(.85, 1, progress));
    heroCenters.forEach((x, element) => {
      const designX = frame.mobile
        ? element === document.querySelector(".cart") ? 335
          : element === document.querySelector(".hero-order") ? 85 : 90
        : x;
      const centerUv = (frame.ox + designX * frame.scale) / frame.vw;
      if (centerUv >= edge && !transition.changedUI.has(element)) {
        element.classList.toggle("is-flare", transition.to === "flare");
        transition.changedUI.add(element);
      }
    });
    const swapDistance = frame.vw * .5 + .8 * (frame.mobile ? 330 : 864) * frame.scale;
    let slide = 0;
    let visible = true;
    if (elapsed < .43) {
      slide = -swapDistance * cubicIn(elapsed / .43);
    } else if (elapsed < .90) {
      visible = false;
    } else if (elapsed < 1.35) {
      slide = swapDistance * (1 - cubicOut((elapsed - .90) / .45));
    } else {
      currentFlavor = transition.to;
      transition = null;
      setHeroPair(currentFlavor, currentFlavor);
      syncUIFlavor(currentFlavor);
      nextAutoplay = now + 4000;
      return 0;
    }
    bottlePivot.visible = visible;
    return slide;
  }

  function updateScene(now, scrollY) {
    const vh = frame.vh;
    const scroll = Math.max(0, Math.min(vh * 3, scrollY));
    const sectionPosition = scroll / vh;
    const slide = updateTransition(now);
    const kDepth = (cameraZ + 1100) / cameraZ;
    const screenToWorld = (screenX, screenY) => ({
      x: (screenX - frame.vw / 2) * kDepth,
      y: (frame.vh / 2 - screenY) * kDepth
    });
    heroPlane.scale.set(frame.vw * kDepth, frame.vh * kDepth, 1);
    heroPlane.position.set(0, -scroll * kDepth, -1100);
    sectionPlanes.forEach((plane, index) => {
      plane.scale.set(frame.vw * kDepth, frame.vh * kDepth, 1);
      plane.position.set(0, (scroll - (index + 1) * vh) * kDepth, -1100);
    });

    objectMeshes.forEach((mesh) => {
      const item = mesh.userData;
      const itemWidth = item.hero ? (frame.mobile ? 120 : 205) * frame.scale
        : item.width * (frame.mobile ? frame.width / 1440 : 1) * frame.scale;
      const cell = CELLS[item.cell];
      const itemHeight = itemWidth * cell.h / cell.w;
      const d = scroll - item.section * vh;
      const itemX = frame.mobile ? (item.hero ? 230 : item.x * frame.width / 1440) : item.x;
      const itemY = frame.mobile ? (item.hero ? 330 : item.y * frame.height / 900) : item.y;
      const restY = frame.oy + itemY * frame.scale + item.section * vh;
      let screenY = restY - scroll - d * (item.parallax - 1);
      const time = now / 1000;
      if (item.hero && !reducedMotion.matches) screenY += Math.sin(time * .9 + item.phase) * 3;
      const screenX = frame.ox + itemX * frame.scale;
      const center = screenToWorld(screenX, screenY);
      mesh.position.x = center.x;
      mesh.position.y = center.y;
      mesh.position.z = -1096 + OBJECTS.indexOf(item) * .05;
      mesh.scale.set(itemWidth * kDepth, itemHeight * kDepth, 1);
      mesh.rotation.z = item.baseRotation + (item.parallax === 1.5 ? d * .00045 : 0)
        + (item.hero && !reducedMotion.matches ? Math.sin(time * .6 + item.phase) * .02 : 0);
      mesh.visible = screenY > -300 - itemHeight / 2 && screenY < vh + 300 + itemHeight / 2;
    });

    const mobile = frame.mobile;
    const length = (mobile ? 330 : 864) * frame.scale;
    const scale = length / 686;
    const depth = 90 * scale + 30;
    const magnification = cameraZ / (cameraZ - depth);
    const centerX = frame.ox + (mobile ? 195 : 735) * frame.scale + slide;
    const centerY = frame.oy + (mobile ? 470 : 450) * frame.scale;
    const base = {
      x: (centerX - length / 2 - frame.vw / 2) / magnification,
      y: (frame.vh / 2 - centerY) / magnification
    };
    bottlePivot.position.set(base.x, base.y, depth);
    bottlePivot.scale.setScalar(scale / magnification);
    const yawProgress = smoothstep(2.25, 3, sectionPosition);
    bottlePivot.rotation.y = .7 * yawProgress;
    bottlePivot.rotation.z = -.087 * (1 - smoothstep(0, .9, sectionPosition));
    const rollSettle = smoothstep(2.25, 3, sectionPosition) * Math.PI;
    axisGroup.rotation.y = .55 + sectionPosition * Math.PI + rollSettle;
    shadow.visible = bottlePivot.visible;
    const shadowCenter = screenToWorld(centerX + 10 * frame.scale, centerY + .95 * 90 * scale);
    shadow.position.set(shadowCenter.x, shadowCenter.y, -1097);
    shadow.scale.set(length * (1.05 - .3 * yawProgress) * kDepth, 1.2 * 90 * scale * kDepth, 1);
  }

  function onResize() {
    drawTextures();
    updateScene(performance.now(), lenis ? lenis.animatedScroll : window.scrollY);
  }

  drawTextures();
  if (!reducedMotion.matches && window.Lenis) {
    lenis = new window.Lenis({ lerp: .085, wheelMultiplier: .9, smoothWheel: true, autoRaf: false });
  }
  scrollToSection = (target) => {
    if (lenis) lenis.scrollTo(target);
    else target.scrollIntoView({ behavior: reducedMotion.matches ? "auto" : "smooth", block: "start" });
  };
  document.querySelector(".word-hit").addEventListener("click", () => beginSwitch(performance.now()));
  document.querySelector(".cart").addEventListener("click", () => {
    flavourAnnouncement.textContent = "Your cart is empty. Choose a flavour and order a bottle to get started.";
  });
  document.addEventListener("visibilitychange", () => {
    nextAutoplay = performance.now() + 4000;
  });
  window.addEventListener("resize", onResize, { passive: true });
  reducedMotion.addEventListener?.("change", () => {
    if (reducedMotion.matches && lenis) {
      lenis.destroy();
      lenis = null;
    } else if (!reducedMotion.matches && !lenis && window.Lenis) {
      lenis = new window.Lenis({ lerp: .085, wheelMultiplier: .9, smoothWheel: true, autoRaf: false });
    }
    if (reducedMotion.matches && transition) {
      currentFlavor = transition.swapped ? transition.to : transition.from;
      transition = null;
      setFlavour(currentFlavor);
      setHeroPair(currentFlavor, currentFlavor);
      syncUIFlavor(currentFlavor);
      bottlePivot.visible = true;
    }
    nextAutoplay = performance.now() + 4000;
  });

  function frameLoop(now) {
    if (lenis) lenis.raf(now);
    const scroll = lenis ? lenis.animatedScroll : window.scrollY;
    const section = scroll / frame.vh;
    if ((section >= .25 && previousSection < .25) || (section < .25 && previousSection >= .25)) nextAutoplay = now + 4000;
    previousSection = section;
    if (!reducedMotion.matches && !document.hidden && section < .25 && !transition && now >= nextAutoplay) beginSwitch(now);
    updateScene(now, scroll);
    renderer.render(scene, camera);
    if (veil.classList.contains("is-ready") === false) requestAnimationFrame(() => veil.classList.add("is-ready"));
    animationFrame = requestAnimationFrame(frameLoop);
  }
  animationFrame = requestAnimationFrame(frameLoop);
  void animationFrame;
}

document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener("click", (event) => {
    const target = document.querySelector(link.getAttribute("href"));
    if (!target) return;
    event.preventDefault();
    if (scrollToSection) scrollToSection(target);
    else target.scrollIntoView({ behavior: reducedMotion.matches ? "auto" : "smooth", block: "start" });
  });
});

boot();
