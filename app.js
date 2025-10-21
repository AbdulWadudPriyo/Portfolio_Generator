// ========================== LOGIN & LOGOUT ==========================
const loginSection = document.getElementById("loginSection");
const mainContent = document.getElementById("mainContent");
const loginBtn = document.getElementById("loginBtn");
const logoutBtn = document.getElementById("logoutBtn");

// Login
loginBtn.addEventListener("click", () => {
  const email = document.getElementById("loginEmail").value.trim();
  const password = document.getElementById("loginPassword").value.trim();

  if (!email || !password) {
    alert("Please enter both email and password.");
    return;
  }

  // Save user login
  localStorage.setItem("loggedInUser", email);
  loginSection.style.display = "none";
  mainContent.style.display = "flex";
  logoutBtn.style.display = "inline-block";
});

// Logout
logoutBtn.addEventListener("click", () => {
  localStorage.removeItem("loggedInUser");
  logoutBtn.style.display = "none";
  location.reload();
});

// Auto login check
window.addEventListener("DOMContentLoaded", () => {
  const user = localStorage.getItem("loggedInUser");
  if (user) {
    loginSection.style.display = "none";
    mainContent.style.display = "flex";
    logoutBtn.style.display = "inline-block";
  }
});

// ========================== FORM & PREVIEW ==========================
const form = document.getElementById("portfolioForm");

// Preview elements
const previewName = document.getElementById("previewName");
const previewContact = document.getElementById("previewContact");
const previewPhoto = document.getElementById("previewPhoto");
const previewBio = document.getElementById("previewBio");
const previewSoft = document.getElementById("previewSoft");
const previewTech = document.getElementById("previewTech");
const previewAcademics = document.getElementById("previewAcademics");
const previewCompany = document.getElementById("previewCompany");
const previewResponsibilities = document.getElementById("previewResponsibilities");
const previewProjects = document.getElementById("previewProjects");

// Update preview in real-time
form.addEventListener("input", updatePreview);

function updatePreview() {
  previewName.textContent = document.getElementById("fullName").value || "Full Name";
  previewContact.textContent = document.getElementById("contactInfo").value || "Contact information";
  previewBio.textContent = document.getElementById("bio").value || "Short bio appears here.";
  previewSoft.textContent = document.getElementById("softSkills").value || "—";
  previewTech.textContent = document.getElementById("techSkills").value || "—";

  // Company & duration
  const company = document.getElementById("company").value;
  const duration = document.getElementById("duration").value;
  previewCompany.textContent = company && duration ? `${company} (${duration})` : "Company (Duration)";

  // Responsibilities
  const respText = document.getElementById("responsibilities").value.trim();
  previewResponsibilities.innerHTML = "";
  if (respText) {
    respText.split("\n").forEach(line => {
      if (line.trim()) {
        const li = document.createElement("li");
        li.textContent = line.trim();
        previewResponsibilities.appendChild(li);
      }
    });
  }

  // Projects
  const projectsText = document.getElementById("projects").value.trim();
  previewProjects.innerHTML = "";
  if (projectsText) {
    projectsText.split("\n").forEach(line => {
      if (line.trim()) {
        const li = document.createElement("li");
        li.textContent = line.trim();
        previewProjects.appendChild(li);
      }
    });
  }

  // Academics (combine all entries)
  const degrees = Array.from(document.querySelectorAll("select[name='degree']")).map(sel => sel.value);
  const institutes = Array.from(document.querySelectorAll("#institute")).map(inp => inp.value);
  const grades = Array.from(document.querySelectorAll("#grade")).map(inp => inp.value);
  const years = Array.from(document.querySelectorAll("#year")).map(inp => inp.value);

  const academicList = degrees.map((deg, i) => {
    if (deg !== "Choose One" && institutes[i]) {
      return `${institutes[i]} — ${deg} — ${years[i]} — ${grades[i]}`;
    }
    return null;
  }).filter(Boolean);

  previewAcademics.textContent = academicList.length
    ? academicList.join("\n")
    : "Institute — Degree — Year — Grade";
}

// ========================== PHOTO PREVIEW ==========================
document.getElementById("photoInput").addEventListener("change", function (e) {
  const file = e.target.files[0];
  if (file) {
    const reader = new FileReader();
    reader.onload = function (event) {
      previewPhoto.src = event.target.result;
    };
    reader.readAsDataURL(file);
  }
});

// ========================== SAVE PROFILE ==========================
const saveBtn = document.getElementById("saveBtn");
const profilesList = document.getElementById("profilesList");

saveBtn.addEventListener("click", () => {
  const profile = {
    name: document.getElementById("fullName").value,
    contact: document.getElementById("contactInfo").value,
    bio: document.getElementById("bio").value,
    softSkills: document.getElementById("softSkills").value,
    techSkills: document.getElementById("techSkills").value,
    academics: previewAcademics.textContent,
    company: document.getElementById("company").value,
    duration: document.getElementById("duration").value,
    responsibilities: document.getElementById("responsibilities").value,
    projects: document.getElementById("projects").value,
    photo: previewPhoto.src
  };

  if (!profile.name) {
    alert("Please enter your name before saving!");
    return;
  }

  let profiles = JSON.parse(localStorage.getItem("profiles")) || [];
  profiles.push(profile);
  localStorage.setItem("profiles", JSON.stringify(profiles));

  alert("Profile saved successfully!");
  loadProfiles();
});

// ========================== LOAD PROFILES ==========================
function loadProfiles() {
  profilesList.innerHTML = "";
  const profiles = JSON.parse(localStorage.getItem("profiles")) || [];
  profiles.forEach((p, index) => {
    const li = document.createElement("li");
    li.textContent = p.name;
    li.style.cursor = "pointer";
    li.addEventListener("click", () => loadProfile(index));
    profilesList.appendChild(li);
  });
}

function loadProfile(index) {
  const profiles = JSON.parse(localStorage.getItem("profiles")) || [];
  const p = profiles[index];
  if (!p) return;

  document.getElementById("fullName").value = p.name;
  document.getElementById("contactInfo").value = p.contact;
  document.getElementById("bio").value = p.bio;
  document.getElementById("softSkills").value = p.softSkills;
  document.getElementById("techSkills").value = p.techSkills;
  document.getElementById("company").value = p.company;
  document.getElementById("duration").value = p.duration;
  document.getElementById("responsibilities").value = p.responsibilities;
  document.getElementById("projects").value = p.projects;
  previewPhoto.src = p.photo || "";

  updatePreview();
}
loadProfiles();

// ========================== CLEAR FORM ==========================
document.getElementById("clearFormBtn").addEventListener("click", () => {
  if (confirm("Clear all form data?")) {
    form.reset();
    previewPhoto.src = "";
    updatePreview();
  }
});

// ========================== GENERATE PDF ==========================
document.getElementById("generatePdfBtn").addEventListener("click", () => {
  const element = document.getElementById("preview");
  const opt = {
    margin: 0.3,
    filename: `${document.getElementById("fullName").value || "portfolio"}.pdf`,
    image: { type: "jpeg", quality: 0.98 },
    html2canvas: { scale: 2 },
    jsPDF: { unit: "in", format: "a4", orientation: "portrait" }
  };
  html2pdf().set(opt).from(element).save();
});
