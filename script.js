
/* ===== PENGATURAN ===== */
const NOTES = [
  { icon: "♥", text: "Kamu lebih berarti dari yang kamu kira." },
  { icon: "★", text: "Kamu bersinar, bahkan di hari yang berat." },
  { icon: "🎁", text: "Semoga banyak kejutan baik tahun ini." },
  { icon: "♪", text: "Semoga hidupmu penuh lagu favorit." },
  { icon: "✿", text: "Pelan-pelan juga nggak apa-apa." },
  { icon: "☺", text: "Senyummu bikin hari orang lain lebih baik." },
  { icon: "☁", text: "Istirahat itu bagian dari perjalanan." },
  { icon: "★", text: "Kamu pantas bahagia." }
];

/* ===== AMPLOP ===== */
const envelope = document.getElementById("envelope");

envelope.addEventListener("click", () => {
  envelope.classList.add("open");

  setTimeout(() => {
    document.body.classList.remove("locked");
    document.getElementById("main").classList.add("show");
    document.getElementById("letter").scrollIntoView({
      behavior: "smooth"
    });

    setTimeout(revealWords, 100);

    startMusic();
    initBottle();
  }, 600);
});

/* ===== DRIPS ===== */
document.querySelectorAll(".drips").forEach(el => {
  const color = el.dataset.color;

  let s = `
    <svg viewBox="0 0 1440 100" preserveAspectRatio="xMidYMin slice">
      <g fill="${color}">
        <rect x="0" y="0" width="1440" height="18"/>
  `;

  for (let x = 20; x < 1440; x += 40 + Math.random() * 70) {
    const w = 14 + Math.random() * 16;
    const h = 28 + Math.random() * 50;

    s += `<rect x="${x}" y="0" width="${w}" height="${h}" rx="${w / 2}"/>`;

    if (Math.random() > 0.75) {
      s += `<circle cx="${x + w / 2}" cy="${h + 14}" r="7"/>`;
    }
  }

  el.innerHTML = s + "</g></svg>";
});

/* ===== SURAT ===== */
const letter = document.getElementById("letterText");

letter.querySelectorAll("p").forEach(p => {
  p.innerHTML = p.innerHTML
    .split(/(<br>|\s+)/)
    .map(t =>
      /^(<br>|\s+)$/.test(t)
        ? t
        : `<span class="w">${t}</span>`
    )
    .join("");
});

const words = [...letter.querySelectorAll(".w")];
let shown = 0;

function revealWords() {
  const limit = window.innerHeight * 0.85;

  while (
    shown < words.length &&
    words[shown].getBoundingClientRect().top < limit
  ) {
    words[shown].style.transitionDelay = (shown % 6) * 30 + "ms";
    words[shown++].classList.add("on");
  }
}

addEventListener("scroll", revealWords);
addEventListener("resize", revealWords);

/* ===== MUSIK ===== */
const audio = document.getElementById("audio");
const player = document.getElementById("player");
const playBtn = document.getElementById("playBtn");

function setPlaying(on) {
  player.classList.toggle("playing", on);

  playBtn.innerHTML = on
    ? "&#10074;&#10074;"
    : "&#9654;";
}

function startMusic() {
  audio.play()
    .then(() => setPlaying(true))
    .catch(() => setPlaying(false));
}

playBtn.addEventListener("click", () => {
  if (audio.paused) {
    audio.play()
      .then(() => setPlaying(true))
      .catch(() => {});
  } else {
    audio.pause();
    setPlaying(false);
  }
});

/* ===== BOTOL ===== */
const glass = document.getElementById("glass");
const bottle = document.getElementById("bottle");

const SIZE = 40;
const GRAV = 0.55;
const BOUNCE = 0.45;

let items = [];
let inited = false;

function initBottle() {
  if (inited) return;

  inited = true;

  const W = glass.clientWidth - 6;
  const H = glass.clientHeight - 6;

  NOTES.forEach((n, i) => {
    const el = document.createElement("div");

    el.className = "note " + (i % 2 ? "g" : "w");
    el.textContent = n.icon;

    const o = {
      el,
      n,
      x: 20 + Math.random() * (W - 80),
      y: -SIZE * (i + 1),
      vx: 0,
      vy: 0,
      r: (Math.random() - 0.5) * 40
    };

    el.addEventListener("click", () => openNote(n));

    glass.appendChild(el);
    items.push(o);
  });

  requestAnimationFrame(tick);
}

/* ===== ANIMASI FISIKA ===== */
function tick() {
  const W = glass.clientWidth - 6;
  const H = glass.clientHeight - 6;

  items.forEach(o => {
    o.vy += GRAV;
    o.x += o.vx;
    o.y += o.vy;

    o.vx *= 0.985;

    if (o.x < 0) {
      o.x = 0;
      o.vx *= -BOUNCE;
    }

    if (o.x > W - SIZE) {
      o.x = W - SIZE;
      o.vx *= -BOUNCE;
    }

    if (o.y > H - SIZE) {
      o.y = H - SIZE;
      o.vy *= -BOUNCE;
      o.vx *= 0.9;

      if (Math.abs(o.vy) < 1) {
        o.vy = 0;
      }
    }
  });

  for (let i = 0; i < items.length; i++) {
    for (let j = i + 1; j < items.length; j++) {
      const a = items[i];
      const b = items[j];

      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const d = Math.hypot(dx, dy) || 1;

      if (d < SIZE * 0.9) {
        const p = (SIZE * 0.9 - d) / 2;
        const nx = dx / d;
        const ny = dy / d;

        a.x -= nx * p;
        a.y -= ny * p;

        b.x += nx * p;
        b.y += ny * p;
      }
    }
  }

  items.forEach(o => {
    o.el.style.transform =
      `translate(${o.x}px, ${o.y}px) rotate(${o.r + o.vx * 4}deg)`;
  });

  requestAnimationFrame(tick);
}

/* ===== TOMBOL SHAKE ===== */
document.getElementById("shake").addEventListener("click", () => {
  bottle.classList.remove("shaking");

  void bottle.offsetWidth;

  bottle.classList.add("shaking");

  items.forEach(o => {
    o.vy = -(8 + Math.random() * 12);
    o.vx = (Math.random() - 0.5) * 16;
    o.r = (Math.random() - 0.5) * 90;
  });
});

/* ===== POPUP NOTE ===== */
const modal = document.getElementById("modal");

function openNote(n) {
  document.getElementById("modalIcon").textContent = n.icon;
  document.getElementById("modalText").textContent = n.text;

  modal.hidden = false;
}

modal.addEventListener("click", e => {
  if (e.target === modal || e.target.id === "modalClose") {
    modal.hidden = true;
  }
});
