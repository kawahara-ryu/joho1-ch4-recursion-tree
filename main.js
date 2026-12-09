// === Audio System ===
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
let isMuted = false;

function playTone(freq, type, dur, vol = 0.1) {
  if (isMuted) return;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
  gain.gain.setValueAtTime(vol, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start();
  osc.stop(audioCtx.currentTime + dur);
}

function playClick() { playTone(600, 'sine', 0.1, 0.05); }
function playBaseCase() { playTone(1200, 'sine', 0.05, 0.02); }
function playExplosion() {
  if (isMuted) return;
  const bufferSize = audioCtx.sampleRate * 2;
  const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
  const noise = audioCtx.createBufferSource();
  noise.buffer = buffer;
  const filter = audioCtx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 1000;
  const gain = audioCtx.createGain();
  gain.gain.setValueAtTime(1, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 1.5);
  noise.connect(filter);
  filter.connect(gain);
  gain.connect(audioCtx.destination);
  noise.start();
}

// === App State ===
let safetyOn = true;
let isCrashing = false;
let crashTimer = null;

let time = 0;
let particles = [];
let audioPulse = 0;
let branchCount = 0;
let currentBranchLimit = 0;
let animSpeed = 0.2; // アニメーション速度を遅くしてハイライトを分かりやすく
let lastCodeState = 0;

let mouseX = window.innerWidth / 2;
let forceBend = 0;

// Images
const imgCat = new Image();
imgCat.src = 'hacker_cat.png';

// UI Elements
const canvas = document.getElementById('fractalCanvas');
const ctx = canvas.getContext('2d');
const depthSlider = document.getElementById('depthSlider');
const angleSlider = document.getElementById('angleSlider');
const factorSlider = document.getElementById('factorSlider');
const asymSlider = document.getElementById('asymSlider');
const safetyBtn = document.getElementById('safetySwitch');
const animToggle = document.getElementById('animToggle');
const mouseToggle = document.getElementById('mouseToggle');
const themeSelect = document.getElementById('themeSelect');
const artSelect = document.getElementById('artSelect');

canvas.addEventListener('mousemove', (e) => {
  const rect = canvas.getBoundingClientRect();
  mouseX = e.clientX - rect.left;
});
// スマホのタッチも対応
canvas.addEventListener('touchmove', (e) => {
  const rect = canvas.getBoundingClientRect();
  mouseX = e.touches[0].clientX - rect.left;
});

function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById(id).classList.add('active');
}

function startGame() {
  if (audioCtx.state === 'suspended') audioCtx.resume();
  playClick();
  showScreen('screen-game');
  resizeCanvas();
  resetAnim();
  requestAnimationFrame(renderLoop);
}

function goToTitle() {
  playClick();
  showScreen('screen-title');
}

function resizeCanvas() {
  const panel = document.querySelector('.canvas-panel');
  canvas.width = panel.clientWidth;
  canvas.height = panel.clientHeight;
}
window.addEventListener('resize', () => {
  if (document.getElementById('screen-game').classList.contains('active')) {
    resizeCanvas();
    resetAnim();
  }
});

// === Theme Handling ===
function changeTheme() {
  playClick();
  const theme = themeSelect.value;
  const panel = document.querySelector('.canvas-panel');
  panel.className = 'canvas-panel'; // reset
  
  if (theme !== 'cyber') panel.classList.add('bg-' + theme);
  resetAnim();
}

function getThemeColors(depth) {
  const theme = themeSelect.value;
  if (theme === 'sakura') return { stroke: `hsl(330, 100%, ${60 + depth * 3}%)`, glow: `hsl(330, 100%, 70%)`, pColor: '#ff99cc' };
  if (theme === 'lava') return { stroke: `hsl(${10 + depth * 5}, 100%, 50%)`, glow: '#ff3300', pColor: '#ffcc00' };
  if (theme === 'matrix') return { stroke: `hsl(120, 100%, ${30 + depth * 5}%)`, glow: '#00ff00', pColor: '#00ff00' };
  
  // Default cyber neon
  const hue = 170 + (10 - depth) * 15;
  return { stroke: `hsl(${hue}, 100%, 50%)`, glow: `hsl(${hue}, 100%, 50%)`, pColor: '#00ffcc' };
}

// === Presets ===
function applyPreset(name) {
  playClick();
  asymSlider.value = 0;
  if (name === 'standard') { depthSlider.value = 6; angleSlider.value = 20; factorSlider.value = 0.75; }
  else if (name === 'fern') { depthSlider.value = 8; angleSlider.value = 15; factorSlider.value = 0.85; asymSlider.value = -15; }
  else if (name === 'snowflake') { depthSlider.value = 5; angleSlider.value = 60; factorSlider.value = 0.50; }
  else if (name === 'dna') { depthSlider.value = 10; angleSlider.value = 5; factorSlider.value = 0.85; asymSlider.value = 10; }
  resetAnim();
}

function resetAnim() {
  currentBranchLimit = 0;
  particles = [];
  lastCodeState = 0;
  
  document.getElementById('depthVal').textContent = depthSlider.value;
  document.getElementById('angleVal').textContent = angleSlider.value;
  document.getElementById('factorVal').textContent = parseFloat(factorSlider.value).toFixed(2);
  document.getElementById('asymVal').textContent = asymSlider.value;
}

// Event Listeners
depthSlider.addEventListener('input', resetAnim);
angleSlider.addEventListener('input', resetAnim);
factorSlider.addEventListener('input', resetAnim);
asymSlider.addEventListener('input', resetAnim);
animToggle.addEventListener('change', resetAnim);

function toggleSafety() {
  playClick();
  safetyOn = !safetyOn;
  
  if (safetyOn) {
    safetyBtn.className = 'btn-safety on';
    safetyBtn.textContent = 'ON (安全)';
    resetAnim();
  } else {
    safetyBtn.className = 'btn-safety off';
    safetyBtn.textContent = 'OFF (危険)';
    playTone(300, 'sawtooth', 0.5, 0.2); // 警告音
    resetAnim();
  }
}

// === Base Case Arts ===
function drawSakura(x, y, angle) {
  ctx.fillStyle = '#ff99cc';
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.ellipse(0, -5, 3, 6, 0, 0, Math.PI*2);
  ctx.fill();
  ctx.restore();
}

function drawFire(x, y) {
  ctx.fillStyle = '#ff3300';
  ctx.beginPath();
  ctx.moveTo(x, y-15);
  ctx.quadraticCurveTo(x+8, y, x, y+5);
  ctx.quadraticCurveTo(x-8, y, x, y-15);
  ctx.fill();
}

// === Render Loop & Fractal Logic ===
function renderLoop() {
  if (isCrashing) return requestAnimationFrame(renderLoop);
  
  time += 0.05;
  audioPulse = Math.max(0, audioPulse - 0.05);
  
  if (!safetyOn) {
    // 2秒(約120フレーム)で2000回に到達するように、1フレームあたり約17回分増やす
    currentBranchLimit += 17;
  } else if (animToggle.checked) {
    currentBranchLimit += animSpeed;
  } else {
    currentBranchLimit = Infinity;
  }
  
  // マウス追従ロジック
  if (mouseToggle.checked) {
    const targetBend = (mouseX - canvas.width/2) / (canvas.width/2); // -1.0 ~ 1.0
    forceBend += (targetBend - forceBend) * 0.1;
  } else {
    forceBend += (0 - forceBend) * 0.1;
  }
  
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  branchCount = 0;
  lastCodeState = 0;
  
  const depth = parseInt(depthSlider.value);
  const angle = parseInt(angleSlider.value);
  const factor = parseFloat(factorSlider.value);
  const asym = parseInt(asymSlider.value);
  const art = artSelect.value;
  
  const startX = canvas.width / 2;
  const startY = canvas.height - 20;
  const initialLength = canvas.height * 0.25;
  
  ctx.lineCap = 'round';
  const baseGlow = 5 + (audioPulse * 20);
  
  drawBranch(startX, startY, initialLength, -Math.PI / 2, depth, angle, factor, asym, baseGlow, art);
  
  // Update Code Highlight
  if (animToggle.checked || !safetyOn) {
    for(let i=1; i<=6; i++) {
      const el = document.getElementById('code-l' + i);
      if (el) {
        if (i === lastCodeState || (lastCodeState === 0 && i === 6)) el.classList.add('active');
        else el.classList.remove('active');
      }
    }
  }

  // パーティクルの更新と描画
  for (let i = particles.length - 1; i >= 0; i--) {
    let p = particles[i];
    p.y += p.vy;
    p.x += Math.sin(time + p.id) * 2;
    p.life -= 0.015;
    if (p.life <= 0) { particles.splice(i, 1); continue; }
    
    ctx.globalAlpha = p.life;
    ctx.fillStyle = p.color;
    ctx.shadowBlur = baseGlow;
    ctx.shadowColor = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 2, 0, Math.PI*2);
    ctx.fill();
  }
  ctx.globalAlpha = 1.0;
  
  document.getElementById('branchCount').textContent = branchCount;
  requestAnimationFrame(renderLoop);
}

function drawBranch(x, y, len, angleRad, currentDepth, angleOffsetDeg, factor, asym, baseGlow, art) {
  if (branchCount >= currentBranchLimit) return;
  
  if (branchCount === Math.floor(currentBranchLimit)) {
    const frac = currentBranchLimit - Math.floor(currentBranchLimit);
    if (safetyOn && currentDepth === 0) {
      lastCodeState = 2; // ベースケース
    } else {
      if (frac < 0.25) lastCodeState = 1;      // 関数に入った
      else if (frac < 0.50) lastCodeState = 3; // 線を引く
      else if (frac < 0.75) lastCodeState = 4; // 左の枝を呼ぶ
      else lastCodeState = 5;                  // 右の枝を呼ぶ
    }
  }

  // ベースケース（終了条件）
  if (safetyOn && currentDepth === 0) {

    // 先端アートの描画
    if (art === 'sakura') {
      drawSakura(x, y, angleRad);
    } else if (art === 'fire') {
      drawFire(x, y);
    } else if (art === 'cat') {
      ctx.drawImage(imgCat, x - 10, y - 10, 20, 20);
    }

    // デフォルトの光るパーティクル生成
    if (art === 'none') {
      if ((currentBranchLimit === Infinity && Math.random() < 0.02) || 
          (currentBranchLimit !== Infinity && Math.abs(branchCount - currentBranchLimit) < animSpeed)) {
        const pColor = getThemeColors(currentDepth).pColor;
        particles.push({x: x, y: y, vy: 1 + Math.random(), life: 1, color: pColor, id: Math.random()*10});
        if (currentBranchLimit !== Infinity) playBaseCase();
      }
    }
    return;
  }
  
  branchCount++;
  
  // 影響力の計算（マウスフォースとデフォルトの風）
  const sway = Math.sin(time * 0.5 + currentDepth) * 0.05;
  const force = forceBend * 0.5;
  
  const finalAngle = angleRad + sway + force;
  
  const endX = x + len * Math.cos(finalAngle);
  const endY = y + len * Math.sin(finalAngle);
  
  const colors = getThemeColors(currentDepth);
  ctx.lineWidth = Math.max(1, currentDepth);
  ctx.strokeStyle = colors.stroke;
  ctx.shadowBlur = baseGlow;
  ctx.shadowColor = colors.glow;
  
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(endX, endY);
  ctx.stroke();
  
  if (!safetyOn && branchCount > 2000) {
    triggerCrash();
    return;
  }
  
  const nextDepth = safetyOn ? currentDepth - 1 : currentDepth;
  
  // 危険スイッチOFF時：視覚的に「枝全体がウイルスのように増殖する」効果
  if (!safetyOn && Math.random() < 0.15) return;
  
  const angleRadOffsetLeft = (angleOffsetDeg + asym) * Math.PI / 180;
  const angleRadOffsetRight = (angleOffsetDeg - asym) * Math.PI / 180;
  const factorLeft = factor;
  const factorRight = factor * (1.0 - (asym / 150));
  
  drawBranch(endX, endY, len * factorLeft, finalAngle - angleRadOffsetLeft, nextDepth, angleOffsetDeg, factor, asym, baseGlow, art);
  
  drawBranch(endX, endY, len * factorRight, finalAngle + angleRadOffsetRight, nextDepth, angleOffsetDeg, factor, asym, baseGlow, art);
}

function triggerCrash() {
  if (isCrashing) return;
  isCrashing = true;
  playExplosion();
  
  document.getElementById('branchCount').textContent = "ERROR (OVERFLOW)";
  document.getElementById('explosion-overlay').classList.remove('hidden');
  
  let bugCount = 0;
  crashTimer = setInterval(() => {
    ctx.strokeStyle = Math.random() > 0.5 ? '#ff0000' : '#ffffff';
    ctx.shadowBlur = 20;
    ctx.shadowColor = ctx.strokeStyle;
    ctx.beginPath();
    ctx.moveTo(canvas.width / 2, canvas.height);
    ctx.lineTo(Math.random() * canvas.width, Math.random() * canvas.height);
    ctx.stroke();
    
    playTone(100 + Math.random() * 1000, 'sawtooth', 0.05, 0.1);
    
    bugCount++;
    if (bugCount > 50) {
      clearInterval(crashTimer);
      setTimeout(restoreSystem, 3000);
    }
  }, 30);
}

function restoreSystem() {
  isCrashing = false;
  safetyOn = true;
  safetyBtn.className = 'btn-safety on';
  safetyBtn.textContent = 'ON (安全)';
  document.getElementById('explosion-overlay').classList.add('hidden');
  depthSlider.value = 5;
  playClick();
  resetAnim();
}

// === BGM Sequencer ===
let bgmPlaying = false;
let bgmInterval = null;
let bgmStep = 0;

const bgmFreqs = {
  'C3': 130.81, 'D3': 146.83, 'Eb3': 155.56, 'F3': 174.61, 'G3': 196.00, 'Ab3': 207.65, 'Bb3': 233.08,
  'C4': 261.63, 'D4': 293.66, 'Eb4': 311.13, 'F4': 349.23, 'G4': 392.00, 'Ab4': 415.30, 'Bb4': 466.16,
  'C5': 523.25, 'Eb5': 622.25, 'F5': 698.46, 'G5': 783.99
};

const mSeq = [
  'C4', 'Eb4', 'G4', 'C5', 'G4', 'Eb4', 'D4', 'G4',
  'C4', 'Eb4', 'G4', 'C5', 'G4', 'Eb4', 'D4', 'G4',
  'F3', 'Ab3', 'C4', 'F4', 'C4', 'Ab3', 'G3', 'C4',
  'F3', 'Ab3', 'C4', 'F4', 'C4', 'Ab3', 'G3', 'C4'
];

const bSeq = [
  'C3', null, 'C3', null, 'G3', null, 'C3', null,
  'C3', null, 'C3', null, 'G3', null, 'C3', null,
  'F3', null, 'F3', null, 'C4', null, 'F3', null,
  'F3', null, 'F3', null, 'C4', null, 'F3', null
];

function toggleBGM() {
  const btn = document.getElementById('bgm-btn');
  bgmPlaying = !bgmPlaying;
  
  if (bgmPlaying) {
    btn.textContent = '🔈 BGM: ON';
    btn.style.color = 'var(--bg-color)';
    btn.style.background = 'var(--primary)';
    
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
    
    bgmStep = 0;
    bgmInterval = setInterval(playBgmStep, 120);
  } else {
    btn.textContent = '🔈 BGM: OFF';
    btn.style.color = 'var(--primary)';
    btn.style.background = 'rgba(0, 0, 0, 0.7)';
    clearInterval(bgmInterval);
  }
}

function playBgmStep() {
  const mNote = mSeq[bgmStep % mSeq.length];
  const bNote = bSeq[bgmStep % bSeq.length];
  
  if (mNote) {
    playTone(bgmFreqs[mNote], 'square', 0.1, 0.03); 
    audioPulse = 1.0;
  }
  if (bNote) {
    playTone(bgmFreqs[bNote], 'triangle', 0.15, 0.05);
  }
  
  bgmStep++;
}
