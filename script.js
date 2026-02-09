const envelope = document.getElementById("envelope");
const unlockBtn = document.getElementById("unlockBtn");
const backBtn = document.getElementById("backBtn");
const continueBtn = document.getElementById("continueBtn");
const replayBtn = document.getElementById("replayBtn");

const panelLocked = document.getElementById("panel-locked");
const panelQuestion = document.getElementById("panel-question");
const panelNote = document.getElementById("panel-note");

const choicesWrap = document.getElementById("choices");
const picked = document.getElementById("picked");
const typed = document.getElementById("typed");

const bgm = document.getElementById("bgm");
const fx = document.getElementById("fx");

const muteBtn = document.getElementById("muteBtn");
const vol = document.getElementById("vol");

const easterBtn = document.getElementById("easterBtn");
const easterText = document.getElementById("easterText");

let selectedChoice = "";
let typingTimer = null;

// ---------- Floating hearts + particles ----------
function spawnFX() {
  // heart
  const heart = document.createElement("div");
  heart.className = "float heart";
  heart.textContent = Math.random() < 0.5 ? "❤" : "💗";

  const size = 12 + Math.random() * 22;
  heart.style.fontSize = `${size}px`;
  heart.style.left = `${Math.random() * 100}%`;
  heart.style.bottom = `-40px`;
  heart.style.opacity = `${0.35 + Math.random() * 0.55}`;
  heart.style.filter = `blur(${Math.random() * 0.6}px)`;
  heart.style.animationDuration = `${6 + Math.random() * 6}s`;

  fx.appendChild(heart);
  setTimeout(() => heart.remove(), 14000);

  // sparkle
  if (Math.random() < 0.55) {
    const sp = document.createElement("div");
    sp.className = "sparkle";
    sp.style.left = `${Math.random() * 100}%`;
    sp.style.bottom = `-10px`;
    sp.style.animationDuration = `${6 + Math.random() * 6}s`;
    fx.appendChild(sp);
    setTimeout(() => sp.remove(), 13000);
  }

  // dot particle
  const dot = document.createElement("div");
  dot.className = "float dot";
  const d = 4 + Math.random() * 8;
  dot.style.width = `${d}px`;
  dot.style.height = `${d}px`;
  dot.style.left = `${Math.random() * 100}%`;
  dot.style.bottom = `-20px`;
  dot.style.opacity = `${0.15 + Math.random() * 0.35}`;
  dot.style.animationDuration = `${5 + Math.random() * 5}s`;

  fx.appendChild(dot);
  setTimeout(() => dot.remove(), 11000);
}

const fxStyle = document.createElement("style");
fxStyle.textContent = `
.float{ position:absolute; will-change: transform; user-select:none; }
.dot{
  border-radius:999px;
  background: rgba(255,255,255,.85);
  box-shadow: 0 0 18px rgba(255,255,255,.45);
}
.float{ animation-name: rise; animation-timing-function: linear; animation-iteration-count:1; }
@keyframes rise{
  from{ transform: translateY(0) translateX(0); }
  to{ transform: translateY(-120vh) translateX(40px); opacity: 0; }
}
`;
document.head.appendChild(fxStyle);
setInterval(spawnFX, 220);

// ---------- Parallax tilt ----------
function tiltEnvelope(e){
  const rect = envelope.getBoundingClientRect();
  const x = (e.clientX - rect.left) / rect.width;  // 0..1
  const y = (e.clientY - rect.top) / rect.height; // 0..1

  const rotY = (x - 0.5) * 14; // left/right
  const rotX = -(y - 0.5) * 12; // up/down

  envelope.style.transform = `rotateX(${rotX}deg) rotateY(${rotY}deg)`;
}
function resetTilt(){
  envelope.style.transform = `rotateX(0deg) rotateY(0deg)`;
}
window.addEventListener("mousemove", tiltEnvelope);
window.addEventListener("mouseleave", resetTilt);

// ---------- Confetti burst ----------
function confettiBurst(){
  for(let i=0;i<34;i++){
    const c = document.createElement("div");
    c.className = "confetti";
    c.style.left = `${Math.random()*100}vw`;
    c.style.background = `hsl(${Math.random()*360}, 90%, 70%)`;
    c.style.transform = `translateY(0) rotate(${Math.random()*120}deg)`;
    c.style.animationDuration = `${900 + Math.random()*900}ms`;
    document.body.appendChild(c);
    setTimeout(()=>c.remove(), 1600);
  }
}

// ---------- Flow ----------
unlockBtn.addEventListener("click", async () => {
  // music (allowed after click)
  try {
    bgm.volume = (Number(vol.value) || 45) / 100;
    await bgm.play();
  } catch (e) {}

  panelLocked.classList.add("hidden");
  panelQuestion.classList.remove("hidden");
});

backBtn.addEventListener("click", () => {
  selectedChoice = "";
  continueBtn.disabled = true;
  picked.textContent = "";
  Array.from(choicesWrap.querySelectorAll(".choice")).forEach(b => b.classList.remove("selected"));

  panelQuestion.classList.add("hidden");
  panelLocked.classList.remove("hidden");
});

choicesWrap.addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-choice]");
  if (!btn) return;

  selectedChoice = btn.dataset.choice;

  Array.from(choicesWrap.querySelectorAll(".choice")).forEach(b => b.classList.remove("selected"));
  btn.classList.add("selected");

  continueBtn.disabled = false;
  picked.textContent = `You picked: “${selectedChoice}” ✨`;
});

continueBtn.addEventListener("click", () => {
  panelQuestion.classList.add("hidden");
  panelNote.classList.remove("hidden");

  // open envelope + slide letter + unfold
  envelope.classList.add("open");

  // confetti
  confettiBurst();

  // reveal easter egg after a bit
  setTimeout(() => {
    easterBtn.classList.remove("hidden");
  }, 1600);

  // typing effect starts after animation begins
  setTimeout(() => {
    startTyping(buildNote(selectedChoice));
  }, 750);
});

replayBtn.addEventListener("click", () => {
  startTyping(buildNote(selectedChoice));
});

// ---------- Mute + Volume ----------
muteBtn.addEventListener("click", async () => {
  bgm.muted = !bgm.muted;
  muteBtn.textContent = bgm.muted ? "Unmute" : "Mute";
  if (!bgm.muted && bgm.paused) {
    try { await bgm.play(); } catch(e){}
  }
});

vol.addEventListener("input", () => {
  bgm.volume = Number(vol.value)/100;
});

// ---------- Easter egg ----------
easterBtn.addEventListener("click", () => {
  easterText.classList.toggle("hidden");
  easterBtn.textContent = easterText.classList.contains("hidden") ? "👀" : "🫶";
});

// ---------- Typing effect ----------
function startTyping(text) {
  if (typingTimer) clearInterval(typingTimer);
  typed.textContent = "";

  let i = 0;
  typingTimer = setInterval(() => {
    typed.textContent += text[i] || "";
    i++;

    // keep content visible
    typed.parentElement.scrollTop = typed.parentElement.scrollHeight;

    if (i >= text.length) {
      clearInterval(typingTimer);
      typingTimer = null;
    }
  }, 20);
}

function buildNote(choice) {
  return (
`Hey you 🌷

This is not a love letter.
It’s just a small “I appreciate you” — packaged as a mini project.

If I had to pick one thing I genuinely like…
I’d say: ${choice}.
(Yes, that answer passed all unit tests ✅)

A few unexpected bugs you caused:
• productivity() dropped by 47%
• random_smiles() increased by ∞
• brain.replayConversation() runs at 2:00 AM

No pressure. No labels.
Just… if this made you smile even a little,
then it worked exactly as intended 💫

— someone who enjoys your presence
`
  );
}
