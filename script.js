// =====================================================
// ✏️ UBAH SEMUA TEKS, PIN, FOTO, & NOMOR WA DI SINI
// =====================================================
const CONFIG = {
  namaPenerima: "Mey",
  namaPengirim: "Irman",
  tanggalUltah: "23 Mei",

  // PIN bisa 4, 5, atau 6 angka (titik otomatis mengikuti panjang PIN)
  pin: "2305",
  petunjukPin: "tanggal yang kamu kira aku lupa",

  // Catatan kecil sebelum tiup lilin
  labelCatatan: "— CATATAN KECIL · 1",
  isiCatatan: "Kamu beli kue sendiri karena ngira aku lupa, ya?",

  // Surat gulung (setiap baris jadi 1 baris di kertas)
  barisSurat: [
    "Aku nggak lupa.",
    "Kuenya aku pesen dari bulan lalu.",
    "Tahun depan jangan beli sendiri ya."
  ],

  // Huruf besar bercahaya (ganti 1 huruf A-Z)
  hurufBesar: "M",
  captionHuruf: "tahun ini, tahun depan, sama aku ya",

  // 4 foto polaroid & 1 foto utama (taruh sejajar dengan index.html)
  // Kalau fotonya belum di-upload, ilustrasi pengganti otomatis muncul
  fotoPolaroid: ["foto1.jpg", "foto2.jpg", "foto3.jpg", "foto4.jpg"],
  fotoUtama: "foto-utama.jpg",

  // Kartu akhir
  badgeFoto: "nggak lupa",
  pesanAkhir: "kuenya udah di aku. nanti siang aku anter.",

  // Isi nomor WA kamu (format 628xxx) supaya harapan langsung terkirim ke WA.
  // Kosongkan "" kalau cuma mau disimpan di HP penerima.
  nomorWA: "6285122786522"
};
// =====================================================

// Helper suara ringan via Web Audio API (tanpa perlu file tambahan)
let audioCtx = null;
function beep(freq = 520, dur = 0.08, vol = 0.05, type = "sine") {
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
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
  } catch (e) {}
}

// Musik latar opsional (lagu.mp3)
const bgMusic = document.getElementById("bgMusic");
const musicToggle = document.getElementById("musicToggle");
let musicStarted = false;

function tryStartMusic() {
  if (musicStarted || !bgMusic) return;
  bgMusic.volume = 0.55;
  bgMusic.play().then(() => {
    musicStarted = true;
    musicToggle.classList.remove("hidden");
    musicToggle.classList.add("playing");
  }).catch(() => {});
}

musicToggle.addEventListener("click", () => {
  if (bgMusic.paused) {
    bgMusic.play().catch(() => {});
    musicToggle.classList.add("playing");
  } else {
    bgMusic.pause();
    musicToggle.classList.remove("playing");
  }
});

// Placeholder SVG manis kalau file foto belum dimasukkan
function makeFallbackPhoto(label, color1, color2) {
  const svg = `
    <svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 320 260'>
      <defs>
        <linearGradient id='g' x1='0' y1='0' x2='1' y2='1'>
          <stop offset='0%' stop-color='${color1}'/>
          <stop offset='100%' stop-color='${color2}'/>
        </linearGradient>
      </defs>
      <rect width='320' height='260' fill='url(#g)'/>
      <circle cx='160' cy='108' r='44' fill='rgba(255,255,255,0.45)'/>
      <text x='160' y='118' text-anchor='middle' font-size='38'>🎂</text>
      <text x='160' y='182' text-anchor='middle' font-family='Georgia, serif' font-style='italic' font-size='20' fill='#4e2d31'>${label}</text>
      <text x='160' y='208' text-anchor='middle' font-family='sans-serif' font-size='12' fill='rgba(78,45,49,0.75)'>ganti dgn ${label.toLowerCase()}</text>
    </svg>`;
  return "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg);
}

// Perpindahan scene
function showScene(id) {
  document.querySelectorAll(".scene").forEach(s => s.classList.remove("active"));
  const target = document.getElementById(id);
  if (target) target.classList.add("active");
}

// Isi teks dari CONFIG
document.title = `Untuk ${CONFIG.namaPenerima} ✨`;
document.getElementById("pinPrompt").textContent = CONFIG.petunjukPin;
document.getElementById("heartName").textContent = CONFIG.namaPenerima;
document.getElementById("heartFrom").textContent = `DARI ${CONFIG.namaPengirim.toUpperCase()}`;
document.getElementById("surpriseName").textContent = CONFIG.namaPenerima;
document.getElementById("noteLabel").textContent = CONFIG.labelCatatan;
document.getElementById("noteText").textContent = CONFIG.isiCatatan;
document.getElementById("letterHeader").textContent = `ada satu lagi, dari ${CONFIG.namaPengirim}`;
document.getElementById("initialCaption").textContent = CONFIG.captionHuruf;
document.getElementById("finalHeader").textContent = `— ULANG TAHUN ${CONFIG.namaPenerima.toUpperCase()} —`;
document.getElementById("finalBadge").textContent = CONFIG.badgeFoto;
document.getElementById("finalName").textContent = CONFIG.namaPenerima;
document.getElementById("finalDate").textContent = CONFIG.tanggalUltah;
document.getElementById("finalNote").textContent = CONFIG.pesanAkhir;
document.getElementById("finalFrom").textContent = `dari ${CONFIG.namaPengirim}`;

const finalPhotoEl = document.getElementById("finalPhoto");
finalPhotoEl.src = CONFIG.fotoUtama;
finalPhotoEl.onerror = () => {
  finalPhotoEl.onerror = null;
  finalPhotoEl.src = makeFallbackPhoto("foto-utama.jpg", "#fce1e6", "#f4d3b0");
};

// =====================================================
// 1. LOGIKA LAYAR PIN
// =====================================================
let enteredPin = "";
const pinDotsEl = document.getElementById("pinDots");
const pinErrorEl = document.getElementById("pinError");

for (let i = 0; i < CONFIG.pin.length; i++) {
  const dot = document.createElement("span");
  dot.className = "pin-dot";
  pinDotsEl.appendChild(dot);
}

function updatePinDots() {
  const dots = pinDotsEl.querySelectorAll(".pin-dot");
  dots.forEach((d, idx) => d.classList.toggle("filled", idx < enteredPin.length));
}

document.getElementById("pinKeypad").addEventListener("click", (e) => {
  const btn = e.target.closest("button");
  if (!btn) return;
  tryStartMusic();
  pinErrorEl.textContent = "";

  const key = btn.dataset.key;
  const action = btn.dataset.action;

  if (action === "clear") {
    enteredPin = "";
    beep(360, 0.05, 0.03);
    updatePinDots();
    return;
  }
  if (action === "del") {
    enteredPin = enteredPin.slice(0, -1);
    beep(320, 0.05, 0.03);
    updatePinDots();
    return;
  }
  if (key !== undefined && enteredPin.length < CONFIG.pin.length) {
    enteredPin += key;
    beep(480 + enteredPin.length * 45, 0.06, 0.035);
    updatePinDots();

    if (enteredPin.length === CONFIG.pin.length) {
      if (enteredPin === CONFIG.pin) {
        beep(720, 0.14, 0.05);
        setTimeout(() => {
          showScene("scene-heart");
          startHeartAnimation();
        }, 280);
      } else {
        beep(190, 0.18, 0.06, "triangle");
        pinDotsEl.classList.add("shake");
        pinErrorEl.textContent = "hmm belum pas, coba ingat lagi ya";
        setTimeout(() => {
          pinDotsEl.classList.remove("shake");
          enteredPin = "";
          updatePinDots();
        }, 420);
      }
    }
  }
});

// =====================================================
// 2. ANIMASI HATI BUNGA
// =====================================================
let heartReady = false;

function flowerSVG(petalColor, centerColor) {
  return `<svg viewBox="0 0 36 36" width="100%" height="100%">
    <g fill="${petalColor}">
      <circle cx="18" cy="9" r="6.5"/>
      <circle cx="26.5" cy="15.2" r="6.5"/>
      <circle cx="23.2" cy="25.2" r="6.5"/>
      <circle cx="12.8" cy="25.2" r="6.5"/>
      <circle cx="9.5" cy="15.2" r="6.5"/>
    </g>
    <circle cx="18" cy="18" r="4.8" fill="${centerColor}"/>
  </svg>`;
}

function startHeartAnimation() {
  const container = document.getElementById("heartFlowers");
  container.innerHTML = "";
  const total = 44;
  const palettes = [
    ["#f29fb5", "#fce7bc"],
    ["#e67f9b", "#f9d6a0"],
    ["#74233b", "#f3a8bd"],
    ["#f7bac9", "#e0879e"]
  ];

  for (let i = 0; i < total; i++) {
    const t = (Math.PI * 2 * i) / total;
    // Persamaan kurva hati parametrik
    const hx = 16 * Math.pow(Math.sin(t), 3);
    const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
    const px = 160 + hx * 7.6;
    const py = 152 + hy * 7.6;

    const node = document.createElement("div");
    node.className = "flower-node";
    node.style.left = `${px}px`;
    node.style.top = `${py}px`;
    const size = 24 + (i % 3) * 5;
    node.style.width = `${size}px`;
    node.style.height = `${size}px`;
    node.style.marginLeft = `${-size / 2}px`;
    node.style.marginTop = `${-size / 2}px`;
    node.style.setProperty("--rot", `${(i * 37) % 360}deg`);
    const pal = palettes[i % palettes.length];
    node.innerHTML = flowerSVG(pal[0], pal[1]);
    container.appendChild(node);

    setTimeout(() => node.classList.add("show"), i * 48);
  }

  setTimeout(() => {
    document.getElementById("heartText").classList.add("show");
    document.getElementById("heartHint").classList.add("show");
    heartReady = true;
  }, total * 48 + 250);
}

document.getElementById("scene-heart").addEventListener("click", () => {
  if (!heartReady) return;
  tryStartMusic();
  beep(580, 0.08, 0.035);
  showScene("scene-dark");
});

// =====================================================
// 3. SAKLAR LAMPU -> 4. SURPRISE
// =====================================================
const sceneDark = document.getElementById("scene-dark");
document.getElementById("lightSwitch").addEventListener("click", () => {
  beep(880, 0.06, 0.05, "square");
  sceneDark.classList.add("light-on");
  setTimeout(() => {
    showScene("scene-surprise");
    spawnConfetti("confettiContainer", 46);
  }, 650);
});

function spawnConfetti(containerId, count) {
  const el = document.getElementById(containerId);
  el.innerHTML = "";
  const colors = ["#f8d68d", "#f09ab0", "#fff4e2", "#e88fa0", "#d4b5f5", "#9ad1e8"];
  for (let i = 0; i < count; i++) {
    const p = document.createElement("span");
    p.className = "confetti-piece";
    p.style.left = `${Math.random() * 100}%`;
    p.style.width = `${5 + Math.random() * 6}px`;
    p.style.height = `${7 + Math.random() * 8}px`;
    p.style.background = colors[i % colors.length];
    p.style.animationDuration = `${2.6 + Math.random() * 2.8}s`;
    p.style.animationDelay = `${Math.random() * 1.1}s`;
    el.appendChild(p);
  }
}

document.getElementById("btnToNote").addEventListener("click", () => {
  beep(520, 0.07, 0.03);
  showScene("scene-note");
});

document.getElementById("btnToCake").addEventListener("click", () => {
  beep(600, 0.07, 0.03);
  showScene("scene-cake");
});

// =====================================================
// 6. TIUP LILIN (TEKAN & TAHAN)
// =====================================================
const cakeTouch = document.getElementById("cakeTouchArea");
const blowFill = document.getElementById("blowProgress");
const blowHint = document.getElementById("blowHint");
let blowStart = 0;
let blowProgress = 0;
let blowRAF = null;
let candlesBlown = false;
const HOLD_MS = 1800;

function stopBlowing() {
  if (candlesBlown) return;
  cancelAnimationFrame(blowRAF);
  blowRAF = null;
  cakeTouch.classList.remove("blowing");
  if (blowProgress < 1) {
    blowProgress = Math.max(0, blowProgress - 0.1);
    blowFill.style.width = `${blowProgress * 100}%`;
    blowHint.textContent = "tekan & tahan kuenya.";
  }
}

function stepBlow(now) {
  if (candlesBlown) return;
  const elapsed = now - blowStart;
  blowProgress = Math.min(1, elapsed / HOLD_MS);
  blowFill.style.width = `${blowProgress * 100}%`;

  if (blowProgress > 0.45 && blowProgress < 1) {
    blowHint.textContent = "dikit lagi...";
  }

  if (blowProgress >= 1) {
    candlesBlown = true;
    cakeTouch.classList.remove("blowing");
    cakeTouch.classList.add("blown");
    blowHint.textContent = "yeay! selamat ulang tahun 🎉";
    beep(240, 0.25, 0.05, "sine");
    setTimeout(() => beep(660, 0.16, 0.05), 140);
    setTimeout(() => beep(880, 0.24, 0.05), 270);
    spawnConfetti("cakeConfetti", 54);
    setTimeout(() => {
      showScene("scene-letter");
      openLetterScroll();
    }, 1500);
    return;
  }
  blowRAF = requestAnimationFrame(stepBlow);
}

function startBlowing(e) {
  if (candlesBlown) return;
  e.preventDefault();
  cakeTouch.classList.add("blowing");
  blowHint.textContent = "tiup terus...";
  blowStart = performance.now() - blowProgress * HOLD_MS;
  cancelAnimationFrame(blowRAF);
  blowRAF = requestAnimationFrame(stepBlow);
}

cakeTouch.addEventListener("pointerdown", startBlowing);
cakeTouch.addEventListener("pointerup", stopBlowing);
cakeTouch.addEventListener("pointerleave", stopBlowing);
cakeTouch.addEventListener("pointercancel", stopBlowing);
cakeTouch.addEventListener("contextmenu", (e) => e.preventDefault());

// =====================================================
// 7. SURAT GULUNG
// =====================================================
function openLetterScroll() {
  const linesEl = document.getElementById("letterLines");
  linesEl.innerHTML = CONFIG.barisSurat.map(b => `<p>${b}</p>`).join("");
  document.getElementById("letterSign").textContent = `— ${CONFIG.namaPengirim}, buat ${CONFIG.namaPenerima}`;

  setTimeout(() => {
    document.getElementById("letterScroll").classList.add("open");
  }, 150);
  setTimeout(() => {
    document.getElementById("btnToInitial").classList.remove("hidden-soft");
  }, 1550);
}

document.getElementById("btnToInitial").addEventListener("click", () => {
  beep(560, 0.07, 0.03);
  showScene("scene-initial");
  buildInitialAndPolaroids();
});

// =====================================================
// 8. HURUF CAHAYA & POLAROID
// =====================================================
function sampleLetterCoords(letter) {
  const ch = (letter || "M").trim().charAt(0).toUpperCase();
  // Pola "M" rapi bawaan seperti video
  if (ch === "M") {
    const grid = [
      "11000000011",
      "11100000111",
      "11110001111",
      "11011011011",
      "11001110011",
      "11000100011",
      "11000000011",
      "11000000011",
      "11000000011"
    ];
    const pts = [];
    grid.forEach((row, r) => {
      for (let c = 0; c < row.length; c++) {
        if (row[c] === "1") pts.push({ x: c * 20 + 12, y: r * 22 + 12 });
      }
    });
    return pts;
  }

  // Untuk huruf lain selain "M", baca piksel lewat canvas
  const cv = document.createElement("canvas");
  cv.width = 110;
  cv.height = 90;
  const ctx = cv.getContext("2d");
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, cv.width, cv.height);
  ctx.fillStyle = "#fff";
  ctx.font = "900 84px sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(ch, 55, 48);

  const img = ctx.getImageData(0, 0, cv.width, cv.height).data;
  const pts = [];
  for (let y = 5; y < 90; y += 9) {
    for (let x = 5; x < 110; x += 9) {
      const idx = (y * cv.width + x) * 4;
      if (img[idx] > 120) pts.push({ x: x * 2, y: y * 2.2 });
    }
  }
  return pts;
}

function buildInitialAndPolaroids() {
  const dotWrap = document.getElementById("dotLetter");
  const polWrap = document.getElementById("polaroidStage");
  dotWrap.innerHTML = "";
  polWrap.innerHTML = "";

  const dotColors = ["#f9d4c4", "#f8e4a8", "#f3b3c4", "#fbe6cf"];
  const coords = sampleLetterCoords(CONFIG.hurufBesar);

  coords.forEach((pt, idx) => {
    const d = document.createElement("span");
    d.className = "glow-dot";
    const col = dotColors[idx % dotColors.length];
    d.style.left = `${pt.x}px`;
    d.style.top = `${pt.y}px`;
    d.style.background = col;
    d.style.boxShadow = `0 0 12px ${col}`;
    dotWrap.appendChild(d);
    setTimeout(() => d.classList.add("show"), idx * 32);
  });

  const fallbackColors = [
    ["#f7d9e0", "#f4e6c7"],
    ["#e6d5ee", "#f8d8c5"],
    ["#f9e2c8", "#e5c5d2"],
    ["#d9e8f5", "#f8dce2"]
  ];

  CONFIG.fotoPolaroid.slice(0, 4).forEach((src, i) => {
    const card = document.createElement("div");
    card.className = `polaroid p${i}`;
    const img = document.createElement("img");
    img.alt = `Kenangan ${i + 1}`;
    img.src = src;
    img.onerror = () => {
      img.onerror = null;
      img.src = makeFallbackPhoto(`foto${i + 1}.jpg`, fallbackColors[i][0], fallbackColors[i][1]);
    };
    card.appendChild(img);
    polWrap.appendChild(card);

    setTimeout(() => card.classList.add("show"), 900 + i * 320);
  });

  setTimeout(() => {
    document.getElementById("initialCaption").classList.add("show");
  }, 2100);
}

document.getElementById("btnToFinal").addEventListener("click", () => {
  beep(640, 0.08, 0.035);
  showScene("scene-final");
});

// =====================================================
// 9. KOLOM HARAPAN & SIMPAN / KIRIM WA
// =====================================================
const wishInput = document.getElementById("wishInput");
const wishCounter = document.getElementById("wishCounter");
const wishStatus = document.getElementById("wishStatus");

const savedWish = localStorage.getItem("harapan_ultah");
if (savedWish) {
  wishInput.value = savedWish;
  wishCounter.textContent = `${savedWish.length}/180`;
}

wishInput.addEventListener("input", () => {
  wishCounter.textContent = `${wishInput.value.length}/180`;
});

document.getElementById("btnSendWish").addEventListener("click", () => {
  const text = wishInput.value.trim();
  if (!text) {
    wishStatus.textContent = "tulis sedikit harapan dulu ya ✨";
    return;
  }
  localStorage.setItem("harapan_ultah", text);
  wishStatus.textContent = "Harapanmu sudah tersimpan 💛";
  beep(740, 0.12, 0.045);

  if (CONFIG.nomorWA) {
    const cleanNum = CONFIG.nomorWA.replace(/\D/g, "");
    const pesan = `Halo ${CONFIG.namaPengirim}, ini harapan ulang tahunku (${CONFIG.namaPenerima}):\n"${text}"`;
    window.open(`https://wa.me/${cleanNum}?text=${encodeURIComponent(pesan)}`, "_blank");
  }
});
