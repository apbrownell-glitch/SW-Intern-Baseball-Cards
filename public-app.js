const DATA_URL = "./data/interns.json";
const PLACEHOLDER_PHOTO = "./data/photos/placeholder.svg";

const searchInput = document.getElementById("search-input");
const resultsContainer = document.getElementById("search-results");
const emptyCardState = document.getElementById("empty-card-state");
const internCard = document.getElementById("intern-card");
const internCount = document.getElementById("intern-count");
const printCardsButton = document.getElementById("print-cards-button");
const printSheet = document.getElementById("print-sheet");
const appStatus = document.getElementById("app-status");

const cardNodes = {
  photo: document.getElementById("card-photo"),
  name: document.getElementById("card-name"),
  school: document.getElementById("card-school"),
  academics: document.getElementById("card-academics"),
  source: document.getElementById("card-source"),
  internships: document.getElementById("card-internships"),
  interviewers: document.getElementById("card-interviewers"),
};

let interns = [];

document.addEventListener("DOMContentLoaded", async () => {
  searchInput.addEventListener("input", handleSearch);
  printCardsButton.addEventListener("click", handlePrintCards);
  await loadInterns();
});

async function loadInterns() {
  showStatus("Loading intern roster...");

  try {
    const response = await fetch(DATA_URL, { cache: "no-store" });
    if (!response.ok) {
      throw new Error(`Unable to load ${DATA_URL}.`);
    }

    const data = await response.json();
    interns = Array.isArray(data) ? data.map(normalizeInternRecord) : [];
    interns.sort((left, right) => left.name.localeCompare(right.name));
    internCount.textContent = `${interns.length} Intern${interns.length === 1 ? "" : "s"}`;

    showStatus(
      interns.length > 0
        ? "Public roster loaded."
        : "No intern records were found in data/interns.json.",
      interns.length > 0 ? "success" : ""
    );

    const matches = searchInterns(searchInput.value);
    renderSearchResults(matches);
    renderInternCard(matches[0] || null);
  } catch (error) {
    console.error(error);
    interns = [];
    internCount.textContent = "0 Interns";
    renderSearchResults([]);
    renderInternCard(null);
    showStatus("Unable to load the public intern roster.", "error");
  }
}

function normalizeInternRecord(record) {
  return {
    id: record.id || crypto.randomUUID(),
    name: String(record.name || "Unnamed Intern").trim(),
    school: String(record.school || "School not provided").trim(),
    degree: String(record.degree || "Degree not provided").trim(),
    graduationDate: record.graduationDate || "",
    previousInternships: normalizeStringList(record.previousInternships),
    interviewers: normalizeStringList(record.interviewers),
    source: String(record.source || "Not provided").trim(),
    photoUrl: record.photoUrl || PLACEHOLDER_PHOTO,
  };
}

function normalizeStringList(value) {
  if (Array.isArray(value)) {
    return value.map((entry) => String(entry).trim()).filter(Boolean);
  }

  if (!value) {
    return [];
  }

  return String(value)
    .split(/\r?\n|,/)
    .map((entry) => entry.trim())
    .filter(Boolean);
}

function handleSearch() {
  const matches = searchInterns(searchInput.value);
  renderSearchResults(matches);
  renderInternCard(matches[0] || null);
}

function searchInterns(query) {
  const normalizedQuery = query.trim().toLowerCase();
  if (!normalizedQuery) {
    return interns;
  }

  return interns.filter((intern) => {
    const haystack = [
      intern.name,
      intern.school,
      intern.degree,
      intern.source,
      ...intern.previousInternships,
      ...intern.interviewers,
    ]
      .join(" ")
      .toLowerCase();

    return haystack.includes(normalizedQuery);
  });
}

function renderSearchResults(matches) {
  resultsContainer.innerHTML = "";

  if (interns.length === 0) {
    const emptyMessage = document.createElement("div");
    emptyMessage.className = "empty-results";
    emptyMessage.textContent = "Add records to data/interns.json to publish interns here.";
    resultsContainer.appendChild(emptyMessage);
    return;
  }

  if (matches.length === 0) {
    const emptyMessage = document.createElement("div");
    emptyMessage.className = "empty-results";
    emptyMessage.textContent = "No interns match that search.";
    resultsContainer.appendChild(emptyMessage);
    return;
  }

  matches.forEach((intern) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "result-card";
    button.innerHTML = `
      <strong>${escapeHtml(intern.name)}</strong>
      <span>${escapeHtml(intern.school)}</span>
      <span>${escapeHtml(intern.degree)} • ${formatGraduation(intern.graduationDate)}</span>
      <span>${escapeHtml(intern.source)}</span>
    `;
    button.addEventListener("click", () => renderInternCard(intern));
    resultsContainer.appendChild(button);
  });
}

function renderInternCard(intern) {
  if (!intern) {
    internCard.classList.add("hidden");
    emptyCardState.classList.remove("hidden");
    emptyCardState.textContent =
      interns.length === 0
        ? "No public intern records are available."
        : "Select a record to view the intern card.";
    return;
  }

  emptyCardState.classList.add("hidden");
  internCard.classList.remove("hidden");

  cardNodes.name.textContent = intern.name;
  cardNodes.school.textContent = intern.school;
  cardNodes.academics.textContent = `${intern.degree} • Graduation: ${formatGraduation(intern.graduationDate)}`;
  cardNodes.source.textContent = intern.source;
  cardNodes.photo.src = intern.photoUrl || PLACEHOLDER_PHOTO;
  cardNodes.photo.alt = `${intern.name} portrait`;
  cardNodes.photo.onerror = () => {
    cardNodes.photo.onerror = null;
    cardNodes.photo.src = PLACEHOLDER_PHOTO;
  };

  renderList(cardNodes.internships, intern.previousInternships, "No previous internships listed.");
  renderList(cardNodes.interviewers, intern.interviewers, "No interviewers listed.");
}

function renderList(listNode, items, emptyLabel) {
  listNode.innerHTML = "";

  if (!items.length) {
    const item = document.createElement("li");
    item.textContent = emptyLabel;
    listNode.appendChild(item);
    return;
  }

  items.forEach((value) => {
    const item = document.createElement("li");
    item.textContent = value;
    listNode.appendChild(item);
  });
}

async function handlePrintCards() {
  if (interns.length === 0) {
    return;
  }

  await buildPrintSheet(interns);
  await waitForPrintImages();
  window.print();
}

async function buildPrintSheet(records) {
  const grid = document.createElement("div");
  grid.className = "print-grid";

  for (const intern of records) {
    const card = document.createElement("article");
    card.className = "print-card";
    const internships = formatPrintList(intern.previousInternships);
    const interviewers = formatPrintList(intern.interviewers);

    card.innerHTML = `
      <div class="print-card-top">
        <img class="print-photo" src="${escapeHtml(intern.photoUrl || PLACEHOLDER_PHOTO)}" alt="${escapeHtml(intern.name)} portrait">
        <div class="print-identity">
          <p class="print-name">${escapeHtml(intern.name)}</p>
          <p class="print-school">${escapeHtml(intern.school)}</p>
          <p class="print-meta">${escapeHtml(intern.degree)}</p>
          <p class="print-meta">Graduation: ${escapeHtml(formatGraduation(intern.graduationDate))}</p>
        </div>
      </div>
      <div class="print-card-body">
        <div class="print-section">
          <p class="print-section-title">Source</p>
          <p class="print-section-copy">${escapeHtml(intern.source || "Not provided")}</p>
        </div>
        <div class="print-section">
          <p class="print-section-title">Previous Internships</p>
          <p class="print-section-copy">${escapeHtml(internships)}</p>
        </div>
        <div class="print-section">
          <p class="print-section-title">Interviewed By</p>
          <p class="print-section-copy">${escapeHtml(interviewers)}</p>
        </div>
      </div>
    `;

    grid.appendChild(card);
  }

  printSheet.innerHTML = "";
  printSheet.appendChild(grid);
}

async function waitForPrintImages() {
  const images = [...printSheet.querySelectorAll("img")];

  await Promise.all(
    images.map(async (image) => {
      if (image.complete) {
        if (typeof image.decode === "function") {
          try {
            await image.decode();
          } catch (error) {
            console.error(error);
          }
        }
        return;
      }

      await new Promise((resolve) => {
        image.addEventListener("load", resolve, { once: true });
        image.addEventListener("error", resolve, { once: true });
      });
    })
  );
}

function formatPrintList(items) {
  if (!items.length) {
    return "None listed";
  }

  return items.join("\n");
}

function formatGraduation(value) {
  if (!value) {
    return "Not provided";
  }

  const [year, month] = value.split("-");
  const date = new Date(Number(year), Number(month) - 1);

  return date.toLocaleString(undefined, {
    month: "long",
    year: "numeric",
  });
}

function showStatus(message, variant = "") {
  appStatus.textContent = message;
  appStatus.className = "status-message";

  if (variant) {
    appStatus.classList.add(variant);
  }
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll("\"", "&quot;")
    .replaceAll("'", "&#039;");
}
