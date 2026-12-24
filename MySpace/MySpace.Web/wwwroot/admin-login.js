const adminEmailInput = document.getElementById('adminEmail');
const adminRememberInput = document.getElementById('adminRemember');
const adminRememberKey = 'myspace_remembered_admin_email';
const rememberedAdminEmail = localStorage.getItem(adminRememberKey);
if (rememberedAdminEmail && !adminEmailInput.value) adminEmailInput.value = rememberedAdminEmail;
adminRememberInput.checked = Boolean(rememberedAdminEmail);
document.getElementById('togglePassword').addEventListener('click',()=>{const p=document.getElementById('adminPassword');p.type=p.type==='password'?'text':'password';document.getElementById('togglePassword').textContent=p.type==='password'?'Show':'Hide';});
const adminLoginForm=document.getElementById('adminLoginForm');
const adminAccounts={
 'admin@myspace.com':{password:'Admin123!',name:'Admin',role:'admin'},
 'moderator@myspace.com':{password:'Mod2026!',name:'MySpace Moderator',role:'moderator'},
 'support@myspace.com':{password:'Support2026!',name:'MySpace Support',role:'support'}
};
function signInAdmin(email,account){
 if(adminRememberInput.checked)localStorage.setItem(adminRememberKey,email);
 else localStorage.removeItem(adminRememberKey);
 localStorage.removeItem('myspace_current_user');
 localStorage.removeItem('myspace_selected_project');
 sessionStorage.removeItem('myspace_tab_session');
 localStorage.setItem('myspace_admin_session',JSON.stringify({name:account.name,email,role:account.role}));
 location.href='admin-dashboard.html';
}
adminLoginForm.addEventListener('myspace:demo-admin',()=>signInAdmin('admin@myspace.com',adminAccounts['admin@myspace.com']));
adminLoginForm.addEventListener('submit',event=>{
 event.preventDefault();
 const email=adminEmailInput.value.trim().toLowerCase();
 const account=Object.hasOwn(adminAccounts,email)?adminAccounts[email]:null;
 if(account?.password===document.getElementById('adminPassword').value)signInAdmin(email,account);
 else document.getElementById('adminLoginMessage').textContent='Invalid admin credentials. Please check the demo account details.';
});
