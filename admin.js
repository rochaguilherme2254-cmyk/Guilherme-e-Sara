
/* =====================================
   GUILHERME & SARA — PAINEL ADMIN
   ===================================== */

const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD //;

const LETTER_KEY = "guilhermeSaraLetter";
const COUNTER_KEY = "guilhermeSaraCounter";
const GALLERY_KEY = "guilhermeSaraGallery";

const DEFAULT_LETTER = `Meu amor,

Se existe uma coisa que eu quero que você nunca esqueça, é o quanto você é especial para mim. Ter você na minha vida faz os dias ficarem mais leves e os momentos simples se tornarem lembranças que eu quero guardar.

Obrigado por cada sorriso, cada conversa, cada carinho e por fazer parte da minha história. Eu quero continuar escolhendo você, cuidando de nós e construindo, um dia de cada vez, tudo aquilo que ainda sonhamos viver.

Que a nossa história continue sendo cheia de amor, companheirismo e motivos para sorrir.

Com todo meu amor,
Guilherme. ♥`;

const DEFAULT_GALLERY = [
  { id: "galeria-1", src: "assets/galeria-1.jpg", caption: "um momento nosso ♡", layout: "tall" },
  { id: "galeria-2", src: "assets/galeria-2.jpg", caption: "do seu lado", layout: "" },
  { id: "galeria-3", src: "assets/galeria-3.jpg", caption: "meu sorriso favorito", layout: "" },
  { id: "galeria-4", src: "assets/galeria-4.jpg", caption: "para guardar pra sempre", layout: "wide" }
];

const $ = id => document.getElementById(id);

const passwordInput = $("password");
const loginButton = $("login");
const statusMessage = $("status");
const loginArea = $("loginArea");
const adminPanel = $("panel");

let gallery = [];
let activeTab = "letter";

/* =====================================
   BANCO LOCAL DE FOTOS — INDEXEDDB
   ===================================== */

const DB_NAME = "GuilhermeSaraPhotos";
const STORE_NAME = "photos";

function openPhotoDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);

    request.onupgradeneeded = () => {
      const db = request.result;

      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: "id" });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function savePhoto(id, dataUrl) {
  const db = await openPhotoDB();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, "readwrite");

    transaction.objectStore(STORE_NAME).put({
      id,
      dataUrl
    });

    transaction.oncomplete = () => {
      db.close();
      resolve();
    };

    transaction.onerror = () => {
      db.close();
      reject(transaction.error);
    };
  });
}

async function getPhoto(id) {
  const db = await openPhotoDB();

  return new Promise((resolve, reject) => {
    const request = db.transaction(STORE_NAME, "readonly")
      .objectStore(STORE_NAME)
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
}

async function deletePhoto(id) {
  const db = await openPhotoDB();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, "readwrite");
    transaction.objectStore(STORE_NAME).delete(id);

    transaction.oncomplete = () => {
      db.close();
      resolve();
    };

    transaction.onerror = () => {
      db.close();
      reject(transaction.error);
    };
  });
}

/* =====================================
   MENSAGENS
   ===================================== */

function showStatus(message, success = true) {
  statusMessage.textContent = message;
  statusMessage.style.color = success ? "#4b9b68" : "#c44b5c";
}

/* =====================================
   LOGIN
   ===================================== */

loginButton.addEventListener("click", login);

passwordInput.addEventListener("keydown", event => {
  if (event.key === "Enter") login();
});

async function login() {
  if (passwordInput.value !== ADMIN_PASSWORD) {
    showStatus("Senha inválida. Tente novamente.", false);
    passwordInput.value = "";
    passwordInput.focus();
    return;
  }

  loginArea.hidden = true;
  adminPanel.hidden = false;

  showStatus("Acesso autorizado! ❤️");

  $("letterText").value =
    localStorage.getItem(LETTER_KEY) ?? DEFAULT_LETTER;

  loadCounter();
  await loadGallery();

  selectTab("letter");
}

$("logout").addEventListener("click", () => {
  adminPanel.hidden = true;
  loginArea.hidden = false;
  passwordInput.value = "";
  showStatus("Você saiu do painel.");
});

/* =====================================
   ABAS
   ===================================== */

document.querySelectorAll("[data-tab]").forEach(button => {
  button.addEventListener("click", () => {
    selectTab(button.dataset.tab);
  });
});

function selectTab(tab) {
  activeTab = tab;

  document.querySelectorAll("[data-tab]").forEach(button => {
    button.classList.toggle("active", button.dataset.tab === tab);
  });

  document.querySelectorAll(".admin-content").forEach(section => {
    section.hidden = section.id !== `tab-${tab}`;
  });
}

/* =====================================
   CARTA
   ===================================== */

$("saveLetter").addEventListener("click", () => {
  localStorage.setItem(LETTER_KEY, $("letterText").value);
  showStatus("Carta salva com sucesso! ❤️");
});

/* =====================================
   CONTADOR
   ===================================== */

function loadCounter() {
  const saved = JSON.parse(localStorage.getItem(COUNTER_KEY) || "{}");

  $("startDate").value = saved.date || "2025-03-23";
  $("startTime").value = saved.time || "00:00";
}

$("saveCounter").addEventListener("click", () => {
  const date = $("startDate").value;
  const time = $("startTime").value;

  if (!date || !time) {
    showStatus("Preencha a data e o horário.", false);
    return;
  }

  const [year, month, day] = date.split("-").map(Number);
  const [hour, minute] = time.split(":").map(Number);
  const selectedDate = new Date(year, month - 1, day, hour, minute);

  if (
    selectedDate.getFullYear() !== year ||
    selectedDate.getMonth() !== month - 1 ||
    selectedDate.getDate() !== day
  ) {
    showStatus("Data inválida.", false);
    return;
  }

  if (selectedDate > new Date()) {
    showStatus("A data de início não pode estar no futuro.", false);
    return;
  }

  localStorage.setItem(COUNTER_KEY, JSON.stringify({
    date,
    time
  }));

  showStatus("Contador atualizado com sucesso! ❤️");
});

/* =====================================
   FOTOS
   ===================================== */

async function loadGallery() {
  gallery = JSON.parse(localStorage.getItem(GALLERY_KEY) || "null");

  if (!Array.isArray(gallery)) {
    gallery = DEFAULT_GALLERY.map(photo => ({ ...photo }));
    localStorage.setItem(GALLERY_KEY, JSON.stringify(gallery));
  }

  await renderHero();
  await renderGallery();
}

function saveGalleryList() {
  localStorage.setItem(GALLERY_KEY, JSON.stringify(gallery));
}

function readImage(file) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith("image/")) {
      reject(new Error("Selecione um arquivo de imagem válido."));
      return;
    }

    const reader = new FileReader();

    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Não foi possível ler a imagem."));

    reader.readAsDataURL(file);
  });
}

/* FOTO PRINCIPAL */

async function renderHero() {
  const preview = $("heroPreview");
  const photo = await getPhoto("hero");

  preview.replaceChildren();

  const image = document.createElement("img");
  image.src = photo || "assets/foto-principal.jpg";
  image.alt = "Foto principal";

  image.style.cssText = `
    width:100%;
    max-height:250px;
    object-fit:cover;
    border-radius:10px;
    background:#f5e9ec;
  `;

  image.onerror = () => {
    image.alt = "Nenhuma foto principal encontrada.";
  };

  preview.appendChild(image);
}

$("heroFile").addEventListener("change", async event => {
  const file = event.target.files[0];
  if (!file) return;

  try {
    const image = await readImage(file);
    await savePhoto("hero", image);
    await renderHero();

    showStatus("Foto principal alterada! ❤️");
  } catch (error) {
    showStatus(error.message, false);
  }

  event.target.value = "";
});

/* GALERIA */

async function renderGallery() {
  const container = $("galleryAdmin");
  container.replaceChildren();

  for (const photo of gallery) {
    const card = document.createElement("div");
    card.className = "photo-admin-card";

    const image = document.createElement("img");
    image.alt = photo.caption;

    const storedImage = await getPhoto(photo.id);
    image.src = storedImage || photo.src;

    const title = document.createElement("div");
    title.className = "photo-title";
    title.textContent = photo.id.startsWith("nova-")
      ? "Nova lembrança"
      : "Foto da galeria";

    const caption = document.createElement("input");
    caption.type = "text";
    caption.value = photo.caption;
    caption.placeholder = "Legenda da foto";

    caption.addEventListener("change", () => {
      photo.caption = caption.value;
      saveGalleryList();
      showStatus("Legenda atualizada! ❤️");
    });

    const fileLabel = document.createElement("label");
    fileLabel.textContent = "Substituir imagem";

    const file = document.createElement("input");
    file.type = "file";
    file.accept = "image/*";

    file.addEventListener("change", async () => {
      const selectedFile = file.files[0];
      if (!selectedFile) return;

      try {
        const imageData = await readImage(selectedFile);

        await savePhoto(photo.id, imageData);
        await renderGallery();

        showStatus("Foto substituída! ❤️");
      } catch (error) {
        showStatus(error.message, false);
      }
    });

    const removeButton = document.createElement("button");
    removeButton.type = "button";
    removeButton.className = "danger";
    removeButton.textContent = "Excluir foto";

    removeButton.addEventListener("click", async () => {
      if (!confirm("Deseja realmente excluir esta foto?")) return;

      await deletePhoto(photo.id);

      gallery = gallery.filter(item => item.id !== photo.id);

      saveGalleryList();
      await renderGallery();

      showStatus("Foto excluída.");
    });

    card.append(
      image,
      title,
      caption,
      fileLabel,
      file,
      removeButton
    );

    container.appendChild(card);
  }
}

/* ADICIONAR FOTO */

$("addPhoto").addEventListener("click", async () => {
  const file = $("newPhoto").files[0];
  const caption = $("newCaption").value.trim();

  if (!file) {
    showStatus("Escolha uma foto primeiro.", false);
    return;
  }

  try {
    const image = await readImage(file);

    const id = "nova-" + crypto.randomUUID();

    await savePhoto(id, image);

    gallery.push({
      id,
      src: "",
      caption: caption || "Uma lembrança nossa ♡",
      layout: ""
    });

    saveGalleryList();

    $("newPhoto").value = "";
    $("newCaption").value = "";

    await renderGallery();

    showStatus("Nova foto adicionada! ❤️");
  } catch (error) {
    showStatus(error.message, false);
  }
});
