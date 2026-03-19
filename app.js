/* ==============================
   VaxBook - Frontend Application
   app.js
   ============================== */

// ===== APP STATE =====
const state = {
  currentUser: null,
  users: JSON.parse(localStorage.getItem("vaxbook_users") || "[]"),
  bookings: JSON.parse(localStorage.getItem("vaxbook_bookings") || "[]"),
  selectedVaccine: null,
  selectedDate: null,
  selectedTime: null,
  selectedLocation: null,
  currentStep: 1,
};

// ===== PAGE NAVIGATION =====
function showPage(page) {
  document
    .querySelectorAll(".page")
    .forEach((p) => p.classList.remove("active"));
  const target = document.getElementById(`page-${page}`);
  if (target) target.classList.add("active");

  // Update navbar links
  document
    .querySelectorAll(".nav-link")
    .forEach((l) => l.classList.remove("active"));

  // Scroll to top
  window.scrollTo(0, 0);

  if (page === "dashboard") {
    if (!state.currentUser) {
      showPage("login");
      return;
    }
    loadDashboard();
    updateNavForLoggedIn();
  } else if (page === "booking") {
    if (!state.currentUser) {
      showPage("login");
      return;
    }
    resetBooking();
  }

  if (page === "home") {
    updateNavForLoggedOut();
  }
}

function scrollToSection(id) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
}

// ===== NAVBAR =====
function toggleMenu() {
  document.getElementById("navLinks").classList.toggle("open");
}

function updateNavForLoggedIn() {
  const navLinks = document.getElementById("navLinks");
  navLinks.innerHTML = `
    <li><a href="#" class="nav-link" onclick="showPage('home')">Home</a></li>
    <li><a href="#" class="nav-link" onclick="showPage('dashboard')">Dashboard</a></li>
    <li><a href="#" class="nav-link nav-cta" onclick="showPage('booking')">Book Now</a></li>
    <li><a href="#" class="nav-link" onclick="handleLogout()" style="color:var(--text2)">Logout</a></li>
  `;
}

function updateNavForLoggedOut() {
  const navLinks = document.getElementById("navLinks");
  navLinks.innerHTML = `
    <li><a href="#home" class="nav-link active" onclick="showPage('home')">Home</a></li>
    <li><a href="#" class="nav-link" onclick="showPage('login')">Login</a></li>
    <li><a href="#" class="nav-link" onclick="showPage('register')">Register</a></li>
    <li><a href="#" class="nav-link nav-cta" onclick="showPage('booking')">Book Now</a></li>
  `;
}

// ===== AUTH FUNCTIONS =====
function handleLogin() {
  const email = document.getElementById("login-email").value.trim();
  const password = document.getElementById("login-password").value;
  const errorEl = document.getElementById("login-error");
  const successEl = document.getElementById("login-success");

  errorEl.classList.add("hidden");
  successEl.classList.add("hidden");

  if (!email || !password) {
    showAlert("login-error", "Please fill in all fields.");
    return;
  }

  if (!isValidEmail(email)) {
    showAlert("login-error", "Please enter a valid email address.");
    return;
  }

  const user = state.users.find(
    (u) => u.email === email && u.password === password,
  );
  if (!user) {
    showAlert("login-error", "Invalid email or password. Please try again.");
    return;
  }

  state.currentUser = user;
  showAlert("login-success", `Welcome back, ${user.firstName}! Redirecting...`);

  setTimeout(() => showPage("dashboard"), 1200);
}

function handleRegister() {
  const firstName = document.getElementById("reg-fname").value.trim();
  const lastName = document.getElementById("reg-lname").value.trim();
  const email = document.getElementById("reg-email").value.trim();
  const phone = document.getElementById("reg-phone").value.trim();
  const dob = document.getElementById("reg-dob").value;
  const password = document.getElementById("reg-password").value;
  const terms = document.getElementById("reg-terms").checked;

  document.getElementById("register-error").classList.add("hidden");
  document.getElementById("register-success").classList.add("hidden");

  if (!firstName || !lastName || !email || !phone || !dob || !password) {
    showAlert("register-error", "Please fill in all required fields.");
    return;
  }
  if (!isValidEmail(email)) {
    showAlert("register-error", "Please enter a valid email address.");
    return;
  }
  if (password.length < 8) {
    showAlert("register-error", "Password must be at least 8 characters.");
    return;
  }
  if (!terms) {
    showAlert(
      "register-error",
      "Please accept the Terms of Service to continue.",
    );
    return;
  }
  if (state.users.find((u) => u.email === email)) {
    showAlert("register-error", "An account with this email already exists.");
    return;
  }

  const newUser = {
    id: Date.now(),
    firstName,
    lastName,
    email,
    phone,
    dob,
    password,
    createdAt: new Date().toISOString(),
  };

  state.users.push(newUser);
  localStorage.setItem("vaxbook_users", JSON.stringify(state.users));
  state.currentUser = newUser;

  showAlert(
    "register-success",
    "🎉 Account created! Redirecting to your dashboard...",
  );
  setTimeout(() => showPage("dashboard"), 1500);
}

function handleLogout() {
  state.currentUser = null;
  state.selectedVaccine = null;
  updateNavForLoggedOut();
  showPage("home");
}

function togglePassword(inputId, btn) {
  const input = document.getElementById(inputId);
  if (input.type === "password") {
    input.type = "text";
    btn.textContent = "🙈";
  } else {
    input.type = "password";
    btn.textContent = "👁️";
  }
}

// Password strength indicator
document.addEventListener("DOMContentLoaded", () => {
  const pwInput = document.getElementById("reg-password");
  if (pwInput) {
    pwInput.addEventListener("input", () => {
      const val = pwInput.value;
      const el = document.getElementById("password-strength");
      let strength = 0;
      if (val.length >= 8) strength++;
      if (/[A-Z]/.test(val)) strength++;
      if (/[0-9]/.test(val)) strength++;
      if (/[^A-Za-z0-9]/.test(val)) strength++;

      const labels = ["", "Weak", "Fair", "Good", "Strong"];
      const colors = [
        "",
        "var(--red)",
        "var(--yellow)",
        "#60a5fa",
        "var(--green)",
      ];
      el.textContent = val.length
        ? `Password strength: ${labels[strength]}`
        : "";
      el.style.color = colors[strength];
    });
  }

  // Set min date for booking
  const dateInput = document.getElementById("booking-date");
  if (dateInput) {
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    dateInput.min = tomorrow.toISOString().split("T")[0];
  }

  // Greeting
  greetUser();
});

// ===== BOOKING FUNCTIONS =====
function resetBooking() {
  state.selectedVaccine = null;
  state.selectedDate = null;
  state.selectedTime = null;
  state.selectedLocation = null;
  state.currentStep = 1;

  document
    .querySelectorAll(".vaccine-select-card")
    .forEach((c) => c.classList.remove("selected"));
  document
    .querySelectorAll(".booking-step")
    .forEach((s) => s.classList.remove("active-step"));
  document.querySelectorAll(".progress-step").forEach((s) => {
    s.classList.remove("active", "done");
  });
  document
    .querySelectorAll(".progress-line")
    .forEach((l) => l.classList.remove("done"));

  document.getElementById("booking-step-1").classList.add("active-step");
  document.getElementById("step-indicator-1").classList.add("active");

  const dateEl = document.getElementById("booking-date");
  if (dateEl) dateEl.value = "";
  document.getElementById("time-slots").innerHTML =
    '<p class="no-slots">Please select a date to view available slots.</p>';
  document.getElementById("next-step-1").disabled = true;
  document.getElementById("next-step-2").disabled = true;
}

function selectVaccine(el, name) {
  document
    .querySelectorAll(".vaccine-select-card")
    .forEach((c) => c.classList.remove("selected"));
  el.classList.add("selected");
  state.selectedVaccine = name;
  document.getElementById("next-step-1").disabled = false;
}

function loadTimeSlots() {
  const dateVal = document.getElementById("booking-date").value;
  if (!dateVal) return;
  state.selectedDate = dateVal;
  state.selectedTime = null;
  document.getElementById("next-step-2").disabled = true;

  const allSlots = [
    "9:00 AM",
    "9:30 AM",
    "10:00 AM",
    "10:30 AM",
    "11:00 AM",
    "11:30 AM",
    "2:00 PM",
    "2:30 PM",
    "3:00 PM",
    "3:30 PM",
    "4:00 PM",
    "4:30 PM",
  ];

  // Simulate some booked slots
  const booked = [allSlots[2], allSlots[5], allSlots[8]];

  const container = document.getElementById("time-slots");
  container.innerHTML = "";

  allSlots.forEach((slot) => {
    const btn = document.createElement("button");
    btn.className = "time-slot-btn" + (booked.includes(slot) ? " booked" : "");
    btn.textContent = slot;
    if (!booked.includes(slot)) {
      btn.onclick = () => selectTimeSlot(btn, slot);
    }
    container.appendChild(btn);
  });
}

function selectTimeSlot(el, time) {
  document
    .querySelectorAll(".time-slot-btn")
    .forEach((b) => b.classList.remove("selected"));
  el.classList.add("selected");
  state.selectedTime = time;
  document.getElementById("next-step-2").disabled = false;
}

function goToStep(step) {
  if (step === 2) {
    if (!state.selectedVaccine) return;
  }
  if (step === 3) {
    state.selectedLocation = document.getElementById("booking-location").value;
    if (!state.selectedDate || !state.selectedTime || !state.selectedLocation) {
      alert("Please select a date, time slot, and location to continue.");
      return;
    }
    populateConfirm();
  }

  // Update steps display
  document
    .querySelectorAll(".booking-step")
    .forEach((s) => s.classList.remove("active-step"));
  document.getElementById(`booking-step-${step}`).classList.add("active-step");
  state.currentStep = step;

  // Update progress indicators
  document.querySelectorAll(".progress-step").forEach((s, i) => {
    s.classList.remove("active", "done");
    if (i + 1 < step) s.classList.add("done");
    if (i + 1 === step) s.classList.add("active");
  });

  document.querySelectorAll(".progress-line").forEach((l, i) => {
    l.classList.toggle("done", i + 1 < step);
  });

  window.scrollTo({ top: 0, behavior: "smooth" });
}

function populateConfirm() {
  document.getElementById("confirm-vaccine").textContent =
    state.selectedVaccine;
  document.getElementById("confirm-date").textContent = formatDate(
    state.selectedDate,
  );
  document.getElementById("confirm-time").textContent = state.selectedTime;
  document.getElementById("confirm-location").textContent =
    state.selectedLocation;
  document.getElementById("confirm-patient").textContent = state.currentUser
    ? `${state.currentUser.firstName} ${state.currentUser.lastName}`
    : "Guest";
}

function confirmBooking() {
  const booking = {
    id: Date.now(),
    userId: state.currentUser?.id,
    vaccine: state.selectedVaccine,
    date: state.selectedDate,
    time: state.selectedTime,
    location: state.selectedLocation,
    status: "upcoming",
    createdAt: new Date().toISOString(),
  };

  state.bookings.push(booking);
  localStorage.setItem("vaxbook_bookings", JSON.stringify(state.bookings));

  // Show modal
  document.getElementById("modal-message").textContent =
    "Your vaccination appointment has been successfully booked.";
  document.getElementById("modal-details").innerHTML = `
    <div class="modal-detail-row"><span>Vaccine</span><span>${booking.vaccine}</span></div>
    <div class="modal-detail-row"><span>Date</span><span>${formatDate(booking.date)}</span></div>
    <div class="modal-detail-row"><span>Time</span><span>${booking.time}</span></div>
    <div class="modal-detail-row"><span>Location</span><span>${booking.location}</span></div>
  `;
  document.getElementById("success-modal").classList.remove("hidden");
}

function closeModal() {
  document.getElementById("success-modal").classList.add("hidden");
}

// ===== DASHBOARD =====
function loadDashboard() {
  if (!state.currentUser) return;

  const { firstName, lastName, email } = state.currentUser;

  greetUser();
  document.getElementById("dash-user-name").textContent =
    `${firstName} ${lastName} · ${email}`;

  // Profile tab
  document.getElementById("profile-name").textContent =
    `${firstName} ${lastName}`;
  document.getElementById("profile-email").textContent = email;
  document.getElementById("profile-avatar").textContent =
    `${firstName[0]}${lastName[0]}`.toUpperCase();
  document.getElementById("pf-fname").value = firstName;
  document.getElementById("pf-lname").value = lastName;
  document.getElementById("pf-email").value = email;
  document.getElementById("pf-phone").value = state.currentUser.phone || "";
  document.getElementById("pf-dob").value = state.currentUser.dob || "";

  // Load user bookings
  const myBookings = state.bookings.filter(
    (b) => b.userId === state.currentUser.id,
  );
  const upcoming = myBookings.filter(
    (b) => b.status === "upcoming" || new Date(b.date) >= new Date(),
  );
  const completed = myBookings.filter(
    (b) => b.status === "completed" || new Date(b.date) < new Date(),
  );

  document.getElementById("stat-total").textContent = myBookings.length + 3;
  document.getElementById("stat-upcoming").textContent = upcoming.length + 1;
  document.getElementById("stat-completed").textContent = completed.length + 2;

  renderAppointments("upcoming-appointments", upcoming, true);
  renderAppointments("all-appointments", myBookings, false);

  switchTab("overview");
}

function renderAppointments(containerId, bookings, upcomingOnly) {
  const container = document.getElementById(containerId);
  if (!container) return;

  const defaultUpcoming = [
    {
      vaccine: "Hepatitis B (Dose 2)",
      date: "2025-04-15",
      time: "10:30 AM",
      location: "Primary Health Centre, Koramangala",
      status: "upcoming",
    },
  ];

  const all = upcomingOnly
    ? [...defaultUpcoming, ...bookings]
    : [...defaultUpcoming, ...bookings];

  if (all.length === 0) {
    container.innerHTML = `<p style="color:var(--text2);font-size:0.9rem;">No appointments found. <a href="#" onclick="showPage('booking')" style="color:var(--primary)">Book one now →</a></p>`;
    return;
  }

  container.innerHTML = all
    .map(
      (b) => `
    <div class="appointment-card">
      <div class="appt-left">
        <div class="appt-icon">💉</div>
        <div>
          <div class="appt-name">${b.vaccine}</div>
          <div class="appt-detail">📅 ${formatDate(b.date)} · ⏰ ${b.time || "TBD"} · 📍 ${b.location || "TBD"}</div>
        </div>
      </div>
      <span class="badge-status ${b.status === "upcoming" ? "blue" : "green"}">${b.status === "upcoming" ? "Upcoming" : "Completed"}</span>
    </div>
  `,
    )
    .join("");
}

function switchTab(tab) {
  document
    .querySelectorAll(".tab-content")
    .forEach((t) => t.classList.remove("active-tab"));
  document
    .querySelectorAll(".sidebar-link")
    .forEach((l) => l.classList.remove("active"));

  const tabEl = document.getElementById(`tab-${tab}`);
  if (tabEl) tabEl.classList.add("active-tab");

  const sidebarLinks = document.querySelectorAll(".sidebar-link");
  const tabMap = { overview: 0, appointments: 1, history: 2, profile: 3 };
  if (sidebarLinks[tabMap[tab]])
    sidebarLinks[tabMap[tab]].classList.add("active");
}

function saveProfile() {
  if (!state.currentUser) return;
  const fname = document.getElementById("pf-fname").value.trim();
  const lname = document.getElementById("pf-lname").value.trim();
  const email = document.getElementById("pf-email").value.trim();
  const phone = document.getElementById("pf-phone").value.trim();
  const dob = document.getElementById("pf-dob").value;

  if (!fname || !lname || !email) {
    alert("Please fill in required fields.");
    return;
  }

  const idx = state.users.findIndex((u) => u.id === state.currentUser.id);
  if (idx !== -1) {
    state.users[idx] = {
      ...state.users[idx],
      firstName: fname,
      lastName: lname,
      email,
      phone,
      dob,
    };
    state.currentUser = state.users[idx];
    localStorage.setItem("vaxbook_users", JSON.stringify(state.users));
    alert("Profile saved successfully! ✅");
    loadDashboard();
  }
}

// ===== UTILITIES =====
function showAlert(id, message) {
  const el = document.getElementById(id);
  if (el) {
    el.textContent = message;
    el.classList.remove("hidden");
  }
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function formatDate(dateStr) {
  if (!dateStr) return "—";
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString("en-IN", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function greetUser() {
  const hour = new Date().getHours();
  let greeting = "Good morning!";
  if (hour >= 12 && hour < 17) greeting = "Good afternoon!";
  else if (hour >= 17) greeting = "Good evening!";

  const el = document.getElementById("dash-greeting");
  if (el) el.textContent = `${greeting} 👋`;
}

// Close modal on Escape key
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeModal();
});

// Init
showPage("home");
