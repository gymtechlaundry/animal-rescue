// Twin Cities Animal Rescue — Touchstone 4
// Remember an interest, carry it to the form, and validate a local review.

const preferenceKey = "tcar-interest";

// First array: the information displayed for each interest.
const interests = [
  {
    value: "adoption",
    label: "Adoption",
    title: "Find a companion who fits your life",
    description: "Tell us about your home, daily routine, and the kind of pet you hope to welcome.",
    nextStep: "Next step: ask about available pets and arrange an introduction.",
    needsAvailability: false
  },
  {
    value: "foster",
    label: "Fostering",
    title: "Give a pet a safe place to land",
    description: "You provide a temporary home and daily care. We provide supplies, approved veterinary care, and guidance.",
    nextStep: "Next step: share when you can foster and the space you can offer.",
    needsAvailability: true
  },
  {
    value: "volunteer",
    label: "Volunteering",
    title: "Put your time and skills to work",
    description: "Help with animal care, community outreach, or transport. Most shifts run two to three hours.",
    nextStep: "Next step: share the days and times that work for you.",
    needsAvailability: true
  },
  {
    value: "partner",
    label: "Donation or partnership",
    title: "Help our community do more",
    description: "Support the rescue through supply drives, sponsorships, or an event partnership.",
    nextStep: "Next step: tell us about your group or the support you would like to offer.",
    needsAvailability: false
  },
  {
    value: "question",
    label: "A general question",
    title: "Start with a conversation",
    description: "We can help you understand our programs and find the right way to get involved.",
    nextStep: "Next step: tell us what you would like to know.",
    needsAvailability: false
  }
];

// Second array: the fields checked and included in the review.
const fieldIds = ["name", "email", "interest-type", "availability", "experience", "message-text"];

const fieldLabels = {
  "name": "Full name",
  "email": "Email",
  "interest-type": "Interest",
  "availability": "Availability",
  "experience": "Experience with pets",
  "message-text": "Message"
};

let formWasChecked = false;

function findInterest(value) {
  for (let i = 0; i < interests.length; i++) {
    if (interests[i].value === value) {
      return interests[i];
    }
  }
  return null;
}

function readInterest() {
  try {
    const value = localStorage.getItem(preferenceKey);
    return findInterest(value) ? value : "";
  } catch (error) {
    return "";
  }
}

function saveInterest(value) {
  try {
    if (findInterest(value)) {
      localStorage.setItem(preferenceKey, value);
    } else {
      localStorage.removeItem(preferenceKey);
    }
    return true;
  } catch (error) {
    return false;
  }
}

function updateInterestDetails(value) {
  const interest = findInterest(value);
  const programs = document.querySelectorAll("[data-program]");
  for (let i = 0; i < programs.length; i++) {
    programs[i].hidden = Boolean(value && programs[i].getAttribute("data-program") !== value);
  }

  const availability = document.getElementById("availability");
  if (availability) {
    availability.required = Boolean(interest && interest.needsAvailability);
    availability.disabled = !availability.required;
    document.getElementById("availability-field").hidden = !availability.required;
    const label = document.querySelector('label[for="availability"]');
    label.textContent = availability.required ? "Availability (required)" : "Availability";
  }
}

function showChoiceStatus(value, restored, saved) {
  const status = document.getElementById("choice-status");
  const interest = findInterest(value);
  if (!status) return;
  if (!interest) {
    status.textContent = "";
  } else if (restored) {
    status.textContent = "Your saved choice: " + interest.label + ".";
  } else if (saved) {
    status.textContent = interest.label + " selected. Saved for your next visit.";
  } else {
    status.textContent = interest.label + " selected. Choose it again when you open the form.";
  }
}

function hideReview() {
  const review = document.getElementById("inquiry-review");
  if (review) review.hidden = true;
  const form = document.getElementById("interest-form");
  if (form) form.hidden = false;
  const help = document.getElementById("form-help");
  if (help) help.hidden = false;
  const status = document.getElementById("form-status");
  if (status) status.textContent = "";
}

function setupInterestSelector() {
  const select = document.getElementById("path-choice") || document.getElementById("interest-type");
  if (!select) return;
  select.disabled = false;

  const picker = document.getElementById("plan");
  if (picker) picker.hidden = false;
  let savedValue = readInterest();
  if (picker) {
    const programs = document.querySelectorAll("[data-program]");
    let supported = false;
    for (let i = 0; i < programs.length; i++) {
      const value = programs[i].getAttribute("data-program");
      if (location.hash === "#" + programs[i].id) savedValue = value;
    }
    for (let i = 0; i < programs.length; i++) {
      if (programs[i].getAttribute("data-program") === savedValue) supported = true;
    }
    if (!supported) savedValue = "";
  }
  select.value = savedValue;
  updateInterestDetails(savedValue);
  showChoiceStatus(savedValue, Boolean(savedValue), true);

  select.addEventListener("change", function () {
    const saved = saveInterest(select.value);
    updateInterestDetails(select.value);
    showChoiceStatus(select.value, false, saved);
    hideReview();
    if (formWasChecked) validateForm();
  });


}

function setupProgramLinks() {
  const links = document.querySelectorAll("[data-interest]");
  for (let i = 0; i < links.length; i++) {
    links[i].addEventListener("click", function () {
      saveInterest(links[i].getAttribute("data-interest"));
    });
  }
}

function getFieldError(field) {
  if (field.disabled) return "";
  const value = field.value.trim();
  if (field.required && value === "") {
    if (field.id === "interest-type") return "Choose how you would like to help.";
    if (field.id === "availability") return "Share your availability for fostering or volunteering.";
    return "Enter your " + fieldLabels[field.id].toLowerCase() + ".";
  }
  if (field.id === "email" && value !== "" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
    return "Enter an email like name@example.com.";
  }
  if (field.id === "name" && value !== "" && value.length < 2) {
    return "Enter at least 2 characters for your name.";
  }
  if (field.id === "message-text" && value !== "" && value.length < 10) {
    return "Write at least 10 characters so we can understand your request.";
  }
  if (field.maxLength > 0 && value.length > field.maxLength) {
    return "Use no more than " + field.maxLength + " characters.";
  }
  if (field.id === "interest-type" && value !== "" && !findInterest(value)) {
    return "Choose one of the listed interests.";
  }
  return "";
}

function validateField(field) {
  const message = getFieldError(field);
  document.getElementById(field.id + "-error").textContent = message;
  if (message) {
    field.setAttribute("aria-invalid", "true");
  } else {
    field.removeAttribute("aria-invalid");
  }
  return message === "";
}

function validateForm() {
  let firstInvalid = null;
  for (let i = 0; i < fieldIds.length; i++) {
    const field = document.getElementById(fieldIds[i]);
    if (!validateField(field) && !firstInvalid) firstInvalid = field;
  }
  return firstInvalid;
}

function showReview() {
  const list = document.getElementById("review-details");
  list.textContent = "";
  for (let i = 0; i < fieldIds.length; i++) {
    const field = document.getElementById(fieldIds[i]);
    if (field.disabled) continue;
    const term = document.createElement("dt");
    const detail = document.createElement("dd");
    term.textContent = fieldLabels[field.id];
    detail.textContent = field.value.trim() || "Not provided";
    if (field.id === "interest-type") detail.textContent = findInterest(field.value).label;
    list.appendChild(term);
    list.appendChild(detail);
  }
  const review = document.getElementById("inquiry-review");
  review.hidden = false;
  document.getElementById("interest-form").hidden = true;
  document.getElementById("form-help").hidden = true;
  review.focus();
}

function setupFormValidation() {
  const form = document.getElementById("interest-form");
  if (!form) return;
  // Disable native popups only when our inline validation is ready.
  form.noValidate = true;
  document.getElementById("review-button").disabled = false;

  form.addEventListener("submit", function (event) {
    // Review locally instead of claiming to send an inquiry to a server.
    event.preventDefault();
    formWasChecked = true;
    const firstInvalid = validateForm();
    if (firstInvalid) {
      document.getElementById("inquiry-review").hidden = true;
      document.getElementById("form-status").textContent = "Please correct the highlighted fields. Your entries are still here.";
      firstInvalid.focus();
      return;
    }
    showReview();
  });

  for (let i = 0; i < fieldIds.length; i++) {
    const field = document.getElementById(fieldIds[i]);
    field.addEventListener("input", function () {
      hideReview();
      if (formWasChecked) validateField(field);
    });
    field.addEventListener("blur", function () {
      if (formWasChecked) validateField(field);
    });
  }

  document.getElementById("edit-inquiry").addEventListener("click", function () {
    hideReview();
    document.getElementById("name").focus();
  });
}

setupInterestSelector();
setupProgramLinks();
setupFormValidation();
