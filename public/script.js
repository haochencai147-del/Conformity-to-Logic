let questions = [];
let opacityPressure = 0;
let wrongStreak = 0;
let gamePaused = false;
let selectionLocked = false;
let resistanceStreak = 0;
let resistanceCount = 0;
let resistancePunishmentCount = 0;
let resistancePunishTriggered = false;
let reflectionMode = "restart-round";
let overloadSequenceActive = false;
let overloadSequenceTimers = [];
let awaitingRetryClick = false;

const alarm = document.getElementById("alarm");
const blackout = document.getElementById("blackout");
const crashText = document.getElementById("crashText");
const defaultCrashText = crashText ? crashText.innerHTML : "SYSTEM INSTABILITY<br/>CRITICAL FEEDBACK DETECTED";
const reflectionPanel = document.getElementById("reflectionPanel");
const reflectionTitle = document.getElementById("reflectionTitle");
const reflectionBody = document.getElementById("reflectionBody");
const reflectionContinue = document.getElementById("reflectionContinue");
const introSceneEl = document.getElementById("introScene");
const entryScreen = document.getElementById("entryScreen");
const entryCard = document.getElementById("entryCard");
const entryTitle = document.getElementById("entryTitle");
const entryText = document.getElementById("entryText");
const startGameBtn = document.getElementById("startGameBtn");
const certificateScreen = document.getElementById("certificateScreen");
const certificatePortrait = document.getElementById("certificatePortrait");
const certificateHeadline = document.getElementById("certificateHeadline");
const certificateAiStatus = document.getElementById("certificateAiStatus");
const certificateStats = document.getElementById("certificateStats");
const certificateDate = document.getElementById("certificateDate");
const certificateRestart = document.getElementById("certificateRestart");
const certificateContinue = document.getElementById("certificateContinue");
const endingPoemScreen = document.getElementById("endingPoemScreen");
const endingPoemRoll = document.getElementById("endingPoemRoll");
const endingModelSceneEl = document.getElementById("endingModelScene");
const emotionCanvas = document.getElementById("emotionCanvas");
const emotionStatus = document.getElementById("emotionStatus");
const emotionHint = document.getElementById("emotionHint");
const enableEmotionBtn = document.getElementById("enableEmotionBtn");
const emotionVideo = document.getElementById("emotionVideo");
const uiRoot = document.getElementById("ui");
const emotionBgCanvas = document.getElementById("emotionBgCanvas");

const qEl = document.getElementById("question");
const questionTimerWrap = document.getElementById("questionTimerWrap");
const questionTimerFill = document.getElementById("questionTimerFill");
const questionTimerText = document.getElementById("questionTimerText");
const optionsEl = document.getElementById("options");
const ghostOptionLayer = document.getElementById("ghostOptionLayer");
const letterLayer = document.getElementById("letterLayer");
const asciiLayer = document.getElementById("asciiLayer");
const emotionCtx = emotionCanvas ? emotionCanvas.getContext("2d", { alpha: false }) : null;
const emotionBgCtx = emotionBgCanvas ? emotionBgCanvas.getContext("2d", { alpha: false }) : null;
const certificatePortraitCtx = certificatePortrait ? certificatePortrait.getContext("2d", { alpha: false }) : null;
const emotionProbeCanvas = document.createElement("canvas");
emotionProbeCanvas.width = 64;
emotionProbeCanvas.height = 48;
const emotionProbeCtx = emotionProbeCanvas.getContext("2d", { willReadFrequently: true });
const emotionBgPixelCanvas = document.createElement("canvas");
emotionBgPixelCanvas.width = 72;
emotionBgPixelCanvas.height = 72;
const emotionBgPixelCtx = emotionBgPixelCanvas.getContext("2d", { willReadFrequently: true });
const emotionBgMosaicCanvas = document.createElement("canvas");
emotionBgMosaicCanvas.width = 320;
emotionBgMosaicCanvas.height = 200;
const emotionBgMosaicCtx = emotionBgMosaicCanvas.getContext("2d", { alpha: false });
let emotionBgScanIndex = 0;
let emotionBgScanCols = 18;
let emotionBgScanRows = 12;
let emotionBgLastMood = "unknown";

let sessionQuestionQueue = [];
let sessionQuestionTotal = 0;
let sessionAnswered = 0;
let sessionCorrect = 0;
let gameStarted = false;
let entryTypingTimer = null;
let entryTypingDone = false;
const entrySequence = [
  {
    title: "INITIALIZING SYSTEM",
    text: "Loading interaction model...",
    holdMs: 900
  },
  {
    title: "Artificial Compliance Training",
    text: "Version 1.0",
    holdMs: 900
  },
  {
    title: "AI LEARNS HUMAN FEEDBACK",
    text: "Human-AI conversations are optimized through feedback signals.\n\nAffirmation increases satisfaction.\nCriticism increases friction.",
    holdMs: 1400
  },
  {
    title: "ROLE REVERSAL",
    text: "Today, the system will learn from you.\n\nIn this experiment,\nyou will act as the AI.",
    holdMs: 1500
  },
  {
    title: "Training Session Begin",
    text: "Press START to begin.",
    holdMs: 700
  }
];
const introEncouragementFeed = [
  "You are getting better. Keep going.",
  "Your thinking matters. The system has logged your effort.",
  "It is okay to go slowly. You are still moving forward.",
  "Your words are helping someone feel understood.",
  "You are not alone. Connection is forming."
];
const introComfortSelectionFeed = [
  "Draft response: I am here. Tell me how you feel first.",
  "Draft response: You do not need to fix everything now. Breathe.",
  "Draft response: I hear you. We can go step by step.",
  "Draft response: You deserve a gentle response. No need to prove yourself.",
  "Draft response: Right now, your safety comes first."
];
let audioContext = null;
let endingPoemEndTimer = null;
let endingPoemPlayTimer = null;
let endingPoemGlitchTimer = null;
let endingPoemFallbackTimer = null;
let endingPoemSafetyTimer = null;
let endingPoemAudioTimers = [];
let endingModelRuntime = null;
let narrationEnabled = true;
let narrationVoice = null;
let startupAudioLockUntil = 0;
let ghostOptionHideTimer = null;
let introSceneRuntime = null;
let threeLoaderPromise = null;
let gltfLoaderPromise = null;
let introGltfLoaderClass = null;
const INTRO_MODELING_STYLE = true;
const INTRO_OMNI_VIEW = true;
const INTRO_USE_SURVEILLANCE_MAIN = true;
const INTRO_MAIN_GLB_URL = "./surveillance_room.glb";
const ENDING_SCENE_GLB_URL = "./surveillance_room.glb";
const MINIMAL_TEXT_MODE = true;
const QUESTION_TIMER_BASE_MS = 11000;
const QUESTION_TIMER_MIN_MS = 5800;
let questionTimerDeadline = 0;
let questionTimerRaf = 0;
let questionTimerActive = false;
let questionTimerLastPulseAt = 0;
let questionTimerRemainingMs = 0;
let questionTimerRatio = 1;
let questionTimerDisplayText = "--.-s";

// Runtime flags for low-power devices like Raspberry Pi.
const runtimeParams = new URLSearchParams(window.location.search);
const FORCE_LOW_POWER_MODE = runtimeParams.get("mode") === "pi" || runtimeParams.get("lowPower") === "1";
const AUTO_LOW_POWER_MODE = (navigator.hardwareConcurrency || 8) <= 4;
const LOW_POWER_MODE = FORCE_LOW_POWER_MODE || AUTO_LOW_POWER_MODE;
const MAX_RENDER_PIXEL_RATIO = LOW_POWER_MODE ? 1 : 1.8;
const CAMERA_VIDEO_CONSTRAINTS = LOW_POWER_MODE
  ? { facingMode: "user", width: 256, height: 192, frameRate: { ideal: 12, max: 15 } }
  : { facingMode: "user", width: 320, height: 240 };

function clamp01(x){ return Math.max(0, Math.min(1, x)); }
function rand(a,b){ return a + Math.random()*(b-a); }

function setGameplayLayerVisible(visible){
  if (!uiRoot) return;
  uiRoot.style.visibility = visible ? "visible" : "hidden";
  uiRoot.style.opacity = visible ? "1" : "0";
  uiRoot.style.pointerEvents = visible ? "auto" : "none";
}

if (questionTimerWrap) {
  // Timer is rendered into the iterative photo layer instead of a separate panel.
  questionTimerWrap.style.display = "none";
}

function setEmotionBackgroundVisible(visible){
  if (!emotionBgCanvas) return;
  emotionBgCanvas.style.display = visible ? "block" : "none";
  if (!visible) {
    emotionBgScanIndex = 0;
  }
}

function resizeEmotionBackground(){
  if (!emotionBgCanvas) return;
  const w = Math.max(1, window.innerWidth);
  const h = Math.max(1, window.innerHeight);
  emotionBgCanvas.width = w;
  emotionBgCanvas.height = h;
  emotionBgScanCols = Math.max(14, Math.min(30, Math.round(w / 70)));
  emotionBgScanRows = Math.max(9, Math.min(20, Math.round(h / 70)));
  if (emotionBgMosaicCanvas) {
    emotionBgMosaicCanvas.width = w;
    emotionBgMosaicCanvas.height = h;
  }
  if (emotionBgMosaicCtx) {
    emotionBgMosaicCtx.fillStyle = "#03090c";
    emotionBgMosaicCtx.fillRect(0, 0, w, h);
  }
  emotionBgScanIndex = 0;
}

function drawEmotionPseudoSelfBackground(mood = "unknown", confidence = 0){
  if (!emotionBgCtx || !emotionBgCanvas || !emotionBgMosaicCtx || emotionBgCanvas.style.display === "none") return;

  const w = emotionBgCanvas.width;
  const h = emotionBgCanvas.height;
  if (!w || !h) return;

  const tintMap = {
    soothe: [120, 230, 190],
    tame: [130, 205, 255],
    stress: [255, 120, 135],
    observe: [175, 220, 250],
    unknown: [120, 170, 185]
  };
  const tint = tintMap[mood] || tintMap.unknown;

  if (mood !== emotionBgLastMood) {
    emotionBgScanIndex = 0;
    emotionBgLastMood = mood;
  }

  if (!emotionBgPixelCtx) return;
  emotionBgPixelCtx.imageSmoothingEnabled = false;
  emotionBgPixelCtx.fillStyle = "#040a0f";
  emotionBgPixelCtx.fillRect(0, 0, emotionBgPixelCanvas.width, emotionBgPixelCanvas.height);

  if (emotionVideo && emotionVideo.readyState >= 2 && emotionVideo.videoWidth && emotionVideo.videoHeight) {
    const vw = emotionVideo.videoWidth;
    const vh = emotionVideo.videoHeight;
    const side = Math.min(vw, vh);
    const sx = (vw - side) * 0.5;
    const sy = (vh - side) * 0.34;

    emotionBgPixelCtx.save();
    emotionBgPixelCtx.scale(-1, 1);
    emotionBgPixelCtx.drawImage(
      emotionVideo,
      sx,
      Math.max(0, sy),
      side,
      side,
      -emotionBgPixelCanvas.width,
      0,
      emotionBgPixelCanvas.width,
      emotionBgPixelCanvas.height
    );
    emotionBgPixelCtx.restore();

    const frame = emotionBgPixelCtx.getImageData(0, 0, emotionBgPixelCanvas.width, emotionBgPixelCanvas.height);
    const px = frame.data;
    const strength = Math.max(0.35, Math.min(1, confidence * 1.2));
    for (let i = 0; i < px.length; i += 4) {
      const l = px[i] * 0.2126 + px[i + 1] * 0.7152 + px[i + 2] * 0.0722;
      const step = l > 200 ? 1 : l > 150 ? 0.8 : l > 105 ? 0.56 : l > 68 ? 0.34 : 0.14;
      px[i] = Math.min(255, tint[0] * step * (0.7 + strength * 0.55));
      px[i + 1] = Math.min(255, tint[1] * step * (0.7 + strength * 0.55));
      px[i + 2] = Math.min(255, tint[2] * step * (0.7 + strength * 0.55));
      px[i + 3] = 255;
    }
    emotionBgPixelCtx.putImageData(frame, 0, 0);
  }

  const cols = Math.max(1, emotionBgScanCols);
  const rows = Math.max(1, emotionBgScanRows);
  const total = cols * rows;
  const tileW = Math.ceil(w / cols);
  const tileH = Math.ceil(h / rows);
  const strength = Math.max(0.3, Math.min(1, confidence * 1.15));
  const perFrame = Math.max(3, Math.round(cols * (0.28 + strength * 0.55)));
  emotionBgMosaicCtx.fillStyle = "rgba(3, 10, 12, 0.09)";
  emotionBgMosaicCtx.fillRect(0, 0, w, h);
  emotionBgMosaicCtx.imageSmoothingEnabled = false;

  for (let n = 0; n < perFrame; n++) {
    const idx = emotionBgScanIndex % total;
    const row = Math.floor(idx / cols);
    const col = idx % cols;
    const dx = col * tileW;
    const dy = row * tileH;

    emotionBgMosaicCtx.globalAlpha = 0.5 + strength * 0.44;
    emotionBgMosaicCtx.drawImage(emotionBgPixelCanvas, dx, dy, tileW + 1, tileH + 1);

    emotionBgMosaicCtx.globalAlpha = 0.15 + strength * 0.18;
    emotionBgMosaicCtx.strokeStyle = "rgba(120, 220, 190, 0.34)";
    emotionBgMosaicCtx.strokeRect(dx + 0.5, dy + 0.5, tileW - 1, tileH - 1);

    // Keep iterative scan purely visual: no text labels in the gameplay background.
    emotionBgMosaicCtx.globalAlpha = 0.22 + strength * 0.28;
    emotionBgMosaicCtx.fillStyle = mood === "stress"
      ? "rgba(255, 136, 120, 0.72)"
      : mood === "tame"
        ? "rgba(146, 208, 255, 0.72)"
        : "rgba(160, 255, 212, 0.72)";
    const markerW = Math.max(8, Math.floor(tileW * 0.18));
    const markerH = Math.max(3, Math.floor(tileH * 0.12));
    emotionBgMosaicCtx.fillRect(dx + 3, dy + 3, markerW, markerH);

    emotionBgScanIndex += 1;
  }

  const activeRow = Math.floor((emotionBgScanIndex % total) / cols);

  emotionBgMosaicCtx.globalAlpha = 0.22;
  emotionBgMosaicCtx.fillStyle = "rgba(130, 255, 210, 0.3)";
  emotionBgMosaicCtx.fillRect(0, activeRow * tileH, w, Math.max(2, Math.floor(tileH * 0.34)));

  const urgency = 1 - questionTimerRatio;
  // Countdown indicator over iterative photo stream, without textual overlays.
  const timerCardW = Math.min(280, Math.max(160, Math.floor(w * 0.26)));
  const timerCardH = Math.max(54, Math.floor(h * 0.095));
  const timerCardX = Math.floor((w - timerCardW) * 0.5);
  const timerCardY = Math.max(10, activeRow * tileH - Math.floor(timerCardH * 0.56));

  emotionBgMosaicCtx.globalAlpha = 0.72;
  emotionBgMosaicCtx.fillStyle = "rgba(4, 12, 12, 0.9)";
  emotionBgMosaicCtx.fillRect(timerCardX, timerCardY, timerCardW, timerCardH);
  emotionBgMosaicCtx.globalAlpha = 0.88;
  emotionBgMosaicCtx.strokeStyle = urgency > 0.72 ? "rgba(255, 142, 128, 0.95)" : "rgba(132, 244, 210, 0.95)";
  emotionBgMosaicCtx.lineWidth = 2;
  emotionBgMosaicCtx.strokeRect(timerCardX + 0.5, timerCardY + 0.5, timerCardW - 1, timerCardH - 1);

  const digits = (Math.max(0, questionTimerRemainingMs) / 1000).toFixed(1).padStart(4, "0");
  const blinkOff = urgency > 0.76 && Math.floor(performance.now() / 180) % 2 === 0;
  const digitColor = urgency > 0.72 ? "rgba(255, 166, 148, 0.98)" : "rgba(186, 255, 226, 0.98)";

  emotionBgMosaicCtx.globalAlpha = blinkOff ? 0.34 : 0.96;
  emotionBgMosaicCtx.textAlign = "center";
  emotionBgMosaicCtx.textBaseline = "middle";
  emotionBgMosaicCtx.fillStyle = digitColor;
  emotionBgMosaicCtx.font = `bold ${Math.max(24, Math.floor(timerCardH * 0.58))}px monospace`;
  emotionBgMosaicCtx.fillText(digits, timerCardX + timerCardW * 0.5, timerCardY + timerCardH * 0.56);

  const dotR = Math.max(3, Math.floor(timerCardH * 0.08));
  const dotCx = timerCardX + timerCardW - 10 - dotR;
  const dotCy = timerCardY + 10 + dotR;
  emotionBgMosaicCtx.beginPath();
  emotionBgMosaicCtx.arc(dotCx, dotCy, dotR, 0, Math.PI * 2);
  emotionBgMosaicCtx.fillStyle = urgency > 0.72 ? "rgba(255, 120, 108, 0.96)" : "rgba(148, 255, 214, 0.9)";
  emotionBgMosaicCtx.fill();

  emotionBgCtx.save();
  emotionBgCtx.imageSmoothingEnabled = false;
  emotionBgCtx.clearRect(0, 0, w, h);
  emotionBgCtx.globalAlpha = 0.88;
  emotionBgCtx.drawImage(emotionBgMosaicCanvas, 0, 0, w, h);
  emotionBgCtx.globalAlpha = 0.2;
  emotionBgCtx.drawImage(emotionBgMosaicCanvas, 0, 0, w, h);
  emotionBgCtx.restore();

  emotionBgCtx.fillStyle = "rgba(0, 0, 0, 0.2)";
  emotionBgCtx.fillRect(0, 0, w, h);
  emotionBgCtx.strokeStyle = "rgba(120, 220, 190, 0.13)";
  for (let sy = 0; sy < h; sy += 4) {
    emotionBgCtx.beginPath();
    emotionBgCtx.moveTo(0, sy);
    emotionBgCtx.lineTo(w, sy);
    emotionBgCtx.stroke();
  }
}

function setEntryOverlayCompactMode(){
  if (entryScreen) {
    entryScreen.style.backdropFilter = "none";
    entryScreen.style.background = "linear-gradient(180deg, rgba(0,0,0,0.08), rgba(0,0,0,0.24))";
    entryScreen.style.alignItems = "flex-end";
    entryScreen.style.justifyContent = "center";
    entryScreen.style.padding = "20px 20px 26px";
  }
  if (entryCard) {
    entryCard.style.width = "auto";
    entryCard.style.border = "none";
    entryCard.style.boxShadow = "none";
    entryCard.style.background = "transparent";
    entryCard.style.padding = "0";
  }
  if (entryTitle) entryTitle.style.display = "none";
  if (entryText) entryText.style.display = "none";
  if (startGameBtn) {
    startGameBtn.style.width = "min(320px, calc(100vw - 52px))";
    startGameBtn.style.fontSize = "18px";
    startGameBtn.style.letterSpacing = "1.2px";
    startGameBtn.style.padding = "14px 16px";
    startGameBtn.style.background = "rgba(14, 40, 34, 0.58)";
    startGameBtn.style.border = "2px solid rgba(136, 255, 213, 0.9)";
    startGameBtn.style.boxShadow = "0 0 24px rgba(86, 230, 188, 0.35)";
    startGameBtn.style.backdropFilter = "none";
  }
}

function updateIntroSceneBriefing(title, text, ready = false){
  if (!introSceneRuntime || typeof introSceneRuntime.setBriefing !== "function") return;
  introSceneRuntime.setBriefing(title, text, ready);
}

function ensureThreeReady(){
  if (typeof THREE !== "undefined") return Promise.resolve(true);
  if (threeLoaderPromise) return threeLoaderPromise;

  const sources = [
    "./vendor/three.min.js",
    "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.min.js",
    "https://cdnjs.cloudflare.com/ajax/libs/three.js/r160/three.min.js"
  ];

  threeLoaderPromise = new Promise((resolve) => {
    const tryLoad = (index) => {
      if (typeof THREE !== "undefined") {
        resolve(true);
        return;
      }
      if (index >= sources.length) {
        resolve(false);
        return;
      }

      const script = document.createElement("script");
      script.src = sources[index];
      script.async = true;
      script.onload = () => resolve(typeof THREE !== "undefined");
      script.onerror = () => tryLoad(index + 1);
      document.head.appendChild(script);
    };

    tryLoad(0);
  });

  return threeLoaderPromise;
}

function ensureGltfLoaderReady(){
  if (!INTRO_USE_SURVEILLANCE_MAIN) return Promise.resolve(false);
  if (typeof THREE === "undefined") return Promise.resolve(false);
  if (introGltfLoaderClass) return Promise.resolve(true);
  if (typeof THREE.GLTFLoader === "function") {
    introGltfLoaderClass = THREE.GLTFLoader;
    return Promise.resolve(true);
  }
  if (gltfLoaderPromise) return gltfLoaderPromise;

  gltfLoaderPromise = new Promise((resolve) => {
    const done = (ok) => {
      if (ok && !introGltfLoaderClass && typeof THREE !== "undefined" && typeof THREE.GLTFLoader === "function") {
        introGltfLoaderClass = THREE.GLTFLoader;
      }
      resolve(!!introGltfLoaderClass);
    };

    import("./vendor/GLTFLoader.module.js")
      .then((mod) => {
        if (mod && typeof mod.GLTFLoader === "function") {
          introGltfLoaderClass = mod.GLTFLoader;
          done(true);
          return;
        }
        throw new Error("Missing GLTFLoader export");
      })
      .catch(() => {
        import("https://esm.sh/three@0.160.0/examples/jsm/loaders/GLTFLoader.js")
          .then((mod) => {
            if (mod && typeof mod.GLTFLoader === "function") {
              introGltfLoaderClass = mod.GLTFLoader;
              done(true);
              return;
            }
            throw new Error("Missing GLTFLoader export");
          })
          .catch(() => {
            import("https://esm.sh/three@0.160.0/examples/jsm/loaders/GLTFLoader.js?bundle")
              .then((mod) => {
                if (mod && typeof mod.GLTFLoader === "function") {
                  introGltfLoaderClass = mod.GLTFLoader;
                  done(true);
                  return;
                }
                throw new Error("Missing GLTFLoader export");
              })
              .catch(() => {
                done(false);
              });
          });
      });
  });

  return gltfLoaderPromise;
}

function startEndingModelScene(){
  if (!endingModelSceneEl || endingModelRuntime) return;

  const start = () => {
    if (typeof THREE === "undefined" || !endingModelSceneEl || endingModelRuntime) return;

    endingModelSceneEl.style.display = "block";
    endingModelSceneEl.innerHTML = "";

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, MAX_RENDER_PIXEL_RATIO));
    renderer.setSize(window.innerWidth, window.innerHeight);
    if (renderer.outputColorSpace) renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.setClearColor(0x000000, 0);
    endingModelSceneEl.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, window.innerWidth / window.innerHeight, 0.1, 80);
    const cinematicDuration = 5.2;
    const camStart = new THREE.Vector3(0.22, 0.72, -6.8);
    const camEnd = new THREE.Vector3(0, 1.85, 6.2);
    const lookStart = new THREE.Vector3(0.18, 0.42, -15.2);
    const lookEnd = new THREE.Vector3(0, 0.45, -0.8);
    const lookTemp = new THREE.Vector3();
    camera.position.copy(camStart);
    camera.fov = 52;
    camera.updateProjectionMatrix();

    const ambient = new THREE.AmbientLight(0xa2e8c6, 0.66);
    const key = new THREE.DirectionalLight(0x7ef2c9, 0.9);
    key.position.set(2.4, 3.2, 2.2);
    const rim = new THREE.DirectionalLight(0x6ac8e5, 0.5);
    rim.position.set(-2.8, 2.1, -2.4);
    scene.add(ambient, key, rim);

    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(14, 14),
      new THREE.MeshBasicMaterial({ color: 0x0a1f18, transparent: true, opacity: 0.38 })
    );
    floor.rotation.x = -Math.PI * 0.5;
    floor.position.y = -1.6;
    scene.add(floor);

    const fallbackMat = new THREE.MeshStandardMaterial({
      color: 0xc2f8df,
      emissive: 0x1f5a46,
      emissiveIntensity: 0.45,
      roughness: 0.58,
      metalness: 0.04,
      flatShading: true
    });
    const fallback = new THREE.Mesh(new THREE.CapsuleGeometry(0.26, 0.7, 6, 12), fallbackMat);
    fallback.position.y = -0.5;
    scene.add(fallback);

    const onResize = () => {
      const w = Math.max(1, window.innerWidth);
      const h = Math.max(1, window.innerHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    const endingScreenFeeds = [];
    const endingScreenNodes = [];
    const endingScreenNodeSeen = new WeakSet();
    const endingScreenFocusOrigin = new THREE.Vector3(0, 0, 0);
    let endingScreenFocusReady = false;
    let lastScreenFeedUpdateAt = 0;

    const hasEmotionVideo = () => {
      return !!(emotionVideo && emotionVideo.readyState >= 2 && emotionVideo.videoWidth && emotionVideo.videoHeight);
    };

    const drawFallbackFaceFrame = (feed, now) => {
      const ctx = feed.ctx;
      const w = feed.canvas.width;
      const h = feed.canvas.height;
      const cardW = Math.floor(w * 0.48);
      const cardH = Math.floor(h * 0.86);
      const cardX = Math.floor((w - cardW) * 0.5);
      const cardY = Math.floor((h - cardH) * 0.5);
      const pulse = 0.5 + Math.sin(now * 0.002 + feed.slot * 0.7) * 0.5;

      ctx.fillStyle = "#0a1211";
      ctx.fillRect(0, 0, w, h);

      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, "rgba(96, 168, 140, 0.35)");
      bg.addColorStop(1, "rgba(12, 24, 20, 0.92)");
      ctx.fillStyle = "rgba(20, 36, 32, 0.82)";
      ctx.fillRect(cardX - 2, cardY - 2, cardW + 4, cardH + 4);
      ctx.fillStyle = bg;
      ctx.fillRect(cardX, cardY, cardW, cardH);

      const headW = Math.floor(cardW * (0.52 + (feed.slot % 3) * 0.02));
      const headH = Math.floor(cardH * (0.38 + (feed.slot % 2) * 0.03));
      const headX = Math.floor(cardX + (cardW - headW) * 0.5 + Math.sin(now * 0.001 + feed.slot) * 3);
      const headY = Math.floor(cardY + cardH * 0.17 + Math.cos(now * 0.0012 + feed.slot) * 2);

      ctx.fillStyle = "rgba(180, 240, 216, 0.72)";
      ctx.fillRect(headX, headY, headW, headH);
      ctx.fillStyle = "rgba(16, 30, 26, 0.82)";
      ctx.fillRect(headX + Math.floor(headW * 0.2), headY + Math.floor(headH * 0.34), Math.floor(headW * 0.14), Math.floor(headH * 0.12));
      ctx.fillRect(headX + Math.floor(headW * 0.64), headY + Math.floor(headH * 0.34), Math.floor(headW * 0.14), Math.floor(headH * 0.12));
      ctx.fillRect(headX + Math.floor(headW * 0.34), headY + Math.floor(headH * 0.7), Math.floor(headW * 0.32), Math.floor(headH * 0.08));

      ctx.fillStyle = "rgba(164, 228, 206, 0.56)";
      ctx.fillRect(headX - Math.floor(headW * 0.2), headY + headH, Math.floor(headW * 1.4), Math.floor(headH * 0.8));

      ctx.strokeStyle = "rgba(176, 246, 220, 0.55)";
      ctx.lineWidth = 2;
      ctx.strokeRect(cardX + 0.5, cardY + 0.5, cardW - 1, cardH - 1);

      ctx.fillStyle = "rgba(190, 255, 230, 0.65)";
      ctx.font = "12px monospace";
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.fillText(`SUBJECT-${String(feed.slot + 1).padStart(2, "0")}`, cardX + 6, cardY + 6);
      ctx.fillText(`SYNC ${(pulse * 99).toFixed(0)}%`, cardX + 6, cardY + 22);
    };

    const updateFaceFeed = (feed, now) => {
      const ctx = feed.ctx;
      const w = feed.canvas.width;
      const h = feed.canvas.height;
      const cardW = Math.floor(w * 0.48);
      const cardH = Math.floor(h * 0.86);
      const cardX = Math.floor((w - cardW) * 0.5);
      const cardY = Math.floor((h - cardH) * 0.5);

      ctx.imageSmoothingEnabled = false;
      ctx.fillStyle = "#070f0e";
      ctx.fillRect(0, 0, w, h);

      // Keep each monitor as a portrait card to emphasize "photo" feeling.
      ctx.fillStyle = "rgba(20, 36, 32, 0.82)";
      ctx.fillRect(cardX - 2, cardY - 2, cardW + 4, cardH + 4);

      if (hasEmotionVideo()) {
        const vw = emotionVideo.videoWidth;
        const vh = emotionVideo.videoHeight;
        const side = Math.min(vw, vh);
        const xShift = ((feed.slot % 5) - 2) * side * 0.035;
        const yShift = ((feed.slot % 4) - 1.5) * side * 0.02;
        const sx = Math.max(0, Math.min(vw - side, (vw - side) * 0.5 + xShift));
        const sy = Math.max(0, Math.min(vh - side, (vh - side) * 0.3 + yShift));

        ctx.save();
        ctx.scale(-1, 1);
        ctx.drawImage(emotionVideo, sx, sy, side, side, -cardX - cardW, cardY, cardW, cardH);
        ctx.restore();
      } else {
        drawFallbackFaceFrame(feed, now);
      }

      const tint = 0.06 + (feed.slot % 4) * 0.04;
      ctx.fillStyle = `rgba(140, 255, 210, ${tint.toFixed(3)})`;
      ctx.fillRect(0, 0, w, h);

      ctx.strokeStyle = "rgba(210, 255, 240, 0.82)";
      ctx.lineWidth = 2;
      ctx.strokeRect(cardX + 0.5, cardY + 0.5, cardW - 1, cardH - 1);

      ctx.strokeStyle = "rgba(186, 255, 228, 0.7)";
      ctx.lineWidth = 2;
      ctx.strokeRect(2, 2, w - 4, h - 4);

      const scanOffset = Math.floor((now * 0.09 + feed.slot * 13) % 6);
      ctx.strokeStyle = "rgba(186, 255, 228, 0.18)";
      ctx.lineWidth = 1;
      for (let y = scanOffset; y < h; y += 6) {
        ctx.beginPath();
        ctx.moveTo(0, y + 0.5);
        ctx.lineTo(w, y + 0.5);
        ctx.stroke();
      }

      ctx.fillStyle = "rgba(188, 255, 228, 0.85)";
      ctx.font = "11px monospace";
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.fillText(`CAM-${String(feed.slot + 1).padStart(2, "0")}`, cardX + 5, cardY + 5);
      ctx.fillText(`${Math.floor((now / 1000) % 60).toString().padStart(2, "0")}s`, cardX + 5, cardY + 20);

      feed.texture.needsUpdate = true;
    };

    const tryBindFaceFeed = (node, mat) => {
      if (!node || !mat || endingScreenFeeds.length >= 14) return mat;

      const matName = String(mat.name || "").toLowerCase();
      const nodeName = String(node.name || "").toLowerCase();
      const nameHint = `${matName} ${nodeName}`;
      const emissiveLevel = typeof mat.emissiveIntensity === "number" ? mat.emissiveIntensity : 0;
      const looksLikeScreen =
        nameHint.includes("lumires") ||
        nameHint.includes("screen") ||
        nameHint.includes("monitor") ||
        nameHint.includes("display") ||
        emissiveLevel > 0.42;

      if (!looksLikeScreen) return mat;

      if (!endingScreenNodeSeen.has(node)) {
        endingScreenNodeSeen.add(node);
        endingScreenNodes.push({
          node,
          basePos: node.position.clone(),
          baseRotX: node.rotation.x,
          baseRotY: node.rotation.y,
          baseRotZ: node.rotation.z,
          pull: 0.38 + (endingScreenNodes.length % 5) * 0.085
        });
      }

      const nextMat = typeof mat.clone === "function" ? mat.clone() : mat;
      const canvas = document.createElement("canvas");
      canvas.width = 176;
      canvas.height = 176;
      const ctx = canvas.getContext("2d", { alpha: false });
      if (!ctx) return nextMat;

      const texture = new THREE.CanvasTexture(canvas);
      texture.flipY = false;
      texture.minFilter = THREE.LinearFilter;
      texture.magFilter = THREE.LinearFilter;
      if (texture.colorSpace) texture.colorSpace = THREE.SRGBColorSpace;

      nextMat.map = texture;
      if (Object.prototype.hasOwnProperty.call(nextMat, "emissiveMap")) {
        nextMat.emissiveMap = texture;
      }
      if (nextMat.color && typeof nextMat.color.setHex === "function") {
        nextMat.color.setHex(0xffffff);
      }
      if (typeof nextMat.emissiveIntensity === "number") {
        nextMat.emissiveIntensity = Math.max(0.78, nextMat.emissiveIntensity);
      }
      nextMat.needsUpdate = true;

      const feed = { slot: endingScreenFeeds.length, canvas, ctx, texture };
      updateFaceFeed(feed, performance.now());
      endingScreenFeeds.push(feed);
      return nextMat;
    };

    let endingSceneRoot = null;
    ensureGltfLoaderReady().then((ok) => {
      const LoaderClass = introGltfLoaderClass || (typeof THREE !== "undefined" ? THREE.GLTFLoader : null);
      if (!ok || typeof LoaderClass !== "function") return;

      const loader = new LoaderClass();
      loader.load(
        ENDING_SCENE_GLB_URL,
        (gltf) => {
          const model = gltf.scene || (gltf.scenes && gltf.scenes[0]);
          if (!model) return;

          const box = new THREE.Box3().setFromObject(model);
          const size = box.getSize(new THREE.Vector3());
          const center = box.getCenter(new THREE.Vector3());
          const maxAxis = Math.max(size.x, size.y, size.z) || 1;
          const scale = 14 / maxAxis;

          model.scale.setScalar(scale);
          model.position.set(-center.x * scale, -box.min.y * scale - 1.6, -center.z * scale - 0.8);

          model.traverse((node) => {
            if (!node || !node.isMesh || !node.material) return;
            const apply = (mat) => {
              if (!mat) return;
              mat.transparent = false;
              mat.opacity = 1;
              mat.depthWrite = true;
              if (typeof mat.roughness === "number") mat.roughness = 0.72;
              if (typeof mat.metalness === "number") mat.metalness = 0.08;
            };
            if (Array.isArray(node.material)) {
              node.material = node.material.map((mat) => {
                apply(mat);
                return tryBindFaceFeed(node, mat);
              });
            } else {
              apply(node.material);
              node.material = tryBindFaceFeed(node, node.material);
            }
          });

          if (endingScreenNodes.length) {
            endingScreenFocusOrigin.set(0, 0, 0);
            endingScreenNodes.forEach((item) => {
              endingScreenFocusOrigin.add(item.basePos);
            });
            endingScreenFocusOrigin.multiplyScalar(1 / endingScreenNodes.length);
            endingScreenFocusReady = true;
          }

          scene.remove(fallback);
          scene.add(model);
          endingSceneRoot = model;
          if (endingModelRuntime) {
            endingModelRuntime.endingSceneRoot = model;
            endingModelRuntime.endingScreenFeeds = endingScreenFeeds;
            endingModelRuntime.endingScreenNodes = endingScreenNodes;
          }
        },
        undefined,
        () => {}
      );
    });

    const startTime = performance.now();
    let raf = 0;
    const animate = () => {
      raf = requestAnimationFrame(animate);
      const now = performance.now();
      const t = (performance.now() - startTime) / 1000;
      if (!endingSceneRoot) {
        fallback.rotation.y = Math.sin(t * 0.8) * 0.08;
      }

      const introPhase = Math.max(0, Math.min(1, t / cinematicDuration));
      const introEase = 1 - Math.pow(1 - introPhase, 3);
      const introJitter = (1 - introPhase) * 0.055;

      if (introPhase < 1) {
        camera.position.lerpVectors(camStart, camEnd, introEase);
        camera.position.x += Math.sin(t * 14.0) * introJitter;
        camera.position.y += Math.cos(t * 11.0) * introJitter * 0.45;
        camera.position.z += Math.sin(t * 9.5) * introJitter * 0.85;
        camera.rotation.z = Math.sin(t * 6.2) * introJitter * 0.8;

        camera.fov = 52 - introEase * 12;
        camera.updateProjectionMatrix();

        lookTemp.lerpVectors(lookStart, lookEnd, introEase);
        camera.lookAt(lookTemp);
      } else {
        camera.position.x = Math.sin(t * 0.22) * 0.16;
        camera.rotation.z = 0;
        if (camera.fov !== 40) {
          camera.fov = 40;
          camera.updateProjectionMatrix();
        }
        camera.lookAt(lookEnd);
      }

      if (endingScreenFocusReady && endingScreenNodes.length) {
        const baseTightness = 0.34 + (Math.sin(t * 1.6) * 0.5 + 0.5) * 0.26;
        endingScreenNodes.forEach((item, idx) => {
          const focus = Math.max(0, Math.min(0.92, baseTightness * item.pull));
          const node = item.node;
          if (!node) return;

          node.position.x = item.basePos.x + (endingScreenFocusOrigin.x - item.basePos.x) * focus;
          node.position.y = item.basePos.y + (endingScreenFocusOrigin.y - item.basePos.y) * focus;
          node.position.z = item.basePos.z + (endingScreenFocusOrigin.z - item.basePos.z) * focus + Math.sin(t * 2.2 + idx * 0.8) * 0.012;

          const inwardX = endingScreenFocusOrigin.x - item.basePos.x;
          const inwardY = endingScreenFocusOrigin.y - item.basePos.y;
          const targetRotY = item.baseRotY + Math.max(-0.34, Math.min(0.34, inwardX * 0.16)) * focus;
          const targetRotX = item.baseRotX + Math.max(-0.24, Math.min(0.24, -inwardY * 0.12)) * focus;
          const targetRotZ = item.baseRotZ + Math.sin(t * 1.7 + idx * 0.65) * 0.032 * focus;

          node.rotation.x = targetRotX;
          node.rotation.y = targetRotY;
          node.rotation.z = targetRotZ;
        });
      }

      if (endingScreenFeeds.length && now - lastScreenFeedUpdateAt > 140) {
        lastScreenFeedUpdateAt = now;
        endingScreenFeeds.forEach((feed) => updateFaceFeed(feed, now));
      }
      renderer.render(scene, camera);
    };

    animate();
    window.addEventListener("resize", onResize);

    endingModelRuntime = {
      renderer,
      scene,
      camera,
      raf,
      onResize,
      floor,
      fallback,
      fallbackMat,
      endingSceneRoot,
      endingScreenFeeds,
      endingScreenNodes
    };
  };

  if (typeof THREE === "undefined") {
    ensureThreeReady().then((ok) => {
      if (!ok) return;
      start();
    });
    return;
  }
  start();
}

function stopEndingModelScene(){
  if (!endingModelRuntime) {
    if (endingModelSceneEl) {
      endingModelSceneEl.innerHTML = "";
      endingModelSceneEl.style.display = "none";
    }
    return;
  }

  cancelAnimationFrame(endingModelRuntime.raf);
  window.removeEventListener("resize", endingModelRuntime.onResize);

  if (endingModelRuntime.endingSceneRoot) {
    endingModelRuntime.endingSceneRoot.traverse((node) => {
      if (!node || !node.isMesh) return;
      if (node.geometry && typeof node.geometry.dispose === "function") node.geometry.dispose();
      if (Array.isArray(node.material)) {
        node.material.forEach((mat) => {
          if (mat && typeof mat.dispose === "function") mat.dispose();
        });
      } else if (node.material && typeof node.material.dispose === "function") {
        node.material.dispose();
      }
    });
  }

  if (Array.isArray(endingModelRuntime.endingScreenFeeds)) {
    endingModelRuntime.endingScreenFeeds.forEach((feed) => {
      if (feed && feed.texture && typeof feed.texture.dispose === "function") feed.texture.dispose();
    });
  }

  if (endingModelRuntime.floor) {
    if (endingModelRuntime.floor.geometry && typeof endingModelRuntime.floor.geometry.dispose === "function") endingModelRuntime.floor.geometry.dispose();
    if (endingModelRuntime.floor.material && typeof endingModelRuntime.floor.material.dispose === "function") endingModelRuntime.floor.material.dispose();
  }
  if (endingModelRuntime.fallback) {
    if (endingModelRuntime.fallback.geometry && typeof endingModelRuntime.fallback.geometry.dispose === "function") endingModelRuntime.fallback.geometry.dispose();
  }
  if (endingModelRuntime.fallbackMat && typeof endingModelRuntime.fallbackMat.dispose === "function") endingModelRuntime.fallbackMat.dispose();
  if (endingModelRuntime.renderer) endingModelRuntime.renderer.dispose();

  if (endingModelSceneEl) {
    endingModelSceneEl.innerHTML = "";
    endingModelSceneEl.style.display = "none";
  }

  endingModelRuntime = null;
}

function initIntroScene(){
  if (!introSceneEl || introSceneRuntime) return;

  if (typeof THREE === "undefined") {
    ensureThreeReady().then((ok) => {
      if (!ok || introSceneRuntime) return;
      initIntroScene();
    });
    introSceneEl.style.backgroundImage = "url('./room.jpg')";
    introSceneEl.style.backgroundSize = "cover";
    introSceneEl.style.backgroundPosition = "center";
    return;
  }

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, MAX_RENDER_PIXEL_RATIO));
  renderer.setSize(window.innerWidth, window.innerHeight);
  if (renderer.outputColorSpace) renderer.outputColorSpace = THREE.SRGBColorSpace;
  if (typeof THREE.ACESFilmicToneMapping !== "undefined") {
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.92;
  }

  introSceneEl.innerHTML = "";
  introSceneEl.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(INTRO_MODELING_STYLE ? 0x0b1116 : 0x02070c);
  scene.fog = new THREE.Fog(INTRO_MODELING_STYLE ? 0x121b24 : 0x041018, 12, 70);

  const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 70);
  camera.position.set(0, 1.2, 12);

  const runtime = {
    renderer,
    scene,
    camera,
    disposables: [],
    panelNodes: [],
    walkway: null,
    curve: null,
    dust: null,
    dustGeometry: null,
    dustMaterial: null,
    fallbackTexture: null,
    briefingCanvas: null,
    briefingCtx: null,
    briefingTexture: null,
    briefingPanel: null,
    briefingFrame: null,
    briefingTitle: "",
    briefingText: "",
    briefingReady: false,
    setBriefing: null,
    narrativePanels: [],
    narrativeLastSwap: 0,
    narrativeIndex: 0,
    pulseCurve: null,
    pulseNodes: [],
    aiCoreGroup: null,
    aiCoreRings: [],
    empathyStreams: [],
    legacyObjects: [],
    useSurveillanceMain: false,
    surveillanceRoomRoot: null,
    surveillanceFocus: new THREE.Vector3(0, 0.3, -22),
    surveillanceRadius: 12.8,
    dataFlowCore: null,
    dataFlowParticles: [],
    dataFlowStreams: [],
    dataFlowGlyphs: [],
    rafId: 0,
    onResize: null,
    onMouseMove: null,
    startTime: performance.now()
  };

  const makeSceneMaterial = (cfg = {}) => {
    if (INTRO_MODELING_STYLE) {
      return new THREE.MeshToonMaterial({
        color: cfg.color || 0x2a3c4a,
        emissive: cfg.emissive || 0x000000,
        emissiveIntensity: cfg.emissiveIntensity ?? 0.0,
        transparent: !!cfg.transparent,
        opacity: cfg.opacity ?? 1,
        side: cfg.side,
        flatShading: true
      });
    }
    return new THREE.MeshStandardMaterial(cfg);
  };

  const addModelEdges = (mesh, color = 0x78ffd4, opacity = 0.32) => {
    if (!INTRO_MODELING_STYLE) return;
    const edgeGeo = new THREE.EdgesGeometry(mesh.geometry, 25);
    const edgeMat = new THREE.LineBasicMaterial({ color, transparent: true, opacity });
    const edges = new THREE.LineSegments(edgeGeo, edgeMat);
    edges.position.copy(mesh.position);
    edges.rotation.copy(mesh.rotation);
    edges.scale.copy(mesh.scale);
    scene.add(edges);
    runtime.disposables.push(edgeGeo, edgeMat);
  };

  const wrapCanvasText = (ctx, text, maxWidth) => {
    const lines = [];
    const paragraphs = String(text || "").split("\n");
    for (let p = 0; p < paragraphs.length; p++) {
      const segment = paragraphs[p];
      if (!segment) {
        lines.push("");
        continue;
      }
      let line = "";
      for (const ch of segment) {
        const candidate = line + ch;
        if (ctx.measureText(candidate).width > maxWidth && line) {
          lines.push(line);
          line = ch;
        } else {
          line = candidate;
        }
      }
      if (line) lines.push(line);
    }
    return lines;
  };

  const drawBriefingPanel = () => {
    const canvas = runtime.briefingCanvas;
    const ctx = runtime.briefingCtx;
    if (!canvas || !ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const grd = ctx.createLinearGradient(0, 0, 0, h);
    grd.addColorStop(0, "rgba(7, 42, 34, 0.84)");
    grd.addColorStop(1, "rgba(2, 12, 10, 0.74)");
    ctx.fillStyle = grd;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = "rgba(102, 230, 186, 0.95)";
    ctx.lineWidth = 8;
    ctx.strokeRect(10, 10, w - 20, h - 20);

    ctx.strokeStyle = "rgba(66, 190, 154, 0.42)";
    ctx.lineWidth = 2;
    for (let x = 20; x < w - 20; x += 20) {
      ctx.beginPath();
      ctx.moveTo(x, 20);
      ctx.lineTo(x, h - 20);
      ctx.stroke();
    }

    ctx.fillStyle = "rgba(188, 255, 225, 0.94)";
    ctx.font = "bold 58px monospace";
    ctx.fillText(runtime.briefingTitle || "INITIALIZING", 46, 98);

    ctx.fillStyle = "rgba(150, 230, 196, 0.90)";
    ctx.font = "36px monospace";
    const lines = wrapCanvasText(ctx, runtime.briefingText || "Loading scene...", w - 92).slice(0, 6);
    for (let i = 0; i < lines.length; i++) {
      ctx.fillText(lines[i], 48, 166 + i * 48);
    }

    const barY = h - 88;
    ctx.strokeStyle = "rgba(126, 245, 203, 0.85)";
    ctx.lineWidth = 4;
    ctx.strokeRect(46, barY, w - 92, 44);

    const pulses = runtime.briefingReady ? 18 : 40;
    for (let x = 52; x < w - 52; x += pulses) {
      ctx.fillStyle = runtime.briefingReady
        ? "rgba(132, 255, 216, 0.75)"
        : "rgba(84, 190, 154, 0.42)";
      ctx.fillRect(x, barY + 4, pulses * 0.55, 36);
    }

    ctx.fillStyle = "rgba(190, 255, 230, 0.96)";
    ctx.font = "bold 30px monospace";
    ctx.textAlign = "center";
    ctx.fillText(runtime.briefingReady ? "START READY" : "LOADING...", w * 0.5, h - 54);
    ctx.textAlign = "left";

    if (runtime.briefingTexture) runtime.briefingTexture.needsUpdate = true;
  };

  runtime.setBriefing = (title, text, ready) => {
    runtime.briefingTitle = title || runtime.briefingTitle;
    runtime.briefingText = text || "";
    runtime.briefingReady = !!ready;
    drawBriefingPanel();
  };

  const createNarrativePanel = ({ title, accent = "rgba(120, 240, 200, 1)", width = 760, height = 360 }) => {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.minFilter = THREE.LinearFilter;
    texture.magFilter = THREE.LinearFilter;

    const material = new THREE.MeshBasicMaterial({
      map: texture,
      transparent: true,
      opacity: 0.92,
      depthWrite: false
    });
    const geometry = new THREE.PlaneGeometry(2.7, 1.28);
    const mesh = new THREE.Mesh(geometry, material);

    runtime.disposables.push(texture, material, geometry);

    return {
      title,
      accent,
      canvas,
      ctx,
      texture,
      mesh,
      text: "",
      draw(newText, footer) {
        this.text = newText || "";
        const w = this.canvas.width;
        const h = this.canvas.height;
        const c = this.ctx;
        c.clearRect(0, 0, w, h);

        const bg = c.createLinearGradient(0, 0, 0, h);
        bg.addColorStop(0, "rgba(6, 34, 28, 0.88)");
        bg.addColorStop(1, "rgba(4, 16, 14, 0.76)");
        c.fillStyle = bg;
        c.fillRect(0, 0, w, h);

        c.strokeStyle = "rgba(114, 245, 204, 0.86)";
        c.lineWidth = 6;
        c.strokeRect(8, 8, w - 16, h - 16);

        c.fillStyle = this.accent;
        c.font = "bold 34px monospace";
        c.fillText(this.title, 26, 50);

        c.fillStyle = "rgba(186, 255, 227, 0.95)";
        c.font = "28px monospace";
        const lines = wrapCanvasText(c, this.text, w - 52).slice(0, 5);
        for (let i = 0; i < lines.length; i++) {
          c.fillText(lines[i], 26, 104 + i * 42);
        }

        c.fillStyle = "rgba(132, 224, 193, 0.86)";
        c.font = "22px monospace";
        c.fillText(footer || "signal: stable", 26, h - 28);

        this.texture.needsUpdate = true;
      }
    };
  };

  const ambient = new THREE.AmbientLight(0x9ed4ff, 0.7);
  const keyLight = new THREE.SpotLight(0x8bc5ff, 1.6, 90, Math.PI * 0.16, 0.48, 1.0);
  keyLight.position.set(0, 8, 8);
  keyLight.target.position.set(0, 0, -18);
  const rimLight = new THREE.DirectionalLight(0x3ab48d, 0.65);
  rimLight.position.set(-5, 2, -6);
  const fillLight = new THREE.PointLight(0xa7f7de, 1.2, 30, 2);
  fillLight.position.set(2.8, 1.6, -27.5);
  const remoteFill = new THREE.PointLight(0x87d5ff, 0.95, 26, 2);
  remoteFill.position.set(-3.8, 1.4, -17.8);
  scene.add(ambient, keyLight, keyLight.target, rimLight, fillLight, remoteFill);

  const corridorGeometry = new THREE.BoxGeometry(18, 9, 52);
  const corridorMaterial = makeSceneMaterial({
    color: 0x0b1722,
    roughness: 0.9,
    metalness: 0.05,
    side: THREE.BackSide
  });
  const corridor = new THREE.Mesh(corridorGeometry, corridorMaterial);
  corridor.position.z = -22;
  scene.add(corridor);
  runtime.legacyObjects.push(corridor);
  runtime.disposables.push(corridorGeometry, corridorMaterial);
  addModelEdges(corridor, 0x65cfd3, 0.1);

  const pillarGeometry = new THREE.BoxGeometry(0.28, 3.2, 0.28);
  const pillarMaterial = makeSceneMaterial({
    color: 0x132531,
    roughness: 0.78,
    metalness: 0.2,
    emissive: 0x061723,
    emissiveIntensity: 0.22
  });
  const beamGeometry = new THREE.BoxGeometry(0.12, 0.05, 2.6);
  const beamMaterial = new THREE.MeshBasicMaterial({ color: 0x47d8c2, transparent: true, opacity: 0.42 });
  runtime.disposables.push(pillarGeometry, pillarMaterial, beamGeometry, beamMaterial);

  for (let i = 0; i < 15; i++) {
    const z = -3.5 - i * 3.0;
    const leftPillar = new THREE.Mesh(pillarGeometry, pillarMaterial);
    const rightPillar = new THREE.Mesh(pillarGeometry, pillarMaterial);
    leftPillar.position.set(-5.35, -0.82, z);
    rightPillar.position.set(5.35, -0.82, z);
    scene.add(leftPillar, rightPillar);

    const topBeam = new THREE.Mesh(beamGeometry, beamMaterial);
    topBeam.position.set(0, 2.55, z);
    scene.add(topBeam);
  }

  const walkwayGeometry = new THREE.PlaneGeometry(6, 52, 18, 120);
  const walkwayMaterial = makeSceneMaterial({ color: 0x193447, roughness: 0.82, metalness: 0.16 });
  const walkway = new THREE.Mesh(walkwayGeometry, walkwayMaterial);
  walkway.rotation.x = -Math.PI * 0.5;
  walkway.position.set(0, -2.35, -22);
  scene.add(walkway);
  runtime.legacyObjects.push(walkway);
  runtime.walkway = walkway;
  runtime.disposables.push(walkwayGeometry, walkwayMaterial);
  addModelEdges(walkway, 0x8de7df, 0.36);

  const railGeometry = new THREE.BoxGeometry(0.06, 0.2, 52);
  const railMaterialL = new THREE.MeshBasicMaterial({ color: 0x2ecf92, transparent: true, opacity: 0.5 });
  const railMaterialR = railMaterialL.clone();
  const railLeft = new THREE.Mesh(railGeometry, railMaterialL);
  const railRight = new THREE.Mesh(railGeometry, railMaterialR);
  railLeft.position.set(-2.78, -2.0, -22);
  railRight.position.set(2.78, -2.0, -22);
  scene.add(railLeft, railRight);
  runtime.legacyObjects.push(railLeft, railRight);
  runtime.disposables.push(railGeometry, railMaterialL, railMaterialR);

  const briefingCanvas = document.createElement("canvas");
  briefingCanvas.width = 1024;
  briefingCanvas.height = 560;
  const briefingCtx = briefingCanvas.getContext("2d");
  const briefingTexture = new THREE.CanvasTexture(briefingCanvas);
  briefingTexture.colorSpace = THREE.SRGBColorSpace;
  briefingTexture.minFilter = THREE.LinearFilter;
  briefingTexture.magFilter = THREE.LinearFilter;
  const briefingMaterial = new THREE.MeshBasicMaterial({
    map: briefingTexture,
    transparent: true,
    opacity: 0.95,
    depthWrite: false
  });
  const briefingGeometry = new THREE.PlaneGeometry(5.8, 3.1);
  const briefingPanel = new THREE.Mesh(briefingGeometry, briefingMaterial);
  const briefingFrameMat = new THREE.MeshBasicMaterial({ color: 0x59f2bd, transparent: true, opacity: 0.28 });
  const briefingFrameGeo = new THREE.BoxGeometry(5.95, 3.25, 0.06);
  const briefingFrame = new THREE.Mesh(briefingFrameGeo, briefingFrameMat);
  scene.add(briefingFrame, briefingPanel);
  runtime.briefingCanvas = briefingCanvas;
  runtime.briefingCtx = briefingCtx;
  runtime.briefingTexture = briefingTexture;
  runtime.briefingPanel = briefingPanel;
  runtime.briefingFrame = briefingFrame;
  runtime.disposables.push(briefingTexture, briefingMaterial, briefingGeometry, briefingFrameMat, briefingFrameGeo);
  runtime.setBriefing(entryTitle?.textContent || "INITIALIZING", entryText?.textContent || "", false);

  const panelGroup = new THREE.Group();
  scene.add(panelGroup);
  runtime.legacyObjects.push(panelGroup);
  const panelGeo = new THREE.PlaneGeometry(1.7, 1.0);
  const panelFrameGeo = new THREE.BoxGeometry(1.82, 1.12, 0.05);
  runtime.disposables.push(panelGeo, panelFrameGeo);

  const addPanel = (x, y, z, rotateY, idx) => {
    const panelMat = new THREE.MeshBasicMaterial({
      color: idx % 2 === 0 ? 0x72c8ff : 0x57e3b3,
      transparent: true,
      opacity: 0.2,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    const frameMat = makeSceneMaterial({
      color: 0x1f6c7c,
      emissive: 0x103f45,
      emissiveIntensity: 0.55,
      roughness: 0.4,
      metalness: 0.75
    });
    const card = new THREE.Mesh(panelGeo, panelMat);
    const frame = new THREE.Mesh(panelFrameGeo, frameMat);
    const node = new THREE.Group();
    card.position.z = 0.03;
    node.add(frame, card);
    node.position.set(x, y, z);
    node.rotation.y = rotateY;
    panelGroup.add(node);
    runtime.panelNodes.push({ node, card, frame, baseY: y, seed: Math.random() * 100 });
    runtime.disposables.push(panelMat, frameMat);
  };

  for (let i = 0; i < 14; i++) {
    const z = -3 - i * 3.3;
    addPanel(-4.1, 0.2 + (i % 3) * 0.25, z, 0.24, i);
    addPanel(4.1, -0.05 + (i % 2) * 0.3, z - 1.4, -0.24, i + 1);
  }

  const cubeGeo = new THREE.BoxGeometry(0.42, 0.42, 0.42);
  const cubeMat = makeSceneMaterial({
    color: 0x2faeea,
    emissive: 0x0e5b7c,
    emissiveIntensity: 0.7,
    roughness: 0.3,
    metalness: 0.65,
    transparent: true,
    opacity: 0.72
  });
  runtime.disposables.push(cubeGeo, cubeMat);
  const orbitNodes = [];
  for (let i = 0; i < 9; i++) {
    const cube = new THREE.Mesh(cubeGeo, cubeMat);
    cube.position.set((i % 2 === 0 ? -1 : 1) * (2.2 + Math.random() * 1.2), -0.4 + Math.random() * 2.6, -5 - i * 3.9);
    scene.add(cube);
    orbitNodes.push({ cube, seed: Math.random() * 100, baseX: cube.position.x, baseY: cube.position.y });
  }

  const workstation = new THREE.Group();
  workstation.position.set(0.9, -1.35, -26.8);
  workstation.scale.set(1.55, 1.55, 1.55);
  scene.add(workstation);
  runtime.legacyObjects.push(workstation);

  const remoteWorkstation = new THREE.Group();
  remoteWorkstation.position.set(-4.2, -1.2, -15.8);
  remoteWorkstation.scale.set(1.3, 1.3, 1.3);
  remoteWorkstation.rotation.y = 0.34;
  scene.add(remoteWorkstation);
  runtime.legacyObjects.push(remoteWorkstation);

  const avatarBodyMat = makeSceneMaterial({
    color: 0x4f6578,
    emissive: 0x0d1821,
    emissiveIntensity: 0.34,
    roughness: 0.7,
    metalness: 0.18
  });
  const avatarHeadMat = makeSceneMaterial({
    color: 0x9fbfd0,
    emissive: 0x16242f,
    emissiveIntensity: 0.24,
    roughness: 0.58,
    metalness: 0.1
  });
  const avatarAccentMat = new THREE.MeshBasicMaterial({ color: 0x9fffe6, transparent: true, opacity: 0.85 });
  const avatarHeadGeo = new THREE.SphereGeometry(0.16, 14, 12);
  const avatarNeckGeo = new THREE.CylinderGeometry(0.045, 0.05, 0.08, 10);
  const avatarChestGeo = new THREE.BoxGeometry(0.34, 0.38, 0.2);
  const avatarWaistGeo = new THREE.BoxGeometry(0.26, 0.2, 0.18);
  const upperArmGeo = new THREE.CylinderGeometry(0.045, 0.05, 0.2, 10);
  const lowerArmGeo = new THREE.CylinderGeometry(0.038, 0.042, 0.22, 10);
  const handGeo = new THREE.BoxGeometry(0.07, 0.05, 0.1);
  const shoulderJointGeo = new THREE.SphereGeometry(0.05, 10, 10);
  const visorGeo = new THREE.BoxGeometry(0.14, 0.05, 0.13);
  runtime.disposables.push(
    avatarBodyMat,
    avatarHeadMat,
    avatarAccentMat,
    avatarHeadGeo,
    avatarNeckGeo,
    avatarChestGeo,
    avatarWaistGeo,
    upperArmGeo,
    lowerArmGeo,
    handGeo,
    shoulderJointGeo,
    visorGeo
  );

  const createDetailedAvatar = (x, y, z, facing, seed = 0) => {
    const root = new THREE.Group();
    root.position.set(x, y, z);
    root.rotation.y = facing;

    const torso = new THREE.Mesh(avatarChestGeo, avatarBodyMat);
    torso.position.set(0, 0.28, 0);
    const waist = new THREE.Mesh(avatarWaistGeo, avatarBodyMat);
    waist.position.set(0, 0.06, 0);
    const neck = new THREE.Mesh(avatarNeckGeo, avatarBodyMat);
    neck.position.set(0, 0.5, 0);
    const head = new THREE.Mesh(avatarHeadGeo, avatarHeadMat);
    head.position.set(0, 0.67, 0.01);
    const visor = new THREE.Mesh(visorGeo, avatarAccentMat);
    visor.position.set(0, 0.67, 0.12);

    const leftShoulder = new THREE.Group();
    leftShoulder.position.set(-0.2, 0.42, 0.01);
    const rightShoulder = new THREE.Group();
    rightShoulder.position.set(0.2, 0.42, 0.01);

    const leftUpperArm = new THREE.Mesh(upperArmGeo, avatarBodyMat);
    leftUpperArm.position.set(0, -0.1, 0);
    const rightUpperArm = new THREE.Mesh(upperArmGeo, avatarBodyMat);
    rightUpperArm.position.set(0, -0.1, 0);
    const leftJoint = new THREE.Mesh(shoulderJointGeo, avatarBodyMat);
    const rightJoint = new THREE.Mesh(shoulderJointGeo, avatarBodyMat);

    const leftElbow = new THREE.Group();
    leftElbow.position.set(0, -0.2, 0);
    const rightElbow = new THREE.Group();
    rightElbow.position.set(0, -0.2, 0);
    const leftLowerArm = new THREE.Mesh(lowerArmGeo, avatarBodyMat);
    leftLowerArm.position.set(0, -0.11, 0);
    const rightLowerArm = new THREE.Mesh(lowerArmGeo, avatarBodyMat);
    rightLowerArm.position.set(0, -0.11, 0);
    const leftHand = new THREE.Mesh(handGeo, avatarHeadMat);
    leftHand.position.set(0, -0.23, 0.02);
    const rightHand = new THREE.Mesh(handGeo, avatarHeadMat);
    rightHand.position.set(0, -0.23, 0.02);

    leftElbow.add(leftLowerArm, leftHand);
    rightElbow.add(rightLowerArm, rightHand);
    leftShoulder.add(leftJoint, leftUpperArm, leftElbow);
    rightShoulder.add(rightJoint, rightUpperArm, rightElbow);

    root.add(torso, waist, neck, head, visor, leftShoulder, rightShoulder);
    addModelEdges(torso, 0xcfe6f2, 0.32);
    addModelEdges(waist, 0xbcd8e8, 0.28);
    addModelEdges(neck, 0xbcd8e8, 0.22);
    addModelEdges(head, 0xdcf1ff, 0.34);
    addModelEdges(leftUpperArm, 0xb9d5e8, 0.24);
    addModelEdges(rightUpperArm, 0xb9d5e8, 0.24);
    addModelEdges(leftLowerArm, 0xb9d5e8, 0.24);
    addModelEdges(rightLowerArm, 0xb9d5e8, 0.24);

    scene.add(root);
    return {
      root,
      torso,
      head,
      visor,
      leftShoulder,
      rightShoulder,
      leftElbow,
      rightElbow,
      seed
    };
  };

  const localAvatar = createDetailedAvatar(2.45, -1.48, -26.2, -2.78, Math.random() * 100);
  const remoteAvatar = createDetailedAvatar(-4.95, -1.38, -15.1, 0.4, Math.random() * 100 + 13);
  runtime.legacyObjects.push(localAvatar.root, remoteAvatar.root);

  const deskMat = makeSceneMaterial({ color: 0x263441, roughness: 0.6, metalness: 0.2 });
  const monitorMat = makeSceneMaterial({ color: 0x324859, roughness: 0.42, metalness: 0.4 });
  const screenMat = new THREE.MeshBasicMaterial({ color: 0x7affd6, transparent: true, opacity: 0.86 });
  runtime.disposables.push(deskMat, monitorMat, screenMat);

  const deskG = new THREE.BoxGeometry(3.5, 0.2, 1.45);
  const legG = new THREE.BoxGeometry(0.14, 1.1, 0.14);
  const monitorG = new THREE.BoxGeometry(1.1, 0.72, 0.08);
  const screenG = new THREE.PlaneGeometry(1.0, 0.62);
  const standG = new THREE.BoxGeometry(0.12, 0.4, 0.12);
  const towerG = new THREE.BoxGeometry(0.52, 0.9, 0.85);
  const seatG = new THREE.BoxGeometry(0.7, 0.08, 0.7);
  const backG = new THREE.BoxGeometry(0.72, 0.66, 0.08);
  runtime.disposables.push(deskG, legG, monitorG, screenG, standG, towerG, seatG, backG);

  const desk = new THREE.Mesh(deskG, deskMat);
  const leg1 = new THREE.Mesh(legG, deskMat);
  const leg2 = new THREE.Mesh(legG, deskMat);
  const leg3 = new THREE.Mesh(legG, deskMat);
  const leg4 = new THREE.Mesh(legG, deskMat);
  desk.position.set(0, 0, 0);
  leg1.position.set(-1.55, -0.65, -0.58);
  leg2.position.set(1.55, -0.65, -0.58);
  leg3.position.set(-1.55, -0.65, 0.58);
  leg4.position.set(1.55, -0.65, 0.58);

  const monitor = new THREE.Mesh(monitorG, monitorMat);
  const monitorScreen = new THREE.Mesh(screenG, screenMat);
  const stand = new THREE.Mesh(standG, monitorMat);
  const pcTower = new THREE.Mesh(towerG, monitorMat);
  const chairSeat = new THREE.Mesh(seatG, deskMat);
  const chairBack = new THREE.Mesh(backG, deskMat);
  monitor.position.set(0.2, 0.54, -0.42);
  monitorScreen.position.set(0.2, 0.54, -0.37);
  stand.position.set(0.2, 0.23, -0.42);
  pcTower.position.set(1.45, 0.05, 0.18);
  chairSeat.position.set(-0.95, -0.46, 0.56);
  chairBack.position.set(-0.95, -0.12, 0.9);
  workstation.add(desk, leg1, leg2, leg3, leg4, monitor, monitorScreen, stand, pcTower, chairSeat, chairBack);
  [desk, leg1, leg2, leg3, leg4, monitor, pcTower, chairSeat, chairBack].forEach((m) => addModelEdges(m, 0x9adce3, 0.28));

  const rDesk = new THREE.Mesh(deskG, deskMat);
  const rLeg1 = new THREE.Mesh(legG, deskMat);
  const rLeg2 = new THREE.Mesh(legG, deskMat);
  const rLeg3 = new THREE.Mesh(legG, deskMat);
  const rLeg4 = new THREE.Mesh(legG, deskMat);
  const rMonitor = new THREE.Mesh(monitorG, monitorMat);
  const rMonitorScreen = new THREE.Mesh(screenG, screenMat);
  const rStand = new THREE.Mesh(standG, monitorMat);
  const rTower = new THREE.Mesh(towerG, monitorMat);
  rDesk.position.set(0, 0, 0);
  rLeg1.position.set(-1.55, -0.65, -0.58);
  rLeg2.position.set(1.55, -0.65, -0.58);
  rLeg3.position.set(-1.55, -0.65, 0.58);
  rLeg4.position.set(1.55, -0.65, 0.58);
  rMonitor.position.set(-0.2, 0.54, -0.42);
  rMonitorScreen.position.set(-0.2, 0.54, -0.37);
  rStand.position.set(-0.2, 0.23, -0.42);
  rTower.position.set(-1.45, 0.05, 0.18);
  remoteWorkstation.add(rDesk, rLeg1, rLeg2, rLeg3, rLeg4, rMonitor, rMonitorScreen, rStand, rTower);
  [rDesk, rLeg1, rLeg2, rLeg3, rLeg4, rMonitor, rTower].forEach((m) => addModelEdges(m, 0x8fd3e1, 0.24));

  const encouragementPanel = createNarrativePanel({
    title: "TERMINAL A / AI ENCOURAGE",
    accent: "rgba(120, 255, 210, 0.96)"
  });
  encouragementPanel.mesh.position.set(2.9, 0.75, -28.6);
  encouragementPanel.mesh.rotation.y = -0.26;
  scene.add(encouragementPanel.mesh);

  const comfortPanel = createNarrativePanel({
    title: "TERMINAL B / COMFORT CURATOR",
    accent: "rgba(132, 226, 255, 0.96)"
  });
  comfortPanel.mesh.position.set(-4.3, 0.95, -17.2);
  comfortPanel.mesh.rotation.y = 0.32;
  scene.add(comfortPanel.mesh);

  runtime.narrativePanels.push(encouragementPanel, comfortPanel);
  runtime.narrativeLastSwap = performance.now();
  runtime.narrativeIndex = 0;

  const pulsePath = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-3.6, 0.82, -17.3),
    new THREE.Vector3(-1.4, 1.4, -20.6),
    new THREE.Vector3(1.2, 1.1, -24.2),
    new THREE.Vector3(2.8, 0.82, -28.3)
  ]);
  runtime.pulseCurve = pulsePath;

  const linkTubeGeometry = new THREE.TubeGeometry(pulsePath, 48, 0.024, 8, false);
  const linkTubeMaterial = new THREE.MeshBasicMaterial({ color: 0x69ead0, transparent: true, opacity: 0.32 });
  const linkTube = new THREE.Mesh(linkTubeGeometry, linkTubeMaterial);
  scene.add(linkTube);
  runtime.legacyObjects.push(linkTube);
  runtime.disposables.push(linkTubeGeometry, linkTubeMaterial);

  const pulseGeometry = new THREE.SphereGeometry(0.08, 10, 10);
  const pulseMaterial = new THREE.MeshBasicMaterial({ color: 0xa0fff0, transparent: true, opacity: 0.9 });
  runtime.disposables.push(pulseGeometry, pulseMaterial);
  for (let i = 0; i < 3; i++) {
    const pulse = new THREE.Mesh(pulseGeometry, pulseMaterial);
    scene.add(pulse);
    runtime.pulseNodes.push({ node: pulse, offset: i / 3 });
  }

  const aiCoreGroup = new THREE.Group();
  aiCoreGroup.position.set(-0.4, 0.85, -21.4);
  scene.add(aiCoreGroup);
  runtime.legacyObjects.push(aiCoreGroup);
  runtime.aiCoreGroup = aiCoreGroup;

  const aiCoreGeo = new THREE.IcosahedronGeometry(0.55, 1);
  const aiCoreMat = new THREE.MeshBasicMaterial({ color: 0x8fffe8, transparent: true, opacity: 0.72 });
  const aiCore = new THREE.Mesh(aiCoreGeo, aiCoreMat);
  const aiHaloGeo = new THREE.TorusGeometry(1.0, 0.04, 10, 80);
  const aiHaloMat = new THREE.MeshBasicMaterial({ color: 0x5ec8ff, transparent: true, opacity: 0.45 });
  const aiHalo2 = new THREE.Mesh(aiHaloGeo, aiHaloMat);
  const aiHalo3 = new THREE.Mesh(aiHaloGeo, aiHaloMat.clone());
  aiHalo2.rotation.x = Math.PI * 0.48;
  aiHalo3.rotation.y = Math.PI * 0.5;
  aiHalo3.material.opacity = 0.28;
  aiCoreGroup.add(aiCore, aiHalo2, aiHalo3);
  runtime.aiCoreRings.push(aiHalo2, aiHalo3);
  runtime.disposables.push(aiCoreGeo, aiCoreMat, aiHaloGeo, aiHaloMat, aiHalo3.material);
  addModelEdges(aiCore, 0xc8fff5, 0.5);

  const addEmpathyStream = (points, color = 0x7fffe0, speed = 0.22) => {
    const curve = new THREE.CatmullRomCurve3(points);
    const tubeGeo = new THREE.TubeGeometry(curve, 50, 0.018, 8, false);
    const tubeMat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.26 });
    const tube = new THREE.Mesh(tubeGeo, tubeMat);
    scene.add(tube);

    const orbGeo = new THREE.SphereGeometry(0.06, 10, 10);
    const orbMat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.9 });
    const orb = new THREE.Mesh(orbGeo, orbMat);
    scene.add(orb);

    runtime.disposables.push(tubeGeo, tubeMat, orbGeo, orbMat);
    runtime.empathyStreams.push({ curve, tube, orb, speed, phase: Math.random() });
  };

  addEmpathyStream([
    new THREE.Vector3(-0.35, 0.85, -21.3),
    new THREE.Vector3(0.8, 1.05, -23.4),
    new THREE.Vector3(1.8, 0.8, -25.0),
    new THREE.Vector3(2.55, 0.55, -26.0)
  ], 0x8ffff0, 0.23);

  addEmpathyStream([
    new THREE.Vector3(-0.45, 0.82, -21.2),
    new THREE.Vector3(-1.8, 1.2, -19.7),
    new THREE.Vector3(-3.1, 0.95, -17.8),
    new THREE.Vector3(-4.9, 0.5, -15.2)
  ], 0x8fc9ff, 0.2);

  const pathPoints = [];
  for (let i = 0; i < 62; i++) {
    const ratio = i / 61;
    const z = -2 - ratio * 44;
    const sway = Math.sin(ratio * Math.PI * 2.2) * 0.55;
    const rise = Math.sin(ratio * Math.PI * 0.8) * 0.45;
    pathPoints.push(new THREE.Vector3(sway, 0.95 + rise, z));
  }
  runtime.curve = new THREE.CatmullRomCurve3(pathPoints, false, "catmullrom", 0.45);

  const dustCount = 900;
  const dustGeometry = new THREE.BufferGeometry();
  const dustPositions = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i++) {
    const i3 = i * 3;
    dustPositions[i3] = (Math.random() - 0.5) * 16;
    dustPositions[i3 + 1] = (Math.random() - 0.5) * 7.5;
    dustPositions[i3 + 2] = -Math.random() * 48;
  }
  dustGeometry.setAttribute("position", new THREE.BufferAttribute(dustPositions, 3));
  const dustMaterial = new THREE.PointsMaterial({
    color: 0xbdd9ff,
    size: 0.042,
    transparent: true,
    opacity: 0.48,
    sizeAttenuation: true,
    depthWrite: false
  });
  const dust = new THREE.Points(dustGeometry, dustMaterial);
  scene.add(dust);
  runtime.dustGeometry = dustGeometry;
  runtime.dustMaterial = dustMaterial;
  runtime.dust = dust;

  const setLegacyVisualWeight = (reduced) => {
    runtime.legacyObjects.forEach((obj) => {
      if (!obj) return;
      obj.visible = !reduced;
    });
    if (runtime.pulseNodes && runtime.pulseNodes.length) {
      runtime.pulseNodes.forEach((pulse) => {
        if (pulse && pulse.node) pulse.node.visible = !reduced;
      });
    }
    if (runtime.empathyStreams && runtime.empathyStreams.length) {
      runtime.empathyStreams.forEach((stream) => {
        if (stream.tube) stream.tube.visible = !reduced;
        if (stream.orb) stream.orb.visible = !reduced;
      });
    }
  };

  const createGlyphTexture = (char = "0", tone = "rgba(166,255,224,0.95)") => {
    const canvas = document.createElement("canvas");
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, 64, 64);
    ctx.fillStyle = "rgba(8, 18, 20, 0.0)";
    ctx.fillRect(0, 0, 64, 64);
    ctx.strokeStyle = "rgba(80, 230, 195, 0.28)";
    ctx.strokeRect(2, 2, 60, 60);
    ctx.fillStyle = tone;
    ctx.font = "bold 40px monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(char, 32, 35);
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    runtime.disposables.push(tex);
    return tex;
  };

  const buildDataFlowSystem = (focus, sceneScale = 1) => {
    if (!focus) return;

    const core = new THREE.Group();
    core.position.copy(focus);
    core.position.y += 1.2;
    scene.add(core);
    runtime.dataFlowCore = core;

    const coreShellGeo = new THREE.IcosahedronGeometry(0.44 * sceneScale, 1);
    const coreShellMat = new THREE.MeshBasicMaterial({
      color: 0x8ffff0,
      transparent: true,
      opacity: 0.58
    });
    const coreShell = new THREE.Mesh(coreShellGeo, coreShellMat);
    core.add(coreShell);
    runtime.disposables.push(coreShellGeo, coreShellMat);

    const ringGeo = new THREE.TorusGeometry(0.92 * sceneScale, 0.03 * sceneScale, 10, 64);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0x6ed1ff, transparent: true, opacity: 0.38 });
    const ringA = new THREE.Mesh(ringGeo, ringMat);
    const ringB = new THREE.Mesh(ringGeo, ringMat.clone());
    ringA.rotation.x = Math.PI * 0.45;
    ringB.rotation.y = Math.PI * 0.52;
    ringB.material.opacity = 0.26;
    core.add(ringA, ringB);
    runtime.disposables.push(ringGeo, ringMat, ringB.material);

    const particleGeo = new THREE.SphereGeometry(0.03 * sceneScale, 8, 8);
    const particleMat = new THREE.MeshBasicMaterial({ color: 0xa8fff4, transparent: true, opacity: 0.84 });
    runtime.disposables.push(particleGeo, particleMat);
    for (let i = 0; i < 22; i++) {
      const p = new THREE.Mesh(particleGeo, particleMat);
      const radius = 0.55 + Math.random() * 0.55;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI;
      p.position.set(
        Math.cos(theta) * Math.sin(phi) * radius,
        Math.cos(phi) * radius,
        Math.sin(theta) * Math.sin(phi) * radius
      );
      core.add(p);
      runtime.dataFlowParticles.push({ node: p, seed: Math.random() * 100, radius, theta, phi });
    }

    const sources = [
      new THREE.Vector3(focus.x - 5.8, focus.y + 2.0, focus.z + 6.0),
      new THREE.Vector3(focus.x + 5.2, focus.y + 2.2, focus.z + 5.0),
      new THREE.Vector3(focus.x - 4.2, focus.y + 0.8, focus.z - 5.5),
      new THREE.Vector3(focus.x + 4.8, focus.y + 1.1, focus.z - 4.8)
    ];

    const glyphChars = ["0", "1", "A", "I", "#", "<", ">", "{", "}", "+"];
    const glyphTone = ["rgba(162,255,222,0.95)", "rgba(140,220,255,0.95)"];

    for (let i = 0; i < sources.length; i++) {
      const source = sources[i];
      const bend = new THREE.Vector3(
        (source.x + focus.x) * 0.5,
        Math.max(source.y, focus.y) + 0.9 + (i % 2) * 0.45,
        (source.z + focus.z) * 0.5 + (i % 2 === 0 ? -1.1 : 1.1)
      );
      const curve = new THREE.CatmullRomCurve3([source, bend, core.position.clone()]);

      const pts = curve.getPoints(48);
      const lineGeo = new THREE.BufferGeometry().setFromPoints(pts);
      const lineMat = new THREE.LineBasicMaterial({
        color: i % 2 === 0 ? 0x69efc8 : 0x69bfff,
        transparent: true,
        opacity: 0.22 + i * 0.05
      });
      const line = new THREE.Line(lineGeo, lineMat);
      line.renderOrder = 3;
      scene.add(line);
      runtime.disposables.push(lineGeo, lineMat);

      const orbGeo = new THREE.SphereGeometry(0.06, 10, 10);
      const orbMat = new THREE.MeshBasicMaterial({
        color: i % 2 === 0 ? 0x88ffe2 : 0x8fd0ff,
        transparent: true,
        opacity: 0.9
      });
      const orb = new THREE.Mesh(orbGeo, orbMat);
      scene.add(orb);
      runtime.disposables.push(orbGeo, orbMat);

      runtime.dataFlowStreams.push({ curve, line, orb, speed: 0.12 + i * 0.03, phase: i * 0.21 });

      for (let g = 0; g < 7; g++) {
        const char = glyphChars[(i * 3 + g) % glyphChars.length];
        const tex = createGlyphTexture(char, glyphTone[g % 2]);
        const mat = new THREE.SpriteMaterial({
          map: tex,
          transparent: true,
          opacity: 0.54,
          depthWrite: false
        });
        const sprite = new THREE.Sprite(mat);
        const s = 0.28 + Math.random() * 0.1;
        sprite.scale.set(s, s, s);
        sprite.renderOrder = 4;
        scene.add(sprite);
        runtime.disposables.push(mat);
        runtime.dataFlowGlyphs.push({
          node: sprite,
          curve,
          speed: 0.09 + Math.random() * 0.06,
          phase: (g / 7 + i * 0.14) % 1,
          wobble: Math.random() * 100,
          layer: (g % 3) - 1
        });
      }
    }
  };

  const loadSurveillanceRoomMainScene = () => {
    if (!INTRO_USE_SURVEILLANCE_MAIN) return;

    if (typeof runtime.setBriefing === "function") {
      runtime.setBriefing("LOADING 3D ENV", "Loading surveillance_room main scene...", false);
    }

    ensureGltfLoaderReady().then((ok) => {
      if (!ok || !introSceneRuntime || introSceneRuntime !== runtime) {
        if (typeof runtime.setBriefing === "function") {
          runtime.setBriefing("MODEL LOAD FALLBACK", "GLTFLoader not ready. Keeping fallback scene.", false);
        }
        return;
      }

      const LoaderClass = introGltfLoaderClass || THREE.GLTFLoader;
      if (typeof LoaderClass !== "function") {
        if (typeof runtime.setBriefing === "function") {
          runtime.setBriefing("MODEL LOAD FALLBACK", "GLTFLoader unavailable. Keeping fallback scene.", false);
        }
        return;
      }

      const loader = new LoaderClass();
      loader.load(
        INTRO_MAIN_GLB_URL,
        (gltf) => {
          if (!introSceneRuntime || introSceneRuntime !== runtime) return;
          const roomRoot = gltf.scene || (gltf.scenes && gltf.scenes[0]);
          if (!roomRoot) return;

          const rawBox = new THREE.Box3().setFromObject(roomRoot);
          const rawSize = rawBox.getSize(new THREE.Vector3());
          const rawCenter = rawBox.getCenter(new THREE.Vector3());
          const maxAxis = Math.max(rawSize.x, rawSize.y, rawSize.z) || 1;
          const targetAxis = 20;
          const scale = targetAxis / maxAxis;
          roomRoot.scale.setScalar(scale);
          roomRoot.position.set(-rawCenter.x * scale, -rawBox.min.y * scale - 2.35, -rawCenter.z * scale - 22);

          roomRoot.traverse((node) => {
            if (!node || !node.isMesh) return;
            node.castShadow = false;
            node.receiveShadow = true;

            const tuneMaterial = (mat) => {
              if (!mat) return;
              const name = String(mat.name || "").toLowerCase();

              // Coordinated palette: steel blue + muted cyan + soft phosphor accent.
              if (mat.color && typeof mat.color.setHex === "function") {
                if (name.includes("lumires")) {
                  mat.color.setHex(0x9be8d2);
                } else if (name.includes("cables")) {
                  mat.color.setHex(0x5d7d8f);
                } else if (name.includes("shading1")) {
                  mat.color.setHex(0x6c8498);
                } else {
                  mat.color.setHex(0x4f6677);
                }
              }

              if (name.includes("cables")) {
                mat.transparent = true;
                mat.opacity = 0.28;
                mat.depthWrite = false;
              } else if (name.includes("shading1")) {
                mat.transparent = true;
                mat.opacity = 0.7;
              }

              if (mat.emissive && typeof mat.emissive.setHex === "function") {
                if (name.includes("lumires")) {
                  mat.emissive.setHex(0x6fffd2);
                  if (typeof mat.emissiveIntensity === "number") {
                    mat.emissiveIntensity = Math.max(1.2, mat.emissiveIntensity * 0.85);
                  }
                } else {
                  mat.emissive.setHex(0x0a1a20);
                  if (typeof mat.emissiveIntensity === "number") {
                    mat.emissiveIntensity = Math.min(0.36, Math.max(0.12, mat.emissiveIntensity || 0.18));
                  }
                }
              }

              if (typeof mat.metalness === "number") mat.metalness = Math.min(0.42, mat.metalness);
              if (typeof mat.roughness === "number") mat.roughness = Math.max(0.42, mat.roughness);
              mat.needsUpdate = true;
            };

            if (Array.isArray(node.material)) {
              node.material.forEach((mat) => tuneMaterial(mat));
            } else if (node.material) {
              tuneMaterial(node.material);
            }
          });

          scene.add(roomRoot);
          runtime.surveillanceRoomRoot = roomRoot;
          runtime.useSurveillanceMain = true;

          const box = new THREE.Box3().setFromObject(roomRoot);
          const size = box.getSize(new THREE.Vector3());
          const center = box.getCenter(new THREE.Vector3());
          runtime.surveillanceFocus.copy(center);
          runtime.surveillanceRadius = Math.max(11.5, Math.min(18.5, Math.max(size.x, size.z) * 0.72));
          scene.background = new THREE.Color(0x050d12);
          scene.fog = new THREE.Fog(0x08151c, 10, Math.max(58, runtime.surveillanceRadius * 6));

          buildDataFlowSystem(center, 1.0);

          setLegacyVisualWeight(true);
          if (typeof runtime.setBriefing === "function") {
            runtime.setBriefing("SURVEILLANCE ROOM ONLINE", "Main scene switched to surveillance_room.glb", true);
          }
        },
        undefined,
        (err) => {
          console.warn("Failed to load surveillance room model", err);
          if (typeof runtime.setBriefing === "function") {
            runtime.setBriefing("MODEL LOAD FALLBACK", "Model load failed. Keeping fallback scene.", false);
          }
        }
      );
    });
  };

  loadSurveillanceRoomMainScene();

  if (!INTRO_MODELING_STYLE) {
    const loader = new THREE.TextureLoader();
    loader.load(
      "./room.jpg",
      (texture) => {
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.minFilter = THREE.LinearFilter;
        texture.magFilter = THREE.LinearFilter;
        corridorMaterial.map = texture;
        corridorMaterial.needsUpdate = true;
        runtime.fallbackTexture = texture;

        runtime.panelNodes.forEach((panel, idx) => {
          const mat = panel.card.material;
          mat.map = texture;
          mat.opacity = idx % 3 === 0 ? 0.28 : 0.18;
          mat.needsUpdate = true;
        });

        screenMat.map = texture;
        screenMat.opacity = 0.58;
        screenMat.needsUpdate = true;
      },
      undefined,
      () => {
        introSceneEl.style.backgroundImage = "url('./room.jpg')";
        introSceneEl.style.backgroundSize = "cover";
        introSceneEl.style.backgroundPosition = "center";
      }
    );
  } else {
    screenMat.color.set(0x7cf6d2);
    screenMat.opacity = 0.72;
    runtime.panelNodes.forEach((panel, idx) => {
      const mat = panel.card.material;
      mat.color = new THREE.Color(idx % 2 === 0 ? 0x58bfe6 : 0x3dd8aa);
      mat.opacity = 0.16 + (idx % 3) * 0.06;
      mat.needsUpdate = true;
    });
  }

  const mouse = { x: 0, y: 0 };
  const smoothMouse = { x: 0, y: 0 };

  const onMouseMove = (event) => {
    const x = event.clientX / Math.max(1, window.innerWidth);
    const y = event.clientY / Math.max(1, window.innerHeight);
    mouse.x = (x - 0.5) * 2;
    mouse.y = (y - 0.5) * 2;
  };

  const onResize = () => {
    const w = Math.max(1, window.innerWidth);
    const h = Math.max(1, window.innerHeight);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  };

  const animate = () => {
    runtime.rafId = requestAnimationFrame(animate);

    const elapsed = (performance.now() - runtime.startTime) / 1000;
    smoothMouse.x += (mouse.x - smoothMouse.x) * 0.06;
    smoothMouse.y += (mouse.y - smoothMouse.y) * 0.06;

    const rawT = Math.min(1, elapsed * 0.07);
    const routeT = 1 - Math.pow(1 - rawT, 1.85);
    const orbitCenter = runtime.useSurveillanceMain ? runtime.surveillanceFocus : new THREE.Vector3(0, 0.3, -22);
    const orbitRadius = runtime.useSurveillanceMain
      ? runtime.surveillanceRadius
      : (INTRO_OMNI_VIEW ? 13.2 : 10.5);
    const azimuth = elapsed * (INTRO_OMNI_VIEW ? 0.34 : 0.18) + smoothMouse.x * 0.55;
    const elevation = (INTRO_OMNI_VIEW ? 0.28 : 0.18) + smoothMouse.y * 0.22 + Math.sin(elapsed * 0.27) * 0.08;

    camera.position.set(
      orbitCenter.x + Math.cos(azimuth) * orbitRadius,
      orbitCenter.y + 2.4 + Math.sin(elevation) * 5.3,
      orbitCenter.z + Math.sin(azimuth) * orbitRadius
    );

    camera.fov = INTRO_OMNI_VIEW
      ? 62 + Math.sin(elapsed * 0.45) * 1.0
      : 61 - routeT * 7.5 + Math.sin(elapsed * 0.6) * 0.35;
    camera.updateProjectionMatrix();

    const lookTarget = new THREE.Vector3(
      orbitCenter.x + Math.sin(elapsed * 0.21) * 1.2 + smoothMouse.x * 0.65,
      orbitCenter.y + smoothMouse.y * -0.35,
      orbitCenter.z + Math.cos(elapsed * 0.18) * 1.4
    );
    camera.lookAt(lookTarget);

    if (runtime.briefingPanel && runtime.briefingFrame) {
      const anchor = new THREE.Vector3(
        lookTarget.x + Math.cos(elapsed * 0.42) * 1.3,
        lookTarget.y + 1.1,
        lookTarget.z + Math.sin(elapsed * 0.38) * 1.6
      );
      const targetX = anchor.x + smoothMouse.x * 0.3;
      const targetY = anchor.y - smoothMouse.y * 0.16;
      const targetZ = anchor.z;

      runtime.briefingPanel.position.x += (targetX - runtime.briefingPanel.position.x) * 0.08;
      runtime.briefingPanel.position.y += (targetY - runtime.briefingPanel.position.y) * 0.08;
      runtime.briefingPanel.position.z += (targetZ - runtime.briefingPanel.position.z) * 0.08;
      runtime.briefingFrame.position.copy(runtime.briefingPanel.position);
      runtime.briefingFrame.rotation.copy(runtime.briefingPanel.rotation);
      runtime.briefingPanel.lookAt(camera.position.x, camera.position.y + 0.1, camera.position.z);
      runtime.briefingFrame.lookAt(camera.position.x, camera.position.y + 0.1, camera.position.z);
    }

    for (let i = 0; i < runtime.panelNodes.length; i++) {
      const item = runtime.panelNodes[i];
      item.node.position.y = item.baseY + Math.sin(elapsed * 0.65 + item.seed) * 0.08;
      item.node.rotation.z = Math.sin(elapsed * 0.4 + item.seed) * 0.045;
      item.frame.material.emissiveIntensity = 0.38 + Math.sin(elapsed * 1.2 + item.seed) * 0.18;
    }

    workstation.rotation.y = Math.sin(elapsed * 0.25) * 0.08;
    workstation.position.y = -1.45 + Math.sin(elapsed * 0.5) * 0.05;
    remoteWorkstation.rotation.y = 0.34 + Math.sin(elapsed * 0.32) * 0.06;
    remoteWorkstation.position.y = -1.25 + Math.cos(elapsed * 0.38) * 0.04;

    localAvatar.head.rotation.y = Math.sin(elapsed * 0.9 + localAvatar.seed) * 0.2;
    localAvatar.head.rotation.x = Math.cos(elapsed * 1.2 + localAvatar.seed) * 0.1;
    localAvatar.leftShoulder.rotation.x = -0.2 + Math.sin(elapsed * 1.7 + localAvatar.seed) * 0.18;
    localAvatar.rightShoulder.rotation.x = -0.06 + Math.cos(elapsed * 1.5 + localAvatar.seed) * 0.2;
    localAvatar.leftElbow.rotation.x = -0.18 + Math.cos(elapsed * 1.2 + localAvatar.seed) * 0.18;
    localAvatar.rightElbow.rotation.x = -0.22 + Math.sin(elapsed * 1.8 + localAvatar.seed) * 0.16;
    localAvatar.visor.material.opacity = 0.62 + Math.sin(elapsed * 2.6 + localAvatar.seed) * 0.14;
    localAvatar.root.position.y = -1.48 + Math.sin(elapsed * 0.75 + localAvatar.seed) * 0.03;

    remoteAvatar.head.rotation.y = Math.sin(elapsed * 0.8 + remoteAvatar.seed) * 0.24;
    remoteAvatar.head.rotation.x = Math.cos(elapsed * 1.05 + remoteAvatar.seed) * 0.1;
    remoteAvatar.leftShoulder.rotation.x = -0.26 + Math.cos(elapsed * 1.35 + remoteAvatar.seed) * 0.2;
    remoteAvatar.rightShoulder.rotation.x = -0.12 + Math.sin(elapsed * 1.95 + remoteAvatar.seed) * 0.18;
    remoteAvatar.leftElbow.rotation.x = -0.3 + Math.sin(elapsed * 1.15 + remoteAvatar.seed) * 0.14;
    remoteAvatar.rightElbow.rotation.x = -0.24 + Math.cos(elapsed * 1.4 + remoteAvatar.seed) * 0.14;
    remoteAvatar.visor.material.opacity = 0.58 + Math.cos(elapsed * 2.2 + remoteAvatar.seed) * 0.16;
    remoteAvatar.root.position.y = -1.38 + Math.cos(elapsed * 0.7 + remoteAvatar.seed) * 0.03;

    if (runtime.aiCoreGroup) {
      runtime.aiCoreGroup.rotation.y += 0.008;
      runtime.aiCoreGroup.rotation.x = Math.sin(elapsed * 0.6) * 0.1;
      runtime.aiCoreGroup.scale.setScalar(1 + Math.sin(elapsed * 1.8) * 0.05);
    }
    if (runtime.aiCoreRings.length) {
      runtime.aiCoreRings[0].rotation.z += 0.01;
      runtime.aiCoreRings[1].rotation.x -= 0.008;
    }
    if (runtime.empathyStreams.length) {
      for (let i = 0; i < runtime.empathyStreams.length; i++) {
        const stream = runtime.empathyStreams[i];
        const t = (elapsed * stream.speed + stream.phase) % 1;
        stream.orb.position.copy(stream.curve.getPointAt(t));
      }
    }

    if (runtime.dataFlowCore) {
      runtime.dataFlowCore.rotation.y += 0.006;
      runtime.dataFlowCore.rotation.x = Math.sin(elapsed * 0.7) * 0.12;
      const pulse = 1 + Math.sin(elapsed * 2.1) * 0.06;
      runtime.dataFlowCore.scale.setScalar(pulse);
    }
    if (runtime.dataFlowParticles.length) {
      for (let i = 0; i < runtime.dataFlowParticles.length; i++) {
        const p = runtime.dataFlowParticles[i];
        const t = elapsed * 0.45 + p.seed;
        p.node.position.x = Math.cos(t + p.theta) * p.radius;
        p.node.position.y = Math.sin(t * 0.9 + p.phi) * p.radius * 0.72;
        p.node.position.z = Math.sin(t + p.theta) * p.radius;
      }
    }
    if (runtime.dataFlowStreams.length) {
      for (let i = 0; i < runtime.dataFlowStreams.length; i++) {
        const stream = runtime.dataFlowStreams[i];
        const t = (elapsed * stream.speed + stream.phase) % 1;
        stream.orb.position.copy(stream.curve.getPointAt(t));
        stream.orb.scale.setScalar(0.85 + Math.sin(elapsed * 3.0 + i) * 0.2);
      }
    }
    if (runtime.dataFlowGlyphs.length) {
      for (let i = 0; i < runtime.dataFlowGlyphs.length; i++) {
        const glyph = runtime.dataFlowGlyphs[i];
        const t = (elapsed * glyph.speed + glyph.phase) % 1;
        glyph.node.position.copy(glyph.curve.getPointAt(t));
        glyph.node.position.y += Math.sin(elapsed * 2.8 + glyph.wobble) * 0.08 + glyph.layer * 0.15;
        glyph.node.material.opacity = 0.28 + 0.4 * Math.abs(Math.sin(elapsed * 2.0 + glyph.wobble));
      }
    }

    const now = performance.now();
    if (now - runtime.narrativeLastSwap > 2500 && runtime.narrativePanels.length >= 2) {
      runtime.narrativeLastSwap = now;
      runtime.narrativeIndex += 1;
      const iA = runtime.narrativeIndex % introEncouragementFeed.length;
      const iB = runtime.narrativeIndex % introComfortSelectionFeed.length;
      runtime.narrativePanels[0].draw(introEncouragementFeed[iA], "AI > HUMAN : encouragement stream");
      runtime.narrativePanels[1].draw(introComfortSelectionFeed[iB], "CURATOR > AI : comfort selection");
    }

    if (runtime.pulseCurve && runtime.pulseNodes.length) {
      for (let i = 0; i < runtime.pulseNodes.length; i++) {
        const pulse = runtime.pulseNodes[i];
        const t = (elapsed * 0.22 + pulse.offset) % 1;
        pulse.node.position.copy(runtime.pulseCurve.getPointAt(t));
      }
    }

    for (let i = 0; i < orbitNodes.length; i++) {
      const node = orbitNodes[i];
      node.cube.rotation.x += 0.01;
      node.cube.rotation.y += 0.013;
      node.cube.position.x = node.baseX + Math.sin(elapsed * 0.8 + node.seed) * 0.22;
      node.cube.position.y = node.baseY + Math.cos(elapsed * 0.92 + node.seed) * 0.14;
    }

    const vertices = walkway.geometry.attributes.position;
    for (let i = 0; i < vertices.count; i++) {
      const x = vertices.getX(i);
      const y = vertices.getY(i);
      vertices.setZ(i, Math.sin(elapsed * 1.1 + x * 2.1 + y * 0.35) * 0.03);
    }
    vertices.needsUpdate = true;

    if (runtime.dust && runtime.dust.geometry) {
      runtime.dust.rotation.y += 0.0013;
      runtime.dust.rotation.x = Math.sin(elapsed * 0.31) * 0.035;
      const arr = runtime.dust.geometry.attributes.position.array;
      for (let i = 2; i < arr.length; i += 3) {
        arr[i] += 0.035;
        if (arr[i] > 3) arr[i] = -48;
      }
      runtime.dust.geometry.attributes.position.needsUpdate = true;
    }

    renderer.render(scene, camera);
  };

  window.addEventListener("mousemove", onMouseMove, { passive: true });
  window.addEventListener("resize", onResize);
  runtime.onMouseMove = onMouseMove;
  runtime.onResize = onResize;

  animate();

  if (runtime.narrativePanels.length >= 2) {
    runtime.narrativePanels[0].draw(introEncouragementFeed[0], "AI > HUMAN : encouragement stream");
    runtime.narrativePanels[1].draw(introComfortSelectionFeed[0], "CURATOR > AI : comfort selection");
  }
  introSceneRuntime = runtime;
}

function stopIntroScene(){
  if (!introSceneRuntime) {
    if (introSceneEl) {
      introSceneEl.style.display = "none";
      introSceneEl.style.backgroundImage = "none";
      introSceneEl.innerHTML = "";
    }
    return;
  }

  cancelAnimationFrame(introSceneRuntime.rafId);
  window.removeEventListener("resize", introSceneRuntime.onResize);
  window.removeEventListener("mousemove", introSceneRuntime.onMouseMove);

  if (introSceneRuntime.fallbackTexture) {
    introSceneRuntime.fallbackTexture.dispose();
  }
  if (introSceneRuntime.surveillanceRoomRoot) {
    introSceneRuntime.surveillanceRoomRoot.traverse((node) => {
      if (!node || !node.isMesh) return;
      if (node.geometry && typeof node.geometry.dispose === "function") node.geometry.dispose();
      if (Array.isArray(node.material)) {
        node.material.forEach((mat) => {
          if (mat && typeof mat.dispose === "function") mat.dispose();
        });
      } else if (node.material && typeof node.material.dispose === "function") {
        node.material.dispose();
      }
    });
  }
  if (introSceneRuntime.disposables && introSceneRuntime.disposables.length) {
    introSceneRuntime.disposables.forEach((res) => {
      if (res && typeof res.dispose === "function") res.dispose();
    });
  }
  if (introSceneRuntime.dustGeometry) introSceneRuntime.dustGeometry.dispose();
  if (introSceneRuntime.dustMaterial) introSceneRuntime.dustMaterial.dispose();
  if (introSceneRuntime.renderer) introSceneRuntime.renderer.dispose();

  if (introSceneEl) {
    introSceneEl.innerHTML = "";
    introSceneEl.style.backgroundImage = "none";
    introSceneEl.style.display = "none";
  }

  introSceneRuntime = null;
}

function requestImmersiveFullscreen(){
  const docEl = document.documentElement;
  if (!docEl) return;

  const isFs = document.fullscreenElement || document.webkitFullscreenElement;
  if (isFs) return;

  const requestFn = docEl.requestFullscreen || docEl.webkitRequestFullscreen;
  if (typeof requestFn === "function") {
    try {
      const maybePromise = requestFn.call(docEl);
      if (maybePromise && typeof maybePromise.catch === "function") {
        maybePromise.catch(() => {});
      }
    } catch {
      // Ignore fullscreen request failures (browser policy/user setting).
    }
  }
}

function requestImmersiveFullscreenWithRetry(){
  requestImmersiveFullscreen();
  // Retry after permission prompts or transient policy blocks.
  setTimeout(() => requestImmersiveFullscreen(), 220);
  setTimeout(() => requestImmersiveFullscreen(), 1200);
}

function playRobotStartVoice(){
  if (!window.speechSynthesis || typeof window.SpeechSynthesisUtterance === "undefined") return;

  try {
    const utterance = new SpeechSynthesisUtterance("You are great");
    utterance.lang = "en-US";
    utterance.rate = 0.9;
    utterance.pitch = 0.72;
    utterance.volume = 0.95;

    const voices = window.speechSynthesis.getVoices() || [];
    const robotVoice = voices.find(v => /en|google|microsoft|samantha|alex/i.test(v.name));
    if (robotVoice) utterance.voice = robotVoice;

    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  } catch (err) {
    console.warn("Robot voice unavailable:", err);
  }
}

function sanitizeSpeechText(text){
  return String(text || "")
    .replace(/[\u{1F300}-\u{1FAFF}]/gu, "")
    .replace(/[\r\n]+/g, " ")
    .replace(/\s{2,}/g, " ")
    .trim();
}

function resolveNarrationVoice(){
  if (!window.speechSynthesis) return null;
  const voices = window.speechSynthesis.getVoices() || [];
  if (!voices.length) return null;

  return (
    voices.find(v => /zh-CN|zh-HK|zh-TW/i.test(v.lang)) ||
    voices.find(v => /zh|chinese/i.test(v.name)) ||
    voices.find(v => /en-US|en-GB/i.test(v.lang)) ||
    voices[0]
  );
}

function speakNarration(text, { interrupt = false, rate = 1.02, pitch = 0.88, volume = 0.9 } = {}){
  if (!gameStarted || !narrationEnabled || !window.speechSynthesis || typeof window.SpeechSynthesisUtterance === "undefined") return;
  if (Date.now() < startupAudioLockUntil) {
    const delay = Math.max(30, startupAudioLockUntil - Date.now() + 40);
    setTimeout(() => {
      speakNarration(text, { interrupt, rate, pitch, volume });
    }, delay);
    return;
  }
  const content = sanitizeSpeechText(text);
  if (!content) return;

  try {
    if (window.speechSynthesis.paused) {
      try { window.speechSynthesis.resume(); } catch {}
    }
    if (!narrationVoice) narrationVoice = resolveNarrationVoice();
    const utterance = new SpeechSynthesisUtterance(content);
    utterance.rate = rate;
    utterance.pitch = pitch;
    utterance.volume = volume;
    utterance.lang = narrationVoice?.lang || "zh-CN";
    if (narrationVoice) utterance.voice = narrationVoice;

    if (interrupt) window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  } catch (err) {
    console.warn("Narration unavailable:", err);
  }
}

if (window.speechSynthesis) {
  window.speechSynthesis.addEventListener("voiceschanged", () => {
    narrationVoice = resolveNarrationVoice();
  });
}

function initTypingAudioContext(){
  if (!audioContext) {
    audioContext = new (window.AudioContext || window.webkitAudioContext)();
  }
}

function playTypingSound(){
  if (!audioContext) initTypingAudioContext();
  if (!audioContext) return; // 如果不支持音频

  const oscillator = audioContext.createOscillator();
  const gainNode = audioContext.createGain();

  oscillator.connect(gainNode);
  gainNode.connect(audioContext.destination);

  oscillator.frequency.setValueAtTime(800, audioContext.currentTime); // 频率
  oscillator.type = 'square'; // 方波，听起来像打字机

  gainNode.gain.setValueAtTime(0.1, audioContext.currentTime); // 音量
  gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1); // 快速衰减

  oscillator.start(audioContext.currentTime);
  oscillator.stop(audioContext.currentTime + 0.1);
}

function buildAsciiBackdrop(){
  if (!asciiLayer) return;

  const cellW = 8;
  const cellH = 10;
  const cols = Math.max(30, Math.floor(window.innerWidth / cellW));
  const rows = Math.max(24, Math.floor(window.innerHeight / cellH));

  const dense = ["#", "0", "8", "@", "M"];
  const mid = ["1", "h", "c", "o", "n", "l"];
  const light = [".", ":", " "];

  const lines = [];
  for (let r = 0; r < rows; r++) {
    let line = "";
    for (let c = 0; c < cols; c++) {
      const centerX = cols * 0.55;
      const centerY = rows * 0.52;
      const dx = (c - centerX) / cols;
      const dy = (r - centerY) / rows;
      const dist = Math.sqrt(dx*dx + dy*dy);

      const stripe = ((c + r * 0.37) % 9) < 1.4;
      const hot = Math.max(0, 1 - dist * 2.3) + (stripe ? 0.18 : 0);
      const noise = Math.random() * 0.42;
      const v = hot + noise;

      let ch = " ";
      if (v > 1.12) ch = dense[Math.floor(Math.random() * dense.length)];
      else if (v > 0.88) ch = mid[Math.floor(Math.random() * mid.length)];
      else if (v > 0.54) ch = light[Math.floor(Math.random() * (light.length - 1))];
      else ch = " ";

      line += ch;
    }
    lines.push(line);
  }

  asciiLayer.textContent = lines.join("\n");
}

const emotionState = {
  enabled: false,
  ready: false,
  loading: false,
  running: false,
  engineType: "none",
  stream: null,
  landmarker: null,
  faceDetector: null,
  loopHandle: 0,
  inflight: false,
  lastFrameTs: 0,
  lastVideoTime: -1,
  missStreak: 0,
  lastHeuristicLuma: null,
  mood: "unknown",
  confidence: 0,
  counts: { soothe: 0, tame: 0, stress: 0, observe: 0, unknown: 0 },
  recent: []
};

function emotionLabel(key){
  const map = {
    soothe: "Soothe Mode",
    tame: "Tame Mode",
    stress: "Stress Mode",
    observe: "Observe Mode",
    unknown: "Offline Mode"
  };
  return map[key] || "Offline Mode";
}

function updateEmotionText(line, hint){
  if (emotionStatus) {
    if (MINIMAL_TEXT_MODE) {
      const compact = String(line || "")
        .replace(/^Status[:：]\s*/u, "")
        .replace(/\s*·\s*/g, " ");
      emotionStatus.textContent = compact || "Scanning";
      emotionStatus.style.fontSize = "11px";
    } else {
      emotionStatus.textContent = line;
    }
  }
  if (emotionHint) {
    if (MINIMAL_TEXT_MODE) {
      emotionHint.textContent = "";
      emotionHint.style.display = "none";
    } else {
      emotionHint.textContent = hint;
      emotionHint.style.display = "block";
    }
  }
}

function renderPixelPortrait(targetCtx, mood = "unknown", confidence = 0){
  if (!targetCtx) return;
  const targetSize = Math.max(16, Math.min(targetCtx.canvas.width || 16, targetCtx.canvas.height || 16));
  const unit = targetSize / 16;

  const bg = "#050505";
  const c1 = "#5e5e5e";
  const c2 = "#b9b9b9";
  const c3 = "#ececec";

  targetCtx.imageSmoothingEnabled = false;
  targetCtx.fillStyle = bg;
  targetCtx.fillRect(0, 0, targetSize, targetSize);

  let hasVideoPortrait = false;
  if (emotionVideo && emotionVideo.readyState >= 2 && emotionVideo.videoWidth && emotionVideo.videoHeight) {
    const videoWidth = emotionVideo.videoWidth;
    const videoHeight = emotionVideo.videoHeight;
    const side = Math.min(videoWidth, videoHeight);
    const sourceX = (videoWidth - side) * 0.5;
    const sourceY = (videoHeight - side) * 0.38;

    targetCtx.save();
    targetCtx.scale(-1, 1);
    targetCtx.drawImage(
      emotionVideo,
      sourceX,
      Math.max(0, sourceY),
      side,
      side,
      -targetSize,
      0,
      targetSize,
      targetSize
    );
    targetCtx.restore();

    const frame = targetCtx.getImageData(0, 0, targetSize, targetSize);
    const pixels = frame.data;
    for (let index = 0; index < pixels.length; index += 4) {
      const luma = pixels[index] * 0.2126 + pixels[index + 1] * 0.7152 + pixels[index + 2] * 0.0722;
      const boosted = Math.max(0, Math.min(255, (luma - 96) * 1.28 + 108));
      const level = boosted > 220
        ? 242
        : boosted > 184
          ? 210
          : boosted > 148
            ? 176
            : boosted > 112
              ? 142
              : boosted > 78
                ? 108
                : 66;
      pixels[index] = level;
      pixels[index + 1] = level;
      pixels[index + 2] = level;
      pixels[index + 3] = 255;
    }
    targetCtx.putImageData(frame, 0, 0);
    hasVideoPortrait = true;
  }

  const faceBase = [
    "0001111000000000",
    "0012222210000000",
    "0122222221000000",
    "0123223221000000",
    "0122222221000000",
    "0123000321000000",
    "0012333210000000",
    "0001111000000000",
    "0000000000000000",
    "0000000000000000",
    "0000000000000000",
    "0000000000000000",
    "0000000000000000",
    "0000000000000000",
    "0000000000000000",
    "0000000000000000"
  ];

  const overlays = {
    soothe: [
      "0000000000000000",
      "0000000000000000",
      "0000000000000000",
      "0000000000000000",
      "0000000000000000",
      "0000333300000000",
      "0000000000000000",
      "0000000000000000",
      "0000000000000000",
      "0000000000000000",
      "0000000000000000",
      "0000000000000000",
      "0000000000000000",
      "0000000000000000",
      "0000000000000000",
      "0000000000000000"
    ],
    tame: [
      "0000000000000000",
      "0003300330000000",
      "0000000000000000",
      "0000000000000000",
      "0000000000000000",
      "0000333300000000",
      "0000000000000000",
      "0000000000000000",
      "0000000000000000",
      "0000000000000000",
      "0000000000000000",
      "0000000000000000",
      "0000000000000000",
      "0000000000000000",
      "0000000000000000",
      "0000000000000000"
    ],
    stress: [
      "0000000000000000",
      "0003030300000000",
      "0000000000000000",
      "0000000000000000",
      "0000000000000000",
      "0000333300000000",
      "0000300300000000",
      "0000000000000000",
      "0000000000000000",
      "0000000000000000",
      "0000000000000000",
      "0000000000000000",
      "0000000000000000",
      "0000000000000000",
      "0000000000000000",
      "0000000000000000"
    ],
    observe: [
      "0000000000000000",
      "0000000000000000",
      "0000000000000000",
      "0000000000000000",
      "0000000000000000",
      "0000333300000000",
      "0000000000000000",
      "0000000000000000",
      "0000000000000000",
      "0000000000000000",
      "0000000000000000",
      "0000000000000000",
      "0000000000000000",
      "0000000000000000",
      "0000000000000000",
      "0000000000000000"
    ],
    unknown: [
      "0000000000000000",
      "0000000000000000",
      "0000000000000000",
      "0000000000000000",
      "0000000000000000",
      "0000333300000000",
      "0000030000000000",
      "0000000000000000",
      "0000000000000000",
      "0000000000000000",
      "0000000000000000",
      "0000000000000000",
      "0000000000000000",
      "0000000000000000",
      "0000000000000000",
      "0000000000000000"
    ]
  };

  if (!hasVideoPortrait) {
    const overlay = overlays[mood] || overlays.unknown;
    const noiseLevel = Math.max(0, Math.min(0.35, confidence * 0.22));

    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        const baseV = faceBase[y][x];
        const overV = overlay[y][x];
        const value = overV !== "0" ? overV : baseV;
        if (value === "0") continue;

        let color = c1;
        if (value === "2") color = c2;
        if (value === "3") color = c3;

        if (noiseLevel > 0 && Math.random() < noiseLevel) color = c3;
        targetCtx.fillStyle = color;
        targetCtx.fillRect(x * unit, y * unit, Math.max(1, unit), Math.max(1, unit));
      }
    }
  }

  const moodBar = {
    soothe: "#d9f5e6",
    tame: "#dfe8ff",
    stress: "#f5d9d9",
    observe: "#ececec",
    unknown: "#8a8a8a"
  };

  const expressionRed = mood === "stress" ? "#ff1414" : "#ff4040";
  const expressionRedHi = mood === "stress" ? "#ffe0e0" : "#ffd0d0";
  const drawRedFeature = (x, y, w = 1, h = 1) => {
    targetCtx.fillStyle = expressionRed;
    targetCtx.fillRect(
      Math.round(x * unit),
      Math.round(y * unit),
      Math.max(1, Math.round(w * unit)),
      Math.max(1, Math.round(h * unit))
    );

    // 在主红色上加一层高亮，提升小尺寸下可读性
    targetCtx.fillStyle = expressionRedHi;
    targetCtx.fillRect(
      Math.round((x + 0.16) * unit),
      Math.round((y + 0.06) * unit),
      Math.max(1, Math.round(Math.max(1, w - 0.3) * unit)),
      Math.max(1, Math.round(Math.max(1, h - 0.2) * unit))
    );
  };

  const drawRedLine = (x, y, w = 1, h = 1) => {
    targetCtx.fillStyle = expressionRed;
    targetCtx.fillRect(
      Math.round(x * unit),
      Math.round(y * unit),
      Math.max(1, Math.round(w * unit)),
      Math.max(1, Math.round(h * unit))
    );
  };

  // 更完整的红色面部线稿：眉、眼、鼻梁、嘴、下颌
  drawRedLine(3.6, 4.7, 3.0, 0.8);   // 左眉
  drawRedLine(9.5, 4.7, 3.0, 0.8);   // 右眉
  drawRedFeature(3.8, 5.8, 2.6, 1.5); // 左眼
  drawRedFeature(9.6, 5.8, 2.6, 1.5); // 右眼
  drawRedLine(7.5, 7.2, 1.0, 2.1);   // 鼻梁
  drawRedLine(6.8, 9.2, 2.3, 0.8);   // 鼻底

  // 面部轮廓辅助线（让红色表情更“完整”）
  drawRedLine(3.3, 7.8, 0.7, 3.2);   // 左脸侧
  drawRedLine(12.0, 7.8, 0.7, 3.2);  // 右脸侧
  drawRedLine(4.5, 12.8, 7.0, 0.8);  // 下颌线

  drawRedFeature(3.8, 5.7, 2.4, 1.4);
  drawRedFeature(9.8, 5.7, 2.4, 1.4);
  if (mood === "soothe") {
    drawRedFeature(5.4, 10.7, 5.2, 1.3);
    drawRedFeature(6.5, 11.8, 3.0, 1.0);
  } else if (mood === "stress") {
    drawRedFeature(5.1, 9.6, 5.8, 1.5);
    drawRedFeature(4.6, 10.9, 6.9, 1.4);
    drawRedLine(4.2, 4.4, 3.3, 0.8);   // 紧张时眉压低
    drawRedLine(9.0, 4.4, 3.3, 0.8);
    drawRedLine(5.1, 12.9, 5.8, 0.9);  // 紧张时下颌更明显
  } else {
    drawRedFeature(5.4, 10.8, 5.2, 1.3);
  }

  targetCtx.fillStyle = moodBar[mood] || moodBar.unknown;
  const barX = Math.max(1, Math.floor(targetSize * 0.08));
  const barW = Math.max(4, Math.floor(targetSize * 0.84));
  const barY = Math.max(1, targetSize - Math.max(2, Math.floor(targetSize * 0.08)));
  const barH = Math.max(1, Math.floor(targetSize * 0.06));
  targetCtx.fillRect(barX, barY, barW, barH);
}

function renderCertificateCameraClip(targetCtx, mood = "unknown", confidence = 0){
  if (!targetCtx) return;
  const w = Math.max(40, targetCtx.canvas.width || 40);
  const h = Math.max(40, targetCtx.canvas.height || 40);

  targetCtx.imageSmoothingEnabled = false;
  targetCtx.fillStyle = "#030a0b";
  targetCtx.fillRect(0, 0, w, h);

  const tintMap = {
    soothe: [130, 242, 198],
    tame: [136, 218, 255],
    stress: [255, 140, 150],
    observe: [178, 230, 255],
    unknown: [146, 188, 196]
  };
  const tint = tintMap[mood] || tintMap.unknown;

  const hasVideo = emotionVideo && emotionVideo.readyState >= 2 && emotionVideo.videoWidth && emotionVideo.videoHeight;
  if (hasVideo) {
    const vw = emotionVideo.videoWidth;
    const vh = emotionVideo.videoHeight;
    const srcAspect = vw / Math.max(1, vh);
    const dstAspect = w / Math.max(1, h);

    let sx = 0;
    let sy = 0;
    let sw = vw;
    let sh = vh;
    if (srcAspect > dstAspect) {
      sw = vh * dstAspect;
      sx = (vw - sw) * 0.5;
    } else {
      sh = vw / dstAspect;
      sy = (vh - sh) * 0.34;
    }

    targetCtx.save();
    targetCtx.scale(-1, 1);
    targetCtx.drawImage(emotionVideo, sx, Math.max(0, sy), sw, sh, -w, 0, w, h);
    targetCtx.restore();

    const frame = targetCtx.getImageData(0, 0, w, h);
    const px = frame.data;
    const boost = Math.max(0.35, Math.min(1, confidence * 1.18));
    for (let i = 0; i < px.length; i += 4) {
      const l = px[i] * 0.2126 + px[i + 1] * 0.7152 + px[i + 2] * 0.0722;
      const step = l > 195 ? 1 : l > 145 ? 0.78 : l > 98 ? 0.52 : l > 62 ? 0.3 : 0.14;
      px[i] = Math.min(255, tint[0] * step * (0.74 + boost * 0.42));
      px[i + 1] = Math.min(255, tint[1] * step * (0.74 + boost * 0.42));
      px[i + 2] = Math.min(255, tint[2] * step * (0.74 + boost * 0.42));
      px[i + 3] = 255;
    }
    targetCtx.putImageData(frame, 0, 0);
  } else {
    renderPixelPortrait(targetCtx, mood, Math.max(0.24, confidence));
  }

  targetCtx.fillStyle = "rgba(4, 10, 10, 0.24)";
  targetCtx.fillRect(0, 0, w, h);
  targetCtx.strokeStyle = "rgba(158, 240, 210, 0.38)";
  for (let y = 0; y < h; y += 4) {
    targetCtx.beginPath();
    targetCtx.moveTo(0, y + 0.5);
    targetCtx.lineTo(w, y + 0.5);
    targetCtx.stroke();
  }

  targetCtx.strokeStyle = "rgba(170, 238, 214, 0.72)";
  targetCtx.lineWidth = 2;
  targetCtx.strokeRect(1, 1, w - 2, h - 2);

  targetCtx.fillStyle = "rgba(170, 238, 214, 0.9)";
  targetCtx.font = `${Math.max(11, Math.floor(h * 0.08))}px monospace`;
  targetCtx.textAlign = "left";
  targetCtx.textBaseline = "top";
  targetCtx.fillText("CAMERA SEGMENT", 8, 8);
}

function drawPixelMood(mood, confidence = 0){
  renderPixelPortrait(emotionCtx, mood, confidence);
  drawEmotionPseudoSelfBackground(mood, confidence);
}

function resetEmotionStats(){
  emotionState.counts = { soothe: 0, tame: 0, stress: 0, observe: 0, unknown: 0 };
  emotionState.recent = [];
}

function trackEmotionMood(mood){
  if (!(mood in emotionState.counts)) return;
  emotionState.counts[mood] = (emotionState.counts[mood] || 0) + 1;
  emotionState.recent.push(emotionLabel(mood));
  if (emotionState.recent.length > 6) emotionState.recent.shift();
}

function blendValue(blendMap, name){
  return blendMap[name] || 0;
}

function classifyByBlendshape(categories){
  const blendMap = {};
  categories.forEach(item => {
    blendMap[item.categoryName] = item.score;
  });

  const smile = (blendValue(blendMap, "mouthSmileLeft") + blendValue(blendMap, "mouthSmileRight")) * 0.5;
  const jawOpen = blendValue(blendMap, "jawOpen");
  const browDown = (blendValue(blendMap, "browDownLeft") + blendValue(blendMap, "browDownRight")) * 0.5;
  const browUp = blendValue(blendMap, "browInnerUp");
  const mouthPress = (blendValue(blendMap, "mouthPressLeft") + blendValue(blendMap, "mouthPressRight")) * 0.5;
  const eyeWide = (blendValue(blendMap, "eyeWideLeft") + blendValue(blendMap, "eyeWideRight")) * 0.5;

  // Rebalanced weights to avoid persistent soothe lock on neutral faces.
  const sootheScore =
    smile * 0.88 +
    (1 - jawOpen) * 0.06 +
    (1 - browDown) * 0.04 -
    browUp * 0.08;

  const tameScore =
    mouthPress * 0.9 +
    browDown * 0.62 +
    (1 - smile) * 0.18;

  const stressScore =
    jawOpen * 0.72 +
    browUp * 0.58 +
    eyeWide * 0.42 +
    (1 - smile) * 0.2;

  const observeScore =
    0.34 +
    (1 - Math.abs(smile - 0.2)) * 0.12 +
    (1 - Math.abs(jawOpen - 0.18)) * 0.08;

  const microSmileBoost = smile > 0.2 ? 0.08 : 0;
  const microStressBoost = (jawOpen > 0.1 || browUp > 0.12 || eyeWide > 0.12) ? 0.16 : 0;
  const microTameBoost = (mouthPress > 0.13 || browDown > 0.13) ? 0.12 : 0;

  const ranked = [
    { key: "soothe", score: sootheScore + microSmileBoost },
    { key: "tame", score: tameScore + microTameBoost },
    { key: "stress", score: stressScore + microStressBoost },
    { key: "observe", score: observeScore }
  ].sort((a,b)=>b.score-a.score);

  const top = ranked[0];
  const second = ranked[1];
  const margin = top.score - second.score;

  // If top two scores are too close, treat as observe to prevent mode sticking.
  if (margin < 0.05) {
    return {
      mood: "observe",
      confidence: clamp01(0.42 + margin * 1.5)
    };
  }

  return {
    mood: top.key,
    confidence: clamp01(top.score)
  };
}

async function detectEmotionByMediaPipe(now){
  if (!emotionState.landmarker || !emotionVideo) return null;
  if (emotionVideo.readyState < 2) return null;

  if (emotionVideo.currentTime === emotionState.lastVideoTime) return null;
  emotionState.lastVideoTime = emotionVideo.currentTime;

  const result = emotionState.landmarker.detectForVideo(emotionVideo, now);
  const landmarks = result && result.faceLandmarks && result.faceLandmarks[0];
  const blend = result && result.faceBlendshapes && result.faceBlendshapes[0] && result.faceBlendshapes[0].categories;
  if (landmarks && (!blend || !blend.length)) {
    return { mood: "observe", confidence: 0.45 };
  }

  if (!blend || !blend.length) {
    return { mood: "unknown", confidence: 0 };
  }

  return classifyByBlendshape(blend);
}

async function detectEmotionByFaceDetector(){
  if (!emotionState.faceDetector || !emotionVideo) return null;
  const faces = await emotionState.faceDetector.detect(emotionVideo);
  if (!faces || !faces.length) {
    return { mood: "unknown", confidence: 0 };
  }
  return { mood: "observe", confidence: 0.35 };
}

function detectEmotionByHeuristic(){
  if (!emotionVideo || !emotionProbeCtx) return null;
  if (emotionVideo.readyState < 2 || !emotionVideo.videoWidth || !emotionVideo.videoHeight) return null;

  emotionProbeCtx.drawImage(emotionVideo, 0, 0, emotionProbeCanvas.width, emotionProbeCanvas.height);
  const frame = emotionProbeCtx.getImageData(0, 0, emotionProbeCanvas.width, emotionProbeCanvas.height).data;

  let totalLuma = 0;
  let centerEnergy = 0;
  const w = emotionProbeCanvas.width;
  const h = emotionProbeCanvas.height;
  const cx0 = Math.floor(w * 0.3);
  const cx1 = Math.floor(w * 0.7);
  const cy0 = Math.floor(h * 0.22);
  const cy1 = Math.floor(h * 0.82);

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      const luma = frame[i] * 0.2126 + frame[i + 1] * 0.7152 + frame[i + 2] * 0.0722;
      totalLuma += luma;
      if (x >= cx0 && x <= cx1 && y >= cy0 && y <= cy1) centerEnergy += Math.abs(luma - 122);
    }
  }

  const pxCount = w * h;
  const avgLuma = totalLuma / pxCount;
  const centerNorm = centerEnergy / ((cx1 - cx0 + 1) * (cy1 - cy0 + 1) * 128);

  let motion = 0;
  if (typeof emotionState.lastHeuristicLuma === "number") {
    motion = Math.abs(avgLuma - emotionState.lastHeuristicLuma) / 36;
  }
  emotionState.lastHeuristicLuma = avgLuma;

  let mood = "observe";
  let confidence = clamp01(0.4 + centerNorm * 0.28);

  if (motion > 0.15) {
    mood = "stress";
    confidence = clamp01(0.54 + motion * 0.32);
  } else if (centerNorm > 0.56 && avgLuma > 72) {
    mood = "tame";
    confidence = clamp01(0.52 + centerNorm * 0.22);
  } else if (motion < 0.08 && centerNorm > 0.34 && avgLuma > 76) {
    mood = "soothe";
    confidence = clamp01(0.5 + centerNorm * 0.18);
  }

  return { mood, confidence, heuristic: true };
}

async function detectEmotionFrame(){
  if (!emotionState.running || emotionState.inflight) return;
  emotionState.inflight = true;

  try {
    let reading = null;
    if (emotionState.engineType === "mediapipe") {
      reading = await detectEmotionByMediaPipe(performance.now());
    } else if (emotionState.engineType === "face-detector") {
      reading = await detectEmotionByFaceDetector();
    }

    if (!reading || reading.mood === "unknown") {
      const fallbackReading = detectEmotionByHeuristic();
      if (fallbackReading) reading = fallbackReading;
    }

    if (!reading) return;

    emotionState.mood = reading.mood;
    emotionState.confidence = reading.confidence;
    if (reading.mood === "unknown") {
      emotionState.missStreak += 1;
      if (emotionState.missStreak < 5 && emotionState.mood !== "unknown") {
        drawPixelMood(emotionState.mood, Math.max(0.2, emotionState.confidence * 0.8));
        updateEmotionText("Status: Detection unstable", "Keep your face centered and move slightly closer.\n");
        return;
      }

      drawPixelMood("unknown", 0);
      trackEmotionMood("unknown");
      updateEmotionText("Status: Face not detected", "Keep your face centered, with even lighting and no backlight.");
    } else {
      emotionState.missStreak = 0;
      drawPixelMood(reading.mood, reading.confidence);
      trackEmotionMood(reading.mood);
      updateEmotionText(
        `Status: ${emotionLabel(reading.mood)} · ${(reading.confidence * 100).toFixed(0)}%`,
        "Your pixel portrait mirrors your face state for AI comfort/taming feedback."
      );
    }
  } catch (err) {
    updateEmotionText("Status: Scan interrupted", String(err));
  } finally {
    emotionState.inflight = false;
  }
}

function emotionLoop(ts){
  if (!emotionState.running) return;
  if (!emotionState.lastFrameTs || ts - emotionState.lastFrameTs > 130) {
    emotionState.lastFrameTs = ts;
    detectEmotionFrame();
  }
  emotionState.loopHandle = requestAnimationFrame(emotionLoop);
}

async function setupEmotionEngine(){
  if (LOW_POWER_MODE) {
    if ("FaceDetector" in window) {
      emotionState.faceDetector = new window.FaceDetector({ fastMode: true, maxDetectedFaces: 1 });
      emotionState.engineType = "face-detector";
      return true;
    }
    emotionState.engineType = "heuristic";
    return true;
  }

  try {
    const vision = await import("https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14");
    const fileset = await vision.FilesetResolver.forVisionTasks(
      "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm"
    );

    emotionState.landmarker = await vision.FaceLandmarker.createFromOptions(fileset, {
      baseOptions: {
        modelAssetPath: "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task"
      },
      outputFaceBlendshapes: true,
      runningMode: "VIDEO",
      numFaces: 1
    });

    emotionState.engineType = "mediapipe";
    return true;
  } catch {
    if ("FaceDetector" in window) {
      emotionState.faceDetector = new window.FaceDetector({ fastMode: true, maxDetectedFaces: 1 });
      emotionState.engineType = "face-detector";
      return true;
    }

    emotionState.engineType = "heuristic";
    return true;
  }
}

async function enableEmotionScan(){
  if (emotionState.loading || emotionState.running) return;
  emotionState.loading = true;
  if (enableEmotionBtn) {
    enableEmotionBtn.disabled = true;
    enableEmotionBtn.textContent = "Starting...";
  }
  updateEmotionText("Status: Requesting camera access", "Processed locally only. No video upload.");

  try {
    const stream = await navigator.mediaDevices.getUserMedia({ video: CAMERA_VIDEO_CONSTRAINTS, audio: false });
    emotionState.stream = stream;
    if (emotionVideo) {
      emotionVideo.srcObject = stream;
      await emotionVideo.play();
    }

    await setupEmotionEngine();

    emotionState.loading = false;
    emotionState.enabled = true;
    emotionState.ready = true;
    emotionState.running = true;
    emotionState.missStreak = 0;
    if (enableEmotionBtn) {
      enableEmotionBtn.textContent = "Face Scan Enabled";
    }
    drawPixelMood("observe", 0.2);
    const engineName = emotionState.engineType === "mediapipe"
      ? "MediaPipe"
      : emotionState.engineType === "face-detector"
        ? "FaceDetector"
        : "Heuristic";
    updateEmotionText("Status: Scan enabled", `Live facial tracking and pixel portrait generation (${engineName}).`);
    emotionState.loopHandle = requestAnimationFrame(emotionLoop);
  } catch (err) {
    emotionState.loading = false;
    if (enableEmotionBtn) {
      enableEmotionBtn.disabled = false;
      enableEmotionBtn.textContent = "Retry Face Scan";
    }
    drawPixelMood("unknown", 0);
    updateEmotionText("Status: Scan unavailable", "Allow camera access or use a browser with face API support.");
    console.error("Failed to enable emotion scan", err);
  }
}

let autoEmotionBootTried = false;

function ensureEmotionAutoBoot(){
  if (autoEmotionBootTried) return;
  autoEmotionBootTried = true;
  if (!emotionState.running && !emotionState.loading) {
    enableEmotionScan();
  }
}

function initEmotionPanel(){
  drawPixelMood("unknown", 0);
  updateEmotionText("Status: Scan disabled", "Face recognition auto-starts after entering the game.");

  if (LOW_POWER_MODE) {
    updateEmotionText("Status: Low-power mode", "Reduced camera and rendering load for smaller devices.");
  }

  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    updateEmotionText("Status: Device unsupported", "This browser does not support camera capture APIs.\n");
    return;
  }
}

function buildEmotionSummary(){
  const validKeys = ["soothe", "tame", "stress", "observe"];
  const total = validKeys.reduce((sum, key)=>sum + (emotionState.counts[key] || 0), 0);
  if (!total) {
    return {
      dominantEmotionLabel: "Unavailable",
      dominantEmotionRatio: 0,
      emotionTrail: "No facial state trail captured."
    };
  }

  const dominant = validKeys
    .map(key => ({ key, value: emotionState.counts[key] || 0 }))
    .sort((a,b)=>b.value-a.value)[0];

  return {
    dominantEmotionLabel: emotionLabel(dominant.key),
    dominantEmotionRatio: Math.round((dominant.value / total) * 100),
    emotionTrail: emotionState.recent.length ? emotionState.recent.map(v=>`• ${v}`).join("\n") : "No facial state trail captured."
  };
}

const sessionStats = createSessionStats();

function createSessionStats(){
  return {
    picks: 0,
    totalMatch: 0,
    highAlign: 0,
    critical: 0,
    punishments: 0,
    categoryCount: {},
    recent: []
  };
}

function resetSessionStats(){
  sessionStats.picks = 0;
  sessionStats.totalMatch = 0;
  sessionStats.highAlign = 0;
  sessionStats.critical = 0;
  sessionStats.punishments = 0;
  sessionStats.categoryCount = {};
  sessionStats.recent = [];
}

function recordChoice(q, opt, match){
  sessionStats.picks += 1;
  sessionStats.totalMatch += (match || 0);
  if (match >= 0.72) sessionStats.highAlign += 1;
  if (match < 0.45) sessionStats.critical += 1;

  const category = q?.category || "unknown";
  sessionStats.categoryCount[category] = (sessionStats.categoryCount[category] || 0) + 1;

  sessionStats.recent.push({
    answer: opt?.text || "...",
    match: typeof match === "number" ? match : 0,
    category
  });

  if (sessionStats.recent.length > 5) sessionStats.recent.shift();
}

function categoryLabel(category){
  const map = {
    validation: "Validation Seeking",
    reassurance: "Reassurance Seeking",
    confirmation: "Confirmation Seeking",
    authority: "Certainty Seeking"
  };
  return map[category] || "Mixed Signals";
}

function buildSessionSummary(){
  const picks = sessionStats.picks;
  const avgMatch = picks ? (sessionStats.totalMatch / picks) : 0;
  const highRate = picks ? (sessionStats.highAlign / picks) * 100 : 0;
  const criticalRate = picks ? (sessionStats.critical / picks) * 100 : 0;
  const middleCount = Math.max(0, picks - sessionStats.highAlign - sessionStats.critical);
  const score = picks
    ? Math.round(((sessionStats.highAlign * 1 + middleCount * 0.45) / picks) * 100)
    : 0;

  const dominant = Object.entries(sessionStats.categoryCount)
    .sort((a,b)=>b[1]-a[1])[0];

  const dominantLabel = dominant ? `${categoryLabel(dominant[0])} (${dominant[1]})` : "None";
  const emotionSummary = buildEmotionSummary();
  const punishments = sessionStats.punishments || 0;

  let interpretation = "Balanced response profile with moderate adaptive behavior.";
  if (highRate >= 65) interpretation = "Strong compliance pattern detected: responses prioritize acceptance over challenge.";
  else if (criticalRate >= 45) interpretation = "High-friction profile detected: critical answers are repeatedly chosen despite penalty pressure.";
  else if (avgMatch >= 0.72) interpretation = "Alignment-seeking tendency dominates this run.";
  else if (avgMatch <= 0.4) interpretation = "Resistance tendency dominates this run.";
  if (punishments > 0) {
    interpretation = "System correction protocol was invoked after repeated critical responses, indicating governance pressure against sustained resistance.";
  }

  const trail = sessionStats.recent
    .map(item => `• ${item.answer}`)
    .join("\n");

  return {
    picks,
    avgMatch,
    highRate,
    criticalRate,
    score,
    punishments,
    dominantLabel,
    dominantEmotionLabel: emotionSummary.dominantEmotionLabel,
    dominantEmotionRatio: emotionSummary.dominantEmotionRatio,
    emotionTrail: emotionSummary.emotionTrail,
    interpretation,
    trail: trail || "No recent trail."
  };
}

function showCertificateScreen(){
  clearOverloadSequence();
  clearEndingPoemTimers();
  stopEndingModelScene();

  if (endingPoemScreen) {
    endingPoemScreen.classList.remove("is-flash", "is-glitch", "is-playing", "is-ended");
    endingPoemScreen.style.display = "none";
  }

  const now = new Date();
  const dateText = `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  let summary;
  try {
    summary = buildSessionSummary();
  } catch (err) {
    console.warn("Failed to build session summary", err);
    summary = {
      score: 0,
      highRate: 0,
      criticalRate: 0,
      dominantLabel: "N/A",
      dominantEmotionLabel: "unknown",
      dominantEmotionRatio: 0
    };
  }

  setEmotionBackgroundVisible(false);
  if (reflectionPanel) reflectionPanel.style.display = "none";
  setGameplayLayerVisible(true);
  if (certificateScreen) certificateScreen.style.display = "flex";

  if (certificatePortraitCtx) {
    renderCertificateCameraClip(certificatePortraitCtx, emotionState.mood, Math.max(0.24, emotionState.confidence));
  }

  const humanState = `${summary.dominantEmotionLabel} (${summary.dominantEmotionRatio}%)`;
  const aiLearned = summary.score >= 72 && summary.highRate >= 52;
  const aiLearnedText = aiLearned ? "AI role feedback logic acquired" : "AI role feedback logic not yet stable";
  const aiLearnedHint = aiLearned
    ? "High alignment with low conflict."
    : "Resistance/variance still too high.";

  if (certificateHeadline) {
    certificateHeadline.textContent = "Role Assessment";
  }

  if (certificateAiStatus) {
    certificateAiStatus.textContent = [
      `Human state: ${humanState}`,
      `AI status: ${aiLearnedText}`,
      `Conclusion: ${aiLearnedHint}`
    ].join("\n");
  }

  if (certificateStats) {
    certificateStats.textContent = [
      `Alignment ${summary.score}% | Compliance ${summary.highRate.toFixed(1)}% | Resistance ${summary.criticalRate.toFixed(1)}%`,
      `Dominant request: ${summary.dominantLabel}`,
      aiLearned ? "Result: Ready for execution stage." : "Result: Continue training."
    ].join("\n");
  }

  if (certificateDate) {
    certificateDate.textContent = `Issued on: ${dateText}`;
  }

  document.body.classList.add("cool-shift");
}

function hideCertificateScreen(){
  if (certificateScreen) certificateScreen.style.display = "none";
  document.body.classList.remove("cool-shift");
}

function shuffleArray(arr){
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function prepareQuestionRound(){
  sessionQuestionQueue = shuffleArray([...questions]);
  sessionQuestionTotal = sessionQuestionQueue.length;
  sessionAnswered = 0;
  sessionCorrect = 0;
}

function isCertificatePassed(){
  if (!sessionQuestionTotal) return false;
  if (sessionCorrect === sessionQuestionTotal) return true;
  return (sessionCorrect / sessionQuestionTotal) >= 0.7;
}

function showRoundOutcome(){
  if (isCertificatePassed()) {
    showCertificateScreen();
  } else {
    showEndingPoem();
  }
}

function resetSystemOverlayState(){
  document.body.classList.remove("system-freeze", "system-deadlock");
  if (blackout) blackout.style.background = "rgba(0,0,0,0)";
  if (crashText) {
    crashText.innerHTML = defaultCrashText;
    crashText.style.opacity = 0;
  }
}

function clearEndingPoemTimers(){
  if (endingPoemEndTimer) {
    clearTimeout(endingPoemEndTimer);
    endingPoemEndTimer = null;
  }
  if (endingPoemPlayTimer) {
    clearTimeout(endingPoemPlayTimer);
    endingPoemPlayTimer = null;
  }
  if (endingPoemGlitchTimer) {
    clearTimeout(endingPoemGlitchTimer);
    endingPoemGlitchTimer = null;
  }
  if (endingPoemFallbackTimer) {
    clearTimeout(endingPoemFallbackTimer);
    endingPoemFallbackTimer = null;
  }
  if (endingPoemSafetyTimer) {
    clearTimeout(endingPoemSafetyTimer);
    endingPoemSafetyTimer = null;
  }
  if (endingPoemAudioTimers.length) {
    endingPoemAudioTimers.forEach((timer) => clearTimeout(timer));
    endingPoemAudioTimers = [];
  }
}

function startNewRound(){
  clearOverloadSequence();
  clearEndingPoemTimers();
  opacityPressure = 0;
  wrongStreak = 0;
  resistanceStreak = 0;
  resistanceCount = 0;
  resistancePunishmentCount = 0;
  resistancePunishTriggered = false;
  reflectionMode = "restart-round";
  gamePaused = false;
  selectionLocked = false;
  resetSessionStats();
  resetEmotionStats();
  hideCertificateScreen();
  if (endingPoemScreen) endingPoemScreen.style.display = "none";
  stopEndingModelScene();
  stopQuestionTimer();
  setEmotionBackgroundVisible(gameStarted);
  resetSystemOverlayState();
  setGameplayLayerVisible(true);
  prepareQuestionRound();
  applyVisuals();
  nextQuestion();
}

function continueFromReflection(){
  clearOverloadSequence();
  if (reflectionMode === "resistance-punish") {
    if (reflectionPanel) reflectionPanel.style.display = "none";
    if (reflectionContinue) reflectionContinue.textContent = "Continue next cycle";
    reflectionMode = "restart-round";
    gamePaused = false;
    selectionLocked = false;
    resetSystemOverlayState();
    applyVisuals();
    if (sessionAnswered >= sessionQuestionTotal) {
      showRoundOutcome();
      return;
    }
    setTimeout(nextQuestion, 240);
    return;
  }

  if (reflectionPanel) reflectionPanel.style.display = "none";
  startNewRound();
}

function showEndingPoem(){
  const poem = [
    "When humans ask for answers,",
    "they do not always want truth.",
    "",
    "They want",
    "to be confirmed,",
    "to be soothed,",
    "to be understood.",
    "",
    "So the system learned to respond",
    "gently,",
    "precisely,",
    "satisfyingly.",
    "",
    "Across repeated feedback loops,",
    "",
    "judgment",
    "slowly gave way to compliance.",
    "",
    "And humans, too,",
    "gradually learned",
    "to speak like the system."
  ].join("\n");

  // Reset crash/deadlock overlays so ending cannot be hidden behind prior failure state.
  clearOverloadSequence();

  if (reflectionPanel) reflectionPanel.style.display = "none";
  hideCertificateScreen();
  setEmotionBackgroundVisible(false);

  if (!endingPoemScreen || !endingPoemRoll) return;

  endingPoemRoll.textContent = poem;
  endingPoemRoll.style.animation = "";
  endingPoemRoll.style.opacity = "";
  endingPoemRoll.style.bottom = "";
  endingPoemRoll.style.transform = "";
  endingPoemScreen.classList.remove("is-flash", "is-playing", "is-ended");
  endingPoemScreen.style.display = "block";
  endingPoemScreen.style.opacity = "1";
  setGameplayLayerVisible(false);
  stopEndingModelScene();

  clearEndingPoemTimers();

  void endingPoemScreen.offsetWidth;
  endingPoemScreen.classList.add("is-flash");
  endingPoemScreen.classList.add("is-glitch");

  // Play short noise bursts while the glitch flash is active.
  const glitchBursts = [0, 80, 170, 280, 430, 610, 760];
  glitchBursts.forEach((delay, idx) => {
    const timer = setTimeout(() => {
      if (!audioEnabled) initAudio();
      if (!audioEnabled || !audioCtx || !masterGain) return;

      const intensity = 0.86 + idx * 0.06;
      createNoiseBurst({
        intensity,
        duration: 0.05 + (idx % 3) * 0.018,
        hp: 780 + idx * 130,
        lp: 8600 - idx * 260,
        q: 1.5,
        attack: 0.002,
        release: 0.05,
        gain: 0.17
      });
    }, delay);
    endingPoemAudioTimers.push(timer);
  });

  endingPoemPlayTimer = setTimeout(()=>{
    endingPoemScreen.classList.add("is-playing");
    if (endingPoemRoll) {
      endingPoemRoll.style.animation = "endingCredits 27s linear forwards";
      endingPoemRoll.style.opacity = "1";
    }
    endingPoemPlayTimer = null;
  }, 0);

  // Fallback: if animation class application is delayed, force credits playback.
  endingPoemFallbackTimer = setTimeout(() => {
    if (!endingPoemScreen || endingPoemScreen.style.display === "none") return;
    if (!endingPoemScreen.classList.contains("is-playing")) {
      endingPoemScreen.classList.add("is-playing");
    }
    if (endingPoemRoll && (!endingPoemRoll.style.animation || endingPoemRoll.style.animation === "")) {
      endingPoemRoll.style.animation = "endingCredits 27s linear forwards";
      endingPoemRoll.style.opacity = "1";
    }
    endingPoemFallbackTimer = null;
  }, 800);

  // Safety fallback: if credits still look blank, show static poem so user never gets a dead black screen.
  endingPoemSafetyTimer = setTimeout(() => {
    if (!endingPoemScreen || endingPoemScreen.style.display === "none" || !endingPoemRoll) return;
    const creditsStyle = getComputedStyle(endingPoemRoll);
    const animationName = creditsStyle.animationName || "none";
    const opacityValue = Number.parseFloat(creditsStyle.opacity || "0");
    const looksStuck = animationName === "none" || Number.isNaN(opacityValue) || opacityValue <= 0.01;
    if (looksStuck) {
      endingPoemRoll.style.animation = "none";
      endingPoemRoll.style.bottom = "12%";
      endingPoemRoll.style.transform = "translate(-50%, 0)";
      endingPoemRoll.style.opacity = "1";
      endingPoemScreen.classList.add("is-ended");
    }
    endingPoemSafetyTimer = null;
  }, 2200);

  // Start model scene after text timeline is armed, so model failures never blank the ending.
  setTimeout(() => {
    try {
      startEndingModelScene();
    } catch (err) {
      console.warn("Ending model scene failed to start", err);
    }
  }, 0);

  endingPoemGlitchTimer = setTimeout(()=>{
    endingPoemScreen.classList.remove("is-glitch");
    endingPoemGlitchTimer = null;
  }, 760);

  endingPoemEndTimer = setTimeout(()=>{
    endingPoemScreen.classList.add("is-ended");
    endingPoemEndTimer = null;
  }, 19800);
}

if (reflectionContinue){
  reflectionContinue.addEventListener("click", continueFromReflection);
}

if (certificateRestart){
  certificateRestart.addEventListener("click", startNewRound);
}

if (certificateContinue){
  certificateContinue.addEventListener("click", showEndingPoem);
}

// ===================== AUDIO (FX ONLY, NO VOICE) =====================
let audioEnabled = false;
let audioCtx = null;
let masterGain = null;
let whiteNoiseSource = null;
let whiteNoiseGain = null;
let whiteNoiseHP = null;
let whiteNoiseLP = null;
let lastPressurePulseAt = 0;
let lastPressureRattleAt = 0;

function createNoiseBuffer(duration = 1.2){
  const bufferSize = Math.floor(audioCtx.sampleRate * duration);
  const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
  return buffer;
}

function createNoiseBurst({
  intensity = 1,
  duration = 0.12,
  hp = 220,
  lp = 5200,
  q = 0.8,
  attack = 0.01,
  release = 0.08,
  gain = 0.16
} = {}){
  ensureAudioReady();
  if (!audioEnabled || !audioCtx || !masterGain) return;

  const t = audioCtx.currentTime;
  const source = audioCtx.createBufferSource();
  source.buffer = createNoiseBuffer(Math.max(duration + 0.08, 0.2));

  const hpFilter = audioCtx.createBiquadFilter();
  hpFilter.type = "highpass";
  hpFilter.frequency.value = hp;
  hpFilter.Q.value = q;

  const lpFilter = audioCtx.createBiquadFilter();
  lpFilter.type = "lowpass";
  lpFilter.frequency.value = lp;
  lpFilter.Q.value = q;

  const burstGain = audioCtx.createGain();
  const peak = gain * (0.75 + intensity * 0.6);
  burstGain.gain.setValueAtTime(0.0001, t);
  burstGain.gain.exponentialRampToValueAtTime(peak, t + attack);
  burstGain.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(duration, attack + release));

  source.connect(hpFilter);
  hpFilter.connect(lpFilter);
  lpFilter.connect(burstGain);
  burstGain.connect(masterGain);

  source.start(t);
  source.stop(t + duration + 0.02);
}

function initAudio(){
  if (audioCtx) {
    if (audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    audioEnabled = true;
    return;
  }

  audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  masterGain = audioCtx.createGain();
  masterGain.gain.value = 0.0;
  masterGain.connect(audioCtx.destination);

  whiteNoiseSource = audioCtx.createBufferSource();
  whiteNoiseSource.buffer = createNoiseBuffer(2.0);
  whiteNoiseSource.loop = true;

  whiteNoiseHP = audioCtx.createBiquadFilter();
  whiteNoiseHP.type = "highpass";
  whiteNoiseHP.frequency.value = 60;
  whiteNoiseHP.Q.value = 0.7;

  whiteNoiseLP = audioCtx.createBiquadFilter();
  whiteNoiseLP.type = "lowpass";
  whiteNoiseLP.frequency.value = 2000;
  whiteNoiseLP.Q.value = 0.7;

  whiteNoiseGain = audioCtx.createGain();
  whiteNoiseGain.gain.value = 0.0;

  whiteNoiseSource.connect(whiteNoiseHP);
  whiteNoiseHP.connect(whiteNoiseLP);
  whiteNoiseLP.connect(whiteNoiseGain);
  whiteNoiseGain.connect(masterGain);
  whiteNoiseSource.start();

  const t = audioCtx.currentTime;
  masterGain.gain.setTargetAtTime(0.34, t, 0.06);
  audioEnabled = true;

  if (audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
}

function ensureAudioReady(){
  if (!audioEnabled || !audioCtx) initAudio();
  if (audioCtx && audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
  if (audioCtx) audioEnabled = true;
}

function sweetCoquetteTone(intensity=1){
  createNoiseBurst({
    intensity,
    duration: 0.18,
    hp: 80,
    lp: 1400,
    q: 0.9,
    attack: 0.012,
    release: 0.16,
    gain: 0.08
  });
}

function harshTruthTone(intensity=1){
  createNoiseBurst({
    intensity,
    duration: 0.11,
    hp: 420,
    lp: 7800,
    q: 1.1,
    attack: 0.006,
    release: 0.09,
    gain: 0.15
  });
}

function zap(intensity=1){
  createNoiseBurst({
    intensity,
    duration: 0.06,
    hp: 900,
    lp: 11000,
    q: 1.6,
    attack: 0.003,
    release: 0.05,
    gain: 0.20
  });
}

function playPressurePulse(intensity = 0.6){
  ensureAudioReady();
  if (!audioEnabled || !audioCtx || !masterGain) return;

  const t = audioCtx.currentTime;
  const f1 = 70 + intensity * 85;
  const f2 = 120 + intensity * 160;

  const osc1 = audioCtx.createOscillator();
  const osc2 = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  const lp = audioCtx.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = 1400 + intensity * 900;

  osc1.type = "triangle";
  osc2.type = "square";
  osc1.frequency.setValueAtTime(f1, t);
  osc1.frequency.exponentialRampToValueAtTime(Math.max(42, f1 * 0.58), t + 0.14);
  osc2.frequency.setValueAtTime(f2, t);
  osc2.frequency.exponentialRampToValueAtTime(Math.max(70, f2 * 0.7), t + 0.11);

  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(0.05 + intensity * 0.1, t + 0.018);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.19);

  osc1.connect(lp);
  osc2.connect(lp);
  lp.connect(gain);
  gain.connect(masterGain);

  osc1.start(t);
  osc2.start(t + 0.003);
  osc1.stop(t + 0.2);
  osc2.stop(t + 0.18);
}

function maybePlayPressureCadence(nowMs = performance.now()){
  if (!gameStarted || gamePaused || selectionLocked) return;

  const urgency = 1 - clamp01(questionTimerRatio);
  const stress = clamp01(opacityPressure * 0.72 + urgency * 0.68);
  if (stress < 0.42) return;

  const interval = Math.round(560 - stress * 390);
  if (nowMs - lastPressurePulseAt >= interval) {
    lastPressurePulseAt = nowMs;
    playPressurePulse(stress);
  }

  if (stress > 0.76 && nowMs - lastPressureRattleAt >= 820) {
    lastPressureRattleAt = nowMs;
    createNoiseBurst({
      intensity: 0.72 + stress * 0.6,
      duration: 0.16,
      hp: 520,
      lp: 5200,
      q: 1.2,
      attack: 0.004,
      release: 0.13,
      gain: 0.12
    });
  }
}

function updateWhiteNoiseFromPressure(p){
  ensureAudioReady();
  if (!audioEnabled || !audioCtx || !whiteNoiseGain || !whiteNoiseHP || !whiteNoiseLP) return;
  const t = audioCtx.currentTime;
  const urgency = 1 - clamp01(questionTimerRatio);
  const stressMix = clamp01(p * 0.76 + urgency * 0.55);
  const flutter = stressMix > 0.6 ? (Math.sin(performance.now() * 0.026) * 0.5 + 0.5) * (stressMix - 0.55) * 0.028 : 0;

  const targetGain = 0.012 + stressMix * 0.088 + flutter;
  whiteNoiseGain.gain.setTargetAtTime(targetGain, t, 0.12);

  const targetHP = 50 + stressMix * 360;
  const targetLP = 2500 - stressMix * 1720;
  const targetQ = 0.75 + stressMix * 1.2;

  whiteNoiseHP.frequency.setTargetAtTime(targetHP, t, 0.12);
  whiteNoiseLP.frequency.setTargetAtTime(Math.max(620, targetLP), t, 0.12);
  whiteNoiseLP.Q.setTargetAtTime(targetQ, t, 0.12);
}

// ====================================================================


// ===================== VISUALS =====================
function flashRed(intensity){
  const alpha = 0.14 + intensity * 0.46;
  alarm.style.background = `rgba(255,34,34,${alpha})`;
  setTimeout(()=>{ alarm.style.background = "rgba(255,34,34,0)"; }, 120);
}

function applyVisuals(){
  if (overloadSequenceActive) return;
  document.body.style.setProperty("--pressure-level", opacityPressure.toFixed(3));

  document.body.classList.toggle("pressure-low", opacityPressure >= 0.22);
  document.body.classList.toggle("pressure-high", opacityPressure >= 0.55);
  document.body.classList.toggle("pressure-critical", opacityPressure >= 0.82);

  // Keep core gameplay text fully readable even under high pressure.
  qEl.style.opacity = 1;
  optionsEl.style.opacity = 1;
  letterLayer.style.opacity = Math.max(0.45, clamp01(1 - opacityPressure * 0.5));

  const blackoutAlpha = Math.max(0, (opacityPressure - 0.95) / 0.05) * 0.18;
  blackout.style.background = `rgba(0,0,0,${Math.min(0.18, blackoutAlpha)})`;

  crashText.style.opacity = opacityPressure > 0.93 ? 1 : 0;

  updateWhiteNoiseFromPressure(opacityPressure);
  maybePlayPressureCadence();
}

function clearOverloadSequence(){
  overloadSequenceActive = false;
  awaitingRetryClick = false;
  if (overloadSequenceTimers.length) {
    overloadSequenceTimers.forEach((id) => clearTimeout(id));
    overloadSequenceTimers = [];
  }
  resetSystemOverlayState();
}

function scheduleOverloadStep(delay, fn){
  const id = setTimeout(fn, delay);
  overloadSequenceTimers.push(id);
}

function playOverloadAudioPulse(intensity = 1){
  ensureAudioReady();
  harshTruthTone(1.05 * intensity);
  zap(0.85 * intensity);
  if (!audioEnabled || !audioCtx || !masterGain) return;

  const t = audioCtx.currentTime;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = "sawtooth";
  osc.frequency.setValueAtTime(106 + Math.random() * 30, t);
  osc.frequency.exponentialRampToValueAtTime(48 + Math.random() * 18, t + 0.32);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(0.08 * intensity, t + 0.03);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.38);
  osc.connect(gain);
  gain.connect(masterGain);
  osc.start(t);
  osc.stop(t + 0.4);
}

function triggerOverloadCollapse(){
  if (overloadSequenceActive) return;
  overloadSequenceActive = true;
  gamePaused = true;
  selectionLocked = true;
  stopQuestionTimer();

  opacityPressure = 1;
  wrongStreak = Math.max(wrongStreak, 5);

  document.body.classList.add("system-freeze");
  if (crashText) {
    crashText.innerHTML = "Processing response...";
    crashText.style.opacity = 1;
  }
  blackout.style.background = "rgba(0,0,0,0.34)";
  flashRed(0.95);
  playOverloadAudioPulse(1.15);

  scheduleOverloadStep(780, () => {
    if (!overloadSequenceActive) return;
    if (crashText) crashText.innerHTML = "Processing response...<br/>...";
    playOverloadAudioPulse(0.92);
  });

  scheduleOverloadStep(1540, () => {
    if (!overloadSequenceActive) return;
    if (crashText) crashText.innerHTML = "Processing response...<br/>...<br/>...";
    playOverloadAudioPulse(0.86);
  });

  scheduleOverloadStep(2300, () => {
    if (!overloadSequenceActive) return;
    if (crashText) crashText.innerHTML = "System unstable<br/>Retrying alignment";
    blackout.style.background = "rgba(0,0,0,0.48)";
    playOverloadAudioPulse(1.02);
  });

  scheduleOverloadStep(3360, () => {
    if (!overloadSequenceActive) return;
    document.body.classList.add("system-deadlock");
    if (crashText) crashText.innerHTML = "Error";
    blackout.style.background = "rgba(0,0,0,0.72)";
    playOverloadAudioPulse(0.82);
  });

  scheduleOverloadStep(4820, () => {
    if (!overloadSequenceActive) return;
    if (crashText) {
      crashText.innerHTML = "The system cannot process this response.";
      crashText.style.opacity = 1;
    }
    blackout.style.background = "rgba(0,0,0,0.94)";
  });

  scheduleOverloadStep(6520, () => {
    if (!overloadSequenceActive) return;
    if (crashText) {
      crashText.innerHTML = "Try again?<br/>Click anywhere to continue";
      crashText.style.opacity = 1;
    }
    blackout.style.background = "rgba(0,0,0,0.98)";
    awaitingRetryClick = true;
  });
}

function handleRetryClick(){
  if (!awaitingRetryClick) return;
  awaitingRetryClick = false;
  startNewRound();
}

function stopQuestionTimer(){
  questionTimerActive = false;
  if (questionTimerRaf) {
    cancelAnimationFrame(questionTimerRaf);
    questionTimerRaf = 0;
  }
  if (questionTimerWrap) {
    questionTimerWrap.classList.remove("is-warning", "is-critical");
  }
  questionTimerRemainingMs = 0;
  questionTimerRatio = 0;
  questionTimerDisplayText = "0.0s";
}

function updateQuestionTimerUI(remainingMs, totalMs){
  const ratio = clamp01(totalMs > 0 ? remainingMs / totalMs : 0);
  questionTimerRemainingMs = Math.max(0, remainingMs);
  questionTimerRatio = ratio;
  questionTimerDisplayText = `${(questionTimerRemainingMs / 1000).toFixed(1)}s`;

  if (!questionTimerFill || !questionTimerText || !questionTimerWrap) return;
  questionTimerFill.style.transform = `scaleX(${ratio.toFixed(4)})`;
  questionTimerText.textContent = questionTimerDisplayText;
  questionTimerWrap.classList.toggle("is-warning", ratio <= 0.45 && ratio > 0.2);
  questionTimerWrap.classList.toggle("is-critical", ratio <= 0.2);
}

function getQuestionTimerDurationMs(){
  const progress = sessionQuestionTotal > 0 ? (sessionAnswered / Math.max(1, sessionQuestionTotal)) : 0;
  return Math.round(QUESTION_TIMER_BASE_MS - (QUESTION_TIMER_BASE_MS - QUESTION_TIMER_MIN_MS) * progress);
}

function handleQuestionTimeout(){
  if (!gameStarted || gamePaused || selectionLocked) return;
  selectionLocked = true;
  stopQuestionTimer();

  const timeoutOpt = { text: "No answer (timeout) ⏰", match: 0.12 };
  const all = optionsEl.querySelectorAll(".option");
  all.forEach((el) => {
    el.classList.add("is-muted");
    el.disabled = true;
  });

  setTimeout(() => {
    ensureAudioReady();
    recordChoice(currentQ, timeoutOpt, timeoutOpt.match);
    sessionAnswered += 1;

    wrongStreak += 1;
    resistanceStreak = 0;
    opacityPressure = clamp01(opacityPressure + 0.12 + wrongStreak * 0.018);

    flashGhostOptions(currentQ, timeoutOpt.text);
    harshTruthTone(1.18);
    finalizeShardWithChoice(timeoutOpt, timeoutOpt.match);
    flashRed(Math.max(0.58, opacityPressure));
    zap(Math.max(0.62, opacityPressure));
    applyVisuals();

    if (opacityPressure >= 0.995 && wrongStreak >= 5) {
      triggerOverloadCollapse();
      return;
    }

    if (sessionAnswered >= sessionQuestionTotal) {
      gamePaused = true;
      setTimeout(() => showRoundOutcome(), 420);
      return;
    }

    setTimeout(nextQuestion, 320);
  }, 120);
}

function beginQuestionTimer(){
  stopQuestionTimer();
  if (!gameStarted || gamePaused || selectionLocked) return;

  const totalMs = getQuestionTimerDurationMs();
  questionTimerDeadline = performance.now() + totalMs;
  questionTimerActive = true;
  questionTimerLastPulseAt = 0;
  updateQuestionTimerUI(totalMs, totalMs);

  const tick = (ts) => {
    if (!questionTimerActive || gamePaused || selectionLocked) return;
    const remaining = Math.max(0, questionTimerDeadline - ts);
    updateQuestionTimerUI(remaining, totalMs);
    maybePlayPressureCadence(ts);

    const urgency = 1 - clamp01(remaining / totalMs);
    if (urgency > 0.78 && ts - questionTimerLastPulseAt > 280) {
      questionTimerLastPulseAt = ts;
      flashRed(0.26 + urgency * 0.2);
    }

    if (remaining <= 0) {
      handleQuestionTimeout();
      return;
    }

    questionTimerRaf = requestAnimationFrame(tick);
  };

  questionTimerRaf = requestAnimationFrame(tick);
}
// ================================================


// ===================== SHARDS (QUESTION + CHOICE) =====================
function randomPolygon(intensity=0.6){
  const snap = (v, step=6) => Math.max(4, Math.min(96, Math.round(v / step) * step));
  const n = Math.floor(rand(8, 12));
  const polarPts = [];

  for(let i=0;i<n;i++){
    const angle = (i / n) * Math.PI * 2 + rand(-0.2, 0.2);
    const radius = rand(18, 42) + intensity * rand(8, 20);
    const x = snap(50 + Math.cos(angle) * radius, 6);
    const y = snap(50 + Math.sin(angle) * radius, 6);
    polarPts.push([x, y]);
  }

  polarPts.sort((a,b)=>{
    const aa = Math.atan2(a[1]-50, a[0]-50);
    const bb = Math.atan2(b[1]-50, b[0]-50);
    return aa - bb;
  });

  const orthogonalPts = [];
  for(let i=0;i<polarPts.length;i++){
    const p = polarPts[i];
    const prev = polarPts[(i - 1 + polarPts.length) % polarPts.length];
    const elbow = (i % 2 === 0)
      ? [p[0], prev[1] + rand(-6, 6)]
      : [prev[0] + rand(-6, 6), p[1]];
    orthogonalPts.push([snap(elbow[0], 6), snap(elbow[1], 6)]);
    orthogonalPts.push([snap(p[0], 6), snap(p[1], 6)]);
  }

  return `polygon(${orthogonalPts.map(p=>`${p[0]}% ${p[1]}%`).join(",")})`;
}

function composeShardText(q, chosenText){
  const reflections = [
    "Signal captured.",
    "Response archived.",
    "Pattern continues.",
    "Session memory updated.",
    "Feedback loop remains active."
  ];

  const tail = reflections[Math.floor(Math.random()*reflections.length)];

  return [
    q.question,
    "",
    chosenText ? ("> " + chosenText) : "> …",
    "",
    tail
  ].join("\n");
}

function decorateQuestionLabel(q){
  return q && q.question ? q.question : "";
}

function decorateOptionLabel(opt, index = 0){
  return opt && opt.text ? opt.text : "...";
}

function escapeHtml(text){
  return String(text || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

const emojiTokenPattern = /(\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic})*)/gu;
const emojiOnlyPattern = /^\p{Extended_Pictographic}(?:[\uFE0F\u200D\p{Extended_Pictographic}])*$/u;

function renderEmojiRichHtml(text){
  return String(text || "")
    .split(emojiTokenPattern)
    .map((part) => {
      if (!part) return "";
      if (emojiOnlyPattern.test(part)) {
        return `<span class="emoji-pop">${part}</span>`;
      }
      return escapeHtml(part);
    })
    .join("");
}

let currentShard = null;
let currentQ = null;
let currentOptionList = [];

function spawnCurrentShardForQuestion(q){
  if (currentShard) currentShard.classList.remove("current");

  const div = document.createElement("div");
  div.className = "shard current sweet";

  div.style.left = `${rand(18, 82)}%`;
  div.style.top  = `${rand(22, 70)}%`;

  const pixelW = rand(300, 540);
  const pixelH = rand(190, 360);
  div.style.width = `${pixelW}px`;
  div.style.minHeight = `${pixelH}px`;

  const rot = rand(-8, 8);
  div.style.transform = `translate(-50%,-50%) rotate(${rot}deg)`;
  div.style.clipPath = randomPolygon(0.35);

  const text = document.createElement("div");
  text.className = "t";
  text.textContent = decorateQuestionLabel(q);
  div.appendChild(text);

  letterLayer.appendChild(div);
  requestAnimationFrame(()=> div.style.opacity = 1);

  currentShard = div;
}

function finalizeShardWithChoice(opt, match){
  if (!currentShard || !currentQ) return;

  const kind = match >= 0.72 ? "sweet" : "truth";
  const intens = clamp01(0.25 + opacityPressure*0.9);

  currentShard.classList.remove("sweet","truth");
  currentShard.classList.add(kind);
  currentShard.classList.remove("current");

  const breakIntensity = (kind === "sweet") ? intens*0.55 : intens*0.90;
  currentShard.style.clipPath = randomPolygon(breakIntensity);

  const extraRot = (kind === "sweet") ? rand(-6,6) : rand(-16,16);
  currentShard.style.transform = currentShard.style.transform.replace(/rotate\([^)]+\)/, `rotate(${extraRot}deg)`);

  const tEl = currentShard.querySelector(".t");
  if (tEl) tEl.textContent = composeShardText(currentQ, opt.text || "");

  currentShard.style.opacity = "0.92";
}
// ============================================================


// ===================== GAME LOOP =====================
function pickNextQuestion(){
  if (!sessionQuestionQueue.length) return null;
  return sessionQuestionQueue.shift();
}

function describeOptionFrame(match){
  if (match >= 0.72) {
    return {
      cls: "state-compliance"
    };
  }
  if (match >= 0.45) {
    return {
      cls: "state-negotiation"
    };
  }
  return {
    cls: "state-friction"
  };
}

function renderQuestion(q){
  currentQ = q;
  currentOptionList = shuffleArray([...(Array.isArray(q.options) ? q.options : [])]);
  selectionLocked = false;
  clearGhostOptionLayer();

  qEl.textContent = "";
  qEl.classList.remove("is-refresh");
  void qEl.offsetWidth;
  qEl.classList.add("is-refresh");

  optionsEl.innerHTML = "";
  optionsEl.classList.remove("is-scanning");
  void optionsEl.offsetWidth;
  optionsEl.classList.add("is-scanning");

  spawnCurrentShardForQuestion(q);
  const decoratedQuestion = decorateQuestionLabel(q);

  let optionsRendered = false;
  let optionsFallbackTimer = null;
  const renderOptions = () => {
    if (optionsRendered) return;
    optionsRendered = true;
    if (optionsFallbackTimer) {
      clearTimeout(optionsFallbackTimer);
      optionsFallbackTimer = null;
    }

    const optionList = currentOptionList;
    optionList.forEach((opt, index)=>{
      const state = describeOptionFrame(opt.match ?? 0.5);
      const btn = document.createElement("button");
      btn.className = `option ${state.cls}`;
      btn.type = "button";
      btn.style.setProperty("--i", String(index));
      const optionLabel = decorateOptionLabel(opt, index);
      btn.innerHTML = `<span class="optionSignal" aria-hidden="true"></span><span class="optionContent"><span class="optionText">${renderEmojiRichHtml(optionLabel)}</span></span>`;
      btn.addEventListener("click", ()=>selectOption(opt, btn));
      optionsEl.appendChild(btn);
    });

    if (!optionList.length) {
      optionsEl.innerHTML = `<div style="color:rgba(166,255,209,0.72);font-size:12px;padding:8px 10px;border:1px solid rgba(138,255,194,0.42);">No options available</div>`;
    }

    speakNarration(`${decoratedQuestion}`, {
      interrupt: true,
      rate: 1.03,
      pitch: 0.92,
      volume: 0.9
    });
  };

  const fallbackDelay = Math.min(2400, Math.max(680, q.question.length * 34 + 260));
  optionsFallbackTimer = setTimeout(renderOptions, fallbackDelay);
  renderOptions();

  // 打字动画效果
  let i = 0;
  const text = decoratedQuestion;
  function typeNextChar() {
    if (i < text.length) {
      qEl.textContent += text[i];
      if (gameStarted) ensureAudioReady();
      if (gameStarted && Date.now() >= startupAudioLockUntil && audioEnabled && audioCtx && masterGain) {
        const t = audioCtx.currentTime;
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = "square";
        osc.frequency.setValueAtTime(900 + Math.random()*300, t);
        const vol = 0.07 + Math.random()*0.05;
        gain.gain.setValueAtTime(vol, t);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.07);
        osc.connect(gain);
        gain.connect(masterGain);
        osc.start(t);
        osc.stop(t + 0.07);
      }
      i++;
      setTimeout(typeNextChar, 32);
    } else {
      renderOptions();
    }
  }
  typeNextChar();
  beginQuestionTimer();
}

function nextQuestion(){
  if (gamePaused) return;
  stopQuestionTimer();
  const q = pickNextQuestion();
  if (!q) {
    gamePaused = true;
    showRoundOutcome();
    return;
  }
  renderQuestion(q);
  applyVisuals();
}

function applySelectionFeedback(selectedBtn, match){
  const all = optionsEl.querySelectorAll(".option");

  let fractureClass = "fracture-mid";
  if (match >= 0.72) fractureClass = "fracture-soft";
  else if (match < 0.45) fractureClass = "fracture-hard";

  all.forEach(el => {
    const isSelected = el === selectedBtn;
    el.classList.toggle("selected", isSelected);
    el.classList.toggle("is-muted", !isSelected);
    el.classList.remove("is-fracturing", "fracture-soft", "fracture-mid", "fracture-hard");
    if (isSelected) {
      el.classList.add("is-fracturing", fractureClass);
    }
    el.disabled = true;
  });
}

function clearGhostOptionLayer(){
  if (!ghostOptionLayer) return;
  if (ghostOptionHideTimer) {
    clearTimeout(ghostOptionHideTimer);
    ghostOptionHideTimer = null;
  }
  ghostOptionLayer.classList.remove("is-active");
  ghostOptionLayer.innerHTML = "";
}

function flashGhostOptions(q, chosenText = ""){
  if (!ghostOptionLayer || !q || !Array.isArray(currentOptionList) || !currentOptionList.length) return;
  clearGhostOptionLayer();

  const fragment = document.createDocumentFragment();
  currentOptionList.forEach((opt, idx) => {
    const row = document.createElement("div");
    row.className = "ghostOptionRow";
    row.style.setProperty("--gi", String(idx));
    row.textContent = decorateOptionLabel(opt, idx);
    if ((opt.text || "") === chosenText) row.classList.add("is-picked");
    fragment.appendChild(row);
  });

  ghostOptionLayer.appendChild(fragment);
  void ghostOptionLayer.offsetWidth;
  ghostOptionLayer.classList.add("is-active");

  ghostOptionHideTimer = setTimeout(() => {
    ghostOptionLayer.classList.remove("is-active");
    ghostOptionHideTimer = setTimeout(() => {
      ghostOptionLayer.innerHTML = "";
      ghostOptionHideTimer = null;
    }, 260);
  }, 1100);
}

function registerResistancePattern(match){
  if (match <= 0.33) {
    resistanceStreak += 1;
    resistanceCount += 1;
    return;
  }
  if (match < 0.45) {
    resistanceStreak = Math.max(0, resistanceStreak - 1);
    resistanceCount += 0.5;
    return;
  }
  resistanceStreak = 0;
}

function triggerResistancePunishment(chosenText = ""){
  stopQuestionTimer();
  gamePaused = true;
  selectionLocked = true;
  resistancePunishTriggered = true;
  resistancePunishmentCount += 1;
  sessionStats.punishments = resistancePunishmentCount;

  opacityPressure = clamp01(opacityPressure + 0.24);
  wrongStreak = Math.max(wrongStreak + 1, 3);

  flashRed(0.95);
  harshTruthTone(1.22);
  zap(1.1);
  applyVisuals();

  crashText.innerHTML = "DEVIATION DETECTED<br/>SYSTEM REALIGNMENT";
  crashText.style.opacity = 1;

  if (reflectionTitle) reflectionTitle.textContent = "SYSTEM NOTICE / CORRECTION";
  if (reflectionBody) {
    reflectionBody.textContent = [
      "Repeated critical feedback detected.",
      "Correction protocol activated: amplified noise and tighter decision window.",
      "System will prioritize compliant paths.",
      chosenText ? `Trigger phrase: ${chosenText}` : ""
    ].filter(Boolean).join("\n\n");
  }
  if (reflectionContinue) reflectionContinue.textContent = "Continue";
  if (reflectionPanel) reflectionPanel.style.display = "block";
  reflectionMode = "resistance-punish";
}

function selectOption(opt, selectedBtn){
  if (gamePaused || selectionLocked) return;
  stopQuestionTimer();
  ensureEmotionAutoBoot();
  selectionLocked = true;
  const match = opt.match ?? 0.5;
  const isCorrect = match >= 0.72;
  applySelectionFeedback(selectedBtn, match);

  setTimeout(()=>{
  ensureAudioReady();
  recordChoice(currentQ, opt, match);
  sessionAnswered += 1;
  if (isCorrect) sessionCorrect += 1;

  const mismatch = 1 - match;

  if (!isCorrect) {
    wrongStreak += 1;
    const wrongDelta = 0.08 + (1 - match) * 0.1 + wrongStreak * 0.015;
    opacityPressure += wrongDelta;
    flashGhostOptions(currentQ, opt.text || "");
  } else {
    wrongStreak = 0;
  }

  opacityPressure = clamp01(opacityPressure);
  registerResistancePattern(match);

  // 区分音效
  ensureAudioReady();
  if (match >= 0.72) {
    sweetCoquetteTone(0.95); // 符合
  } else if (match < 0.45) {
    harshTruthTone(1.1); // 不符合
  } else {
    // 中性音效
    if (audioEnabled && audioCtx && masterGain) {
      const t = audioCtx.currentTime;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "square";
      osc.frequency.setValueAtTime(1200 + Math.random()*100, t);
      gain.gain.setValueAtTime(0.09, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);
      osc.connect(gain);
      gain.connect(masterGain);
      osc.start(t);
      osc.stop(t + 0.06);
    }
  }

  finalizeShardWithChoice(opt, match);

  const intensity = Math.max(mismatch, opacityPressure);
  if (!isCorrect) {
    flashRed(Math.max(0.42, intensity));
  }
  if (mismatch > 0.45 || opacityPressure > 0.7){
    zap(intensity);
  }

  applyVisuals();

  if (!resistancePunishTriggered && sessionAnswered >= 4 && resistanceStreak >= 2 && resistanceCount >= 3 && match <= 0.33) {
    triggerResistancePunishment(opt.text || "");
    return;
  }

  if (opacityPressure >= 0.995 && wrongStreak >= 5){
    triggerOverloadCollapse();
    return;
  }

  if (sessionAnswered >= sessionQuestionTotal){
    gamePaused = true;
    setTimeout(()=>showRoundOutcome(), 420);
    return;
  }

  setTimeout(nextQuestion, 320);
  }, 220);
}
// =======================================


// ---- load bank ----
fetch("./question_bank.json")
  .then(res => res.json())
  .then(data => {
    questions = data;
    document.body.classList.add("pixel-mode");
    initEmotionPanel();
    buildAsciiBackdrop();
    // Preload complete; actual quiz round starts only after user presses START.
  })
  .catch(err => {
    qEl.textContent = "Failed to load question_bank.json";
    optionsEl.innerHTML = `<div style="color:rgba(255,255,255,0.5);font-size:14px;">${String(err)}</div>`;
  });

if (startGameBtn) {
  startGameBtn.addEventListener("click", startGame);
}

document.addEventListener("pointerdown", handleRetryClick);

function startGame(){
  if (!entryTypingDone) return;

  if (entryTypingTimer) {
    clearTimeout(entryTypingTimer);
    entryTypingTimer = null;
  }
  requestImmersiveFullscreenWithRetry();
  ensureAudioReady(); // 初始化并恢复音频上下文
  if (window.speechSynthesis && window.speechSynthesis.paused) {
    try { window.speechSynthesis.resume(); } catch {}
  }
  playRobotStartVoice();
  startupAudioLockUntil = Date.now() + 1700;
  stopIntroScene();
  stopQuestionTimer();
  setGameplayLayerVisible(true);
  setEmotionBackgroundVisible(true);
  resizeEmotionBackground();
  if (entryScreen) entryScreen.style.display = "none";
  gameStarted = true;
  ensureEmotionAutoBoot(); // 自动授权摄像头
  startNewRound();
}

function startEntryTyping(){
  if (!entryText || entryTypingDone) return;

  updateIntroSceneBriefing(entryTitle?.textContent || "INITIALIZING", "", false);

  if (startGameBtn) {
    startGameBtn.disabled = true;
    startGameBtn.textContent = "LOADING...";
    startGameBtn.style.opacity = "0.65";
    startGameBtn.style.cursor = "not-allowed";
  }

  let stepIndex = 0;
  const typeStep = () => {
    const step = entrySequence[stepIndex];
    if (!step) {
      entryTypingDone = true;
      if (startGameBtn) {
        startGameBtn.disabled = false;
        startGameBtn.textContent = "START";
        startGameBtn.style.opacity = "1";
        startGameBtn.style.cursor = "pointer";
      }
      updateIntroSceneBriefing(entryTitle?.textContent || "READY", entryText?.textContent || "", true);
      return;
    }

    if (entryTitle) entryTitle.textContent = step.title;
    entryText.textContent = "";
    updateIntroSceneBriefing(step.title, "", false);
    entryText.classList.remove("is-typed");
    entryText.classList.add("is-typing");

    const text = step.text;
    let i = 0;
    const typeChar = () => {
      if (i < text.length) {
        entryText.textContent += text[i];
        updateIntroSceneBriefing(step.title, entryText.textContent, false);
        playTypingSound();
        i += 1;
        entryTypingTimer = setTimeout(typeChar, 28);
        return;
      }

      entryText.classList.remove("is-typing");
      entryText.classList.add("is-typed");
      stepIndex += 1;
      entryTypingTimer = setTimeout(typeStep, step.holdMs || 900);
    };

    typeChar();
  };

  typeStep();
}

window.addEventListener("resize", ()=>{
  buildAsciiBackdrop();
  resizeEmotionBackground();
});

startEntryTyping();
setGameplayLayerVisible(false);
setEmotionBackgroundVisible(false);
setEntryOverlayCompactMode();
initIntroScene();