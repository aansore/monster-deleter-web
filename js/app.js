/* ============================================================
 * MonsterDeleter Web Demo
 * Based on https://github.com/531149627/MonsterDeleter
 * ============================================================ */

const ASSETS = {
  walk: './assets/sprites/walk.webp',
  point: './assets/sprites/point.webp',
  kick: './assets/sprites/kick.webp',
  explosion: './assets/sprites/explosion.webp',
  leo: './assets/sprites/leo.webp',
  fly: './assets/sprites/fly.webp',
  select_bg: './assets/sprites/select_bg.webp',
  audio_bgm: './assets/audio/bgm.mp3',
  audio_voice: './assets/audio/voice.mp3',
  audio_explosion: './assets/audio/explosion.mp3',
};

const COLS = 5;
const ROWS = 3;
const FPS = 8;

const sprites = {};
let assetsReady = false;

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

async function preloadAssets() {
  const keys = ['walk', 'point', 'kick', 'explosion', 'leo', 'fly'];
  try {
    await Promise.all(keys.map(async (k) => {
      sprites[k] = await loadImage(ASSETS[k]);
    }));
    assetsReady = true;
    setPhaseBadge('待命中');
  } catch (err) {
    console.error('Failed to load sprites:', err);
    setPhaseBadge('素材加载失败');
    showToast('请通过本地 HTTP 服务器（如 python3 -m http.server）打开页面');
  }
}

/* ============================================================
 * Original Audio Player (bgm(1).mp3, 怪兽说话.mp3, 爆炸.MP4)
 * ============================================================ */
class OriginalAudio {
  constructor() {
    this.enabled = true;
    this.bgm = new Audio(ASSETS.audio_bgm);
    this.bgm.loop = true;
    this.bgm.volume = 0.45;

    this.voice = new Audio(ASSETS.audio_voice);
    this.voice.volume = 1.0;

    this.explosion = new Audio(ASSETS.audio_explosion);
    this.explosion.volume = 0.65;
  }

  playBgm() {
    if (!this.enabled) return;
    try {
      this.bgm.currentTime = 0;
      this.bgm.play().catch(() => {});
    } catch (_) {}
  }

  stopBgm() {
    try {
      this.bgm.pause();
      this.bgm.currentTime = 0;
    } catch (_) {}
  }

  playVoice() {
    if (!this.enabled) return;
    try {
      this.voice.currentTime = 0;
      this.voice.play().catch(() => {});
    } catch (_) {}
  }

  playExplosion() {
    if (!this.enabled) return;
    try {
      this.explosion.currentTime = 0;
      this.explosion.play().catch(() => {});
    } catch (_) {}
  }

  stopAll() {
    this.stopBgm();
    try { this.voice.pause(); this.voice.currentTime = 0; } catch (_) {}
    try { this.explosion.pause(); this.explosion.currentTime = 0; } catch (_) {}
  }
}

const audio = new OriginalAudio();

/* ============================================================
 * Desktop Files & UI
 * ============================================================ */
const INITIAL_FILES = [
  { id: 'f1', name: '期末论文_终极最终版.docx', type: 'doc', size: '2.4 MB', col: 1, row: 0 },
  { id: 'f2', name: '老板画的大饼.pptx', type: 'ppt', size: '18.6 MB', col: 1, row: 1 },
  { id: 'f3', name: '祖传屎山代码.zip', type: 'zip', size: '420 MB', col: 1, row: 2 },
  { id: 'f4', name: '摸鱼记录表.xlsx', type: 'xls', size: '856 KB', col: 2, row: 0 },
  { id: 'f5', name: '需求变更第99版.pdf', type: 'pdf', size: '5.1 MB', col: 2, row: 1 },
  { id: 'f6', name: '黑历史自拍.jpg', type: 'img', size: '4.2 MB', col: 2, row: 2 },
  { id: 'f7', name: '新建文件夹 (7)', type: 'folder', size: '12 项', col: 3, row: 0 },
];

const EXTRA_FILE_POOL = [
  { name: '加班通知.docx', type: 'doc', size: '128 KB' },
  { name: '临时测试_别删.zip', type: 'zip', size: '1.2 GB' },
  { name: '周报_复制_最终.pptx', type: 'ppt', size: '9.4 MB' },
  { name: '神秘报错日志.pdf', type: 'pdf', size: '64 MB' },
  { name: '预算砍半表.xlsx', type: 'xls', size: '312 KB' },
  { name: '忘记命名的截图.jpg', type: 'img', size: '3.8 MB' },
  { name: '待整理资料', type: 'folder', size: '48 项' },
];

const FILE_COLORS = {
  doc: '#3b82f6',
  ppt: '#f97316',
  zip: '#eab308',
  xls: '#22c55e',
  pdf: '#ef4444',
  img: '#06b6d4',
  folder: '#f59e0b',
};

let desktopFiles = [];
let trashedFiles = [];
let destroyedCount = 0;
let selectedFileId = null;
let contextTargetId = null;
let extraCounter = 0;

function getFileIconSVG(type) {
  if (type === 'folder') {
    return `<svg width="46" height="46" viewBox="0 0 48 48" fill="none">
      <path d="M5 13C5 10.8 6.8 9 9 9H18.5L22.5 13H39C41.2 13 43 14.8 43 17V36C43 38.2 41.2 40 39 40H9C6.8 40 5 38.2 5 36V13Z" fill="#f59e0b"/>
      <path d="M5 18H43V36C43 38.2 41.2 40 39 40H9C6.8 40 5 38.2 5 36V18Z" fill="#fbbf24"/>
    </svg>`;
  }
  const color = FILE_COLORS[type] || '#64748b';
  const label = type.toUpperCase();
  return `<svg width="46" height="46" viewBox="0 0 48 48" fill="none">
    <path d="M10 6C10 4.9 10.9 4 12 4H29L38 13V42C38 43.1 37.1 44 36 44H12C10.9 44 10 43.1 10 42V6Z" fill="#f8fafc"/>
    <path d="M29 4L38 13H31C29.9 13 29 12.1 29 11V4Z" fill="#cbd5e1"/>
    <rect x="7" y="24" width="26" height="13" rx="3" fill="${color}"/>
    <text x="20" y="33.5" text-anchor="middle" fill="#ffffff" font-size="8.5" font-weight="800" font-family="sans-serif">${label}</text>
  </svg>`;
}

function getTrashIconSVG(hasItems) {
  return `<svg width="48" height="48" viewBox="0 0 48 48" fill="none">
    <path d="M14 14H34L32 41C31.9 42.1 31 43 29.9 43H18.1C17 43 16.1 42.1 16 41L14 14Z" fill="#94a3b8" stroke="#e2e8f0" stroke-width="1.8"/>
    <rect x="11" y="10" width="26" height="4.5" rx="2" fill="#cbd5e1"/>
    <path d="M19 10V7.5C19 6.7 19.7 6 20.5 6H27.5C28.3 6 29 6.7 29 7.5V10" stroke="#cbd5e1" stroke-width="2"/>
    <line x1="20" y1="19" x2="20.5" y2="37" stroke="#475569" stroke-width="2" stroke-linecap="round"/>
    <line x1="24" y1="19" x2="24" y2="37" stroke="#475569" stroke-width="2" stroke-linecap="round"/>
    <line x1="28" y1="19" x2="27.5" y2="37" stroke="#475569" stroke-width="2" stroke-linecap="round"/>
    ${hasItems ? `<path d="M16 12L21 7L27 11L32 8L33 13H15Z" fill="#fef08a"/>` : ''}
  </svg>`;
}

function computeFilePosition(col, row) {
  const stage = document.getElementById('desktop-icons');
  const w = stage.clientWidth || window.innerWidth;
  const isNarrow = w < 640;
  const startX = isNarrow ? 16 : Math.min(250, Math.max(130, Math.floor(w * 0.25)));
  const colW = isNarrow ? 102 : 126;
  const rowH = isNarrow ? 106 : 114;
  const maxCols = Math.max(2, Math.floor((w - startX - 24) / colW));
  const idx = (col - 1) * 3 + row;
  const c = idx % maxCols;
  const r = Math.floor(idx / maxCols);
  return {
    x: Math.min(w - 108, startX + c * colW),
    y: 22 + r * rowH,
  };
}

function initFiles() {
  desktopFiles = INITIAL_FILES.map(f => {
    const pos = computeFilePosition(f.col, f.row);
    return { ...f, x: pos.x, y: pos.y };
  });
  renderDesktop();
}

function renderDesktop() {
  const container = document.getElementById('desktop-icons');
  container.innerHTML = '';

  const binEl = document.createElement('div');
  binEl.id = 'recycle-bin-icon';
  binEl.className = 'desktop-item';
  binEl.style.left = '18px';
  binEl.style.top = '22px';
  binEl.innerHTML = `
    <div class="bin-icon-wrap">
      ${getTrashIconSVG(trashedFiles.length > 0)}
      ${trashedFiles.length > 0 ? `<span class="bin-count-pill">${trashedFiles.length}</span>` : ''}
    </div>
    <div class="desktop-item-label">回收站</div>
  `;
  binEl.addEventListener('click', (e) => {
    e.stopPropagation();
    if (sniperMode) return;
    openTrashModal();
  });
  container.appendChild(binEl);

  desktopFiles.forEach(file => {
    const el = document.createElement('div');
    el.className = 'desktop-item' + (selectedFileId === file.id ? ' selected' : '');
    if (monster.targetFile && monster.targetFile.id === file.id && monster.state !== 'idle') {
      el.classList.add('locked-target');
    }
    el.dataset.fileId = file.id;
    el.style.left = file.x + 'px';
    el.style.top = file.y + 'px';
    el.innerHTML = `
      <div>${getFileIconSVG(file.type)}</div>
      <div class="desktop-item-label" title="${file.name}">${file.name}</div>
    `;

    el.addEventListener('click', (e) => {
      e.stopPropagation();
      hideContextMenu();
      if (monster.state !== 'idle') return;
      selectedFileId = file.id;
      renderDesktop();
    });

    el.addEventListener('dblclick', (e) => {
      e.stopPropagation();
      if (monster.state !== 'idle' || sniperMode) return;
      summonMonsterForFile(file);
    });

    el.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (monster.state !== 'idle' || sniperMode) return;
      selectedFileId = file.id;
      renderDesktop();
      openContextMenu(e.clientX, e.clientY, file);
    });

    let dragStartX = 0, dragStartY = 0, origX = 0, origY = 0, dragging = false;
    el.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 || sniperMode || monster.state !== 'idle') return;
      dragStartX = e.clientX;
      dragStartY = e.clientY;
      origX = file.x;
      origY = file.y;
      dragging = true;
      el.setPointerCapture(e.pointerId);
    });
    el.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      const dx = e.clientX - dragStartX;
      const dy = e.clientY - dragStartY;
      if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
        const maxX = container.clientWidth - 100;
        const maxY = container.clientHeight - 104;
        file.x = Math.max(10, Math.min(maxX, origX + dx));
        file.y = Math.max(10, Math.min(maxY, origY + dy));
        el.style.left = file.x + 'px';
        el.style.top = file.y + 'px';
      }
    });
    el.addEventListener('pointerup', () => { dragging = false; });

    container.appendChild(el);
  });

  document.getElementById('trash-badge').textContent = trashedFiles.length;
  document.getElementById('destroyed-count').textContent = destroyedCount;
}

/* ============================================================
 * Sniper Mode & Context Menu
 * ============================================================ */
let sniperMode = false;
const sniperOverlay = document.getElementById('sniper-overlay');
const sniperReticle = document.getElementById('sniper-reticle');
const sniperReadout = document.getElementById('sniper-lock-readout');

function enterSniperMode() {
  if (!assetsReady) {
    showToast('原版素材还在加载中，请稍候...');
    return;
  }
  if (monster.state !== 'idle') {
    showToast('大将怪兽正在执行任务，请稍候！');
    return;
  }
  if (desktopFiles.length === 0) {
    showToast('桌面空啦！先点「新建倒霉文件」或从回收站恢复吧');
    return;
  }
  hideContextMenu();
  sniperMode = true;
  sniperOverlay.classList.add('active');
  sniperReticle.classList.add('visible');
  setPhaseBadge('🎯 狙击瞄准中');
}

function exitSniperMode() {
  sniperMode = false;
  sniperOverlay.classList.remove('active');
  sniperReticle.classList.remove('visible');
  document.querySelectorAll('.desktop-item.sniper-hover').forEach(el => el.classList.remove('sniper-hover'));
  if (monster.state === 'idle') setPhaseBadge('待命中');
}

function findFileAtClientPoint(cx, cy) {
  const items = document.querySelectorAll('#desktop-icons .desktop-item[data-file-id]');
  for (const el of items) {
    const rect = el.getBoundingClientRect();
    if (cx >= rect.left - 6 && cx <= rect.right + 6 && cy >= rect.top - 6 && cy <= rect.bottom + 6) {
      const id = el.dataset.fileId;
      return { el, file: desktopFiles.find(f => f.id === id) };
    }
  }
  return null;
}

sniperOverlay.addEventListener('pointermove', (e) => {
  if (!sniperMode) return;
  sniperReticle.style.left = e.clientX + 'px';
  sniperReticle.style.top = e.clientY + 'px';

  const hit = findFileAtClientPoint(e.clientX, e.clientY);
  document.querySelectorAll('.desktop-item.sniper-hover').forEach(el => el.classList.remove('sniper-hover'));
  if (hit && hit.file) {
    hit.el.classList.add('sniper-hover');
    sniperReadout.textContent = `🎯 已锁定目标：${hit.file.name} (${hit.file.size}) — 点击左键召唤大将怪兽！`;
  } else {
    sniperReadout.textContent = '移动红色准星瞄准桌面文件并点击 · 按 ESC 取消';
  }
});

sniperOverlay.addEventListener('click', (e) => {
  if (!sniperMode) return;
  const hit = findFileAtClientPoint(e.clientX, e.clientY);
  if (hit && hit.file) {
    exitSniperMode();
    summonMonsterForFile(hit.file);
  } else {
    showToast('请将红色准星对准任意桌面文件点击！');
  }
});

const ctxMenu = document.getElementById('context-menu');
function openContextMenu(x, y, file) {
  contextTargetId = file.id;
  document.getElementById('ctx-filename').textContent = `${file.name} (${file.size})`;
  ctxMenu.classList.add('open');
  const mw = ctxMenu.offsetWidth || 224;
  const mh = ctxMenu.offsetHeight || 150;
  ctxMenu.style.left = Math.min(window.innerWidth - mw - 12, x) + 'px';
  ctxMenu.style.top = Math.min(window.innerHeight - mh - 64, y) + 'px';
}
function hideContextMenu() {
  ctxMenu.classList.remove('open');
  contextTargetId = null;
}

document.getElementById('ctx-summon').addEventListener('click', () => {
  const file = desktopFiles.find(f => f.id === contextTargetId);
  hideContextMenu();
  if (file) summonMonsterForFile(file);
});
document.getElementById('ctx-open').addEventListener('click', () => {
  const file = desktopFiles.find(f => f.id === contextTargetId);
  hideContextMenu();
  if (file) showToast(`已预览「${file.name}」— 还是让大将怪兽踢爆它更解压！`);
});
document.getElementById('ctx-info').addEventListener('click', () => {
  const file = desktopFiles.find(f => f.id === contextTargetId);
  hideContextMenu();
  if (file) showToast(`${file.name} · 大小 ${file.size} · 状态：瑟瑟发抖`);
});

document.addEventListener('click', () => hideContextMenu());
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (sniperMode) exitSniperMode();
    hideContextMenu();
    closeTrashModal();
  }
});

/* ============================================================
 * Original 5x3 Spritesheet Animator (8 FPS)
 * ============================================================ */
const canvas = document.getElementById('monster-canvas');
const ctx = canvas.getContext('2d');
const stageEl = document.getElementById('desktop-stage');
const speechBubble = document.getElementById('speech-bubble');
const choicePanel = document.getElementById('choice-panel');

function resizeCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = stageEl.clientWidth * dpr;
  canvas.height = stageEl.clientHeight * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

const MONSTER_H = 250;
const MONSTER_W = Math.round(MONSTER_H * (225 / 400));
const EXPLOSION_H = 185;
const EXPLOSION_W = Math.round(EXPLOSION_H * (1440 / 1920));

const monster = {
  state: 'idle', // idle | walk | point | dialog | kick | leo | fly | walk_away
  spriteKey: 'walk',
  frames: [],
  framePos: 0,
  frameTimer: 0,
  loop: true,
  flip: false,
  x: -MONSTER_W,
  y: 200,
  startX: -MONSTER_W,
  endX: 200,
  walkElapsed: 0,
  walkDuration: 3.5,
  flyElapsed: 0,
  flyStartX: 0,
  flyEndX: 0,
  fileCenterX: 300,
  fileCenterY: 200,
  targetFile: null,
  kickExploded: false,
  shakeTime: 0,
};

const explosion = {
  active: false,
  x: 0,
  y: 0,
  framePos: 0,
  frameTimer: 0,
};

let debris = [];

function setMonsterAnimation(spriteKey, { loop = true, frameIndices = null } = {}) {
  monster.spriteKey = spriteKey;
  monster.frames = frameIndices ? [...frameIndices] : Array.from({ length: COLS * ROWS }, (_, i) => i);
  monster.framePos = 0;
  monster.frameTimer = 0;
  monster.loop = loop;
}

function drawSpritesheetFrame(img, frameIdx, x, y, drawW, drawH, flip = false) {
  if (!img) return;
  const fw = img.width / COLS;
  const fh = img.height / ROWS;
  const col = frameIdx % COLS;
  const row = Math.floor(frameIdx / COLS);

  ctx.save();
  if (flip) {
    ctx.translate(x + drawW, y);
    ctx.scale(-1, 1);
    ctx.drawImage(img, col * fw, row * fh, fw, fh, 0, 0, drawW, drawH);
  } else {
    ctx.drawImage(img, col * fw, row * fh, fw, fh, x, y, drawW, drawH);
  }
  ctx.restore();
}

function getFileCenterInStage(file) {
  const el = document.querySelector(`.desktop-item[data-file-id="${file.id}"]`);
  const stageRect = stageEl.getBoundingClientRect();
  if (el) {
    const r = el.getBoundingClientRect();
    return {
      x: r.left - stageRect.left + r.width / 2,
      y: r.top - stageRect.top + r.height / 2,
    };
  }
  return { x: file.x + 48, y: file.y + 84 };
}

function summonMonsterForFile(file) {
  if (!assetsReady) {
    showToast('原版素材加载中，请稍候...');
    return;
  }
  if (monster.state !== 'idle') return;

  monster.targetFile = file;
  const center = getFileCenterInStage(file);
  monster.fileCenterX = center.x;
  monster.fileCenterY = center.y;

  const stageW = stageEl.clientWidth;
  const stageH = stageEl.clientHeight;

  if (center.x < MONSTER_W + 45 && stageW > 360) {
    monster.flip = true;
    monster.startX = stageW + 20;
    monster.endX = center.x + 28;
  } else {
    monster.flip = false;
    monster.startX = -MONSTER_W;
    monster.endX = center.x - MONSTER_W - 22;
  }

  monster.x = monster.startX;
  monster.y = Math.max(58, Math.min(stageH - MONSTER_H - 58, center.y - MONSTER_H / 2 + 45));

  const dist = Math.abs(monster.endX - monster.startX);
  monster.walkDuration = Math.max(1.8, Math.min(4.2, dist / 210));
  monster.walkElapsed = 0;
  monster.kickExploded = false;
  monster.state = 'walk';

  setMonsterAnimation('walk', { loop: true });
  audio.playBgm();
  setPhaseBadge('🦖 大将怪兽嚣张登场...');
  renderDesktop();
}

function showDialogUI() {
  const stageW = stageEl.clientWidth;
  const stageH = stageEl.clientHeight;
  const centerX = monster.x + MONSTER_W / 2;

  const bx = Math.max(115, Math.min(stageW - 115, centerX));
  const by = Math.max(92, monster.y - 12);
  speechBubble.style.left = bx + 'px';
  speechBubble.style.top = by + 'px';
  speechBubble.classList.add('visible');

  const cx = Math.max(165, Math.min(stageW - 165, centerX));
  const cy = Math.min(stageH - 116, monster.y + MONSTER_H - 12);
  choicePanel.style.left = cx + 'px';
  choicePanel.style.top = cy + 'px';
  choicePanel.classList.add('visible');
}

function hideDialogUI() {
  speechBubble.classList.remove('visible');
  choicePanel.classList.remove('visible');
}

function startPhase3Kick() {
  if (monster.state !== 'dialog') return;
  hideDialogUI();
  monster.state = 'kick';
  monster.kickExploded = false;
  setMonsterAnimation('kick', { loop: false });
  setPhaseBadge('💥 一脚踢爆粉碎！');
}

function cancelKick() {
  if (monster.state !== 'dialog') return;
  hideDialogUI();
  monster.state = 'walk_away';
  monster.flip = !monster.flip;
  setMonsterAnimation('walk', { loop: true });
  audio.stopBgm();
  setPhaseBadge('😤 哼，算你走运');
  showToast('大将怪兽转身离去，放过了这个文件');
}

document.getElementById('btn-yes').addEventListener('click', startPhase3Kick);
document.getElementById('btn-ying').addEventListener('click', startPhase3Kick);
document.getElementById('btn-cancel-kick').addEventListener('click', cancelKick);

function triggerOriginalExplosion() {
  audio.playExplosion();
  monster.shakeTime = 0.45;

  explosion.active = true;
  explosion.framePos = 0;
  explosion.frameTimer = 0;
  explosion.x = monster.fileCenterX - EXPLOSION_W / 2;
  explosion.y = monster.fileCenterY - EXPLOSION_H / 2 - 22;

  const file = monster.targetFile;
  const fileColor = file ? (FILE_COLORS[file.type] || '#38bdf8') : '#38bdf8';
  const dir = monster.flip ? -1 : 1;
  for (let i = 0; i < 18; i++) {
    const ang = -Math.PI * 0.75 + Math.random() * Math.PI * 1.1;
    const spd = 150 + Math.random() * 280;
    debris.push({
      x: monster.fileCenterX,
      y: monster.fileCenterY,
      vx: Math.cos(ang) * spd * dir + dir * 90,
      vy: Math.sin(ang) * spd - 120,
      w: 7 + Math.random() * 9,
      h: 8 + Math.random() * 10,
      color: i % 3 === 0 ? '#f8fafc' : i % 3 === 1 ? fileColor : '#94a3b8',
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 16,
      life: 0,
      maxLife: 0.9 + Math.random() * 0.45,
    });
  }

  if (file) {
    desktopFiles = desktopFiles.filter(f => f.id !== file.id);
    trashedFiles.unshift({ ...file, deletedAt: new Date().toLocaleTimeString() });
    destroyedCount++;
    if (selectedFileId === file.id) selectedFileId = null;
    renderDesktop();

    const binIcon = document.getElementById('recycle-bin-icon');
    if (binIcon) {
      binIcon.classList.remove('bin-shaking');
      void binIcon.offsetWidth;
      binIcon.classList.add('bin-shaking');
    }
    showToast(`💥 「${file.name}」已被踢爆粉碎！（已安全移入回收站）`);
  }
}

function finishSequence() {
  monster.state = 'idle';
  monster.targetFile = null;
  hideDialogUI();
  audio.stopAll();
  setPhaseBadge('待命中');
  renderDesktop();
}

/* ============================================================
 * Main Loop
 * ============================================================ */
let lastTime = performance.now();

function tick(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;

  if (monster.shakeTime > 0) {
    monster.shakeTime -= dt;
    const mag = 13 * Math.max(0, monster.shakeTime / 0.45);
    stageEl.style.transform = `translate(${(Math.random() - 0.5) * 2 * mag}px, ${(Math.random() - 0.5) * 2 * mag}px)`;
  } else if (stageEl.style.transform) {
    stageEl.style.transform = '';
  }

  if (monster.state !== 'idle') {
    if (monster.state === 'walk') {
      monster.walkElapsed += dt;
      const p = Math.min(1, monster.walkElapsed / monster.walkDuration);
      const ease = 1 - (1 - p) * (1 - p);
      monster.x = monster.startX + (monster.endX - monster.startX) * ease;
      if (p >= 1) {
        monster.state = 'point';
        setMonsterAnimation('point', { loop: false, frameIndices: [11, 12, 13, 14] });
        audio.playVoice();
        setPhaseBadge('👉 喂，是这个吗？');
      }
    } else if (monster.state === 'fly') {
      monster.flyElapsed += dt;
      const p = Math.min(1, monster.flyElapsed / 2.0);
      const ease = p * p;
      monster.x = monster.flyStartX + (monster.flyEndX - monster.flyStartX) * ease;
      if (p >= 1) {
        finishSequence();
      }
    } else if (monster.state === 'walk_away') {
      const dir = monster.flip ? -1 : 1;
      monster.x += dir * 240 * dt;
      if (monster.x < -MONSTER_W - 20 || monster.x > stageEl.clientWidth + 20) {
        finishSequence();
      }
    }

    if (monster.state !== 'idle' && monster.state !== 'dialog') {
      monster.frameTimer += dt;
      const step = 1 / FPS;
      while (monster.frameTimer >= step) {
        monster.frameTimer -= step;
        monster.framePos++;

        if (monster.state === 'kick' && monster.framePos === 5 && !monster.kickExploded) {
          monster.kickExploded = true;
          triggerOriginalExplosion();
        }

        if (monster.framePos >= monster.frames.length) {
          if (monster.loop) {
            monster.framePos = 0;
          } else {
            monster.framePos = monster.frames.length - 1;
            if (monster.state === 'point') {
              monster.state = 'dialog';
              showDialogUI();
            } else if (monster.state === 'kick') {
              monster.state = 'leo';
              setMonsterAnimation('leo', { loop: false });
              setPhaseBadge('✨ 雷欧炫酷收招！');
            } else if (monster.state === 'leo') {
              monster.state = 'fly';
              monster.flyElapsed = 0;
              monster.flyStartX = monster.x;
              monster.flyEndX = monster.flip ? -MONSTER_W - 200 : stageEl.clientWidth + 200;
              setMonsterAnimation('fly', { loop: true });
              setPhaseBadge('🚀 飞离退场！');
            }
            break;
          }
        }
      }
    }
  }

  if (explosion.active) {
    explosion.frameTimer += dt;
    const step = 1 / FPS;
    while (explosion.frameTimer >= step) {
      explosion.frameTimer -= step;
      explosion.framePos++;
      if (explosion.framePos >= COLS * ROWS) {
        explosion.active = false;
        break;
      }
    }
  }

  ctx.clearRect(0, 0, stageEl.clientWidth, stageEl.clientHeight);

  if (monster.state !== 'idle' && monster.frames.length > 0) {
    const frameIdx = monster.frames[Math.min(monster.framePos, monster.frames.length - 1)];
    drawSpritesheetFrame(
      sprites[monster.spriteKey],
      frameIdx,
      monster.x,
      monster.y,
      MONSTER_W,
      MONSTER_H,
      monster.flip
    );
  }

  if (explosion.active) {
    drawSpritesheetFrame(
      sprites.explosion,
      explosion.framePos,
      explosion.x,
      explosion.y,
      EXPLOSION_W,
      EXPLOSION_H,
      false
    );
  }

  for (let i = debris.length - 1; i >= 0; i--) {
    const p = debris[i];
    p.life += dt;
    if (p.life >= p.maxLife) { debris.splice(i, 1); continue; }
    p.vy += 580 * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.rot += p.vrot * dt;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.globalAlpha = Math.max(0, 1 - p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
    ctx.restore();
  }

  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);

/* ============================================================
 * Taskbar, Recycle Bin & Toast
 * ============================================================ */
function setPhaseBadge(text) {
  document.getElementById('phase-badge').textContent = text;
}

let toastTimer = null;
function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2800);
}

document.getElementById('btn-sniper').addEventListener('click', () => {
  if (sniperMode) exitSniperMode();
  else enterSniperMode();
});

document.getElementById('btn-quick-kick').addEventListener('click', () => {
  if (monster.state !== 'idle') {
    showToast('大将怪兽正在踢人中，别急！');
    return;
  }
  if (desktopFiles.length === 0) {
    showToast('桌面没有文件啦！点「新建倒霉文件」或恢复回收站吧');
    return;
  }
  if (sniperMode) exitSniperMode();
  const chosen = desktopFiles[Math.floor(Math.random() * desktopFiles.length)];
  summonMonsterForFile(chosen);
});

document.getElementById('btn-add-file').addEventListener('click', () => {
  const tpl = EXTRA_FILE_POOL[extraCounter % EXTRA_FILE_POOL.length];
  extraCounter++;
  const stage = document.getElementById('desktop-icons');
  const w = Math.max(320, stage.clientWidth - 130);
  const h = Math.max(200, stage.clientHeight - 130);
  const newFile = {
    id: 'extra_' + Date.now() + '_' + extraCounter,
    name: tpl.name,
    type: tpl.type,
    size: tpl.size,
    x: Math.floor(140 + Math.random() * Math.max(40, w - 140)),
    y: Math.floor(24 + Math.random() * Math.max(40, h - 24)),
  };
  desktopFiles.push(newFile);
  renderDesktop();
  showToast(`已生成倒霉文件「${newFile.name}」`);
});

document.getElementById('btn-sound').addEventListener('click', () => {
  audio.enabled = !audio.enabled;
  if (!audio.enabled) audio.stopAll();
  document.getElementById('sound-icon').textContent = audio.enabled ? '🔊' : '🔇';
  document.getElementById('sound-label').textContent = audio.enabled ? '原版音效开' : '已静音';
});

const trashModal = document.getElementById('trash-modal');
function openTrashModal() {
  const list = document.getElementById('trash-list');
  if (trashedFiles.length === 0) {
    list.innerHTML = `<div class="trash-empty">回收站空空如也，快召唤大将怪兽踢爆几个文件吧！</div>`;
  } else {
    list.innerHTML = trashedFiles.map(f => `
      <div class="trash-row">
        <div class="trash-row-info">
          <div class="trash-row-name">${f.name}</div>
          <div class="trash-row-meta">${f.size} · 踢爆于 ${f.deletedAt}</div>
        </div>
        <button type="button" data-restore-id="${f.id}" class="btn-restore-one">恢复</button>
      </div>
    `).join('');
    list.querySelectorAll('[data-restore-id]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.restoreId;
        const idx = trashedFiles.findIndex(f => f.id === id);
        if (idx !== -1) {
          const [restored] = trashedFiles.splice(idx, 1);
          desktopFiles.push(restored);
          renderDesktop();
          openTrashModal();
          showToast(`已从回收站捞回「${restored.name}」`);
        }
      });
    });
  }
  trashModal.classList.add('open');
}

function closeTrashModal() {
  trashModal.classList.remove('open');
}

document.getElementById('btn-open-trash').addEventListener('click', openTrashModal);
document.getElementById('btn-close-trash').addEventListener('click', closeTrashModal);
trashModal.addEventListener('click', (e) => {
  if (e.target === trashModal) closeTrashModal();
});
document.getElementById('btn-restore-all').addEventListener('click', () => {
  if (trashedFiles.length === 0) return;
  desktopFiles.push(...trashedFiles);
  trashedFiles = [];
  renderDesktop();
  closeTrashModal();
  showToast('已恢复所有被踢爆的文件！');
});

initFiles();
preloadAssets();
