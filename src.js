
const translations = {
  pl: {
    subtitle: "Stwórz własny projekt nadruku",
    product: "Produkt",
    shirt: "Koszulka",
    hoodie: "Bluza z kapturem",
    color: "Kolor produktu",
    size: "Rozmiar",
    placement: "Miejsce nadruku",
    front: "Przód",
    back: "Tył",
    text: "Twój tekst",
    textPlaceholder: "Wpisz tekst do nadruku",
    textColor: "Kolor tekstu",
    upload: "Dodaj własną grafikę",
    uploadHint: "Wybierz plik PNG, JPG lub WEBP",
    removeImage: "Usuń grafikę",
    preview: "Podgląd projektu",
    customer: "Dane kontaktowe",
    name: "Imię i nazwisko",
    email: "Adres e-mail",
    phone: "Telefon",
    notes: "Dodatkowe informacje",
    notesPlaceholder: "Napisz, jeśli masz dodatkowe uwagi...",
    save: "Zapisz projekt",
    export: "Pobierz projekt PNG",
    saving: "Zapisywanie...",
    success: "Projekt został zapisany.",
    error: "Nie udało się zapisać projektu. Spróbuj ponownie.",
    required: "Wypełnij imię i nazwisko oraz telefon lub e-mail.",
    printArea: "Obszar nadruku",
    code: "Kod projektu",
    select: "Wybierz",
    black: "Czarny",
    white: "Biały",
    navy: "Granatowy",
    red: "Czerwony",
    grey: "Szary",
    green: "Zielony",
    small: "Mały",
    medium: "Średni",
    large: "Duży",
    imageError: "Nie można odczytać tego pliku.",
    disclaimer: "Podgląd ma charakter poglądowy. Ostateczny wygląd nadruku może się różnić."
  },
  es: {
    subtitle: "Crea tu propio diseño de impresión",
    product: "Producto",
    shirt: "Camiseta",
    hoodie: "Sudadera con capucha",
    color: "Color del producto",
    size: "Talla",
    placement: "Ubicación de la impresión",
    front: "Frontal",
    back: "Espalda",
    text: "Tu texto",
    textPlaceholder: "Escribe el texto para imprimir",
    textColor: "Color del texto",
    upload: "Añadir tu propio diseño",
    uploadHint: "Selecciona un archivo PNG, JPG o WEBP",
    removeImage: "Eliminar imagen",
    preview: "Vista previa del diseño",
    customer: "Datos de contacto",
    name: "Nombre y apellidos",
    email: "Correo electrónico",
    phone: "Teléfono",
    notes: "Información adicional",
    notesPlaceholder: "Escribe aquí cualquier indicación adicional...",
    save: "Guardar proyecto",
    export: "Descargar diseño PNG",
    saving: "Guardando...",
    success: "El proyecto se ha guardado.",
    error: "No se pudo guardar el proyecto. Inténtalo de nuevo.",
    required: "Introduce tu nombre y teléfono o correo electrónico.",
    printArea: "Área de impresión",
    code: "Código del proyecto",
    select: "Seleccionar",
    black: "Negro",
    white: "Blanco",
    navy: "Azul marino",
    red: "Rojo",
    grey: "Gris",
    green: "Verde",
    small: "Pequeño",
    medium: "Mediano",
    large: "Grande",
    imageError: "No se puede leer este archivo.",
    disclaimer: "La vista previa es orientativa. El resultado final puede variar."
  },
  en: {
    subtitle: "Create your own print design",
    product: "Product",
    shirt: "T-shirt",
    hoodie: "Hoodie",
    color: "Product colour",
    size: "Size",
    placement: "Print placement",
    front: "Front",
    back: "Back",
    text: "Your text",
    textPlaceholder: "Enter the text for your print",
    textColor: "Text colour",
    upload: "Upload your own artwork",
    uploadHint: "Choose a PNG, JPG or WEBP file",
    removeImage: "Remove artwork",
    preview: "Design preview",
    customer: "Contact details",
    name: "Full name",
    email: "Email address",
    phone: "Phone",
    notes: "Additional information",
    notesPlaceholder: "Add any extra instructions...",
    save: "Save project",
    export: "Download PNG design",
    saving: "Saving...",
    success: "Your project has been saved.",
    error: "Could not save the project. Please try again.",
    required: "Enter your name and either a phone number or email address.",
    printArea: "Print area",
    code: "Project code",
    select: "Select",
    black: "Black",
    white: "White",
    navy: "Navy",
    red: "Red",
    grey: "Grey",
    green: "Green",
    small: "Small",
    medium: "Medium",
    large: "Large",
    imageError: "This file could not be read.",
    disclaimer: "This preview is illustrative. The final print may vary."
  }
};

const state = {
  language: "pl",
  product: "shirt",
  color: "black",
  size: "M",
  placement: "front",
  text: "",
  textColor: "#ffffff",
  image: null,
  imageName: "",
  imageElement: null,
  saving: false
};

const app = document.getElementById("app");

if (!app) {
  throw new Error("Nie znaleziono elementu #app.");
}

function t(key) {
  return translations[state.language][key] || key;
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[character]);
}

function render() {
  app.innerHTML = `
    <header class="site-header">
      <div class="brand">
        <div class="brand-name">
          <span>PRINT</span><span class="brand-blue">WEAR</span>
        </div>
        <div class="brand-subtitle">DTF PL</div>
      </div>

      <div class="header-right">
        <p>${t("subtitle")}</p>
        <select id="languageSelect" aria-label="Language">
          <option value="pl" ${state.language === "pl" ? "selected" : ""}>Polski</option>
          <option value="es" ${state.language === "es" ? "selected" : ""}>Español</option>
          <option value="en" ${state.language === "en" ? "selected" : ""}>English</option>
        </select>
      </div>
    </header>

    <main class="config-layout">
      <section class="panel controls-panel">
        <h2>${t("product")}</h2>

        <label for="productSelect">${t("product")}</label>
        <select id="productSelect">
          <option value="shirt">${t("shirt")}</option>
          <option value="hoodie">${t("hoodie")}</option>
        </select>

        <label for="colorSelect">${t("color")}</label>
        <select id="colorSelect">
          <option value="black">${t("black")}</option>
          <option value="white">${t("white")}</option>
          <option value="navy">${t("navy")}</option>
          <option value="red">${t("red")}</option>
          <option value="grey">${t("grey")}</option>
          <option value="green">${t("green")}</option>
        </select>

        <label for="sizeSelect">${t("size")}</label>
        <select id="sizeSelect">
          ${["XS", "S", "M", "L", "XL", "XXL", "3XL"].map(size =>
            `<option value="${size}" ${state.size === size ? "selected" : ""}>${size}</option>`
          ).join("")}
        </select>

        <label for="placementSelect">${t("placement")}</label>
        <select id="placementSelect">
          <option value="front">${t("front")}</option>
          <option value="back">${t("back")}</option>
        </select>

        <hr>

        <h2>${t("text")}</h2>
        <textarea id="designText" rows="3" maxlength="120"
          placeholder="${t("textPlaceholder")}">${escapeHTML(state.text)}</textarea>

        <label for="textColor">${t("textColor")}</label>
        <input id="textColor" type="color" value="${state.textColor}">

        <hr>

        <h2>${t("upload")}</h2>
        <label class="upload-box" for="imageUpload">
          <strong>${t("upload")}</strong>
          <span>${t("uploadHint")}</span>
        </label>
        <input id="imageUpload" type="file" accept="image/png,image/jpeg,image/webp" hidden>

        <div id="imageStatus">
          ${state.imageName ? escapeHTML(state.imageName) : ""}
        </div>

        <button type="button" class="secondary-button" id="removeImage">
          ${t("removeImage")}
        </button>
      </section>

      <section class="panel preview-panel">
        <h2>${t("preview")}</h2>

        <div class="preview-stage" id="previewStage">
          <div class="product-shape ${state.product} color-${state.color}" id="productShape">
            <div class="product-neck"></div>
            <div class="print-area" id="printArea">
              ${state.image
                ? `<img id="previewImage" src="${state.image}" alt="Artwork preview">`
                : ""}
              ${state.text
                ? `<div class="preview-text" style="color:${state.textColor}">${escapeHTML(state.text)}</div>`
                : ""}
            </div>
          </div>
        </div>

        <p class="preview-disclaimer">${t("disclaimer")}</p>
        <p class="print-area-label">${t("printArea")}: ${state.product === "shirt" ? "28 × 35 cm" : state.placement === "front" ? "30 × 40 cm" : "28 × 35 cm"}</p>

        <button type="button" class="secondary-button" id="exportButton">
          ${t("export")}
        </button>
      </section>

      <section class="panel customer-panel">
        <h2>${t("customer")}</h2>

        <label for="customerName">${t("name")}</label>
        <input id="customerName" type="text" autocomplete="name" required>

        <label for="customerEmail">${t("email")}</label>
        <input id="customerEmail" type="email" autocomplete="email">

        <label for="customerPhone">${t("phone")}</label>
        <input id="customerPhone" type="tel" autocomplete="tel">

        <label for="customerNotes">${t("notes")}</label>
        <textarea id="customerNotes" rows="4" placeholder="${t("notesPlaceholder")}"></textarea>

        <button type="button" class="primary-button" id="saveProject" ${state.saving ? "disabled" : ""}>
          ${state.saving ? t("saving") : t("save")}
        </button>

        <div id="saveMessage" role="status" aria-live="polite"></div>
      </section>
    </main>

    <footer class="site-footer">
      PRINTWEAR DTF PL · Twój pomysł. Nasz nadruk. Twój styl.
    </footer>
  `;

  document.getElementById("languageSelect").addEventListener("change", event => {
    state.language = event.target.value;
    render();
  });

  document.getElementById("productSelect").value = state.product;
  document.getElementById("colorSelect").value = state.color;
  document.getElementById("placementSelect").value = state.placement;

  document.getElementById("productSelect").addEventListener("change", event => {
    state.product = event.target.value;
    render();
  });

  document.getElementById("colorSelect").addEventListener("change", event => {
    state.color = event.target.value;
    render();
  });

  document.getElementById("sizeSelect").addEventListener("change", event => {
    state.size = event.target.value;
  });

  document.getElementById("placementSelect").addEventListener("change", event => {
    state.placement = event.target.value;
    render();
  });

  document.getElementById("designText").addEventListener("input", event => {
    state.text = event.target.value;
    updatePreview();
  });

  document.getElementById("textColor").addEventListener("input", event => {
    state.textColor = event.target.value;
    updatePreview();
  });

  document.getElementById("imageUpload").addEventListener("change", handleImageUpload);

  document.getElementById("removeImage").addEventListener("click", () => {
    state.image = null;
    state.imageName = "";
    state.imageElement = null;
    render();
  });

  document.getElementById("exportButton").addEventListener("click", exportPNG);
  document.getElementById("saveProject").addEventListener("click", saveProject);
}

function updatePreview() {
  const area = document.getElementById("printArea");
  if (!area) return;

  const oldImage = area.querySelector("img");
  const oldText = area.querySelector(".preview-text");

  if (oldImage) oldImage.remove();
  if (oldText) oldText.remove();

  if (state.image) {
    const image = document.createElement("img");
    image.src = state.image;
    image.alt = "Artwork preview";
    image.id = "previewImage";
    area.appendChild(image);
  }

  if (state.text.trim()) {
    const text = document.createElement("div");
    text.className = "preview-text";
    text.style.color = state.textColor;
    text.textContent = state.text;
    area.appendChild(text);
  }

  const status = document.getElementById("imageStatus");
  if (status) status.textContent = state.imageName;
}

function handleImageUpload(event) {
  const file = event.target.files?.[0];
  if (!file) return;

  const allowedTypes = ["image/png", "image/jpeg", "image/webp"];

  if (!allowedTypes.includes(file.type)) {
    alert(t("imageError"));
    event.target.value = "";
    return;
  }

  if (file.size > 15 * 1024 * 1024) {
    alert("Maksymalny rozmiar pliku to 15 MB.");
    event.target.value = "";
    return;
  }

  const reader = new FileReader();

  reader.onload = () => {
    const image = new Image();

    image.onload = () => {
      state.image = reader.result;
      state.imageName = file.name;
      state.imageElement = image;
      updatePreview();
    };

    image.onerror = () => alert(t("imageError"));
    image.src = reader.result;
  };

  reader.onerror = () => alert(t("imageError"));
  reader.readAsDataURL(file);
}

function getPrintDimensions() {
  if (state.product === "shirt") {
    return { width: 28, height: 35 };
  }

  return state.placement === "front"
    ? { width: 30, height: 40 }
    : { width: 28, height: 35 };
}

function drawArtwork(canvas) {
  const dimensions = getPrintDimensions();
  const dpi = 300;
  const pxPerCm = dpi / 2.54;

  canvas.width = Math.round(dimensions.width * pxPerCm);
  canvas.height = Math.round(dimensions.height * pxPerCm);

  const context = canvas.getContext("2d");
  context.clearRect(0, 0, canvas.width, canvas.height);

  if (state.imageElement) {
    const image = state.imageElement;
    const maxWidth = canvas.width;
    const maxHeight = canvas.height;

    const scale = Math.min(maxWidth / image.width, maxHeight / image.height);
    const width = image.width * scale;
    const height = image.height * scale;

    context.drawImage(
      image,
      (canvas.width - width) / 2,
      (canvas.height - height) / 2,
      width,
      height
    );
  }

  if (state.text.trim()) {
    const fontSize = Math.round(canvas.width * 0.075);
    context.fillStyle = state.textColor;
    context.textAlign = "center";
    context.textBaseline = "middle";
    context.font = `bold ${fontSize}px Arial`;

    const lines = state.text.split("\n");
    const lineHeight = fontSize * 1.2;
    const startY = canvas.height / 2 - ((lines.length - 1) * lineHeight) / 2;

    lines.forEach((line, index) => {
      context.fillText(
        line,
        canvas.width / 2,
        startY + index * lineHeight,
        canvas.width * 0.95
      );
    });
  }
}

function exportPNG() {
  if (!state.image && !state.text.trim()) {
    alert("Dodaj grafikę lub tekst przed eksportem.");
    return;
  }

  const canvas = document.createElement("canvas");
  drawArtwork(canvas);

  canvas.toBlob(blob => {
    if (!blob) {
      alert("Nie udało się utworzyć pliku PNG.");
      return;
    }

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `PRINTWEAR-${state.product}-${state.placement}.png`;
    link.click();

    URL.revokeObjectURL(url);
  }, "image/png");
}

async function saveProject() {
  if (state.saving) return;

  const name = document.getElementById("customerName").value.trim();
  const email = document.getElementById("customerEmail").value.trim();
  const phone = document.getElementById("customerPhone").value.trim();
  const notes = document.getElementById("customerNotes").value.trim();

  const message = document.getElementById("saveMessage");

  if (!name || (!email && !phone)) {
    message.textContent = t("required");
    message.className = "error-message";
    return;
  }

  if (!state.image && !state.text.trim()) {
    message.textContent = "Dodaj grafikę lub tekst do projektu.";
    message.className = "error-message";
    return;
  }

  state.saving = true;
  const button = document.getElementById("saveProject");
  button.disabled = true;
  button.textContent = t("saving");
  message.textContent = "";

  try {
    const canvas = document.createElement("canvas");
    drawArtwork(canvas);

    const artworkDataUrl = canvas.toDataURL("image/png");

    const project = {
      customer: {
        name,
        email,
        phone
      },
      product: state.product,
      color: state.color,
      size: state.size,
      placement: state.placement,
      text: state.text,
      textColor: state.textColor,
      imageName: state.imageName,
      artworkDataUrl,
      notes,
      language: state.language,
      createdAt: new Date().toISOString()
    };

    const response = await fetch("/api/projects", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(project)
    });

    const result = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(result.message || "Server error");
    }

    const projectCode = result.code || result.projectCode || result.id || "";

    message.className = "success-message";
    message.textContent = projectCode
      ? `${t("success")} ${t("code")}: ${projectCode}`
      : t("success");

  } catch (error) {
    console.error("Project save error:", error);
    message.className = "error-message";
    message.textContent = t("error");
  } finally {
    state.saving = false;
    const saveButton = document.getElementById("saveProject");
    if (saveButton) {
      saveButton.disabled = false;
      saveButton.textContent = t("save");
    }
  }
}

render();
