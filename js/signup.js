import {
  auth,
  db,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  doc,
  setDoc
} from "./firebase.js";

const form = document.getElementById("signupForm");
const errorEl = document.getElementById("signupError");
const successEl = document.getElementById("signupSuccess");

const validatePassword = (password) => /^(?=.*\d).{8,}$/.test(password);

onAuthStateChanged(auth, (user) => {
  if (user) {
    window.location.href = "dashboard.html";
  }
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  errorEl.textContent = "";
  successEl.textContent = "";

  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value;

  if (!validatePassword(password)) {
    errorEl.textContent = "Password must be at least 8 characters with 1 number.";
    return;
  }

  try {
    const result = await createUserWithEmailAndPassword(auth, email, password);
    await setDoc(doc(db, "users", result.user.uid), {
      email,
      createdAt: new Date().toISOString(),
      courses: {
        course1: false,
        course2: false,
        course3: false
      }
    });
    successEl.textContent = "Account created! Redirecting...";
    setTimeout(() => {
      window.location.href = "dashboard.html";
    }, 900);
  } catch (error) {
    if (error.code === "auth/email-already-in-use") {
      errorEl.textContent = "Email already in use. Please login instead.";
    } else if (error.code === "auth/invalid-email") {
      errorEl.textContent = "Please enter a valid email address.";
    } else {
      errorEl.textContent = "Unable to create account. Please try again.";
    }
  }
});
