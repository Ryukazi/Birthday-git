// Preview mode intentionally opens the full experience immediately.
const params = new URLSearchParams(location.search);
const previewMode = params.has("preview");
const countdownScreen = document.getElementById("countdownScreen");
if (previewMode) {
  countdownScreen?.classList.add("hidden");
} else {
  const birthdayUTC = new Date("2026-11-29T17:00:00Z").getTime(); // Nov 30, 00:00 Cambodia (UTC+7)
  const updateCountdown = () => {
    const remaining = Math.max(0, birthdayUTC - Date.now());
    const units = {
      cdDays: Math.floor(remaining / 86400000),
      cdHours: Math.floor((remaining % 86400000) / 3600000),
      cdMinutes: Math.floor((remaining % 3600000) / 60000),
      cdSeconds: Math.floor((remaining % 60000) / 1000)
    };
    Object.entries(units).forEach(([id, value]) => {
      const el = document.getElementById(id);
      if (el) el.textContent = String(value).padStart(2, "0");
    });
    if (remaining <= 0) countdownScreen?.classList.add("hidden");
  };
  updateCountdown();
  setInterval(updateCountdown, 1000);
}

const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });
document.querySelectorAll(".reveal").forEach(el => observer.observe(el));

// Lightweight floating star field.
const canvas = document.getElementById("particles");
const ctx = canvas.getContext("2d");
let particles = [];
function resizeCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = innerWidth * dpr;
  canvas.height = innerHeight * dpr;
  canvas.style.width = innerWidth + "px";
  canvas.style.height = innerHeight + "px";
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  particles = Array.from({length: Math.min(90, Math.floor(innerWidth / 9))}, () => ({
    x: Math.random()*innerWidth, y: Math.random()*innerHeight,
    r: Math.random()*1.6+.3, a: Math.random()*.55+.12,
    speed: Math.random()*.28+.08, phase: Math.random()*6
  }));
}
function drawParticles(t=0) {
  ctx.clearRect(0,0,innerWidth,innerHeight);
  particles.forEach(p => {
    p.y -= p.speed;
    if (p.y < -5) { p.y = innerHeight+5; p.x = Math.random()*innerWidth; }
    const alpha = p.a * (.6 + .4*Math.sin(t*.001+p.phase));
    ctx.beginPath(); ctx.arc(p.x,p.y,p.r,0,Math.PI*2);
    ctx.fillStyle = `rgba(255,205,224,${alpha})`; ctx.fill();
  });
  requestAnimationFrame(drawParticles);
}
addEventListener("resize", resizeCanvas); resizeCanvas(); requestAnimationFrame(drawParticles);

// Cake wish interaction.
const wishBtn = document.getElementById("wishBtn");
const wishMessage = document.getElementById("wishMessage");
let wished = false;
wishBtn.addEventListener("click", () => {
  wished = !wished;
  document.querySelectorAll(".flame").forEach(f => f.classList.toggle("out", wished));
  wishMessage.textContent = wished
    ? "Your wish is on its way. May something wonderful find you. ♡"
    : "The candles are glowing again. Make another wish, Chitra.";
  wishBtn.innerHTML = wished ? "Relight the candles <span>✧</span>" : "Make a wish <span>✧</span>";
  if (wished) burstHearts(22);
});

// Heart burst.
function burstHearts(count=30) {
  const symbols = ["♥","♡","✧","✦"];
  for (let i=0;i<count;i++) {
    const el = document.createElement("span");
    el.className = "heart-particle";
    el.textContent = symbols[Math.floor(Math.random()*symbols.length)];
    el.style.left = (8+Math.random()*84)+"vw";
    el.style.top = (55+Math.random()*35)+"vh";
    el.style.setProperty("--drift", (Math.random()*240-120)+"px");
    el.style.animationDuration = (2.3+Math.random()*1.8)+"s";
    el.style.fontSize = (12+Math.random()*19)+"px";
    document.body.appendChild(el);
    setTimeout(()=>el.remove(),4500);
  }
}
document.getElementById("heartsBtn").addEventListener("click", () => burstHearts(65));

// Original gentle synthesized melody; starts only after the visitor taps.
let audioCtx = null, musicTimer = null, musicOn = false, noteIndex = 0;
const notes = [523.25,659.25,783.99,659.25,587.33,698.46,880,698.46,523.25,659.25,783.99,1046.5];
function playNote(freq, start) {
  const osc = audioCtx.createOscillator(), gain = audioCtx.createGain();
  osc.type = "sine"; osc.frequency.value = freq;
  gain.gain.setValueAtTime(.0001,start);
  gain.gain.exponentialRampToValueAtTime(.045,start+.04);
  gain.gain.exponentialRampToValueAtTime(.0001,start+.48);
  osc.connect(gain); gain.connect(audioCtx.destination);
  osc.start(start); osc.stop(start+.5);
}
function startMusic() {
  audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
  audioCtx.resume();
  musicOn = true;
  const tick = () => {
    if (!musicOn) return;
    playNote(notes[noteIndex % notes.length], audioCtx.currentTime);
    noteIndex++;
  };
  tick(); musicTimer = setInterval(tick, 520);
  document.getElementById("musicToggle").classList.add("playing");
  document.getElementById("musicLabel").textContent = "Pause music";
}
function stopMusic() {
  musicOn = false; clearInterval(musicTimer);
  document.getElementById("musicToggle").classList.remove("playing");
  document.getElementById("musicLabel").textContent = "Play music";
}
document.getElementById("musicToggle").addEventListener("click", () => musicOn ? stopMusic() : startMusic());

// Gentle 3D tilt on gallery cards (pointer devices only).
if (matchMedia("(hover:hover)").matches) {
  document.querySelectorAll(".memory").forEach(card => {
    card.addEventListener("pointermove", e => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX-r.left)/r.width-.5;
      const y = (e.clientY-r.top)/r.height-.5;
      card.style.setProperty("--tilt", `${x*5}deg`);
      card.style.transform = `translateY(-8px) rotateX(${-y*5}deg) rotateY(${x*5}deg)`;
    });
    card.addEventListener("pointerleave", () => { card.style.transform=""; });
  });
}

// The countdown is intentionally omitted: preview and birthday experience are both open.
