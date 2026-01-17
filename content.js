// Store which field was right-clicked
let clickedElement = null;

// Listen for right-clicks on form fields
document.addEventListener('contextmenu', (e) => {
 if (e.target.matches('input, textarea')) {
   clickedElement = e.target;
 }
});

// Listen for the "fill" command from background.js
chrome.runtime.onMessage.addListener((request) => {
 if (request.action === 'fill' && clickedElement) {
   fillForm(clickedElement);
 }
});

// Main function: Fill all fields in the form
function fillForm(element) {
 // Find the parent form (or use whole page if no form)
 const form = element.closest('form') || document.body;
  // Get all input and textarea fields
 const fields = form.querySelectorAll('input, textarea');
  // Generate fake data once
 const data = generateData();
  // Fill each field
 fields.forEach(field => {
   fillField(field, data);
 });
}

// Fill a single field
function fillField(field, data) {
 const type = detectFieldType(field);
 let value = '';
  // Decide what value to use based on field type
 if (type === 'email') {
   value = data.email;
 } else if (type === 'name') {
   value = data.name;
 } else if (type === 'phone') {
   value = data.phone;
 } else if (type === 'textarea') {
   value = data.message;
 } else {
   value = data.name; // Default
 }
  // Put the value in the field
 field.value = value;
  // Trigger events so the page knows the field changed
 field.dispatchEvent(new Event('input', { bubbles: true }));
 field.dispatchEvent(new Event('change', { bubbles: true }));
}

// Detect what kind of field this is
function detectFieldType(field) {
 // Check if it's a textarea
 if (field.tagName.toLowerCase() === 'textarea') {
   return 'textarea';
 }
  // Check the type attribute
 const type = field.type || '';
 if (type === 'email') {
   return 'email';
 }
 if (type === 'tel') {
   return 'phone';
 }
  // Check the field's name and id for clues
 const hint = (field.name + field.id).toLowerCase();
  if (hint.includes('email')) {
   return 'email';
 }
 if (hint.includes('phone')) {
   return 'phone';
 }
 if (hint.includes('name')) {
   return 'name';
 }
  // If nothing matches, treat it as a name field
 return 'name';
}

// Generate simple fake data
function generateData() {
 return {
   name: 'John Smith',
   email: 'john.smith@example.com',
   phone: '(555) 123-4567',
   message: 'This is a test message.'
 };
}

