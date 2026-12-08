/**
 * Some station to play ® — PS1 Hardware, Audio, BIOS, Mini-Games & Ruffle SWF Engine
 */

// ==========================================
// 1. WEB AUDIO API: PS1 CHIME & DRIVE SFX
// ==========================================
class PS1Audio {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  init() {
    if (!this.ctx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioContext();
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume();
    }
  }

  playClick(freq = 600, duration = 0.04, type = "triangle", gainVal = 0.25) {
    if (this.muted) return;
    this.init();
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    osc.frequency.exponentialRampToValueAtTime(120, t + duration);

    gain.gain.setValueAtTime(gainVal, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + duration);
  }

  playLidMechanism(opening = true) {
    if (this.muted) return;
    this.init();
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(opening ? 190 : 280, t);
    osc.frequency.exponentialRampToValueAtTime(opening ? 480 : 95, t + 0.14);

    gain.gain.setValueAtTime(0.18, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.16);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(t);
    osc.stop(t + 0.16);
  }

  playDriveSeek() {
    if (this.muted) return;
    this.init();
    const t = this.ctx.currentTime;

    // Spin motor hum
    const motor = this.ctx.createOscillator();
    const motorGain = this.ctx.createGain();
    motor.type = "sine";
    motor.frequency.setValueAtTime(55, t);
    motor.frequency.linearRampToValueAtTime(140, t + 1.1);
    motorGain.gain.setValueAtTime(0.001, t);
    motorGain.gain.linearRampToValueAtTime(0.09, t + 0.4);
    motorGain.gain.linearRampToValueAtTime(0.02, t + 1.6);
    motorGain.gain.exponentialRampToValueAtTime(0.001, t + 2.2);
    motor.connect(motorGain);
    motorGain.connect(this.ctx.destination);
    motor.start(t);
    motor.stop(t + 2.2);

    // Laser sled clicks
    [0.25, 0.34, 0.75, 0.84, 1.35].forEach((offset) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = "square";
      osc.frequency.setValueAtTime(950, t + offset);
      osc.frequency.exponentialRampToValueAtTime(240, t + offset + 0.045);
      g.gain.setValueAtTime(0.08, t + offset);
      g.gain.exponentialRampToValueAtTime(0.001, t + offset + 0.05);
      osc.connect(g);
      g.connect(this.ctx.destination);
      osc.start(t + offset);
      osc.stop(t + offset + 0.05);
    });
  }

  playBootChime(stage = 1) {
    if (this.muted) return;
    this.init();
    const t = this.ctx.currentTime;

    // Warm Stereo Delay
    const delay = this.ctx.createDelay();
    delay.delayTime.value = 0.28;
    const feedback = this.ctx.createGain();
    feedback.gain.value = 0.36;
    delay.connect(feedback);
    feedback.connect(delay);
    delay.connect(this.ctx.destination);

    const playVoice = (freqs, startOffset, dur, vol = 0.085) => {
      freqs.forEach((f) => {
        const osc1 = this.ctx.createOscillator();
        const osc2 = this.ctx.createOscillator();
        const filter = this.ctx.createBiquadFilter();
        const gain = this.ctx.createGain();

        osc1.type = "sawtooth";
        osc2.type = "triangle";
        osc1.frequency.setValueAtTime(f, t + startOffset);
        osc2.frequency.setValueAtTime(f * 1.003, t + startOffset);

        filter.type = "lowpass";
        filter.frequency.setValueAtTime(360, t + startOffset);
        filter.frequency.exponentialRampToValueAtTime(2400, t + startOffset + 0.45);
        filter.frequency.exponentialRampToValueAtTime(900, t + startOffset + dur);

        gain.gain.setValueAtTime(0.001, t + startOffset);
        gain.gain.linearRampToValueAtTime(vol, t + startOffset + 0.22);
        gain.gain.setValueAtTime(vol * 0.85, t + startOffset + dur - 0.6);
        gain.gain.exponentialRampToValueAtTime(0.0008, t + startOffset + dur);

        osc1.connect(filter);
        osc2.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);
        gain.connect(delay);

        osc1.start(t + startOffset);
        osc2.start(t + startOffset);
        osc1.stop(t + startOffset + dur + 0.05);
        osc2.stop(t + startOffset + dur + 0.05);
      });
    };

    if (stage === 1) {
      // Iconic Deep Fifth & Octave Swell
      playVoice([65.41, 130.81, 196.0, 261.63, 392.0], 0.0, 2.7, 0.075);
    } else {
      // Iconic Shimmering Resolve (Fmaj9 / Cmaj9 crystalline chord)
      playVoice([174.61, 261.63, 329.63, 392.0, 523.25, 659.25, 783.99], 0.0, 2.8, 0.065);
    }
  }
}

const sfx = new PS1Audio();

// ==========================================
// 2. BUILT-IN & DYNAMIC SWF DISC LIBRARY
// ==========================================
const BUILTIN_DISCS = [
  {
    id: "ridge",
    type: "builtin",
    title: "RIDGE VELOCITY '95",
    code: "SLUS-00104",
    genre: "Arcade 3D Racer",
    folder: "Built-In Classics",
    accent: "#0070d1",
    grad: "linear-gradient(135deg, #003973 0%, #0070d1 50%, #00c6ff 100%)",
    saveIcon: "🏎️",
    saveBlocks: 2,
    saveDate: "1995/09/09",
  },
  {
    id: "bandicoot",
    type: "builtin",
    title: "POLY BANDICOOT",
    code: "SCUS-94900",
    genre: "3D Jungle Runner",
    folder: "Built-In Classics",
    accent: "#e65100",
    grad: "linear-gradient(135deg, #bf360c 0%, #f57c00 55%, #ffd54f 100%)",
    saveIcon: "🦊",
    saveBlocks: 1,
    saveDate: "1996/08/31",
  },
  {
    id: "wipeout",
    type: "builtin",
    title: "WIPE-OUT VECTOR",
    code: "SCES-00010",
    genre: "Anti-Grav Shooter",
    folder: "Built-In Classics",
    accent: "#6a1b9a",
    grad: "linear-gradient(135deg, #1a0033 0%, #6a1b9a 50%, #00e5ff 100%)",
    saveIcon: "🚀",
    saveBlocks: 1,
    saveDate: "1995/11/21",
  },
  {
    id: "demo",
    type: "builtin",
    title: "DEMO ONE VOL. 1",
    code: "PBPX-95001",
    genre: "Interactive Sampler",
    folder: "Built-In Classics",
    accent: "#2e7d32",
    grad: "linear-gradient(135deg, #1b5e20 0%, #43a047 55%, #a5d6a7 100%)",
    saveIcon: "💿",
    saveBlocks: 1,
    saveDate: "1995/09/29",
  },
];

const SWF_PALETTES = [
  { accent: "#ff3d00", grad: "linear-gradient(135deg, #7f0000 0%, #d50000 50%, #ff8a80 100%)" },
  { accent: "#00b0ff", grad: "linear-gradient(135deg, #002f6c 0%, #0288d1 50%, #80d8ff 100%)" },
  { accent: "#aa00ff", grad: "linear-gradient(135deg, #311b92 0%, #7b1fa2 50%, #ea80fc 100%)" },
  { accent: "#00c853", grad: "linear-gradient(135deg, #004d40 0%, #00897b 50%, #64ffda 100%)" },
  { accent: "#ffab00", grad: "linear-gradient(135deg, #e65100 0%, #ff8f00 50%, #ffe57f 100%)" },
  { accent: "#d81b60", grad: "linear-gradient(135deg, #880e4f 0%, #c2185b 50%, #f48fb1 100%)" },
];

// ==========================================
// 3. CONSOLE HARDWARE & EMULATOR STATE
// ==========================================
const state = {
  power: false,
  lidOpen: false,
  selectedDiscId: null,
  activeFolder: "ALL",
  swfDiscs: [],
  screenMode: "OFF", // OFF | BOOT_1 | BOOT_2 | BIOS | MEMCARD | CDPLAYER | GAME | RUFFLE
  bootTimer1: null,
  bootTimer2: null,
  biosCursor: 0,
  memCardCursor: 0,
  cdTrack: 1,
  cdPlaying: true,
  rufflePlayer: null,
  activeBlobUrl: null,
  keys: {
    up: false,
    down: false,
    left: false,
    right: false,
    cross: false,
    circle: false,
    square: false,
    triangle: false,
    start: false,
    select: false,
    l1: false,
    r1: false,
  },
};

function getAllDiscs() {
  return [...state.swfDiscs, ...BUILTIN_DISCS];
}

function getSelectedDisc() {
  return getAllDiscs().find((d) => d.id === state.selectedDiscId) || null;
}

// ==========================================
// 4. DOM REFERENCES
// ==========================================
const el = {
  consoleUnit: document.getElementById("ps1Console"),
  cdLid: document.getElementById("cdLid"),
  cdSpindle: document.getElementById("cdSpindle"),
  discLabel: document.getElementById("insertedDiscLabel"),
  powerLed: document.getElementById("powerLed"),
  btnPower: document.getElementById("btnPower"),
  btnReset: document.getElementById("btnReset"),
  btnOpen: document.getElementById("btnOpen"),
  btnQuickBoot: document.getElementById("btnQuickBoot"),
  btnMute: document.getElementById("btnMute"),
  btnLoadDir: document.getElementById("btnLoadDir"),
  btnLoadFile: document.getElementById("btnLoadFile"),
  btnClearSwfs: document.getElementById("btnClearSwfs"),
  swfDirInput: document.getElementById("swfDirInput"),
  swfFileInput: document.getElementById("swfFileInput"),
  folderFilterBar: document.getElementById("folderFilterBar"),
  discShelf: document.getElementById("discShelf"),
  discCountBadge: document.getElementById("discCountBadge"),
  discGrid: document.getElementById("discGrid"),
  statusText: document.getElementById("statusText"),
  crtScreen: document.getElementById("crtScreen"),
  crtCanvas: document.getElementById("crtCanvas"),
  ruffleMount: document.getElementById("ruffleMount"),
  ruffleHud: document.getElementById("ruffleHud"),
  ruffleTitleTag: document.getElementById("ruffleTitleTag"),
  btnRuffleMute: document.getElementById("btnRuffleMute"),
  btnRuffleFullscreen: document.getElementById("btnRuffleFullscreen"),
  btnRuffleEject: document.getElementById("btnRuffleEject"),
  crtNoSignal: document.getElementById("crtNoSignal"),
  crtOsd: document.getElementById("crtOsd"),
  controllerUnit: document.getElementById("ps1Controller"),
};

const ctx = el.crtCanvas.getContext("2d");

function showOsd(text) {
  el.crtOsd.textContent = text;
  el.crtOsd.classList.add("visible");
  clearTimeout(el.crtOsd._t);
  el.crtOsd._t = setTimeout(() => el.crtOsd.classList.remove("visible"), 2000);
}

// ==========================================
// 5. SWF DIRECTORY & FILE LOADER
// ==========================================
function formatBytes(bytes) {
  if (!bytes) return "0 KB";
  const kb = bytes / 1024;
  return kb >= 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${Math.round(kb)} KB`;
}

function handleSwfFileList(fileList) {
  const files = Array.from(fileList || []).filter((f) =>
    f.name.toLowerCase().endsWith(".swf")
  );

  if (files.length === 0) {
    showOsd("NO .SWF FILES FOUND IN SELECTION");
    el.statusText.textContent = "No .swf files found in that folder or selection.";
    return;
  }

  sfx.playClick(760, 0.08, "triangle", 0.25);

  const existingKeys = new Set(
    state.swfDiscs.map((d) => `${d.folder}/${d.fileName}_${d.fileSize}`)
  );
  let addedCount = 0;

  files.forEach((file, idx) => {
    const relPath = file.webkitRelativePath || file.name;
    const parts = relPath.split("/");
    const folderName =
      parts.length > 1 ? parts.slice(0, -1).join(" / ") : "Local SWF Files";
    const uniqueKey = `${folderName}/${file.name}_${file.size}`;
    if (existingKeys.has(uniqueKey)) return;
    existingKeys.add(uniqueKey);

    const palette =
      SWF_PALETTES[(state.swfDiscs.length + idx) % SWF_PALETTES.length];
    const cleanTitle = file.name
      .replace(/\.swf$/i, "")
      .replace(/[_-]+/g, " ")
      .toUpperCase();
    const serialNum = String(state.swfDiscs.length + 1).padStart(4, "0");

    state.swfDiscs.push({
      id: `swf_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      type: "swf",
      file,
      fileName: file.name,
      fileSize: file.size,
      relPath,
      folder: folderName,
      title: cleanTitle,
      code: `SWF-${serialNum}`,
      genre: `Flash SWF (${formatBytes(file.size)})`,
      accent: palette.accent,
      grad: palette.grad,
      saveIcon: "⚡",
      saveBlocks: 1,
      saveDate: "2026/12/07",
    });
    addedCount++;
  });

  if (addedCount > 0) {
    const firstNew = state.swfDiscs[state.swfDiscs.length - addedCount];
    state.activeFolder = "ALL";
    el.btnClearSwfs.style.display = "inline-flex";
    renderFolderFilters();
    renderDiscLibrary();

    // Automatically insert the first loaded SWF disc if tray is empty or lid is open
    if (!state.selectedDiscId || state.lidOpen) {
      if (!state.lidOpen) {
        state.lidOpen = true;
      }
      selectDisc(firstNew.id, true);
    }

    const msg = `LOADED ${addedCount} SWF DISC${addedCount > 1 ? "S" : ""}`;
    showOsd(msg);
    el.statusText.textContent = `Loaded ${addedCount} .swf file(s). Close lid & press POWER to launch via Ruffle!`;
  } else {
    showOsd("SWF FILES ALREADY IN LIBRARY");
  }
}

async function traverseDataTransferItems(items) {
  const collectedFiles = [];

  async function readEntry(entry, pathPrefix = "") {
    if (!entry) return;
    if (entry.isFile) {
      await new Promise((resolve) => {
        entry.file(
          (file) => {
            if (file.name.toLowerCase().endsWith(".swf")) {
              Object.defineProperty(file, "webkitRelativePath", {
                value: pathPrefix ? `${pathPrefix}/${file.name}` : file.name,
              });
              collectedFiles.push(file);
            }
            resolve();
          },
          () => resolve()
        );
      });
    } else if (entry.isDirectory) {
      const dirReader = entry.createReader();
      const readAllEntries = async () => {
        const batch = await new Promise((resolve) =>
          dirReader.readEntries(resolve, () => resolve([]))
        );
        if (batch.length > 0) {
          for (const child of batch) {
            await readEntry(
              child,
              pathPrefix ? `${pathPrefix}/${entry.name}` : entry.name
            );
          }
          await readAllEntries();
        }
      };
      await readAllEntries();
    }
  }

  const entries = Array.from(items)
    .map((item) => item.webkitGetAsEntry && item.webkitGetAsEntry())
    .filter(Boolean);

  for (const entry of entries) {
    await readEntry(entry, "");
  }
  return collectedFiles;
}

// ==========================================
// 6. RUFFLE FLASH PLAYER INTEGRATION
// ==========================================
function unmountRuffle() {
  if (state.rufflePlayer) {
    try {
      state.rufflePlayer.remove();
    } catch (_) {}
    state.rufflePlayer = null;
  }
  if (state.activeBlobUrl) {
    URL.revokeObjectURL(state.activeBlobUrl);
    state.activeBlobUrl = null;
  }
  el.ruffleMount.innerHTML = "";
  el.ruffleMount.classList.remove("active");
  el.ruffleHud.classList.remove("active");
}

async function launchRuffleDisc(disc) {
  unmountRuffle();
  state.screenMode = "RUFFLE";
  el.ruffleMount.classList.add("active");
  el.ruffleHud.classList.add("active");
  el.ruffleTitleTag.textContent = `${disc.code} • ${disc.fileName}`;
  showOsd(`RUFFLE SWF: ${disc.title}`);
  el.statusText.textContent = `Running ${disc.fileName} inside Ruffle Flash Emulator`;

  if (!window.RufflePlayer) {
    el.ruffleMount.innerHTML = `
      <div style="color:#ff8a80;font-family:monospace;padding:24px;text-align:center;">
        <div style="font-size:16px;font-weight:bold;margin-bottom:8px;">RUFFLE ENGINE NOT LOADED</div>
        <div style="font-size:12px;color:#ccc;">Check your internet connection so Ruffle WebAssembly can initialize.</div>
      </div>`;
    return;
  }

  try {
    const ruffle = window.RufflePlayer.newest();
    const player = ruffle.createPlayer();
    player.style.width = "100%";
    player.style.height = "100%";
    player.style.display = "block";
    el.ruffleMount.appendChild(player);
    state.rufflePlayer = player;

    const blobUrl = URL.createObjectURL(disc.file);
    state.activeBlobUrl = blobUrl;

    await player.load({
      url: blobUrl,
      autoplay: "on",
      unmuteOverlay: "hidden",
      backgroundColor: "#000000",
      letterbox: "on",
      scale: "showAll",
      quality: "high",
      warnOnUnsupportedContent: false,
      contextMenu: "on",
    });

    player.focus();
  } catch (err) {
    console.error("Ruffle load error:", err);
    el.ruffleMount.innerHTML = `
      <div style="color:#ff8a80;font-family:monospace;padding:24px;text-align:center;">
        <div style="font-size:15px;font-weight:bold;margin-bottom:6px;">FAILED TO LOAD SWF</div>
        <div style="font-size:11px;color:#ccc;">${err?.message || "Invalid or corrupted SWF binary"}</div>
      </div>`;
  }
}

// Forward DualShock buttons as keyboard events to active Ruffle player
const DUALSHOCK_TO_KEY = {
  up: { key: "ArrowUp", code: "ArrowUp", keyCode: 38 },
  down: { key: "ArrowDown", code: "ArrowDown", keyCode: 40 },
  left: { key: "ArrowLeft", code: "ArrowLeft", keyCode: 37 },
  right: { key: "ArrowRight", code: "ArrowRight", keyCode: 39 },
  cross: { key: " ", code: "Space", keyCode: 32 },
  circle: { key: "z", code: "KeyZ", keyCode: 90 },
  square: { key: "x", code: "KeyX", keyCode: 88 },
  triangle: { key: "c", code: "KeyC", keyCode: 67 },
  start: { key: "Enter", code: "Enter", keyCode: 13 },
  select: { key: "Shift", code: "ShiftLeft", keyCode: 16 },
  l1: { key: "a", code: "KeyA", keyCode: 65 },
  r1: { key: "s", code: "KeyS", keyCode: 83 },
};

function forwardKeyToRuffle(btnName, isDown) {
  if (state.screenMode !== "RUFFLE" || !state.rufflePlayer) return;
  const mapping = DUALSHOCK_TO_KEY[btnName];
  if (!mapping) return;
  try {
    state.rufflePlayer.focus();
    const evt = new KeyboardEvent(isDown ? "keydown" : "keyup", {
      key: mapping.key,
      code: mapping.code,
      keyCode: mapping.keyCode,
      which: mapping.keyCode,
      bubbles: true,
      cancelable: true,
    });
    state.rufflePlayer.dispatchEvent(evt);
    document.dispatchEvent(evt);
  } catch (_) {}
}

// ==========================================
// 7. HARDWARE ACTIONS & BOOT ORCHESTRATION
// ==========================================
function clearBootTimers() {
  clearTimeout(state.bootTimer1);
  clearTimeout(state.bootTimer2);
  unmountRuffle();
}

function updateHardwareUI() {
  el.powerLed.classList.toggle("on", state.power);
  el.cdLid.classList.toggle("open", state.lidOpen);
  el.controllerUnit.classList.toggle("powered", state.power);
  el.crtNoSignal.classList.toggle("hidden", state.power);

  const disc = getSelectedDisc();
  if (disc) {
    el.discLabel.classList.add("has-disc");
    el.discLabel.style.background = disc.grad;
    el.discLabel.innerHTML = `
      <div class="disc-badge" style="color:${disc.accent}">${
      disc.type === "swf" ? "FLASH SWF" : "PS1 CD-ROM"
    }</div>
      <div class="disc-title">${disc.title}</div>
      <div class="disc-sub">${disc.code}</div>
    `;
  } else {
    el.discLabel.classList.remove("has-disc");
    el.discLabel.style.background = "";
    el.discLabel.innerHTML = "";
  }

  const isSpinning = state.power && !state.lidOpen && !!disc;
  el.cdSpindle.classList.toggle("spinning", isSpinning);

  document.querySelectorAll(".disc-card").forEach((card) => {
    card.classList.toggle("inserted", card.dataset.id === state.selectedDiscId);
  });

  if (!state.power) {
    el.statusText.textContent = disc
      ? `Disc loaded: ${disc.title} (${
          state.lidOpen ? "Lid Open" : "Lid Closed"
        }) — Press POWER`
      : "Console OFF — Load a SWF Folder or pick a CD-ROM";
  } else if (state.lidOpen) {
    el.statusText.textContent = "CD Lid OPEN — Insert/Swap Disc, then close lid";
  } else if (state.screenMode === "RUFFLE" && disc) {
    el.statusText.textContent = `Ruffle SWF Active: ${disc.fileName} (${disc.folder})`;
  } else if (state.screenMode === "GAME" && disc) {
    el.statusText.textContent = `Running ${disc.title} (${disc.code})`;
  } else {
    el.statusText.textContent = "Console ON — System BIOS / CD Control";
  }
}

function startBootSequence() {
  clearBootTimers();
  const disc = getSelectedDisc();
  const canReadDisc = !state.lidOpen && !!disc;

  state.screenMode = "BOOT_1";
  bootStartTime = performance.now();
  sfx.playBootChime(1);
  if (canReadDisc) {
    sfx.playDriveSeek();
    showOsd(
      disc.type === "swf"
        ? `READING SWF: ${disc.fileName}`
        : `READING DISC: ${disc.code}`
    );
  } else {
    showOsd("NO DISC — BOOTING BIOS");
  }

  state.bootTimer1 = setTimeout(() => {
    if (!state.power) return;
    if (canReadDisc) {
      state.screenMode = "BOOT_2";
      bootStage2Time = performance.now();
      sfx.playBootChime(2);

      state.bootTimer2 = setTimeout(() => {
        if (!state.power || state.lidOpen) return;
        if (disc.type === "swf") {
          launchRuffleDisc(disc);
        } else {
          initGame(disc.id);
          state.screenMode = "GAME";
          showOsd(`LOADED: ${disc.title}`);
        }
        updateHardwareUI();
      }, 2800);
    } else {
      state.screenMode = "BIOS";
      state.biosCursor = 0;
    }
    updateHardwareUI();
  }, 2900);
}

function togglePower() {
  sfx.playClick(520, 0.06, "square", 0.25);
  state.power = !state.power;
  if (state.power) {
    startBootSequence();
  } else {
    clearBootTimers();
    state.screenMode = "OFF";
    showOsd("POWER OFF");
  }
  updateHardwareUI();
}

function pressReset() {
  sfx.playClick(640, 0.05, "triangle", 0.25);
  if (!state.power) {
    showOsd("CONSOLE IS OFF");
    return;
  }
  showOsd("SYSTEM RESET");
  startBootSequence();
  updateHardwareUI();
}

function toggleLid() {
  state.lidOpen = !state.lidOpen;
  sfx.playLidMechanism(state.lidOpen);

  if (state.lidOpen) {
    showOsd("CD LID OPEN");
    if (
      state.power &&
      (state.screenMode === "GAME" ||
        state.screenMode === "RUFFLE" ||
        state.screenMode === "BOOT_2")
    ) {
      clearBootTimers();
      state.screenMode = "BIOS";
      state.biosCursor = 0;
    }
  } else {
    showOsd("CD LID CLOSED");
    if (state.power && state.selectedDiscId) {
      startBootSequence();
    }
  }
  updateHardwareUI();
}

function selectDisc(discId, keepLidState = false) {
  sfx.playClick(740, 0.05, "sine", 0.22);
  if (!state.lidOpen && !keepLidState) {
    state.lidOpen = true;
    sfx.playLidMechanism(true);
  }
  state.selectedDiscId = state.selectedDiscId === discId ? null : discId;
  const disc = getSelectedDisc();
  showOsd(disc ? `INSERTED: ${disc.title}` : "DISC REMOVED FROM TRAY");
  updateHardwareUI();
}

function quickAutoBoot() {
  sfx.init();
  const all = getAllDiscs();
  if (!state.selectedDiscId) {
    state.selectedDiscId = all[0].id;
  }
  state.lidOpen = false;
  state.power = true;
  startBootSequence();
  updateHardwareUI();
}

// ==========================================
// 8. RENDER FOLDER TABS & DISC SHELF
// ==========================================
function renderFolderFilters() {
  if (state.swfDiscs.length === 0) {
    el.folderFilterBar.style.display = "none";
    return;
  }

  el.folderFilterBar.style.display = "flex";
  const folders = ["ALL", ...new Set(state.swfDiscs.map((d) => d.folder)), "Built-In Classics"];
  el.folderFilterBar.innerHTML = "";

  folders.forEach((folder) => {
    const count =
      folder === "ALL"
        ? getAllDiscs().length
        : getAllDiscs().filter((d) => d.folder === folder).length;

    const pill = document.createElement("button");
    pill.className = `folder-pill ${state.activeFolder === folder ? "active" : ""}`;
    pill.textContent = `${folder === "ALL" ? "All Discs" : folder} (${count})`;
    pill.addEventListener("click", () => {
      sfx.playClick(680, 0.04, "triangle", 0.18);
      state.activeFolder = folder;
      renderFolderFilters();
      renderDiscLibrary();
    });
    el.folderFilterBar.appendChild(pill);
  });
}

function renderDiscLibrary() {
  const all = getAllDiscs();
  const visible =
    state.activeFolder === "ALL"
      ? all
      : all.filter((d) => d.folder === state.activeFolder);

  el.discCountBadge.textContent =
    state.swfDiscs.length > 0
      ? `${state.swfDiscs.length} SWF + ${BUILTIN_DISCS.length} Built-In`
      : `${BUILTIN_DISCS.length} Built-In Discs`;

  el.discGrid.innerHTML = "";
  visible.forEach((disc) => {
    const card = document.createElement("div");
    card.className = `disc-card ${
      disc.id === state.selectedDiscId ? "inserted" : ""
    }`;
    card.dataset.id = disc.id;
    card.innerHTML = `
      <div class="mini-cd" style="background: ${disc.grad};">
        <div class="mini-cd-tag" style="color:${disc.accent}">${
      disc.type === "swf" ? "SWF" : "PS1"
    }</div>
      </div>
      <div class="disc-card-title" title="${disc.title}">${disc.title}</div>
      <div class="disc-card-genre" title="${disc.folder}">${disc.genre}</div>
    `;
    card.addEventListener("click", () => selectDisc(disc.id));
    el.discGrid.appendChild(card);
  });
}

// ==========================================
// 9. CRT GRAPHICS ENGINE (BOOT, BIOS, MINI-GAMES)
// ==========================================
let bootStartTime = 0;
let bootStage2Time = 0;
const W = 640;
const H = 480;

function drawDiamondLogo(cx, cy, scale, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  const gradTop = ctx.createLinearGradient(0, -68, 0, 0);
  gradTop.addColorStop(0, "#d9272e");
  gradTop.addColorStop(1, "#f37021");
  ctx.fillStyle = gradTop;
  ctx.beginPath();
  ctx.moveTo(0, -70);
  ctx.lineTo(70, 0);
  ctx.lineTo(0, 0);
  ctx.lineTo(-70, 0);
  ctx.closePath();
  ctx.fill();

  const gradBot = ctx.createLinearGradient(0, 0, 0, 70);
  gradBot.addColorStop(0, "#f37021");
  gradBot.addColorStop(1, "#fdb913");
  ctx.fillStyle = gradBot;
  ctx.beginPath();
  ctx.moveTo(-70, 0);
  ctx.lineTo(70, 0);
  ctx.lineTo(0, 70);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.moveTo(0, -34);
  ctx.lineTo(34, 0);
  ctx.lineTo(0, 34);
  ctx.lineTo(-34, 0);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

function renderBoot1(now) {
  const elapsed = (now - bootStartTime) / 1000;
  const fade = Math.min(1, elapsed * 2.2);

  ctx.fillStyle = "#e6e6e6";
  ctx.fillRect(0, 0, W, H);

  ctx.save();
  ctx.globalAlpha = fade;
  ctx.fillStyle = "#111111";
  ctx.font = "900 34px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("SOME COMPUTER", W / 2, 108);

  drawDiamondLogo(W / 2, 232, 1.05, fade);

  ctx.fillStyle = "#111111";
  ctx.font = "900 30px Georgia, serif";
  ctx.fillText("ENTERTAINMENT", W / 2, 368);

  ctx.font = "700 13px 'Courier New', monospace";
  ctx.fillStyle = "#444";
  ctx.fillText("TM", W / 2 + 162, 355);
  ctx.restore();
}

function renderBoot2(now) {
  const elapsed = (now - bootStage2Time) / 1000;
  const fade = Math.min(1, elapsed * 2.5);
  const disc = getSelectedDisc();

  ctx.fillStyle = "#08080a";
  ctx.fillRect(0, 0, W, H);

  ctx.save();
  ctx.globalAlpha = fade;

  ctx.translate(W / 2, 195);
  ctx.fillStyle = "#df0024";
  ctx.fillRect(-10, -68, 22, 134);
  ctx.beginPath();
  ctx.arc(12, -34, 34, -Math.PI / 2, Math.PI / 2);
  ctx.fill();

  ctx.fillStyle = "#f3c300";
  ctx.beginPath();
  ctx.ellipse(-28, 52, 42, 14, -0.25, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#00ab9f";
  ctx.beginPath();
  ctx.ellipse(32, 54, 44, 14, 0.25, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#2e6db4";
  ctx.beginPath();
  ctx.ellipse(2, 62, 38, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.globalAlpha = fade;
  ctx.fillStyle = "#f5f5f7";
  ctx.font = "700 34px 'Segoe UI', Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("Some station to play", W / 2, 330);

  ctx.font = "600 13px 'Courier New', monospace";
  ctx.fillStyle = "#b8bcc8";
  if (disc && disc.type === "swf") {
    ctx.fillText("Ruffle Flash Runtime — ActionScript VM Ready", W / 2, 384);
    ctx.fillText(`DISC: ${disc.fileName}`, W / 2, 408);
  } else {
    ctx.fillText("Licensed by Some Computer Entertainment Inc.", W / 2, 384);
    ctx.fillText("SCEA  ™", W / 2, 408);
  }
  ctx.restore();
}

function drawBiosBackground(now) {
  const grad = ctx.createLinearGradient(0, 0, W, H);
  grad.addColorStop(0, "#0b1a4a");
  grad.addColorStop(0.5, "#18398c");
  grad.addColorStop(1, "#091233");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  for (let i = 0; i < 6; i++) {
    const px = ((i * 127 + now * 0.02) % (W + 120)) - 60;
    const py = ((i * 89 + Math.sin(now * 0.001 + i) * 35) % (H + 80)) - 40;
    const rg = ctx.createRadialGradient(px, py, 5, px, py, 95);
    rg.addColorStop(0, i % 2 === 0 ? "rgba(70, 160, 255, 0.22)" : "rgba(255, 95, 130, 0.16)");
    rg.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.arc(px, py, 95, 0, Math.PI * 2);
    ctx.fill();
  }
}

function renderBiosMain(now) {
  drawBiosBackground(now);

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 24px 'Courier New', monospace";
  ctx.textAlign = "center";
  ctx.fillText("MAIN MENU", W / 2, 66);

  const items = [
    {
      label: "MEMORY CARD",
      sub: "Manage 15 Save Blocks",
      color1: "#2979ff",
      color2: "#00b0ff",
    },
    {
      label: "CD PLAYER",
      sub: state.selectedDiscId
        ? `Disc Ready: ${getSelectedDisc().title}`
        : "No Disc Inserted",
      color1: "#ff4081",
      color2: "#ff9100",
    },
  ];

  items.forEach((item, idx) => {
    const selected = state.biosCursor === idx;
    const boxX = 135;
    const boxY = 135 + idx * 125;
    const boxW = 370;
    const boxH = 86;

    ctx.save();
    if (selected) {
      ctx.shadowColor = "rgba(120, 210, 255, 0.85)";
      ctx.shadowBlur = 18;
    }

    const bg = ctx.createLinearGradient(boxX, boxY, boxX + boxW, boxY + boxH);
    bg.addColorStop(0, selected ? item.color1 : "rgba(20, 42, 105, 0.75)");
    bg.addColorStop(1, selected ? item.color2 : "rgba(12, 26, 68, 0.75)");
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.roundRect(boxX, boxY, boxW, boxH, 14);
    ctx.fill();

    ctx.lineWidth = selected ? 3 : 1.5;
    ctx.strokeStyle = selected ? "#ffffff" : "rgba(140, 180, 255, 0.4)";
    ctx.stroke();

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 22px 'Courier New', monospace";
    ctx.textAlign = "left";
    ctx.fillText(item.label, boxX + 26, boxY + 38);

    ctx.fillStyle = "rgba(255,255,255,0.82)";
    ctx.font = "13px 'Courier New', monospace";
    ctx.fillText(item.sub, boxX + 26, boxY + 64);

    if (selected) {
      const pulse = Math.sin(now * 0.008) * 4;
      ctx.fillStyle = "#ffeb3b";
      ctx.beginPath();
      ctx.moveTo(boxX - 24 + pulse, boxY + 33);
      ctx.lineTo(boxX - 10 + pulse, boxY + 43);
      ctx.lineTo(boxX - 24 + pulse, boxY + 53);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  });

  ctx.fillStyle = "rgba(220, 235, 255, 0.85)";
  ctx.font = "14px 'Courier New', monospace";
  ctx.textAlign = "center";
  ctx.fillText("D-PAD: Select     ✕ Enter: Confirm", W / 2, 434);
}

function renderMemoryCardScreen(now) {
  drawBiosBackground(now);

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 22px 'Courier New', monospace";
  ctx.textAlign = "center";
  ctx.fillText("MEMORY CARD  —  SLOT 1", W / 2, 52);

  const slots = [];
  getAllDiscs().forEach((disc) => {
    for (let b = 0; b < disc.saveBlocks; b++) {
      slots.push({
        title: disc.title,
        code: disc.code,
        icon: disc.saveIcon,
        date: disc.saveDate,
        part: disc.saveBlocks > 1 ? `Block ${b + 1}/${disc.saveBlocks}` : "1 Block",
      });
    }
  });
  while (slots.length < 15) slots.push(null);

  const cols = 5;
  const startX = 76;
  const startY = 86;
  const cellW = 88;
  const cellH = 74;
  const gap = 12;

  for (let i = 0; i < 15; i++) {
    const r = Math.floor(i / cols);
    const c = i % cols;
    const x = startX + c * (cellW + gap);
    const y = startY + r * (cellH + gap);
    const active = state.memCardCursor === i;
    const item = slots[i];

    ctx.fillStyle = item ? "rgba(35, 95, 210, 0.85)" : "rgba(10, 22, 58, 0.7)";
    ctx.beginPath();
    ctx.roundRect(x, y, cellW, cellH, 8);
    ctx.fill();

    ctx.lineWidth = active ? 3 : 1;
    ctx.strokeStyle = active ? "#ffeb3b" : "rgba(130, 175, 255, 0.35)";
    ctx.stroke();

    if (item) {
      ctx.font = "28px serif";
      ctx.textAlign = "center";
      ctx.fillText(item.icon, x + cellW / 2, y + 42);
      ctx.font = "10px 'Courier New', monospace";
      ctx.fillStyle = "#cce3ff";
      ctx.fillText(`BLK ${String(i + 1).padStart(2, "0")}`, x + cellW / 2, y + 63);
    } else {
      ctx.font = "11px 'Courier New', monospace";
      ctx.fillStyle = "rgba(170, 200, 255, 0.45)";
      ctx.textAlign = "center";
      ctx.fillText("FREE", x + cellW / 2, y + 42);
    }
  }

  const sel = slots[state.memCardCursor];
  ctx.fillStyle = "rgba(8, 18, 48, 0.85)";
  ctx.beginPath();
  ctx.roundRect(76, 352, 488, 56, 10);
  ctx.fill();
  ctx.strokeStyle = "rgba(130, 175, 255, 0.4)";
  ctx.stroke();

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 15px 'Courier New', monospace";
  ctx.textAlign = "left";
  if (sel) {
    ctx.fillText(`${sel.icon} ${sel.title} (${sel.code})`, 94, 376);
    ctx.fillStyle = "#90caf9";
    ctx.font = "13px 'Courier New', monospace";
    ctx.fillText(`${sel.part}  •  Saved ${sel.date}`, 94, 396);
  } else {
    ctx.fillText(`Block ${state.memCardCursor + 1}: Empty Memory Block`, 94, 384);
  }

  ctx.fillStyle = "rgba(220, 235, 255, 0.85)";
  ctx.font = "14px 'Courier New', monospace";
  ctx.textAlign = "center";
  ctx.fillText("D-PAD: Inspect Block     ○ Back: Main Menu", W / 2, 442);
}

function renderCdPlayerScreen(now) {
  drawBiosBackground(now);

  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 22px 'Courier New', monospace";
  ctx.textAlign = "center";
  ctx.fillText("CD AUDIO & SOUND SCOPE", W / 2, 52);

  const cx = W / 2;
  const cy = 205;
  for (let i = 0; i < 48; i++) {
    const angle = (i / 48) * Math.PI * 2 + now * 0.0015;
    const amp = state.cdPlaying
      ? 35 + Math.sin(now * 0.008 + i * 0.6) * 24 + Math.cos(now * 0.005 - i * 0.4) * 18
      : 10;
    const x1 = cx + Math.cos(angle) * 48;
    const y1 = cy + Math.sin(angle) * 48;
    const x2 = cx + Math.cos(angle) * (48 + amp);
    const y2 = cy + Math.sin(angle) * (48 + amp);

    ctx.strokeStyle = `hsla(${(i * 7.5 + now * 0.08) % 360}, 90%, 62%, 0.85)`;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }

  const disc = getSelectedDisc();
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 17px 'Courier New', monospace";
  ctx.fillText(
    disc
      ? `${disc.title}  —  TRACK 0${state.cdTrack}`
      : "NO DISC  —  SYNTH AMBIENT SCOPE",
    W / 2,
    348
  );

  const secs = Math.floor((now / 1000) % 60);
  const mins = Math.floor((now / 60000) % 10);
  ctx.fillStyle = "#ffeb3b";
  ctx.font = "bold 20px 'Courier New', monospace";
  ctx.fillText(
    `${state.cdPlaying ? "▶ PLAY" : "❚❚ PAUSE"}   0${mins}:${String(secs).padStart(2, "0")}`,
    W / 2,
    382
  );

  ctx.fillStyle = "rgba(220, 235, 255, 0.85)";
  ctx.font = "14px 'Courier New', monospace";
  ctx.fillText("✕ Play/Pause   ◀▶ Track   ○ Back", W / 2, 442);
}

// ==========================================
// 10. BUILT-IN PLAYABLE 32-BIT MINI-GAMES
// ==========================================
let gameState = {};

function initGame(discId) {
  if (discId === "ridge") {
    gameState = {
      type: "ridge",
      playerX: 0,
      speed: 0,
      dist: 0,
      score: 0,
      rivals: [
        { z: 320, x: -0.45, color: "#ff1744" },
        { z: 680, x: 0.4, color: "#00e676" },
        { z: 1050, x: -0.1, color: "#ffea00" },
      ],
    };
  } else if (discId === "bandicoot") {
    gameState = {
      type: "bandicoot",
      lane: 0,
      targetLane: 0,
      y: 0,
      vy: 0,
      spinTimer: 0,
      wumpa: 0,
      dist: 0,
      items: [
        { z: 260, lane: -1, kind: "crate" },
        { z: 460, lane: 0, kind: "wumpa" },
        { z: 660, lane: 1, kind: "tnt" },
        { z: 880, lane: -1, kind: "wumpa" },
        { z: 1080, lane: 0, kind: "crate" },
      ],
    };
  } else if (discId === "wipeout") {
    gameState = {
      type: "wipeout",
      shipX: W / 2,
      shipY: H - 85,
      bullets: [],
      enemies: [],
      score: 0,
      cooldown: 0,
    };
  } else {
    gameState = {
      type: "demo",
      rotY: 0,
      rotX: 0.4,
      zoom: 1,
      wireframe: false,
    };
  }
}

function updateAndRenderGame(now) {
  const g = gameState;
  if (!g || !g.type) return;

  if (g.type === "ridge") {
    if (state.keys.cross || state.keys.up) g.speed = Math.min(18, g.speed + 0.35);
    else g.speed = Math.max(2, g.speed - 0.15);

    if (state.keys.left) g.playerX = Math.max(-0.88, g.playerX - 0.035);
    if (state.keys.right) g.playerX = Math.min(0.88, g.playerX + 0.035);

    g.dist += g.speed;
    g.score += Math.floor(g.speed * 0.5);

    const sky = ctx.createLinearGradient(0, 0, 0, 220);
    sky.addColorStop(0, "#0d47a1");
    sky.addColorStop(1, "#ff8a65");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, 220);

    ctx.fillStyle = "#ffd54f";
    ctx.beginPath();
    ctx.arc(490, 165, 36, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#1b5e20";
    ctx.fillRect(0, 220, W, 260);

    const horizonY = 220;
    const roadTopW = 64;
    const roadBotW = 540;
    const slices = 26;
    for (let i = 0; i < slices; i++) {
      const t1 = i / slices;
      const t2 = (i + 1) / slices;
      const y1 = horizonY + t1 * t1 * 260;
      const y2 = horizonY + t2 * t2 * 260;
      const w1 = roadTopW + t1 * (roadBotW - roadTopW);
      const w2 = roadTopW + t2 * (roadBotW - roadTopW);
      const stripe = Math.floor((1 - t1) * 14 + g.dist * 0.08) % 2 === 0;

      ctx.fillStyle = stripe ? "#37474f" : "#455a64";
      ctx.beginPath();
      ctx.moveTo(W / 2 - w1 / 2, y1);
      ctx.lineTo(W / 2 + w1 / 2, y1);
      ctx.lineTo(W / 2 + w2 / 2, y2);
      ctx.lineTo(W / 2 - w2 / 2, y2);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = stripe ? "#d50000" : "#ffffff";
      ctx.fillRect(W / 2 - w2 / 2 - 10 * t2, y1, 10 * t2, y2 - y1 + 1);
      ctx.fillRect(W / 2 + w2 / 2, y1, 10 * t2, y2 - y1 + 1);
    }

    g.rivals.forEach((r) => {
      r.z -= g.speed * 0.65;
      if (r.z < 20) {
        r.z = 1100;
        r.x = (Math.random() - 0.5) * 1.4;
      }
      const p = 1 - r.z / 1100;
      if (p > 0) {
        const ry = horizonY + p * p * 250;
        const rw = 24 + p * 84;
        const rh = 14 + p * 44;
        const rx = W / 2 + r.x * (30 + p * 210);
        ctx.fillStyle = r.color;
        ctx.fillRect(rx - rw / 2, ry - rh, rw, rh);
        ctx.fillStyle = "#111";
        ctx.fillRect(rx - rw * 0.35, ry - rh * 0.85, rw * 0.7, rh * 0.35);
      }
    });

    const carX = W / 2 + g.playerX * 220;
    const carY = 432;
    ctx.fillStyle = "#00b0ff";
    ctx.beginPath();
    ctx.moveTo(carX - 56, carY);
    ctx.lineTo(carX - 42, carY - 34);
    ctx.lineTo(carX + 42, carY - 34);
    ctx.lineTo(carX + 56, carY);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#0a192f";
    ctx.fillRect(carX - 32, carY - 30, 64, 14);
    ctx.fillStyle = "#ff1744";
    ctx.fillRect(carX - 48, carY - 12, 22, 7);
    ctx.fillRect(carX + 26, carY - 12, 22, 7);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 18px 'Courier New', monospace";
    ctx.textAlign = "left";
    ctx.fillText(`SPEED ${Math.floor(g.speed * 16)} KM/H`, 24, 34);
    ctx.textAlign = "right";
    ctx.fillText(`SCORE ${String(g.score).padStart(6, "0")}`, W - 24, 34);
    ctx.textAlign = "center";
    ctx.font = "13px 'Courier New', monospace";
    ctx.fillText("◀▶ Steer   ✕ Gas   SELECT: BIOS", W / 2, 466);
  } else if (g.type === "bandicoot") {
    if (state.keys.left) g.targetLane = -1;
    else if (state.keys.right) g.targetLane = 1;
    else g.targetLane = 0;

    g.lane += (g.targetLane - g.lane) * 0.18;

    if (state.keys.cross && g.y === 0) {
      g.vy = 14;
      sfx.playClick(420, 0.08, "sine", 0.2);
    }
    if (state.keys.square && g.spinTimer <= 0) {
      g.spinTimer = 18;
      sfx.playClick(820, 0.09, "sawtooth", 0.2);
    }
    if (g.spinTimer > 0) g.spinTimer--;

    g.y += g.vy;
    if (g.y > 0) g.vy -= 0.9;
    else {
      g.y = 0;
      g.vy = 0;
    }

    g.dist += 7;

    ctx.fillStyle = "#1b5e20";
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#4caf50";
    ctx.fillRect(0, 140, W, 340);

    ctx.fillStyle = "#8d6e63";
    ctx.beginPath();
    ctx.moveTo(W / 2 - 65, 140);
    ctx.lineTo(W / 2 + 65, 140);
    ctx.lineTo(W / 2 + 230, 480);
    ctx.lineTo(W / 2 - 230, 480);
    ctx.closePath();
    ctx.fill();

    g.items.forEach((it) => {
      it.z -= 7;
      if (it.z < 30) {
        it.z = 1100;
        it.lane = [-1, 0, 1][Math.floor(Math.random() * 3)];
        it.kind = ["crate", "wumpa", "tnt"][Math.floor(Math.random() * 3)];
      }
      const p = 1 - it.z / 1100;
      const iy = 140 + p * p * 330;
      const ix = W / 2 + it.lane * (36 + p * 125);
      const sz = 14 + p * 42;

      if (Math.abs(it.z - 120) < 28 && Math.abs(g.lane - it.lane) < 0.45) {
        if (it.kind === "tnt" && g.y < 25) {
          g.wumpa = Math.max(0, g.wumpa - 3);
          it.z = 1100;
          sfx.playClick(130, 0.2, "sawtooth", 0.3);
        } else if (it.kind === "crate" && (g.spinTimer > 0 || g.y > 15)) {
          g.wumpa += 5;
          it.z = 1100;
          sfx.playClick(660, 0.08, "triangle", 0.25);
        } else if (it.kind === "wumpa") {
          g.wumpa += 1;
          it.z = 1100;
          sfx.playClick(880, 0.06, "sine", 0.2);
        }
      }

      if (it.kind === "crate") {
        ctx.fillStyle = "#d84315";
        ctx.fillRect(ix - sz / 2, iy - sz, sz, sz);
        ctx.strokeStyle = "#ffcc80";
        ctx.strokeRect(ix - sz / 2, iy - sz, sz, sz);
      } else if (it.kind === "tnt") {
        ctx.fillStyle = "#d50000";
        ctx.fillRect(ix - sz / 2, iy - sz, sz, sz);
        ctx.fillStyle = "#fff";
        ctx.font = `bold ${Math.max(9, Math.floor(sz * 0.42))}px monospace`;
        ctx.textAlign = "center";
        ctx.fillText("TNT", ix, iy - sz * 0.35);
      } else {
        ctx.fillStyle = "#ff6d00";
        ctx.beginPath();
        ctx.arc(ix, iy - sz * 0.5, sz * 0.42, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    const px = W / 2 + g.lane * 145;
    const py = 425 - g.y;
    ctx.fillStyle = g.spinTimer > 0 ? "#ffea00" : "#ff6d00";
    ctx.beginPath();
    ctx.ellipse(px, py - 34, g.spinTimer > 0 ? 44 : 24, 34, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#1565c0";
    ctx.fillRect(px - 18, py - 24, 36, 22);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 20px 'Courier New', monospace";
    ctx.textAlign = "left";
    ctx.fillText(`🍎 WUMPA: ${g.wumpa}`, 24, 36);
    ctx.textAlign = "center";
    ctx.font = "13px 'Courier New', monospace";
    ctx.fillText("◀▶ Lane   ✕ Jump   □ Spin Attack", W / 2, 466);
  } else if (g.type === "wipeout") {
    if (state.keys.left) g.shipX = Math.max(45, g.shipX - 7);
    if (state.keys.right) g.shipX = Math.min(W - 45, g.shipX + 7);
    if (state.keys.up) g.shipY = Math.max(120, g.shipY - 5);
    if (state.keys.down) g.shipY = Math.min(H - 45, g.shipY + 5);

    if (g.cooldown > 0) g.cooldown--;
    if (state.keys.cross && g.cooldown === 0) {
      g.bullets.push({ x: g.shipX, y: g.shipY - 22 });
      g.cooldown = 9;
      sfx.playClick(920, 0.04, "square", 0.15);
    }

    if (Math.random() < 0.045) {
      g.enemies.push({
        x: 50 + Math.random() * (W - 100),
        y: -25,
        vy: 2.5 + Math.random() * 2.5,
      });
    }

    ctx.fillStyle = "#070214";
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = "rgba(0, 229, 255, 0.22)";
    ctx.lineWidth = 1;
    const gridOffset = (now * 0.14) % 40;
    for (let y = gridOffset; y < H; y += 40) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }
    for (let x = 0; x <= W; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
      ctx.stroke();
    }

    ctx.fillStyle = "#00e5ff";
    g.bullets = g.bullets.filter((b) => b.y > -20);
    g.bullets.forEach((b) => {
      b.y -= 11;
      ctx.fillRect(b.x - 3, b.y - 12, 6, 18);
    });

    g.enemies = g.enemies.filter((e) => e.y < H + 30);
    g.enemies.forEach((e, ei) => {
      e.y += e.vy;
      ctx.fillStyle = "#ff1744";
      ctx.beginPath();
      ctx.moveTo(e.x, e.y + 18);
      ctx.lineTo(e.x - 20, e.y - 14);
      ctx.lineTo(e.x + 20, e.y - 14);
      ctx.closePath();
      ctx.fill();

      g.bullets.forEach((b, bi) => {
        if (Math.abs(b.x - e.x) < 22 && Math.abs(b.y - e.y) < 20) {
          g.enemies.splice(ei, 1);
          g.bullets.splice(bi, 1);
          g.score += 150;
          sfx.playClick(260, 0.08, "sawtooth", 0.22);
        }
      });
    });

    ctx.fillStyle = "#ea80fc";
    ctx.beginPath();
    ctx.moveTo(g.shipX, g.shipY - 24);
    ctx.lineTo(g.shipX - 24, g.shipY + 18);
    ctx.lineTo(g.shipX, g.shipY + 10);
    ctx.lineTo(g.shipX + 24, g.shipY + 18);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#00e5ff";
    ctx.font = "bold 18px 'Courier New', monospace";
    ctx.textAlign = "left";
    ctx.fillText(`VECTOR PTS: ${g.score}`, 24, 34);
    ctx.textAlign = "center";
    ctx.font = "13px 'Courier New', monospace";
    ctx.fillText("D-PAD: Thrusters   ✕ Plasma Laser", W / 2, 466);
  } else {
    g.rotY += 0.022;
    if (state.keys.left) g.rotY -= 0.05;
    if (state.keys.right) g.rotY += 0.05;
    if (state.keys.up) g.rotX -= 0.04;
    if (state.keys.down) g.rotX += 0.04;
    if (state.keys.cross) g.zoom = Math.min(1.6, g.zoom + 0.02);
    if (state.keys.circle) g.zoom = Math.max(0.6, g.zoom - 0.02);

    ctx.fillStyle = "#040814";
    ctx.fillRect(0, 0, W, H);

    const pts = [
      [0, -110, 0],
      [95, 45, 95],
      [-95, 45, 95],
      [-95, 45, -95],
      [95, 45, -95],
      [0, 145, 0],
    ];
    const faces = [
      { idx: [0, 1, 2], col: "#2979ff" },
      { idx: [0, 2, 3], col: "#00e676" },
      { idx: [0, 3, 4], col: "#ff1744" },
      { idx: [0, 4, 1], col: "#ffea00" },
      { idx: [5, 2, 1], col: "#1565c0" },
      { idx: [5, 3, 2], col: "#00a152" },
      { idx: [5, 4, 3], col: "#b2102f" },
      { idx: [5, 1, 4], col: "#c6a700" },
    ];

    const proj = pts.map(([x, y, z]) => {
      const x1 = x * Math.cos(g.rotY) - z * Math.sin(g.rotY);
      const z1 = x * Math.sin(g.rotY) + z * Math.cos(g.rotY);
      const y2 = y * Math.cos(g.rotX) - z1 * Math.sin(g.rotX);
      const z2 = y * Math.sin(g.rotX) + z1 * Math.cos(g.rotX);
      const scale = (360 / (360 + z2)) * g.zoom;
      return { x: W / 2 + x1 * scale, y: H / 2 + y2 * scale, z: z2 };
    });

    const sorted = faces
      .map((f) => ({
        ...f,
        avgZ: f.idx.reduce((s, i) => s + proj[i].z, 0) / f.idx.length,
      }))
      .sort((a, b) => b.avgZ - a.avgZ);

    sorted.forEach((f) => {
      ctx.beginPath();
      f.idx.forEach((vi, i) => {
        if (i === 0) ctx.moveTo(proj[vi].x, proj[vi].y);
        else ctx.lineTo(proj[vi].x, proj[vi].y);
      });
      ctx.closePath();
      ctx.fillStyle = f.col;
      ctx.fill();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1.5;
      ctx.stroke();
    });

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 18px 'Courier New', monospace";
    ctx.textAlign = "center";
    ctx.fillText("32-BIT GOURAUD POLYGON TECH DEMO", W / 2, 42);
    ctx.font = "13px 'Courier New', monospace";
    ctx.fillText("D-PAD: Rotate 3D Mesh   ✕/○: Zoom", W / 2, 456);
  }
}

function mainLoop(now) {
  if (state.power && state.screenMode !== "RUFFLE") {
    if (state.screenMode === "BOOT_1") renderBoot1(now);
    else if (state.screenMode === "BOOT_2") renderBoot2(now);
    else if (state.screenMode === "BIOS") renderBiosMain(now);
    else if (state.screenMode === "MEMCARD") renderMemoryCardScreen(now);
    else if (state.screenMode === "CDPLAYER") renderCdPlayerScreen(now);
    else if (state.screenMode === "GAME") updateAndRenderGame(now);
  }
  requestAnimationFrame(mainLoop);
}

// ==========================================
// 11. CONTROLLER INPUT (MOUSE, TOUCH & KEYBOARD)
// ==========================================
function handleDigitalPress(btnName) {
  if (!state.power) return;

  if (state.screenMode === "RUFFLE") {
    forwardKeyToRuffle(btnName, true);
    return;
  }

  sfx.playClick(580, 0.03, "triangle", 0.16);

  if (state.screenMode === "BIOS") {
    if (btnName === "up" || btnName === "down") {
      state.biosCursor = state.biosCursor === 0 ? 1 : 0;
    } else if (btnName === "cross" || btnName === "start") {
      state.screenMode = state.biosCursor === 0 ? "MEMCARD" : "CDPLAYER";
    }
  } else if (state.screenMode === "MEMCARD") {
    if (btnName === "right") state.memCardCursor = (state.memCardCursor + 1) % 15;
    if (btnName === "left") state.memCardCursor = (state.memCardCursor + 14) % 15;
    if (btnName === "down") state.memCardCursor = (state.memCardCursor + 5) % 15;
    if (btnName === "up") state.memCardCursor = (state.memCardCursor + 10) % 15;
    if (btnName === "circle") state.screenMode = "BIOS";
  } else if (state.screenMode === "CDPLAYER") {
    if (btnName === "cross") state.cdPlaying = !state.cdPlaying;
    if (btnName === "right") state.cdTrack = (state.cdTrack % 9) + 1;
    if (btnName === "left") state.cdTrack = state.cdTrack === 1 ? 9 : state.cdTrack - 1;
    if (btnName === "circle") state.screenMode = "BIOS";
  } else if (state.screenMode === "GAME") {
    if (btnName === "select") {
      state.screenMode = "BIOS";
      showOsd("RETURNED TO BIOS");
    }
  }
}

document.querySelectorAll("[data-btn]").forEach((btnEl) => {
  const name = btnEl.dataset.btn;
  const press = (e) => {
    e.preventDefault();
    state.keys[name] = true;
    btnEl.classList.add("active");
    handleDigitalPress(name);
  };
  const release = (e) => {
    e.preventDefault();
    state.keys[name] = false;
    btnEl.classList.remove("active");
    forwardKeyToRuffle(name, false);
  };
  btnEl.addEventListener("mousedown", press);
  btnEl.addEventListener("mouseup", release);
  btnEl.addEventListener("mouseleave", release);
  btnEl.addEventListener("touchstart", press, { passive: false });
  btnEl.addEventListener("touchend", release, { passive: false });
});

const KEY_MAP = {
  ArrowUp: "up",
  KeyW: "up",
  ArrowDown: "down",
  KeyS: "down",
  ArrowLeft: "left",
  KeyA: "left",
  ArrowRight: "right",
  KeyD: "right",
  KeyZ: "cross",
  Space: "cross",
  KeyX: "square",
  KeyC: "circle",
  KeyV: "triangle",
  Enter: "start",
  ShiftRight: "select",
  ShiftLeft: "select",
  KeyQ: "l1",
  KeyE: "r1",
};

window.addEventListener("keydown", (e) => {
  // Let Ruffle handle keyboard input directly when active
  if (state.screenMode === "RUFFLE") return;
  const btn = KEY_MAP[e.code];
  if (!btn) return;
  if (!state.keys[btn]) {
    state.keys[btn] = true;
    const domBtn = document.querySelector(`[data-btn="${btn}"]`);
    if (domBtn) domBtn.classList.add("active");
    handleDigitalPress(btn);
  }
});

window.addEventListener("keyup", (e) => {
  if (state.screenMode === "RUFFLE") return;
  const btn = KEY_MAP[e.code];
  if (!btn) return;
  state.keys[btn] = false;
  const domBtn = document.querySelector(`[data-btn="${btn}"]`);
  if (domBtn) domBtn.classList.remove("active");
});

// ==========================================
// 12. EVENT WIRING & INITIALIZATION
// ==========================================
el.btnPower.addEventListener("click", togglePower);
el.btnReset.addEventListener("click", pressReset);
el.btnOpen.addEventListener("click", toggleLid);
el.btnQuickBoot.addEventListener("click", quickAutoBoot);

el.btnMute.addEventListener("click", () => {
  sfx.muted = !sfx.muted;
  el.btnMute.textContent = sfx.muted ? "🔇 Audio: OFF" : "🔊 Audio: ON";
  showOsd(sfx.muted ? "AUDIO MUTED" : "AUDIO UNMUTED");
});

// SWF Directory & File Pickers
el.btnLoadDir.addEventListener("click", () => {
  sfx.init();
  el.swfDirInput.value = "";
  el.swfDirInput.click();
});

el.btnLoadFile.addEventListener("click", () => {
  sfx.init();
  el.swfFileInput.value = "";
  el.swfFileInput.click();
});

el.swfDirInput.addEventListener("change", (e) => handleSwfFileList(e.target.files));
el.swfFileInput.addEventListener("change", (e) => handleSwfFileList(e.target.files));

el.btnClearSwfs.addEventListener("click", () => {
  const current = getSelectedDisc();
  if (current && current.type === "swf") {
    unmountRuffle();
    state.selectedDiscId = null;
    if (state.power) state.screenMode = "BIOS";
  }
  state.swfDiscs = [];
  state.activeFolder = "ALL";
  el.btnClearSwfs.style.display = "none";
  renderFolderFilters();
  renderDiscLibrary();
  updateHardwareUI();
  showOsd("CLEARED SWF LIBRARY");
});

// Drag & Drop SWF files or folders onto Disc Shelf or CD Lid
[el.discShelf, el.cdLid].forEach((dropZone) => {
  dropZone.addEventListener("dragover", (e) => {
    e.preventDefault();
    el.discShelf.classList.add("drag-over");
  });
  dropZone.addEventListener("dragleave", () => {
    el.discShelf.classList.remove("drag-over");
  });
  dropZone.addEventListener("drop", async (e) => {
    e.preventDefault();
    el.discShelf.classList.remove("drag-over");
    sfx.init();
    if (e.dataTransfer.items && e.dataTransfer.items.length > 0) {
      const files = await traverseDataTransferItems(e.dataTransfer.items);
      if (files.length > 0) {
        handleSwfFileList(files);
        return;
      }
    }
    handleSwfFileList(e.dataTransfer.files);
  });
});

// Ruffle HUD Controls
el.btnRuffleMute.addEventListener("click", () => {
  if (!state.rufflePlayer) return;
  try {
    state.rufflePlayer.volume = state.rufflePlayer.volume === 0 ? 1 : 0;
    el.btnRuffleMute.textContent =
      state.rufflePlayer.volume === 0 ? "Unmute SWF" : "Mute SWF";
  } catch (_) {}
});

el.btnRuffleFullscreen.addEventListener("click", () => {
  if (!state.rufflePlayer) return;
  try {
    if (state.rufflePlayer.requestFullscreen) {
      state.rufflePlayer.requestFullscreen();
    } else if (el.crtScreen.requestFullscreen) {
      el.crtScreen.requestFullscreen();
    }
  } catch (_) {}
});

el.btnRuffleEject.addEventListener("click", () => {
  toggleLid();
});

// Initialize
renderFolderFilters();
renderDiscLibrary();
updateHardwareUI();
requestAnimationFrame(mainLoop);
