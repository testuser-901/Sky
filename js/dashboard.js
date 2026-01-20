import {
  auth,
  db,
  onAuthStateChanged,
  signOut,
  doc,
  getDoc,
  setDoc
} from "./firebase.js";

const greetingEl = document.getElementById("userGreeting");
const emailEl = document.getElementById("userEmail");
const logoutBtn = document.getElementById("logoutBtn");
const statusTags = document.querySelectorAll("[data-status]");
const courseButtons = document.querySelectorAll("button[data-course]");

const courseConfig = {
  course1: { name: "Course 1 — AI Foundations", price: 1000 },
  course2: { name: "Course 2 — Smart Testing", price: 1500 },
  course3: { name: "Course 3 — Deep Focus Systems", price: 2000 }
};

const updateCourseUI = (courseKey, unlocked) => {
  const statusTag = document.querySelector(`[data-status="${courseKey}"]`);
  const button = document.querySelector(`button[data-course="${courseKey}"]`);
  if (!statusTag || !button) return;

  statusTag.textContent = unlocked ? "Unlocked" : "Locked";
  statusTag.classList.toggle("unlocked", unlocked);
  statusTag.classList.toggle("locked", !unlocked);
  button.textContent = unlocked ? "Open Course" : `Buy ${courseKey.replace("course", "Course ")}`;
  button.disabled = unlocked;
};

const ensureUserDoc = async (user) => {
  const userRef = doc(db, "users", user.uid);
  const snapshot = await getDoc(userRef);
  if (!snapshot.exists()) {
    await setDoc(userRef, {
      email: user.email,
      createdAt: new Date().toISOString(),
      courses: {
        course1: false,
        course2: false,
        course3: false
      }
    });
    return {
      email: user.email,
      courses: {
        course1: false,
        course2: false,
        course3: false
      }
    };
  }
  return snapshot.data();
};

onAuthStateChanged(auth, async (user) => {
  if (!user) {
    window.location.href = "login.html";
    return;
  }
  greetingEl.textContent = `Welcome back, ${user.email.split("@")[0]}`;
  emailEl.textContent = user.email;

  try {
    const data = await ensureUserDoc(user);
    const courses = data.courses || {};
    Object.keys(courseConfig).forEach((courseKey) => {
      updateCourseUI(courseKey, Boolean(courses[courseKey]));
    });
  } catch (error) {
    statusTags.forEach((tag) => {
      tag.textContent = "Unavailable";
      tag.classList.add("locked");
    });
  }
});

courseButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const courseKey = button.dataset.course;
    const config = courseConfig[courseKey];
    if (!config) return;
    const params = new URLSearchParams({
      course: courseKey,
      name: config.name,
      price: config.price
    });
    window.location.href = `payment.html?${params.toString()}`;
  });
});

logoutBtn.addEventListener("click", async () => {
  await signOut(auth);
  window.location.href = "index.html";
});
