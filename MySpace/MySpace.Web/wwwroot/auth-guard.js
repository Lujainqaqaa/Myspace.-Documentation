/* Shared, role-aware access checks for the browser prototype. */
(() => {
 const data=window.MySpaceData,file=(location.pathname.split('/').pop()||'index.html').toLowerCase();
 if(['index.html','login.html','signup.html','admin-login.html','subscriptions.html','subscription-terms.html'].includes(file))return;
 const login='login.html?'+new URLSearchParams({next:file+location.search+location.hash});
 const user=data.read('myspace_current_user',null);
 if(!user){location.replace(login);return;}
 const account=data.read('myspace_users',[]).find(a=>String(a.email).toLowerCase()===String(user.email).toLowerCase());
 if(!account||account.status==='Suspended'){localStorage.removeItem('myspace_current_user');location.replace(login);return;}
 const authenticatedEmail=String(account.email).toLowerCase();
 window.addEventListener('storage',event=>{
  if(event.key==='myspace_current_user'&&data.email()!==authenticatedEmail)location.replace('login.html?switch=1');
 });
 const pro=data.isProfessional(account);
 const billing=['subscription-checkout.html','subscription-account.html','setting.html'];
 if(window.MySpaceSubscriptions.billable(account)&&!window.MySpaceSubscriptions.active(window.MySpaceSubscriptions.get(account.email))&&!billing.includes(file)){location.replace('subscriptions.html');return;}
 const {homeowner:homeOnly,professional:proOnly}=data.workspacePages;
 if(pro&&homeOnly.includes(file))location.replace('professional-dashboard.html');
 if(!pro&&proOnly.includes(file))location.replace('myhome.html');
})();
