(() => {
 const load = document.getElementById('loadDemo');
 const password = 'MySpaceDemo!123';
 const address = alias => alias+'@myspace.example';
 const alias = new URLSearchParams(location.search).get('demo');

 const date = (offset=0) => new Date(Date.now()+offset*86400000).toISOString();
 const day = offset => date(offset).slice(0,10);

 const users = [
  ['home','Lina Haddad','Homeowner','essential'],
  ['studio','Atelier Cedar','Interior Designer','business'],
  ['review','Rim Lighting','Service Provider','business'],
  ['salma','Salma Nasser','Homeowner','essential']
 ];
 function read(key, fallback) {
  const value = localStorage.getItem(key);
  return value === null ? fallback : JSON.parse(value);
 }
 function merge(existing, samples, field='id') {
  const seen = new Set(existing.map(entry => entry[field]));
  return [...existing,...samples.filter(entry => !seen.has(entry[field]))];
 }
 function install() {
  const update = new Map();
  const rows = (key,samples,field) => update.set(key,merge(read(key,[]),samples,field));
  rows('myspace_users',users.map(([alias,name,role])=>({id:'demo-'+alias,name,email:address(alias),role,password,location:'Amman',joined:day(-35),status:'Active'})),'email');
  const billing=window.MySpaceSubscriptions.ledger();
  const subscriptions=users.map(([alias,,role,planId])=>({
   id:'demo-sub-'+alias,email:address(alias),role,planId,cycle:'monthly',
   status:'demo_active',startsAt:date(0),endsAt:date(365),cancelAtPeriodEnd:false,
   amountFils:0,currency:'JOD',mode:'demo'
  }));
  if(subscriptions.some(sub=>!billing.subscriptions.some(saved=>saved.email===sub.email))){
   update.set('myspace_billing_v1',{...billing,subscriptions:merge(billing.subscriptions,subscriptions,'email')});
  }
  const before = new Map([...update.keys()].map(key=>[key,localStorage.getItem(key)]));
  const written = [];
  try {
   for (const [key,value] of update) {
    localStorage.setItem(key,JSON.stringify(value));
    written.push(key);
   }
  } catch (error) {
   for (const key of written.reverse()) {
    const value = before.get(key);
    if (value===null) localStorage.removeItem(key); else localStorage.setItem(key,value);
   }
   throw error;
  }
 }
 let prepared=false;
 function prepareDemo(status) {
  if(prepared)return true;
  if (location.protocol==='file:') {
   const link=document.createElement('a');
   link.href='http://127.0.0.1:8765/demo.html';
   link.textContent='Open MySpace demo';
   status.replaceChildren('This copy was opened as a file. Open it through the local MySpace server: ',link,'. If the server is closed, run Start MySpace.cmd.');
   return false;
  }
  try {
   install();
   prepared=true;
   return true;
  } catch {
   status.textContent='The demo accounts could not be prepared. Check browser storage and try again.';
   return false;
  }
 }
 const picker=document.getElementById('demoAccountForm');
 const adminLogin=document.getElementById('adminLoginForm');
 const authStatus=document.getElementById(adminLogin?'adminLoginMessage':'formMessage');
 if(picker){
  const select=picker.elements.account;
  const choices=[...users.map(([key,name,role])=>[key,role+' · '+name]),['admin','Administrator · MySpace']];
  choices.forEach(([key,label])=>select.add(new Option(label,key)));
  const preference=read('myspace_demo_account_choice','');
  if(choices.some(([key])=>key===preference))select.value=preference;
  picker.addEventListener('submit',event=>{
   event.preventDefault();
   if(!choices.some(([key])=>key===select.value))return;
   if((location.protocol==='file:'||adminLogin&&select.value==='admin')&&!prepareDemo(authStatus))return;
   localStorage.setItem('myspace_demo_account_choice',JSON.stringify(select.value));
   if(select.value==='admin'){
    if(adminLogin)adminLogin.dispatchEvent(new Event('myspace:demo-admin'));
    else location.href='admin-login.html?demo=admin&start=1';
    return;
   }
   const query=new URLSearchParams({demo:select.value,start:'1'});
   const next=new URLSearchParams(location.search).get('next');
   if(next)query.set('next',next);
   location.href='login.html?'+query;
  });
 }
 if (!load) {
  if (document.body.hasAttribute('data-demo-admin') && read('myspace_admin_session',null) && location.protocol!=='file:') {
   const marker='myspace_admin_samples_v1';
   if (!read(marker,false)) {
    try { install(); localStorage.setItem(marker,'true'); } catch { /* The next admin visit can retry. */ }
   }
   return;
  }
  if(adminLogin){
   if(alias==='admin'&&new URLSearchParams(location.search).get('start')==='1'&&prepareDemo(authStatus)){
    adminLogin.dispatchEvent(new Event('myspace:demo-admin'));
   }
   return;
  }
  window.MySpaceDemo = {
   matches(email, submittedPassword) {
    return submittedPassword===password && users.some(([demoAlias])=>address(demoAlias)===email);
   },
   prepare: prepareDemo
  };
  if (!users.some(([key])=>key===alias)) return;
  if (!prepareDemo(document.getElementById('formMessage'))) return;
  document.getElementById('email').value=address(alias);
  document.getElementById('password').value=password;
  if (new URLSearchParams(location.search).get('start')==='1') {
   document.getElementById('authForm').requestSubmit();
  }
  return;
 }
 const status=document.getElementById('demoStatus');
 if(new URLSearchParams(location.search).get('clean')==='1'&&prepareDemo(status))status.textContent='Clean workspace ready. Choose a demo account.';
 load.addEventListener('click',()=>{
  load.disabled=true;
  status.textContent='Preparing an empty workspace…';
  window.MySpaceWorkspaceReset().then(()=>{location.replace('demo.html?clean=1');}).catch(error=>{
   status.textContent=error.message;
   load.disabled=false;
  });
 });
 document.querySelector('a[href="admin-login.html"]').addEventListener('click',event=>{
  if (!prepareDemo(status)) event.preventDefault();
 });
})();
