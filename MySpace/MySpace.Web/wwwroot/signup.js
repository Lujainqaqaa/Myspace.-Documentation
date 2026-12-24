const signupForm = document.getElementById("signupForm");
const fullNameInput = document.getElementById("fullName");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const confirmPasswordInput = document.getElementById("confirmPassword");
const formMessage = document.getElementById("formMessage");

// Show/hide the password for either password field.
document.querySelectorAll(".toggle-password").forEach((button) => {
  button.addEventListener("click", () => {
    const input = document.getElementById(button.dataset.target);
    const isHidden = input.type === "password";

    input.type = isHidden ? "text" : "password";
    button.textContent = isHidden ? "Hide" : "Show";
    button.setAttribute("aria-label", isHidden ? "Hide password" : "Show password");
  });
});

const accountTypeInput = document.getElementById('accountType');
const accountGuidance = document.getElementById('accountGuidance');
function updateAccountGuidance() {
  if (!accountGuidance || !accountTypeInput) return;
  accountGuidance.textContent = accountTypeInput.value === 'Homeowner'
    ? 'Next: choose your Homeowner membership, then set up rooms, designs and budgets.'
    : accountTypeInput.value === 'Interior Designer'
      ? 'Next: choose your Designer subscription, then complete your portfolio and submit for approval.'
      : 'Next: choose a subscription plan in Jordanian dinars, then complete your services and portfolio for admin approval.';
}
accountTypeInput?.addEventListener('change', updateAccountGuidance);
updateAccountGuidance();

// Validate details and store a demo account locally so navigation works without a backend.
signupForm.addEventListener("submit", (event) => {
  event.preventDefault();
  formMessage.classList.remove("success");

  const fullName = fullNameInput.value.trim();
  const email = emailInput.value.trim();
  const password = passwordInput.value;
  const confirmPassword = confirmPasswordInput.value;
  const phone = document.getElementById("phone").value.trim();
  const locationName = document.getElementById("location").value.trim();
  const role = document.getElementById("accountType").value;
  const acceptedTerms = document.getElementById("acceptTerms").checked;

  if (!fullName || !email || !password || !confirmPassword || !phone || !locationName) {
    formMessage.textContent = "Please fill in all fields.";
    return;
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    formMessage.textContent = "Please enter a valid email address.";
    emailInput.focus();
    return;
  }

  const digits = phone.replace(/[٠-٩۰-۹]/g, d => String(d.charCodeAt(0) & 15));
  if (!/^\+?[\d.()\s-]+$/.test(digits) || !/^\d{7,15}$/.test(digits.replace(/\D/g, ''))) {
    formMessage.textContent = "Please enter a valid phone number.";
    document.getElementById("phone").focus();
    return;
  }

  if (password.length < 8) {
    formMessage.textContent = "Password must be at least 8 characters long.";
    passwordInput.focus();
    return;
  }

  if (!acceptedTerms) {
    formMessage.textContent = "Please accept the Terms & Conditions to continue.";
    return;
  }

  if (password !== confirmPassword) {
    formMessage.textContent = "Passwords do not match. Please try again.";
    confirmPasswordInput.focus();
    return;
  }

  const users = JSON.parse(localStorage.getItem("myspace_users") || "[]");
  const normalizedEmail = email.toLowerCase();
  if(!['Homeowner','Interior Designer','Service Provider'].includes(role)){formMessage.textContent='Choose a valid account type.';return;}
  if (users.some(user => user.email === normalizedEmail)) {
    formMessage.textContent = "An account with this email already exists. Please log in.";
    return;
  }
  users.push({ id: 'U-' + Date.now(), name: fullName, email: normalizedEmail, phone, location: locationName, password, role, status: 'Active', joined: new Date().toISOString().slice(0, 10), projects: 0 });
  localStorage.setItem("myspace_users", JSON.stringify(users));
  localStorage.setItem('myspace_remember_session','false');sessionStorage.setItem('myspace_tab_session','active');
  localStorage.setItem("myspace_current_user", JSON.stringify({ name: fullName, email: normalizedEmail, phone, location: locationName, role }));
  if(role!=='Homeowner'){
    window.MySpaceData.notify({recipientRole:'admin',type:'professional_registration',title:'New professional account',message:fullName+' registered as '+role+'. Profile completion is required.',accountEmail:normalizedEmail});
  }
  formMessage.classList.add("success");
  formMessage.textContent = "Account created. Choose your membership plan next…";
  setTimeout(() => location.href = "subscriptions.html", 600);
});
