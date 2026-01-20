import { auth, signInWithEmailAndPassword, onAuthStateChanged } from "./firebase.js";

const form = document.getElementById("loginForm");
const errorEl = document.getElementById("loginError");

const errorMessage = (error) => {
  if (error.code === "auth/invalid-credential") {
    return "Invalid email or password.";
  }
  if (error.code === "auth/too-many-requests") {
    return "Too many attempts. Please try again later.";
  }
  return "Unable to sign in. Please try again.";
};

onAuthStateChanged(auth, (user) => {
  if (user) {
    window.location.href = "dashboard.html";
  }
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  errorEl.textContent = "";
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;

  try {
    await signInWithEmailAndPassword(auth, email, password);
    window.location.href = "dashboard.html";
  } catch (error) {
    errorEl.textContent = errorMessage(error);
  }
});
