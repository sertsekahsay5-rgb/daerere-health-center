

// Daerere Health Center - Website JavaScript

const firebaseConfig = {
  apiKey: "AIzaSyDpqadL3YxfQTcEdwreck6Bp1oaIedfRfI",
  authDomain: "daerere-health-center.firebaseapp.com",
  projectId: "daerere-health-center",
  storageBucket: "daerere-health-center.firebasestorage.app",
  messagingSenderId: "612457399767",
  appId: "1:612457399767:web:7ee7255f023e2a24b7f792",
  measurementId: "G-X06KH9TMVS"
};

// Page elements
const yearElement = document.getElementById("year");
const menuToggle = document.getElementById("menuToggle");
const mainNav = document.getElementById("mainNav");
const langToggle = document.getElementById("langToggle");
const dbStatus = document.getElementById("dbStatus");
const departmentList = document.getElementById("departmentList");
const updatesList = document.getElementById("updatesList");

// Current year
if (yearElement) {
  yearElement.textContent = new Date().getFullYear();
}

// Mobile navigation
if (menuToggle && mainNav) {
  menuToggle.setAttribute("aria-expanded", "false");

  menuToggle.addEventListener("click", () => {
    const isOpen = mainNav.classList.toggle("open");
    mainNav.classList.toggle("active", isOpen);
    menuToggle.setAttribute("aria-expanded", String(isOpen));
  });

  mainNav.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => {
      mainNav.classList.remove("open", "active");
      menuToggle.setAttribute("aria-expanded", "false");
    });
  });
}

// Language switching
let language = "en";

function changeLanguage() {
  document.documentElement.lang = language;

  document.querySelectorAll("[data-en][data-ti]").forEach(element => {
    element.textContent = element.dataset[language];
  });

  if (langToggle) {
    langToggle.textContent =
      language === "en" ? "ትግርኛ" : "English";
  }
}

if (langToggle) {
  langToggle.addEventListener("click", () => {
    language = language === "en" ? "ti" : "en";
    changeLanguage();
  });
}

// Firebase connection
function showStatus(message) {
  if (dbStatus) dbStatus.textContent = message;
}

function showPreviewMode() {
  showStatus("Website preview");
}

function startFirebase() {
  if (typeof firebase === "undefined") {
    showPreviewMode();
    console.warn("Firebase SDK is not loaded.");
    return;
  }

  try {
    if (!firebase.apps.length) {
      firebase.initializeApp(firebaseConfig);
    }

    const db = firebase.firestore();
    showStatus("Firebase connected");

    loadDepartments(db);
    loadUpdates(db);

  } catch (error) {
    console.error("Firebase initialization error:", error);
    showPreviewMode();
  }
}

// Load departments from Firestore
function loadDepartments(db) {
  if (!departmentList) return;

  db.collection("departments")
    .get()
    .then(snapshot => {
      if (snapshot.empty) return;

      departmentList.innerHTML = "";

      snapshot.forEach(doc => {
        const item = doc.data();

        if (item.active === false) return;

        const card = document.createElement("article");
        card.className = "service-card";

        const title = document.createElement("h3");
        title.textContent =
          language === "ti"
            ? (item.name_ti || item.name || doc.id.toUpperCase())
            : (item.name || doc.id.toUpperCase());

        const description = document.createElement("p");
        description.textContent =
          language === "ti"
            ? (item.description_ti || item.name_ti || "ኣገልግሎት ጥዕና")
            : (item.description || "Daerere Health Center service");

        card.append(title, description);
        departmentList.appendChild(card);
      });
    })
    .catch(error => {
      console.error("Department loading error:", error);
      showPreviewMode();
    });
}

// Load public health updates if the collection exists
function loadUpdates(db) {
  if (!updatesList) return;

  db.collection("updates")
    .orderBy("createdAt", "desc")
    .limit(10)
    .get()
    .then(snapshot => {
      if (snapshot.empty) {
        updatesList.textContent =
          "There are no health updates yet.";
        return;
      }

      updatesList.innerHTML = "";

      snapshot.forEach(doc => {
        const item = doc.data();

        const article = document.createElement("article");
        article.className = "update-item";

        const heading = document.createElement("h3");
        heading.textContent =
          language === "ti"
            ? (item.title_ti || item.title || "ሓበሬታ")
            : (item.title || "Health Update");

        const paragraph = document.createElement("p");
        paragraph.textContent =
          language === "ti"
            ? (item.content_ti || item.content || "")
            : (item.content || "");

        article.append(heading, paragraph);
        updatesList.appendChild(article);
      });
    })
    .catch(error => {
      console.warn("Updates collection is not available yet.", error);
      updatesList.textContent =
        "Health updates will appear here soon.";
    });
}

// Start the website
startFirebase();
