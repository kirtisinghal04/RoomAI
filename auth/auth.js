// Authentication System for RoomAI
function initAuth() {
  const loginForm = document.getElementById("loginForm");
  const signupForm = document.getElementById("signupForm");
  const loginError = document.getElementById("loginError");
  const signupError = document.getElementById("signupError");
  const signupSuccess = document.getElementById("signupSuccess");

  // Redirect if already logged in
const isAuthPage = window.location.pathname.includes("login") || window.location.pathname.includes("signup");

if (!isAuthPage && localStorage.getItem("roomai-auth-token")) {
  window.location.href = "/auth/signup.html"; // or dashboard
  return;
}


  // -------- SIGNUP HANDLING --------
  if (signupForm) {
    signupForm.addEventListener("submit", function (e) {
      e.preventDefault();

      const name = document.getElementById("signupName").value.trim();
      const email = document.getElementById("signupEmail").value.trim();
      const password = document.getElementById("signupPassword").value;
      const confirm = document.getElementById("signupConfirm").value;
      const termsAgreed = document.getElementById("termsAgree").checked;

      if (!termsAgreed) {
        showMessage(signupError, "Please agree to the terms and conditions.");
        return;
      }

      if (password !== confirm) {
        showMessage(signupError, "Passwords do not match.");
        return;
      }

      if (password.length < 8 || !/\d/.test(password)) {
        showMessage(signupError, "Password must be at least 8 characters and contain a number.");
        return;
      }

      const users = JSON.parse(localStorage.getItem("roomai_users") || "[]");
      if (users.find(u => u.email === email)) {
        showMessage(signupError, "Email already registered.");
        return;
      }

      const newUser = {
        id: generateId(),
        name,
        email,
        password,
        createdAt: new Date().toISOString(),
        lastLogin: new Date().toISOString()
      };

      users.push(newUser);
      localStorage.setItem("roomai_users", JSON.stringify(users));

      const authToken = generateAuthToken();
      localStorage.setItem("roomai-auth-token", authToken);
      localStorage.setItem("roomai-current-user", JSON.stringify(newUser));

      showMessage(signupSuccess, "Account created successfully!");
      setTimeout(() => window.location.href = "/auth/login.html", 1500);
    });

    // Password toggle
    const toggleIcon = document.getElementById("signupToggle");
    const passwordInput = document.getElementById("signupPassword");

    if (toggleIcon && passwordInput) {
      toggleIcon.addEventListener("click", () => togglePassword(toggleIcon, passwordInput));
    }
  }

  // -------- LOGIN HANDLING --------
  if (loginForm) {
    loginForm.addEventListener("submit", function (e) {
      e.preventDefault();

      const email = document.getElementById("loginEmail").value.trim();
      const password = document.getElementById("loginPassword").value;

      showLoading();

      setTimeout(() => {
        const users = JSON.parse(localStorage.getItem("roomai_users") || "[]");
        const user = users.find(u => u.email === email && u.password === password);

        if (user) {
          const authToken = generateAuthToken();
          localStorage.setItem("roomai-auth-token", authToken);
          localStorage.setItem("roomai-current-user", JSON.stringify(user));
          window.location.href = "/index.html";
        } else {
          showMessage(loginError, "Invalid email or password");
        }

        hideLoading();
      }, 1000);

    });

    // Password toggle
    const loginToggle = document.getElementById("loginToggle");
    const loginPassword = document.getElementById("loginPassword");

    if (loginToggle && loginPassword) {
      loginToggle.addEventListener("click", () => togglePassword(loginToggle, loginPassword));
    }

    // Redirect message from signup
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get("signup") === "success") {
      showMessage(loginError, "Account created successfully! Please log in.");
    }
  }

  // -------- OAUTH BUTTONS --------
  document.querySelectorAll(".oauth-btn.google").forEach(btn =>
    btn.addEventListener("click", () => initiateOAuth("google"))
  );
  document.querySelectorAll(".oauth-btn.apple").forEach(btn =>
    btn.addEventListener("click", () => initiateOAuth("apple"))
  );
}

// -------- HELPER FUNCTIONS --------

function togglePassword(iconContainer, inputField) {
  const icon = iconContainer.querySelector("i");
  if (inputField.type === "password") {
    inputField.type = "text";
    icon.classList.replace("fa-eye", "fa-eye-slash");
  } else {
    inputField.type = "password";
    icon.classList.replace("fa-eye-slash", "fa-eye");
  }
}

function showMessage(element, text) {
  if (!element) return;
  element.textContent = text;
  element.style.display = "block";
  element.style.opacity = 1;
  setTimeout(() => {
    element.style.opacity = 0;
    setTimeout(() => {
      element.style.display = "none";
    }, 300);
  }, 3000);
}

function generateAuthToken() {
  return 'roomai-' + Math.random().toString(36).substring(2) + Date.now().toString(36);
}

function generateId() {
  return 'user-' + Date.now().toString(36) + Math.random().toString(36).substring(2, 5);
}

function showLoading() {
  console.log("Loading...");
}

function hideLoading() {
  console.log("Loading complete.");
}

function initiateOAuth(provider) {
  console.log(`Initiating ${provider} OAuth flow...`);
  showMessage(document.getElementById("loginError") || document.getElementById("signupError"), `Redirecting to ${provider} authentication...`);
}

// -------- INIT --------
initAuth();
