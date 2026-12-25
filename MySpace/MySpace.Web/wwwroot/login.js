const authForm = document.getElementById("authForm");
const forgotPassword = document.getElementById("forgotPassword");
const passwordInput = document.getElementById("password");
const togglePassword = document.getElementById("togglePassword");
const formMessage = document.getElementById("formMessage");
const emailInput = document.getElementById("email");
const rememberInput = document.getElementById("remember");
const rememberedEmailKey = "myspace_remembered_email";
const rememberedEmail = localStorage.getItem(rememberedEmailKey);
if (rememberedEmail && !emailInput.value) emailInput.value = rememberedEmail;
rememberInput.checked = localStorage.getItem("myspace_remember_session") !== "false";

function workspaceFor(account) {
  const subscriptions = window.MySpaceSubscriptions;

  const next=window.MySpaceData.workspaceReturn(new URLSearchParams(location.search).get('next'),account);
  if (!subscriptions.active(subscriptions.get(account.email))) {
    const target = next ? new URL(next, location.href) : null;
    if (target?.pathname.endsWith('/subscription-checkout.html') &&
        target.searchParams.get('membershipPayment') === 'return') return next;
    return "subscriptions.html";
  }
  return next||(subscriptions.professional(account)?'professional-dashboard.html':'myhome.html');
}

const loginParams = new URLSearchParams(location.search);
const signedIn = window.MySpaceData.read("myspace_current_user", null);
if (signedIn?.email && localStorage.getItem("myspace_remember_session") !== "false" &&
    !loginParams.has("demo") && !loginParams.has("switch")) {
  const account = window.MySpaceData.read("myspace_users", []).find(user =>
    String(user.email).toLowerCase() === String(signedIn.email).toLowerCase());
  if (account && account.status !== "Suspended") location.replace(workspaceFor(account));
}

// Show or hide the password while typing.
togglePassword.addEventListener("click", () => {
  const isHidden = passwordInput.type === "password";
  passwordInput.type = isHidden ? "text" : "password";
  togglePassword.textContent = isHidden ? "Hide" : "Show";
  togglePassword.setAttribute("aria-label", isHidden ? "Hide password" : "Show password");
});

// Demo forgot-password interaction; connect this to a backend to send an email.
forgotPassword.addEventListener('click',()=>{
 const email=document.getElementById('email').value.trim().toLowerCase();
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){formMessage.textContent='Enter a valid account email first.';return;}
 const tickets=window.MySpaceData.read('myspace_complaints',[]);
 if(!tickets.some(t=>t.email===email&&t.issue==='Password reset assistance'&&t.status!=='Resolved')){
  tickets.unshift({id:'SUP-'+crypto.randomUUID(),email,customer:email,issue:'Password reset assistance',createdAt:new Date().toISOString(),status:'Open'});window.MySpaceData.write('myspace_complaints',tickets);
 }
 formMessage.textContent='A password assistance request has been saved for the administrator in Support. This browser prototype does not send email.';
});

// Demo authentication uses localStorage so the whole prototype works without a backend.
authForm.addEventListener("submit", (event) => {
  event.preventDefault();
  formMessage.classList.remove("success");
  const email = document.getElementById("email").value.trim().toLowerCase();
  const password = passwordInput.value;
  const selectedRole = document.getElementById('loginRole')?.value || '';
  if (!email || !password) {
    formMessage.textContent = "Please enter your email address and password.";
    return;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    formMessage.textContent = "Please enter a valid email address.";
    return;
  }
  if (window.MySpaceDemo?.matches(email,password) && !window.MySpaceDemo.prepare(formMessage)) return;
  const users = JSON.parse(localStorage.getItem("myspace_users") || "[]");
  const found = users.find(user => (user.email || "").toLowerCase() === email && user.password === password);
  if(!found){formMessage.textContent='Incorrect email or password. Create an account first if you are new.';return;}
  if(found.status==='Suspended'){formMessage.textContent='This account is suspended. Contact the platform administrator.';return;}
  if(selectedRole && selectedRole !== (found.role || 'Homeowner')){
    formMessage.textContent='The selected account type does not match this account.';
    return;
  }
  if(window.MySpaceData.email()!==email)localStorage.removeItem('myspace_selected_project');
  localStorage.setItem('myspace_current_user',JSON.stringify({id:found.id,name:found.name,email:found.email,role:found.role||'Homeowner',phone:found.phone||'',location:found.location||'',providerId:found.providerId||null,preferences:found.preferences,notifications:found.notifications,privacy:found.privacy,bio:found.bio,avatar:found.avatar}));
  localStorage.removeItem('myspace_admin_session');
  const remember = rememberInput.checked;
  localStorage.setItem('myspace_remember_session',String(remember));
  sessionStorage.setItem('myspace_tab_session','active');
  if (!email.endsWith('@myspace.example')) {
    if (remember) localStorage.setItem(rememberedEmailKey,email);
    else localStorage.removeItem(rememberedEmailKey);
  }
  formMessage.classList.add("success");
  formMessage.textContent = "Login successful! Opening your workspace…";
  const current = JSON.parse(localStorage.getItem("myspace_current_user") || "{}");
  const destination = workspaceFor(current);
  setTimeout(() => location.href = destination, 500);
});
