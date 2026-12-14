
/* =====================================
   GUILHERME & SARA — SITE PRINCIPAL
   ===================================== */

const LETTER_KEY = "guilhermeSaraLetter";
const COUNTER_KEY = "guilhermeSaraCounter";
const GALLERY_KEY = "guilhermeSaraGallery";

const DEFAULT_GALLERY = [
  { id: "galeria-1", src: "assets/galeria-1.jpg", caption: "um momento nosso ♡", layout: "tall" },
  { id: "galeria-2", src: "assets/galeria-2.jpg", caption: "do seu lado", layout: "" },
  { id: "galeria-3", src: "assets/galeria-3.jpg", caption: "meu sorriso favorito", layout: "" },
  { id: "galeria-4", src: "assets/galeria-4.jpg", caption: "para guardar pra sempre", layout: "wide" }
];

/* =====================================
   ACESSO ÀS FOTOS SALVAS
   ===================================== */

function openPhotoDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("GuilhermeSaraPhotos", 1);

    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains("photos")) {
        request.result.createObjectStore("photos", { keyPath: "id" });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function getStoredPhoto(id) {
  try {
    const db = await openPhotoDB();

    return await new Promise((resolve, reject) => {
      const request = db.transaction("photos", "readonly")
        .objectStore("photos")
        .get(id);

      request.onsuccess = () => {
        db.close();
        resolve(request.result?.dataUrl || null);
      };

      request.onerror = () => {
        db.close();
        reject(request.error);
      };
    });
  } catch (error) {
    console.error("Erro ao carregar foto:", error);
    return null;
  }
}

/* =====================================
   CONTADOR
   ===================================== */

function getRelationshipStart() {
  let saved = {};

  try {
    saved = JSON.parse(localStorage.getItem(COUNTER_KEY) || "{}");
  } catch {
    saved = {};
  }

  const date = saved.date || "2025-03-23";
  const time = saved.time || "00:00";

  const [year, month, day] = date.split("-").map(Number);
  const [hour, minute] = time.split(":").map(Number);

  return new Date(year, month - 1, day, hour, minute);
}

function formatDate(date) {
  return date.toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "long",
    year: "numeric"
  });
}

function updateCounter() {
  const relationshipStart = getRelationshipStart();
  const now = new Date();

  let diff = Math.max(0, now - relationshipStart);

  const days = Math.floor(diff / 86400000);
  diff %= 86400000;

  const hours = Math.floor(diff / 3600000);
  diff %= 3600000;

  const minutes = Math.floor(diff / 60000);
  const seconds = Math.floor((diff % 60000) / 1000);

  const daysElement = document.getElementById("days");
  const hoursElement = document.getElementById("hours");
  const minutesElement = document.getElementById("minutes");
  const secondsElement = document.getElementById("seconds");

  if (daysElement) daysElement.textContent = days;
  if (hoursElement) hoursElement.textContent = String(hours).padStart(2, "0");
  if (minutesElement) minutesElement.textContent = String(minutes).padStart(2, "0");
  if (secondsElement) secondsElement.textContent = String(seconds).padStart(2, "0");

  const dateLabel = document.getElementById("counterDate");

  if (dateLabel) {
    dateLabel.textContent = "DESDE " + formatDate(relationshipStart).toUpperCase();
  }
}

updateCounter();
setInterval(updateCounter, 1000);

/* =====================================
   FOTO PRINCIPAL
   ===================================== */

async function loadHeroPhoto() {
  const image = document.getElementById("heroImage");
  if (!image) return;

  const storedImage = await getStoredPhoto("hero");

  if (storedImage) {
    image.src = storedImage;
    image.style.display = "block";
    image.parentElement.classList.remove("photo-placeholder");
  }
}

/* =====================================
   GALERIA
   ===================================== */

async function loadGallery() {
  const container = document.getElementById("galleryGrid");
  if (!container) return;

  let gallery;

  try {
    gallery = JSON.parse(localStorage.getItem(GALLERY_KEY) || "null");
  } catch {
    gallery = null;
  }

  if (!Array.isArray(gallery)) {
    gallery = DEFAULT_GALLERY;
  }

  container.replaceChildren();

  for (const photo of gallery) {
    const figure = document.createElement("figure");

    figure.className = "gallery-card";

    if (photo.layout) {
      figure.classList.add(photo.layout);
    }

    const image = document.createElement("img");
    image.alt = photo.caption || "Lembrança do casal";

    const storedImage = await getStoredPhoto(photo.id);

    image.src = storedImage || photo.src || "";

    image.onerror = () => {
      image.style.display = "none";
      figure.classList.add("empty-photo");
    };

    const caption = document.createElement("figcaption");
    caption.textContent = photo.caption || "Uma lembrança nossa ♡";

    figure.append(image, caption);
    container.appendChild(figure);
  }
}

/* =====================================
   CARTA
   ===================================== */

function loadLetter() {
  const savedLetter = localStorage.getItem(LETTER_KEY);
  const letterBody = document.querySelector(".letter-body");

  if (savedLetter === null || !letterBody) return;

  letterBody.textContent = savedLetter;
  letterBody.style.whiteSpace = "pre-line";
}

/* =====================================
   MÚSICA
   ===================================== */

const music = document.getElementById("backgroundMusic");
const musicToggle = document.getElementById("musicToggle");

if (music && musicToggle) {
  musicToggle.addEventListener("click", async () => {
    if (music.paused) {
      try {
        await music.play();
        musicToggle.innerHTML = '♫ <span>Pausar música</span>';
      } catch {
        musicToggle.innerHTML = '♫ <span>Adicione musica.mp3</span>';
      }
    } else {
      music.pause();
      musicToggle.innerHTML = '♫ <span>Música</span>';
    }
  });
}

/* =====================================
   CORAÇÕES DECORATIVOS
   ===================================== */

function createHeart() {
  const heart = document.createElement("span");

  heart.textContent = Math.random() > 0.5 ? "♥" : "♡";
  heart.className = "ambient-heart";
  heart.style.left = `${Math.random() * 100}vw`;
  heart.style.animationDuration = `${5 + Math.random() * 4}s`;
  heart.style.fontSize = `${10 + Math.random() * 12}px`;

  document.body.appendChild(heart);

  setTimeout(() => heart.remove(), 9000);
}

const heartStyle = document.createElement("style");

heartStyle.textContent = `
  .ambient-heart {
    position: fixed;
    bottom: -25px;
    color: #d99aa6;
    opacity: .55;
    pointer-events: none;
    z-index: 20;
    animation: heart-rise linear forwards;
  }

  @keyframes heart-rise {
    to {
      transform: translateY(-110vh) rotate(25deg);
      opacity: 0;
    }
  }
`;

document.head.appendChild(heartStyle);

/* =====================================
   INICIALIZAÇÃO
   ===================================== */

loadHeroPhoto();
loadGallery();
loadLetter();

setInterval(createHeart, 2400);
