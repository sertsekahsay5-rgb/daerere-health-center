// Firebase connection settings for Daerere Health Center.
// The Firebase web API key identifies the project; protect data with Firebase Security Rules.
const firebaseConfig = {
  apiKey: "AIzaSyDpqadL3YxfQTcEdwreck6Bp1oaIedfRfI",
  authDomain: "daerere-health-center.firebaseapp.com",
  projectId: "daerere-health-center",
  storageBucket: "daerere-health-center.firebasestorage.app",
  messagingSenderId: "612457399767",
  appId: "1:612457399767:web:7ee7255f023e2a24b7f792",
  measurementId: "G-X06KH9TMVS"
};

document.getElementById("year").textContent = new Date().getFullYear();
document.getElementById("menuToggle").addEventListener("click", () => {
  document.getElementById("mainNav").classList.toggle("open");
});

let language = "en";
document.getElementById("langToggle").addEventListener("click", () => {
  language = language === "en" ? "ti" : "en";
  document.documentElement.lang = language;
  document.querySelectorAll("[data-en][data-ti]").forEach(el => {
    el.textContent = el.dataset[language];
  });
  document.getElementById("langToggle").textContent = language === "en" ? "ትግርኛ" : "English";
});

try {
  firebase.initializeApp(firebaseConfig);
  const db = firebase.firestore();
  document.getElementById("dbStatus").textContent = "Firebase connected";
  // Load department names already saved in the project's Firestore collection.
  db.collection("departments").get().then(snapshot => {
    if (snapshot.empty) return;
    const list = document.getElementById("departmentList");
    list.innerHTML = "";
    snapshot.forEach(doc => {
      const item = doc.data();
      if (item.active === false) return;
      const card = document.createElement("article");
      card.className = "service-card";
      const title = document.createElement("h3");
      title.textContent = item.name || doc.id.toUpperCase();
      const desc = document.createElement("p");
      desc.textContent = item.name_ti || "Daerere Health Center service";
      card.append(title, desc);
      list.appendChild(card);
    });
  }).catch(error => {
    console.warn("Departments could not be loaded. Check Firestore rules.", error);
    document.getElementById("dbStatus").textContent = "Preview mode";
  });
} catch (error) {
  console.warn("Firebase did not initialize. Showing the website preview.", error);
  document.getElementById("dbStatus").textContent = "Preview mode";
}
