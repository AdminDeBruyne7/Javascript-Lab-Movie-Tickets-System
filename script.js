// ===== Element references =====
const numChildrenInput = document.getElementById('numChildren');
const childrenFieldsDiv = document.getElementById('childrenFields');
const form = document.getElementById('ticketForm');
const ticketDiv = document.getElementById('ticket');
const formError = document.getElementById('formError');
const welcomeMessage = document.getElementById('welcomeMessage');
const priceAmount = document.getElementById('priceAmount');
const nameInput = document.getElementById('name');
const ageInput = document.getElementById('age');
const toggleTermsBtn = document.getElementById('toggleTerms');
const termsSection = document.getElementById('termsSection');
const toast = document.getElementById('toast');
const genreSelect = document.getElementById('genre');
const genreIcon = document.getElementById('genreIcon');

// Simple pricing rules used by the live estimator
const ADULT_PRICE = 700;   // KES
const CHILD_PRICE = 350;   // KES (under 18)

// ===================================================
// 1. WELCOME MESSAGE
// Prompts the visitor for their name on page load and
// displays a personalised greeting on the Home page.
// ===================================================
function showWelcomeMessage() {
  let visitorName = prompt("Welcome to the Movie Ticket Booking System!\nWhat's your name?");

  if (!visitorName || !visitorName.trim()) {
    visitorName = 'Guest';
  }

  welcomeMessage.textContent = `👋 Hey ${visitorName.trim()}, ready to book your movie ticket?`;
}

// ===================================================
// 2. DYNAMIC CONTENT — Child fields
// (kept from the original build: generates a name/age
// input pair for each child, live, as the number changes)
// ===================================================
function renderChildFields() {
  const count = parseInt(numChildrenInput.value) || 0;
  childrenFieldsDiv.innerHTML = '';

  for (let i = 0; i < count; i++) {
    const wrapper = document.createElement('div');
    wrapper.className = 'child-input';

    const nameField = document.createElement('input');
    nameField.type = 'text';
    nameField.placeholder = `Child ${i + 1} name`;
    nameField.className = 'childName';

    const ageField = document.createElement('input');
    ageField.type = 'number';
    ageField.placeholder = `Child ${i + 1} age`;
    ageField.min = 0;
    ageField.max = 17;
    ageField.className = 'childAge';

    wrapper.appendChild(nameField);
    wrapper.appendChild(ageField);
    childrenFieldsDiv.appendChild(wrapper);
  }

  updatePriceEstimate();
}

// ===================================================
// 3. DYNAMIC CONTENT — Live price estimator
// Recalculates and updates on-screen text whenever the
// visitor's age or number/ages of children change.
// ===================================================
function updatePriceEstimate() {
  const age = parseInt(ageInput.value);
  const childAgeInputs = document.querySelectorAll('.childAge');

  let total = 0;
  if (!isNaN(age)) {
    total += age < 18 ? CHILD_PRICE : ADULT_PRICE;
  }

  childAgeInputs.forEach(input => {
    const childAge = parseInt(input.value);
    total += !isNaN(childAge) && childAge < 18 ? CHILD_PRICE : ADULT_PRICE;
  });

  priceAmount.textContent = `KES ${total}`;
}

// ===================================================
// 4. DYNAMIC CONTENT — Show/hide cinema rules
// ===================================================
function setupTermsToggle() {
  toggleTermsBtn.addEventListener('click', () => {
    const isHidden = termsSection.style.display === 'none' || !termsSection.style.display;
    termsSection.style.display = isHidden ? 'block' : 'none';
    toggleTermsBtn.textContent = isHidden ? 'Hide Cinema Rules' : 'Show Cinema Rules';
  });
}

// ===================================================
// 5. DYNAMIC CONTENT — Genre icon & accent colour swap
// Changes the title icon and the ticket accent colour
// whenever a new genre is selected.
// ===================================================
function setupGenreSelector() {
  genreSelect.addEventListener('change', () => {
    const selected = genreSelect.options[genreSelect.selectedIndex];
    const icon = selected.getAttribute('data-icon');
    const color = selected.getAttribute('data-color');

    genreIcon.textContent = icon;
    document.documentElement.style.setProperty('--accent', color);
  });
}

// ===================================================
// Confirmation toast helper
// ===================================================
function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  setTimeout(() => {
    toast.classList.remove('show');
  }, 3000);
}

// ===================================================
// FORM VALIDATION
// Ensures every required field is filled in correctly
// before the ticket is generated; shows clear errors.
// ===================================================
function clearFieldErrors() {
  formError.textContent = '';
  document.querySelectorAll('input.invalid').forEach(el => el.classList.remove('invalid'));
}

function markInvalid(el) {
  el.classList.add('invalid');
}

function validateForm() {
  clearFieldErrors();

  const name = nameInput.value.trim();
  const age = parseInt(ageInput.value);
  const numChildren = parseInt(numChildrenInput.value) || 0;

  if (!name) {
    formError.textContent = 'Please enter your name.';
    markInvalid(nameInput);
    return null;
  }

  if (isNaN(age) || age < 0) {
    formError.textContent = 'Please enter a valid age.';
    markInvalid(ageInput);
    return null;
  }

  const childNameInputs = document.querySelectorAll('.childName');
  const childAgeInputs = document.querySelectorAll('.childAge');
  const children = [];

  for (let i = 0; i < numChildren; i++) {
    const cName = childNameInputs[i].value.trim() || `Child ${i + 1}`;
    const cAge = parseInt(childAgeInputs[i].value);

    if (isNaN(cAge) || cAge < 0) {
      formError.textContent = `Please enter a valid age for ${cName}.`;
      markInvalid(childAgeInputs[i]);
      return null;
    }
    children.push({ name: cName, age: cAge });
  }

  return { name, age, children };
}

// ===================================================
// Ticket rendering
// ===================================================
function renderTicket(name, age, children) {
  let html = `<h2>🎟️ Your Ticket</h2>`;
  html += `<p><strong>Name:</strong> ${escapeHTML(name)}</p>`;
  html += `<p><strong>Age:</strong> ${age}</p>`;

  if (age < 18) {
    html += `<div class="notice popcorn">🍿 You're under 18 — enjoy free popcorn with your ticket!</div>`;
  }

  if (children.length > 0) {
    html += `<p><strong>Children under your care:</strong></p><ul>`;
    let anyChildUnder18 = false;

    children.forEach(child => {
      html += `<li>${escapeHTML(child.name)} (age ${child.age})`;
      if (child.age < 18) {
        html += ` — 🍿 free popcorn!`;
        anyChildUnder18 = true;
      }
      html += `</li>`;
    });
    html += `</ul>`;

    children.forEach(child => {
      if (child.age < 18) {
        html += `<div class="notice popcorn">🍿 ${escapeHTML(child.name)} gets free popcorn (under 18)!</div>`;
      }
    });

    if (age >= 18 && anyChildUnder18) {
      html += `<div class="notice supervise">👀 Reminder: Please supervise the children in your care throughout the movie.</div>`;
    }
  }

  ticketDiv.innerHTML = html;
  ticketDiv.style.display = 'block';
}

function escapeHTML(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

// ===================================================
// Event wiring
// ===================================================
numChildrenInput.addEventListener('input', renderChildFields);
ageInput.addEventListener('input', updatePriceEstimate);

// Live-update price as child ages are typed (event delegation,
// since child inputs are created dynamically)
childrenFieldsDiv.addEventListener('input', (e) => {
  if (e.target.classList.contains('childAge')) {
    updatePriceEstimate();
  }
});

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const result = validateForm();
  if (!result) return;

  renderTicket(result.name, result.age, result.children);
  showToast('✅ Ticket booked successfully!');
});

setupTermsToggle();
setupGenreSelector();
showWelcomeMessage();
