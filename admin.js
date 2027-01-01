
const adminKeyInput = document.getElementById("adminKey");
const loginButton = document.getElementById("loginButton");
const loginMessage = document.getElementById("loginMessage");
const dashboard = document.getElementById("adminDashboard");
const refreshButton = document.getElementById("refreshButton");
const statusFilter = document.getElementById("statusFilter");
const projectsTableBody = document.getElementById("projectsTableBody");
const projectsMessage = document.getElementById("projectsMessage");
const projectDetails = document.getElementById("projectDetails");
const projectDetailsContent = document.getElementById("projectDetailsContent");
const closeDetailsButton = document.getElementById("closeDetailsButton");

let adminKey = "";
let projects = [];

const statusLabels = {
  received: "Otrzymane",
  review: "Do sprawdzenia",
  approved: "Zatwierdzone",
  production: "W produkcji",
  ready: "Gotowe",
  completed: "Zakończone"
};

const productLabels = {
  shirt: "Koszulka",
  hoodie: "Bluza z kapturem"
};

const colorLabels = {
  black: "Czarny",
  white: "Biały",
  navy: "Granatowy",
  red: "Czerwony",
  grey: "Szary",
  green: "Zielony"
};

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[character]);
}

function formatDate(value) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleString("pl-PL", {
    dateStyle: "short",
    timeStyle: "short"
  });
}

async function apiRequest(url, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: {
      ...(options.headers || {}),
      "x-admin-key": adminKey
    }
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || `Błąd serwera: ${response.status}`);
  }

  return data;
}

async function login() {
  const key = adminKeyInput.value.trim();

  if (!key) {
    loginMessage.textContent = "Wprowadź klucz administratora.";
    loginMessage.className = "error-message";
    return;
  }

  adminKey = key;
  loginButton.disabled = true;
  loginMessage.textContent = "Sprawdzanie dostępu...";

  try {
    await loadProjects();

    dashboard.hidden = false;
    loginMessage.textContent = "Zalogowano pomyślnie.";
    loginMessage.className = "success-message";
    adminKeyInput.value = "";

  } catch (error) {
    adminKey = "";
    loginMessage.textContent = "Nie udało się zalogować. Sprawdź klucz administratora.";
    loginMessage.className = "error-message";
    console.error(error);

  } finally {
    loginButton.disabled = false;
  }
}

async function loadProjects() {
  projectsMessage.textContent = "Ładowanie projektów...";

  try {
    const data = await apiRequest("/api/admin/projects");

    projects = Array.isArray(data)
      ? data
      : Array.isArray(data.projects)
        ? data.projects
        : [];

    updateSummary();
    renderProjects();

    projectsMessage.textContent = projects.length
      ? `Załadowano ${projects.length} projektów.`
      : "Nie ma jeszcze żadnych projektów.";

    projectsMessage.className = "success-message";

  } catch (error) {
    projectsMessage.textContent = "Nie udało się pobrać projektów.";
    projectsMessage.className = "error-message";
    throw error;
  }
}

function updateSummary() {
  document.getElementById("totalProjects").textContent = projects.length;

  document.getElementById("newProjects").textContent =
    projects.filter(project => project.status === "received").length;

  document.getElementById("productionProjects").textContent =
    projects.filter(project => project.status === "production").length;
}

function renderProjects() {
  const filter = statusFilter.value;

  const filteredProjects = filter === "all"
    ? projects
    : projects.filter(project => project.status === filter);

  if (!filteredProjects.length) {
    projectsTableBody.innerHTML = `
      <tr>
        <td colspan="7">Brak projektów dla wybranego statusu.</td>
      </tr>
    `;
    return;
  }

  projectsTableBody.innerHTML = filteredProjects.map(project => {
    const code = project.code || project.projectCode || project.id || "";
    const customer = project.customer || {};
    const product = productLabels[project.product] || project.product || "—";
    const status = statusLabels[project.status] || project.status || "—";

    return `
      <tr>
        <td>${escapeHTML(code)}</td>
        <td>${escapeHTML(customer.name || "—")}</td>
        <td>${escapeHTML(product)}</td>
        <td>${escapeHTML(project.size || "—")}</td>
        <td>${escapeHTML(status)}</td>
        <td>${escapeHTML(formatDate(project.createdAt))}</td>
        <td>
          <button
            type="button"
            class="details-button"
            data-project-id="${escapeHTML(project.id || code)}"
          >
            Otwórz
          </button>
        </td>
      </tr>
    `;
  }).join("");

  projectsTableBody.querySelectorAll(".details-button").forEach(button => {
    button.addEventListener("click", () => {
      const project = projects.find(item =>
        String(item.id || item.code || item.projectCode) === button.dataset.projectId
      );

      if (project) showProjectDetails(project);
    });
  });
}

function showProjectDetails(project) {
  const customer = project.customer || {};
  const code = project.code || project.projectCode || project.id || "";

  projectDetailsContent.innerHTML = `
    <div class="details-grid">
      <div>
        <strong>Kod projektu</strong>
        <span>${escapeHTML(code)}</span>
      </div>

      <div>
        <strong>Klient</strong>
        <span>${escapeHTML(customer.name || "—")}</span>
      </div>

      <div>
        <strong>E-mail</strong>
        <span>${escapeHTML(customer.email || "—")}</span>
      </div>

      <div>
        <strong>Telefon</strong>
        <span>${escapeHTML(customer.phone || "—")}</span>
      </div>

      <div>
        <strong>Produkt</strong>
        <span>${escapeHTML(productLabels[project.product] || project.product || "—")}</span>
      </div>

      <div>
        <strong>Kolor</strong>
        <span>${escapeHTML(colorLabels[project.color] || project.color || "—")}</span>
      </div>

      <div>
        <strong>Rozmiar</strong>
        <span>${escapeHTML(project.size || "—")}</span>
      </div>

      <div>
        <strong>Miejsce nadruku</strong>
        <span>${escapeHTML(project.placement || "—")}</span>
      </div>

      <div>
        <strong>Tekst nadruku</strong>
        <span>${escapeHTML(project.text || "—")}</span>
      </div>

      <div>
        <strong>Plik klienta</strong>
        <span>${escapeHTML(project.imageName || "—")}</span>
      </div>

      <div>
        <strong>Data utworzenia</strong>
        <span>${escapeHTML(formatDate(project.createdAt))}</span>
      </div>

      <div>
        <strong>Dodatkowe informacje</strong>
        <span>${escapeHTML(project.notes || "—")}</span>
      </div>
    </div>

    <div class="details-actions">
      <label for="projectStatus">Zmień status projektu</label>

      <select id="projectStatus">
        ${Object.entries(statusLabels).map(([value, label]) => `
          <option value="${value}" ${project.status === value ? "selected" : ""}>
            ${label}
          </option>
        `).join("")}
      </select>

      <button type="button" id="updateStatusButton">
        Zapisz status
      </button>
    </div>

    <div class="artwork-section">
      <h3>Projekt do druku</h3>

      <div id="artworkPreview">
        <p>Ładowanie podglądu...</p>
      </div>

      <button type="button" id="downloadArtworkButton" class="secondary-button">
        Pobierz PNG
      </button>
    </div>

    <p id="detailsMessage" role="status"></p>
  `;

  projectDetails.hidden = false;

  document.getElementById("updateStatusButton").addEventListener("click", () => {
    updateProjectStatus(project);
  });

  document.getElementById("downloadArtworkButton").addEventListener("click", () => {
    downloadArtwork(project);
  });

  loadArtworkPreview(project);
}

async function loadArtworkPreview(project) {
  const preview = document.getElementById("artworkPreview");

  try {
    const identifier = encodeURIComponent(project.id || project.code || project.projectCode);

    const data = await apiRequest(`/api/admin/projects/${identifier}/artwork`);

    const artwork = data.artworkDataUrl || data.artwork || data.dataUrl;

    if (!artwork || typeof artwork !== "string") {
      preview.innerHTML = "<p>Brak pliku graficznego dla tego projektu.</p>";
      return;
    }

    const image = document.createElement("img");
    image.src = artwork;
    image.alt = "Projekt klienta";

    preview.replaceChildren(image);

  } catch (error) {
    console.error(error);
    preview.innerHTML = "<p>Nie udało się załadować podglądu.</p>";
  }
}

async function downloadArtwork(project) {
  const message = document.getElementById("detailsMessage");

  try {
    const identifier = encodeURIComponent(project.id || project.code || project.projectCode);

    const data = await apiRequest(`/api/admin/projects/${identifier}/artwork`);

    const artwork = data.artworkDataUrl || data.artwork || data.dataUrl;

    if (!artwork || typeof artwork !== "string") {
      throw new Error("Brak pliku graficznego.");
    }

    const link = document.createElement("a");
    link.href = artwork;
    link.download = `PRINTWEAR-${project.code || project.id || "projekt"}.png`;
    document.body.appendChild(link);
    link.click();
    link.remove();

    message.textContent = "Pobieranie pliku rozpoczęte.";
    message.className = "success-message";

  } catch (error) {
    console.error(error);
    message.textContent = "Nie udało się pobrać pliku PNG.";
    message.className = "error-message";
  }
}

async function updateProjectStatus(project) {
  const newStatus = document.getElementById("projectStatus").value;
  const message = document.getElementById("detailsMessage");

  try {
    const identifier = encodeURIComponent(project.id || project.code || project.projectCode);

    await apiRequest(`/api/admin/projects/${identifier}/status`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        status: newStatus
      })
    });

    project.status = newStatus;

    updateSummary();
    renderProjects();

    message.textContent = "Status projektu został zaktualizowany.";
    message.className = "success-message";

  } catch (error) {
    console.error(error);
    message.textContent = "Nie udało się zmienić statusu projektu.";
    message.className = "error-message";
  }
}

loginButton.addEventListener("click", login);

adminKeyInput.addEventListener("keydown", event => {
  if (event.key === "Enter") login();
});

refreshButton.addEventListener("click", async () => {
  try {
    await loadProjects();
  } catch (error) {
    console.error(error);
  }
});

statusFilter.addEventListener("change", renderProjects);

closeDetailsButton.addEventListener("click", () => {
  projectDetails.hidden = true;
  projectDetailsContent.innerHTML = "";
});
