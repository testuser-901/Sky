import {
  auth,
  db,
  onAuthStateChanged,
  doc,
  getDoc,
  setDoc
} from "./firebase.js";

const courseTitle = document.getElementById("courseTitle");
const coursePrice = document.getElementById("coursePrice");
const courseDetails = document.getElementById("courseDetails");
const payButton = document.getElementById("payButton");
const errorEl = document.getElementById("paymentError");

const params = new URLSearchParams(window.location.search);
const courseKey = params.get("course");
const name = params.get("name");
const price = params.get("price");

const courseMap = {
  course1: { name: "Course 1 — AI Foundations", price: "1000" },
  course2: { name: "Course 2 — Smart Testing", price: "1500" },
  course3: { name: "Course 3 — Deep Focus Systems", price: "2000" }
};

const displayCourse = () => {
  const fallback = courseMap[courseKey];
  if (!courseKey || !fallback) {
    errorEl.textContent = "No course selected. Please return to the dashboard.";
    payButton.disabled = true;
    courseTitle.textContent = "Course";
    coursePrice.textContent = "Price";
    courseDetails.textContent = "";
    return;
  }
  courseTitle.textContent = name || fallback.name;
  coursePrice.textContent = `₹${price || fallback.price}`;
  courseDetails.textContent = "Secure checkout for your premium course.";
};

displayCourse();

let currentUser = null;

onAuthStateChanged(auth, (user) => {
  if (!user) {
    window.location.href = "login.html";
    return;
  }
  currentUser = user;
});

payButton.addEventListener("click", async () => {
  errorEl.textContent = "";
  if (!currentUser || !courseKey) {
    errorEl.textContent = "Unable to complete payment.";
    return;
  }

  payButton.disabled = true;
  payButton.textContent = "Processing...";

  try {
    const userRef = doc(db, "users", currentUser.uid);
    const snapshot = await getDoc(userRef);
    const existing = snapshot.exists() ? snapshot.data() : {};
    const courses = {
      course1: false,
      course2: false,
      course3: false,
      ...(existing.courses || {})
    };
    courses[courseKey] = true;

    await setDoc(
      userRef,
      {
        email: currentUser.email,
        createdAt: existing.createdAt || new Date().toISOString(),
        courses
      },
      { merge: true }
    );
    window.location.href = "dashboard.html";
  } catch (error) {
    errorEl.textContent = "Payment could not be completed. Please try again.";
    payButton.disabled = false;
    payButton.textContent = "Complete Payment";
  }
});
