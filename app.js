// --- STEP 1: NAVIGATION TAB SWITCHING ---
const navButtons = document.querySelectorAll('.nav-btn');
const tabs = document.querySelectorAll('.tab-content');

navButtons.forEach(button => {
  button.addEventListener('click', () => {
    navButtons.forEach(btn => btn.classList.remove('active'));
    tabs.forEach(tab => tab.classList.remove('active'));

    button.classList.add('active');
    const targetId = button.getAttribute('data-target');
    document.getElementById(targetId).classList.add('active');
  });
});

// --- STEP 2: PHOTO & VIDEO STUDIO LOGIC ---
const mediaUpload = document.getElementById('mediaUpload');
const photoCanvas = document.getElementById('photoCanvas');
const ctx = photoCanvas.getContext('2d');
const videoPlayer = document.getElementById('videoPlayer');
const placeholderText = document.getElementById('placeholderText');
const downloadMediaBtn = document.getElementById('downloadMediaBtn');

let currentImage = null;
let currentObjectURL = null;
let mediaMode = null;

const filters = {
  brightness: 100,
  contrast: 100,
  saturate: 100,
  grayscale: 0,
  sepia: 0,
  blur: 0
};

function showStageMessage(msg) {
  photoCanvas.style.display = 'none';
  videoPlayer.style.display = 'none';
  placeholderText.style.display = 'block';
  placeholderText.textContent = msg;
  downloadMediaBtn.disabled = true;
}

function getFilterString() {
  return `brightness(${filters.brightness}%) contrast(${filters.contrast}%) saturate(${filters.saturate}%) grayscale(${filters.grayscale}%) sepia(${filters.sepia}%) blur(${filters.blur}px)`;
}

function applyFilters() {
  const filterStr = getFilterString();

  if (mediaMode === 'image' && currentImage) {
    ctx.save();
    ctx.filter = 'none';
    ctx.clearRect(0, 0, photoCanvas.width, photoCanvas.height);
    ctx.filter = filterStr;
    ctx.drawImage(currentImage, 0, 0, photoCanvas.width, photoCanvas.height);
    ctx.restore();
  } else if (mediaMode === 'video') {
    videoPlayer.style.filter = filterStr;
  }
}

mediaUpload.addEventListener('change', (e) => {
  const file = e.target.files && e.target.files[0];
  if (!file) return;

  if (currentObjectURL) {
    URL.revokeObjectURL(currentObjectURL);
    currentObjectURL = null;
  }

  const fileURL = URL.createObjectURL(file);
  currentObjectURL = fileURL;

  if (file.type.startsWith('image/')) {
    mediaMode = 'image';
    videoPlayer.pause();
    videoPlayer.removeAttribute('src');
    videoPlayer.style.display = 'none';
    placeholderText.style.display = 'none';

    const img = new Image();
    img.onload = () => {
      const width = img.naturalWidth || img.width;
      const height = img.naturalHeight || img.height;

      if (!width || !height) {
        showStageMessage('This image format could not be read by the browser. Try a JPG or PNG file.');
        return;
      }

      currentImage = img;
      const maxDim = 1600;
      let drawW = width;
      let drawH = height;

      if (drawW > maxDim || drawH > maxDim) {
        const scale = Math.min(maxDim / drawW, maxDim / drawH);
        drawW = Math.round(drawW * scale);
        drawH = Math.round(drawH * scale);
      }

      photoCanvas.width = drawW;
      photoCanvas.height = drawH;
      photoCanvas.style.display = 'block';
      downloadMediaBtn.disabled = false;
      applyFilters();
    };

    img.onerror = () => {
      showStageMessage('Could not load this image (for example, HEIC files may need to be JPG/PNG). Please try another photo.');
    };

    img.src = fileURL;
  } else if (file.type.startsWith('video/')) {
    mediaMode = 'video';
    currentImage = null;
    photoCanvas.style.display = 'none';
    placeholderText.style.display = 'none';
    videoPlayer.style.display = 'block';
    videoPlayer.src = fileURL;
    videoPlayer.load();
    downloadMediaBtn.disabled = false;
    applyFilters();
  } else {
    showStageMessage('Unsupported file type. Please upload an image (JPG, PNG, WEBP) or video.');
  }

  e.target.value = '';
});

Object.keys(filters).forEach(key => {
  const slider = document.getElementById(key);
  const label = document.getElementById(`val-${key}`);

  slider.addEventListener('input', () => {
    filters[key] = slider.value;
    label.textContent = key === 'blur' ? `${slider.value}px` : `${slider.value}%`;
    applyFilters();
  });
});

document.querySelectorAll('.preset-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const preset = btn.getAttribute('data-preset');
    if (preset === 'vintage') {
      Object.assign(filters, { brightness: 110, contrast: 90, saturate: 80, grayscale: 10, sepia: 65, blur: 0 });
    } else if (preset === 'cyber') {
      Object.assign(filters, { brightness: 115, contrast: 135, saturate: 170, grayscale: 0, sepia: 0, blur: 0 });
    } else if (preset === 'noir') {
      Object.assign(filters, { brightness: 105, contrast: 140, saturate: 0, grayscale: 100, sepia: 0, blur: 0 });
    } else {
      Object.assign(filters, { brightness: 100, contrast: 100, saturate: 100, grayscale: 0, sepia: 0, blur: 0 });
    }

    Object.keys(filters).forEach(key => {
      document.getElementById(key).value = filters[key];
      document.getElementById(`val-${key}`).textContent = key === 'blur' ? `${filters[key]}px` : `${filters[key]}%`;
    });
    applyFilters();
  });
});

downloadMediaBtn.addEventListener('click', () => {
  const link = document.createElement('a');
  link.download = `SARAH-MUTHONI-MUTURI-edit-${Date.now()}.png`;

  if (mediaMode === 'image') {
    link.href = photoCanvas.toDataURL('image/png');
    link.click();
  } else if (mediaMode === 'video') {
    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = videoPlayer.videoWidth;
    tempCanvas.height = videoPlayer.videoHeight;
    const tempCtx = tempCanvas.getContext('2d');
    tempCtx.filter = getFilterString();
    tempCtx.drawImage(videoPlayer, 0, 0, tempCanvas.width, tempCanvas.height);
    link.href = tempCanvas.toDataURL('image/png');
    link.click();
  }
});

// --- STEP 3: MUSIC HUB & WAV DOWNLOADER ---
const MUSIC_TRACKS = [
  {
    id: 'neon-pulse',
    title: 'Neon Pulse',
    genre: 'Synthwave',
    durationSec: 6,
    notes: [220, 261.63, 329.63, 392.00, 329.63, 261.63, 293.66, 349.23],
    waveType: 'sawtooth'
  },
  {
    id: 'sunset-chords',
    title: 'Sunset Chords',
    genre: 'Lo-Fi Chill',
    durationSec: 6,
    notes: [196.00, 246.94, 293.66, 369.99, 293.66, 246.94, 220.00, 277.18],
    waveType: 'triangle'
  },
  {
    id: 'starlight-arp',
    title: 'Starlight Arpeggio',
    genre: 'Electronic',
    durationSec: 6,
    notes: [330.00, 440.00, 523.25, 659.25, 523.25, 440.00, 392.00, 493.88],
    waveType: 'sine'
  },
  {
    id: 'deep-horizon',
    title: 'Deep Horizon',
    genre: 'Ambient Bass',
    durationSec: 6,
    notes: [110.00, 110.00, 146.83, 130.81, 110.00, 98.00, 123.47, 110.00],
    waveType: 'square'
  }
];

const trackCardsContainer = document.getElementById('trackCards');
const nowPlayingTitle = document.getElementById('nowPlayingTitle');
const stopMusicBtn = document.getElementById('stopMusicBtn');

let audioCtx = null;
let stopPlaybackTimer = null;
let activeOscillators = [];
let currentlyPlayingId = null;

function stopCurrentTrack() {
  if (stopPlaybackTimer) {
    clearTimeout(stopPlaybackTimer);
    stopPlaybackTimer = null;
  }
  activeOscillators.forEach(osc => {
    try {
      osc.stop();
      osc.disconnect();
    } catch (e) {}
  });
  activeOscillators = [];
  currentlyPlayingId = null;
  nowPlayingTitle.textContent = 'None selected';
  stopMusicBtn.disabled = true;

  document.querySelectorAll('.track-card').forEach(card => card.classList.remove('playing'));
  document.querySelectorAll('.play-btn').forEach(btn => (btn.textContent = 'Play'));
}

function playTrack(track) {
  const wasSameTrack = currentlyPlayingId === track.id;
  stopCurrentTrack();
  if (wasSameTrack) return;

  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }

  currentlyPlayingId = track.id;
  nowPlayingTitle.textContent = `${track.title} (${track.genre})`;
  stopMusicBtn.disabled = false;

  const activeCard = document.querySelector(`.track-card[data-id="${track.id}"]`);
  if (activeCard) {
    activeCard.classList.add('playing');
    const playBtn = activeCard.querySelector('.play-btn');
    if (playBtn) playBtn.textContent = 'Stop';
  }

  const now = audioCtx.currentTime;
  const stepDuration = track.durationSec / track.notes.length;

  track.notes.forEach((freq, idx) => {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = track.waveType;
    osc.frequency.setValueAtTime(freq, now + idx * stepDuration);

    const startTime = now + idx * stepDuration;
    const endTime = startTime + stepDuration * 0.9;

    gain.gain.setValueAtTime(0.001, startTime);
    gain.gain.exponentialRampToValueAtTime(0.12, startTime + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.001, endTime);

    osc.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start(startTime);
    osc.stop(endTime);
    activeOscillators.push(osc);
  });

  stopPlaybackTimer = setTimeout(() => {
    stopCurrentTrack();
  }, track.durationSec * 1000);
}

function renderTrackToWavBlob(track) {
  const sampleRate = 22050;
  const totalSamples = sampleRate * track.durationSec;
  const samples = new Float32Array(totalSamples);
  const stepSamples = Math.floor(totalSamples / track.notes.length);

  for (let n = 0; n < track.notes.length; n++) {
    const freq = track.notes[n];
    const startSample = n * stepSamples;
    const endSample = Math.min(totalSamples, (n + 1) * stepSamples);

    for (let i = startSample; i < endSample; i++) {
      const t = (i - startSample) / sampleRate;
      const localProgress = (i - startSample) / (endSample - startSample);
      const envelope = Math.sin(Math.min(1, localProgress * 10) * (Math.PI / 2)) * (1 - localProgress * 0.65);

      let rawWave = 0;
      const phase = (freq * t) % 1;
      if (track.waveType === 'sine') {
        rawWave = Math.sin(2 * Math.PI * freq * t);
      } else if (track.waveType === 'triangle') {
        rawWave = 2 * Math.abs(2 * phase - 1) - 1;
      } else if (track.waveType === 'square') {
        rawWave = phase < 0.5 ? 1 : -1;
      } else {
        rawWave = 2 * phase - 1;
      }

      samples[i] += rawWave * envelope * 0.25;
    }
  }

  const buffer = new ArrayBuffer(44 + totalSamples * 2);
  const view = new DataView(buffer);

  const writeString = (offset, str) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeString(0, 'RIFF');
  view.setUint32(4, 36 + totalSamples * 2, true);
  writeString(8, 'WAVE');
  writeString(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeString(36, 'data');
  view.setUint32(40, totalSamples * 2, true);

  let offset = 44;
  for (let i = 0; i < totalSamples; i++) {
    const clamped = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(offset, clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff, true);
    offset += 2;
  }

  return new Blob([buffer], { type: 'audio/wav' });
}

function downloadTrack(track) {
  const wavBlob = renderTrackToWavBlob(track);
  const url = URL.createObjectURL(wavBlob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${track.id}-SARAH-MUTHONI-MUTURI.wav`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

if (trackCardsContainer) {
  MUSIC_TRACKS.forEach(track => {
    const card = document.createElement('div');
    card.className = 'track-card';
    card.dataset.id = track.id;

    card.innerHTML = `
      <div>
        <span class="track-genre">${track.genre}</span>
        <h3 class="track-title">${track.title}</h3>
        <p class="track-meta">Duration: ${track.durationSec}s • Format: WAV</p>
      </div>
      <div class="track-actions">
        <button class="track-btn play-btn" type="button">Play</button>
        <button class="track-btn dl-btn" type="button">Download</button>
      </div>
    `;

    card.querySelector('.play-btn').addEventListener('click', () => playTrack(track));
    card.querySelector('.dl-btn').addEventListener('click', () => downloadTrack(track));
    trackCardsContainer.appendChild(card);
  });
}

if (stopMusicBtn) {
  stopMusicBtn.addEventListener('click', stopCurrentTrack);
}

// --- STEP 4: FANCY GAME (NEON STAR RUNNER) ---
const gameCanvas = document.getElementById('gameCanvas');
const gCtx = gameCanvas.getContext('2d');
const scoreDisplay = document.getElementById('gameScore');
const highScoreDisplay = document.getElementById('gameHighScore');
const startGameBtn = document.getElementById('startGameBtn');

let highScore = Number(localStorage.getItem('sarah_arcade_best') || 0);
highScoreDisplay.textContent = highScore;

let gameRunning = false;
let gameOver = false;
let gameScore = 0;
let gameSpeed = 5;
let frameCount = 0;
let animationId = null;

const player = {
  x: 90,
  y: gameCanvas.height / 2,
  radius: 16,
  vy: 0,
  speed: 6,
  trail: []
};

let obstacles = [];
let stars = [];
let particles = [];
const keys = { up: false, down: false };

const bgStars = Array.from({ length: 45 }, () => ({
  x: Math.random() * gameCanvas.width,
  y: Math.random() * gameCanvas.height,
  size: Math.random() * 2 + 0.5,
  speed: Math.random() * 1.5 + 0.5
}));

function spawnBurst(x, y, color, count = 14) {
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const spd = Math.random() * 4 + 1;
    particles.push({
      x,
      y,
      vx: Math.cos(angle) * spd,
      vy: Math.sin(angle) * spd,
      alpha: 1,
      color
    });
  }
}

function resetGame() {
  gameScore = 0;
  gameSpeed = 5;
  frameCount = 0;
  gameOver = false;
  gameRunning = true;
  player.y = gameCanvas.height / 2;
  player.trail = [];
  obstacles = [];
  stars = [];
  particles = [];
  scoreDisplay.textContent = '0';

  if (animationId) cancelAnimationFrame(animationId);
  gameLoop();
}

function drawStartScreen() {
  gCtx.clearRect(0, 0, gameCanvas.width, gameCanvas.height);

  bgStars.forEach(s => {
    gCtx.fillStyle = 'rgba(255, 255, 255, 0.45)';
    gCtx.fillRect(s.x, s.y, s.size, s.size);
  });

  gCtx.save();
  gCtx.textAlign = 'center';
  gCtx.fillStyle = '#ff6ec4';
  gCtx.font = 'bold 34px Segoe UI, sans-serif';
  gCtx.fillText('NEON STAR RUNNER', gameCanvas.width / 2, gameCanvas.height / 2 - 25);

  gCtx.fillStyle = '#cbd5e1';
  gCtx.font = '18px Segoe UI, sans-serif';
  gCtx.fillText('Click "Start / Restart Game" or press Space to launch!', gameCanvas.width / 2, gameCanvas.height / 2 + 20);
  gCtx.restore();
}

function gameLoop() {
  if (!gameRunning) return;

  frameCount++;
  gCtx.clearRect(0, 0, gameCanvas.width, gameCanvas.height);

  bgStars.forEach(s => {
    s.x -= s.speed;
    if (s.x < 0) {
      s.x = gameCanvas.width;
      s.y = Math.random() * gameCanvas.height;
    }
    gCtx.fillStyle = 'rgba(196, 181, 253, 0.4)';
    gCtx.fillRect(s.x, s.y, s.size, s.size);
  });

  if (keys.up) player.y -= player.speed;
  if (keys.down) player.y += player.speed;
  player.y = Math.max(player.radius + 6, Math.min(gameCanvas.height - player.radius - 6, player.y));

  player.trail.push({ x: player.x, y: player.y });
  if (player.trail.length > 14) player.trail.shift();

  player.trail.forEach((pt, idx) => {
    const ratio = (idx + 1) / player.trail.length;
    gCtx.beginPath();
    gCtx.arc(pt.x - (player.trail.length - idx) * 2.5, pt.y, player.radius * ratio * 0.85, 0, Math.PI * 2);
    gCtx.fillStyle = `rgba(255, 110, 196, ${ratio * 0.35})`;
    gCtx.fill();
  });

  gCtx.save();
  gCtx.shadowBlur = 18;
  gCtx.shadowColor = '#ff6ec4';
  gCtx.beginPath();
  gCtx.arc(player.x, player.y, player.radius, 0, Math.PI * 2);
  gCtx.fillStyle = '#ffffff';
  gCtx.fill();
  gCtx.lineWidth = 3;
  gCtx.strokeStyle = '#ff6ec4';
  gCtx.stroke();
  gCtx.restore();

  const spawnRate = Math.max(48, 88 - Math.floor(gameScore / 5));
  if (frameCount % spawnRate === 0) {
    const obsHeight = Math.random() * 125 + 65;
    const obsY = Math.random() * (gameCanvas.height - obsHeight);
    obstacles.push({
      x: gameCanvas.width + 20,
      y: obsY,
      width: 24,
      height: obsHeight,
      passed: false
    });
  }

  if (frameCount % 115 === 0) {
    stars.push({
      x: gameCanvas.width + 20,
      y: Math.random() * (gameCanvas.height - 60) + 30,
      radius: 11
    });
  }

  for (let i = obstacles.length - 1; i >= 0; i--) {
    const obs = obstacles[i];
    obs.x -= gameSpeed;

    gCtx.save();
    gCtx.shadowBlur = 14;
    gCtx.shadowColor = '#ef4444';
    gCtx.fillStyle = '#f43f5e';
    gCtx.fillRect(obs.x, obs.y, obs.width, obs.height);
    gCtx.restore();

    if (!obs.passed && obs.x + obs.width < player.x) {
      obs.passed = true;
      gameScore += 1;
      scoreDisplay.textContent = gameScore;
      if (gameScore % 5 === 0) gameSpeed += 0.35;
    }

    const closestX = Math.max(obs.x, Math.min(player.x, obs.x + obs.width));
    const closestY = Math.max(obs.y, Math.min(player.y, obs.y + obs.height));
    const dx = player.x - closestX;
    const dy = player.y - closestY;

    if (dx * dx + dy * dy < (player.radius - 2) * (player.radius - 2)) {
      gameRunning = false;
      gameOver = true;
      spawnBurst(player.x, player.y, '#f43f5e', 28);

      if (gameScore > highScore) {
        highScore = gameScore;
        localStorage.setItem('sarah_arcade_best', String(highScore));
        highScoreDisplay.textContent = highScore;
      }

      gCtx.save();
      gCtx.fillStyle = 'rgba(9, 10, 15, 0.72)';
      gCtx.fillRect(0, 0, gameCanvas.width, gameCanvas.height);
      gCtx.textAlign = 'center';
      gCtx.fillStyle = '#f43f5e';
      gCtx.font = 'bold 36px Segoe UI, sans-serif';
      gCtx.fillText('GAME OVER', gameCanvas.width / 2, gameCanvas.height / 2 - 20);
      gCtx.fillStyle = '#f8fafc';
      gCtx.font = '20px Segoe UI, sans-serif';
      gCtx.fillText(`Final Score: ${gameScore}  •  Press Space or Click Start to Play Again`, gameCanvas.width / 2, gameCanvas.height / 2 + 22);
      gCtx.restore();
      return;
    }

    if (obs.x + obs.width < -20) obstacles.splice(i, 1);
  }

  for (let i = stars.length - 1; i >= 0; i--) {
    const st = stars[i];
    st.x -= gameSpeed * 0.95;

    gCtx.save();
    gCtx.shadowBlur = 15;
    gCtx.shadowColor = '#facc15';
    gCtx.beginPath();
    gCtx.arc(st.x, st.y, st.radius, 0, Math.PI * 2);
    gCtx.fillStyle = '#fde047';
    gCtx.fill();
    gCtx.restore();

    const dist = Math.hypot(player.x - st.x, player.y - st.y);
    if (dist < player.radius + st.radius) {
      gameScore += 3;
      scoreDisplay.textContent = gameScore;
      spawnBurst(st.x, st.y, '#fde047', 16);
      stars.splice(i, 1);
      continue;
    }

    if (st.x < -20) stars.splice(i, 1);
  }

  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx;
    p.y += p.vy;
    p.alpha -= 0.03;
    if (p.alpha <= 0) {
      particles.splice(i, 1);
      continue;
    }
    gCtx.globalAlpha = p.alpha;
    gCtx.fillStyle = p.color;
    gCtx.fillRect(p.x, p.y, 4, 4);
    gCtx.globalAlpha = 1;
  }

  animationId = requestAnimationFrame(gameLoop);
}

window.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') keys.up = true;
  if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') keys.down = true;
  if (e.code === 'Space' && document.getElementById('game').classList.contains('active')) {
    e.preventDefault();
    if (!gameRunning) resetGame();
  }
});

window.addEventListener('keyup', (e) => {
  if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') keys.up = false;
  if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') keys.down = false;
});

gameCanvas.addEventListener('mousemove', (e) => {
  if (!gameRunning) return;
  const rect = gameCanvas.getBoundingClientRect();
  const scaleY = gameCanvas.height / rect.height;
  player.y = (e.clientY - rect.top) * scaleY;
});

gameCanvas.addEventListener('touchmove', (e) => {
  if (!gameRunning) return;
  e.preventDefault();
  const rect = gameCanvas.getBoundingClientRect();
  const scaleY = gameCanvas.height / rect.height;
  player.y = (e.touches[0].clientY - rect.top) * scaleY;
}, { passive: false });

startGameBtn.addEventListener('click', resetGame);
drawStartScreen();

// --- STEP 5: SARAH AI ASSISTANT ---
const geminiApiKeyInput = document.getElementById('geminiApiKeyInput');
const saveApiKeyBtn = document.getElementById('saveApiKeyBtn');
const clearChatBtn = document.getElementById('clearChatBtn');
const aiModeBadge = document.getElementById('aiModeBadge');
const chatMessages = document.getElementById('chatMessages');
const chatForm = document.getElementById('chatForm');
const chatInput = document.getElementById('chatInput');

let geminiApiKey = localStorage.getItem('sarah_gemini_api_key') || '';
let chatHistory = [];

function updateAiModeBadge() {
  if (geminiApiKey) {
    aiModeBadge.textContent = 'Live Gemini AI Connected';
    aiModeBadge.className = 'ai-badge live';
  } else {
    aiModeBadge.textContent = 'Built-in Assistant Mode';
    aiModeBadge.className = 'ai-badge offline';
  }
}

function appendChatBubble(text, sender) {
  const bubble = document.createElement('div');
  bubble.className = `chat-msg ${sender}`;
  bubble.textContent = text;
  chatMessages.appendChild(bubble);
  chatMessages.scrollTop = chatMessages.scrollHeight;
  return bubble;
}

function getLocalAssistantReply(prompt) {
  const q = prompt.toLowerCase();

  if (q.includes('photo') || q.includes('image') || q.includes('edit') || q.includes('filter')) {
    return 'In the Photo & Video Studio tab, try boosting Contrast (120%-135%) and Saturation (120%-150%) for vibrant portraits, or click "Vintage" / "Cyber Glow" presets and hit "Download Edited Image / Frame" to save a PNG.';
  }
  if (q.includes('music') || q.includes('song') || q.includes('wav') || q.includes('download')) {
    return 'Head over to the Music Hub tab to preview tracks like "Neon Pulse" or "Sunset Chords" and click "Download" to save a .WAV file right to your device.';
  }
  if (q.includes('game') || q.includes('score') || q.includes('neon')) {
    return 'In Neon Star Runner, stay near the middle lane so you have plenty of time to dodge top or bottom laser walls, and grab golden orbs for +3 bonus points!';
  }
  if (q.includes('hello') || q.includes('hi') || q.includes('hey')) {
    return 'Hello! Welcome to SARAH MUTHONI MUTURI. Ask me for photo/video editing ideas, music tips, game strategy, or paste a Gemini API key above for live AI answers.';
  }
  return `I'm Sarah AI on the SARAH MUTHONI MUTURI platform! You asked: "${prompt}". You can explore the Photo & Video Studio, Music Hub, or Neon Star Runner—or add a Gemini API key above to chat with live Gemini AI.`;
}

async function askGeminiApi(prompt) {
  const contents = [
    ...chatHistory.map(m => ({
      role: m.role === 'user' ? 'user' : 'model',
      parts: [{ text: m.text }]
    })),
    {
      role: 'user',
      parts: [{ text: prompt }]
    }
  ];

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(geminiApiKey)}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: 'You are Sarah AI, the helpful creative assistant built into the SARAH MUTHONI MUTURI website (which features photo/video editing, music downloads, and a neon arcade game).' }]
        },
        contents
      })
    }
  );

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error?.message || 'Gemini API request failed.');
  }

  const replyText = data.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!replyText) {
    throw new Error('No response text returned by Gemini.');
  }
  return replyText;
}

saveApiKeyBtn.addEventListener('click', () => {
  geminiApiKey = geminiApiKeyInput.value.trim();
  if (geminiApiKey) {
    localStorage.setItem('sarah_gemini_api_key', geminiApiKey);
  } else {
    localStorage.removeItem('sarah_gemini_api_key');
  }
  updateAiModeBadge();
  appendChatBubble(
    geminiApiKey
      ? 'Gemini API key saved! Live AI mode is now active.'
      : 'API key cleared. Switched back to Built-in Assistant Mode.',
    'ai'
  );
});

clearChatBtn.addEventListener('click', () => {
  chatHistory = [];
  chatMessages.innerHTML = '';
  appendChatBubble('Chat cleared. How can I help you today?', 'ai');
});

chatForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const prompt = chatInput.value.trim();
  if (!prompt) return;

  chatInput.value = '';
  appendChatBubble(prompt, 'user');
  chatHistory.push({ role: 'user', text: prompt });

  const thinkingBubble = appendChatBubble('Thinking...', 'ai');

  try {
    let reply;
    if (geminiApiKey) {
      reply = await askGeminiApi(prompt);
    } else {
      reply = getLocalAssistantReply(prompt);
    }
    thinkingBubble.textContent = reply;
    chatHistory.push({ role: 'model', text: reply });
  } catch (err) {
    thinkingBubble.textContent = `Live AI error: ${err.message} — Using built-in assistant instead: ${getLocalAssistantReply(prompt)}`;
  }
});

if (geminiApiKey) {
  geminiApiKeyInput.value = geminiApiKey;
}
updateAiModeBadge();
appendChatBubble(
  'Welcome to Sarah AI Assistant! Ask me anything, or paste a Gemini API key above to connect live Gemini AI.',
  'ai'
);