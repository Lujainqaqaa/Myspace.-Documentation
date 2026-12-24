(function(){
'use strict';
const T=window.MySpaceProviderTools,S=window.MySpaceSubscriptions,D=window.MySpaceData,root=document.getElementById('providerToolsRoot');
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let user;try{user=T.current();}catch{location.replace('login.html');return;}
const P=window.MySpaceProjectPayments;
const selectedRequest=new URLSearchParams(location.search).get('request');
const home=user.role==='Homeowner';if(!home&&!S.professional(user)){location.replace('professional-dashboard.html');return;}
let stripeEnabled = null;
let activeQuoteId = new URLSearchParams(location.search).get('quote');
let message='',tab=new URLSearchParams(location.search).get('tab')||'quotes';if(!['quotes','milestones','payments'].includes(tab)||home&&tab==='payments')tab='quotes';
const list=key=>D.read(key,[]),money=S.money;
function download(name,text){const a=document.createElement('a'),url=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
const csvCell=v=>'"'+String(v??'').replace(/^\s*[=+@-]/,"'$&").replace(/"/g,'""')+'"';
const csv=rows=>rows.map(r=>r.map(csvCell).join(',')).join('\r\n');
function lock(feature){return '<div class="tools-lock"><strong>'+ (feature==='quotes'?'Professional & Business':'Business plan')+'</strong><p>'+(feature==='quotes'?'Create structured quotes tied to real homeowner requests, track replies, and export quote reports.':feature==='milestones'?'Plan project deliverables, set due dates, and track completion.':'Log received project payments and see recorded totals against each project budget.')+'</p><a class="billing-button" href="subscriptions.html">Compare subscription plans ↗</a><small>Previously saved records remain available to read.</small></div>';}
function projectOptions(projects){return projects.map(p=>'<option value="'+esc(p.id)+'">'+esc(p.name||p.room||p.service||p.id)+' · '+esc(p.customer||p.customerEmail)+'</option>').join('');}
function projectPayment(quote){
 const paid=P.get(quote.requestId);
 if(paid?.quoteId===quote.id)return '<p class="billing-status">Paid · Stripe test · '+esc(P.usd(paid.amountCents))+'</p>';
 if(!home||paid||quote.status!=='accepted')return '';
 if(!P.eligible(quote))return '<button class="billing-button" type="button" disabled>Pay for this project · Test</button><p class="billing-fine">Payment opens once the professional accepts the service request and the project is available.</p>';
 if(stripeEnabled!==true)return '<button class="billing-button" type="button" disabled>Pay for this project · Test</button><p class="billing-fine">'+(stripeEnabled===null?'Checking test payment availability…':'Stripe test payment is currently unavailable. Your quote remains saved.')+'</p>';
 return '<p class="billing-fine">Stripe sandbox equivalent '+esc(P.usdFor(quote.amountFils))+' at a fixed demo rate. No real charge.</p><button class="billing-button" type="button" data-pay-quote="'+esc(quote.id)+'">Pay for this project · Test</button>';
}
function render(){
 const data=T.read(),quotes=home&&selectedRequest?data.quotes.filter(q=>String(q.requestId)===selectedRequest):data.quotes,projects=list('myspace_projects').filter(p=>T.owns(p,user)),requests=list('myspace_service_requests').filter(r=>T.owns(r,user)&&['Pending','Accepted'].includes(r.status)&&r.customerEmail),qEnabled=!home&&S.hasFeature(user.email,'quotes'),mEnabled=!home&&S.hasFeature(user.email,'milestones'),pEnabled=!home&&S.hasFeature(user.email,'payments');
 document.getElementById('toolsTitle').textContent=home?'Your quotes & delivery plan':'Quotes & Delivery';
 const accepted=quotes.filter(q=>q.status==='accepted').length,answered=quotes.filter(q=>['accepted','declined'].includes(q.status)).length;
 const pending=quotes.filter(q=>q.status==='sent'&&q.validUntil>=T.today()).length;
 const completed=data.milestones.filter(m=>m.completed).length;
 root.innerHTML='<div class="tools-stats"><article><span>Open quotes</span><strong>'+pending+'</strong></article><article><span>Accepted quotes</span><strong>'+accepted+'</strong></article><article><span>Acceptance among answered quotes</span><strong>'+(answered?Math.round(accepted/answered*100)+'%':'—')+'</strong></article><article><span>Delivery Steps completed</span><strong>'+completed+' / '+data.milestones.length+'</strong></article></div><div class="tools-tabs" role="group" aria-label="Client workspace views"><button data-tab="quotes" aria-pressed="'+(tab==='quotes')+'">Quotes</button><button data-tab="milestones" aria-pressed="'+(tab==='milestones')+'">Delivery Steps</button>'+(!home?'<button data-tab="payments" aria-pressed="'+(tab==='payments')+'">Payment records</button>':'')+'</div><p id="toolsMessage" role="status" aria-live="polite">'+esc(message)+'</p><div id="toolsContent"></div>';
 const content=document.getElementById('toolsContent');
 if(tab==='quotes'){
 content.innerHTML=(!home?(qEnabled?(requests.length?'<form id="quoteForm" class="billing-panel tools-form"><div class="tools-panel-heading"><div><h2>Send a Quote</h2></div></div><label>Service request<select name="requestId" required><option value="">Choose a request</option>'+requests.map(r=>'<option value="'+esc(r.id)+'">'+esc(r.customer||r.customerEmail)+' · '+esc(r.service||r.room)+'</option>').join('')+'</select></label><label>Quote title<input name="title" maxlength="120" required placeholder="Living room carpentry & installation"></label><label class="tools-wide">Included work<textarea name="scope" maxlength="1200" rows="4" required placeholder="Deliverables, included materials, installation, and any exclusions"></textarea></label><label>Total price (JOD)<input name="amount" type="number" min="0.001" max="1000000" step="0.001" required></label><label>Valid until<input name="validUntil" type="date" min="'+T.today()+'" required></label><button class="billing-button" type="submit">Send Quote</button></form>':'<div class="billing-panel"><h2>No eligible requests yet</h2><p>Quotes are linked to your own pending or accepted requests. A homeowner must send a service request first.</p><a href="professional-dashboard.html#requests">View requests →</a></div>'):lock('quotes')):'')+'<section class="billing-panel tools-records"><div class="tools-records-heading"><h2>'+ (home?'Quotes received':'Your quotes')+'</h2>'+ (qEnabled?'<button class="billing-button secondary" id="exportQuotes">Export quotes CSV</button>':'')+'</div>'+ (quotes.length?quotes.map(q=>'<article class="tool-record"><div class="tool-record-top"><div><span class="billing-status">'+esc(q.status==='sent'&&q.validUntil<T.today()?'expired':q.status)+'</span><h3>'+esc(q.title)+'</h3><p>'+esc(home?q.providerName:q.customer)+'</p></div><strong>'+money(q.amountFils)+'</strong></div><p class="quote-scope">'+esc(q.scope)+'</p><small>Valid until '+esc(q.validUntil)+'</small><div class="billing-actions"><button class="billing-text-button" data-download-quote="'+esc(q.id)+'">Download quote</button>'+(home&&q.status==='sent'&&q.validUntil>=T.today()&&!list('myspace_service_requests').some(r=>r.id===q.requestId&&r.status==='Cancelled')?'<button class="billing-button" data-quote="'+esc(q.id)+'" data-decision="accepted">Accept Quote</button><button class="billing-button secondary" data-quote="'+esc(q.id)+'" data-decision="declined">Decline quote</button>':'')+(!home&&qEnabled&&q.status==='sent'?'<button class="billing-text-button" data-withdraw="'+esc(q.id)+'">Withdraw unanswered quote</button>':'')+'</div>'+projectPayment(q)+'</article>').join(''):'<p class="billing-empty">No quotes yet.</p>')+'</section>';

 if(home){
  const cards = [...content.querySelectorAll('.received-quote, .tool-record')];
  const picker = document.createElement('div');
  picker.className = 'quote-picker';
  const list = document.createElement('div');
  list.className = 'quote-picker-list';
  list.setAttribute('role', 'group');
  list.setAttribute('aria-label', 'Choose a quote');
  const detail = document.createElement('div');
  detail.className = 'quote-picker-detail';
  picker.append(list, detail);
  if (cards.length) cards[0].before(picker);
  const controls = [];
  const selectQuote = index => {
   activeQuoteId = quotes[index].id;
   cards.forEach((card, i) => {
    card.hidden = i !== index;
    controls[i].setAttribute('aria-pressed', String(i === index));
   });
  };
  for(const [index, card] of cards.entries()){
   const quote = quotes[index];
   const top=card.querySelector('.tool-record-top');
   const heading=top.firstElementChild;
   const total=top.lastElementChild;
   const description=card.querySelector('.quote-scope');
   const expires=card.querySelector('small');
   const actions=card.querySelector('.billing-actions');
   const layout=document.createElement('div');
   layout.className='received-quote-layout';
   const overview=document.createElement('div');
   overview.className='received-quote-overview';
   const scope=document.createElement('h4');
   scope.textContent='Scope of work';
   const summary=document.createElement('div');
   summary.className='received-quote-summary';
   const label=document.createElement('span');
   label.textContent='Quote total';
   const badge=heading.querySelector('.billing-status');
   badge.dataset.state=badge.textContent.trim().toLowerCase();
   overview.append(heading);
   const work = document.createElement('div');
   work.className = 'received-quote-work';
   work.append(scope,description);
   actions.prepend(work);
   summary.append(label,total,expires);
   layout.append(overview,summary);
   top.replaceWith(layout);
   const room = requests.find(request => request.id === quote.requestId)?.room || quote.title;
   const image = [
    [/kids|child|أطفال/i, 'fresh-kids-room.jpg'],
    [/kitchen|مطبخ/i, 'fresh-sage-kitchen.jpg'],
    [/living|معيشة/i, 'collection-living.jpg']
   ].find(([pattern]) => pattern.test(room));
   if (image) {
    const photo = document.createElement('img');
    photo.className = 'quote-picker-photo';
    photo.src = '/experience/assets/' + image[1];
    photo.alt = '';
    layout.before(photo);
   }
   card.classList.add('received-quote');
   const documents = document.createElement('div');
   documents.className = 'received-quote-documents';
   documents.append(actions.querySelector('[data-download-quote]'));
   while (actions.nextElementSibling) documents.append(actions.nextElementSibling);
   actions.append(documents);
   const choice = document.createElement('button');
   choice.type = 'button';
   choice.className = 'quote-picker-option';
   const name = document.createElement('strong');
   name.textContent = quote.title;
   const price = document.createElement('span');
   price.textContent = money(quote.amountFils);
   const state = badge.cloneNode(true);
   choice.append(name, price, state);
   choice.addEventListener('click', () => selectQuote(index));
   controls.push(choice);
   list.append(choice);
   detail.append(card);
  }
 }
 if (home && quotes.length) {
  const choices = content.querySelectorAll('.quote-picker-option');
  choices[Math.max(0, quotes.findIndex(quote => quote.id === activeQuoteId))]?.click();
 }
 if (!home && quotes.length) {
  const records = content.querySelector('.tools-records');
  const cards = [...records.querySelectorAll('.tool-record')];
  const layout = flowQuoteNode('div', '', 'designer-quote-layout');
  const detail = flowQuoteNode('div', '', 'designer-quote-detail');
  const table = flowQuoteNode('table', '', 'designer-quote-table');
  const tableWrap = flowQuoteNode('div', '', 'designer-quote-table-wrap');
  tableWrap.append(table);
  table.setAttribute('aria-label', 'Your quotes');
  const heading = table.createTHead().insertRow();
  for (const label of ['Quote', 'Client', 'Total', 'Status']) {
   const cell = flowQuoteNode('th', label);
   cell.scope = 'col';
   heading.append(cell);
  }
  const rows = table.createTBody();
  const choices = quotes.map((quote, index) => {
   const card = cards[index];
   const top = card.querySelector('.tool-record-top');
   const identity = top.firstElementChild;
   const badge = identity.querySelector('.billing-status');
   badge.dataset.state = badge.textContent.trim().toLowerCase();
   identity.append(badge);
   const summary = flowQuoteNode('div', '', 'designer-quote-amount');
   summary.append(top.lastElementChild, card.querySelector('small'));
   top.after(summary, flowQuoteNode('h4', 'Scope of work'));
   const row = rows.insertRow();
   const choice = flowQuoteNode('button', quote.title);
   choice.type = 'button';
   row.insertCell().append(choice);
   row.insertCell().textContent = quote.customer || quote.customerEmail;
   row.insertCell().textContent = money(quote.amountFils);
   row.insertCell().append(badge.cloneNode(true));
   detail.append(card);
   choice.addEventListener('click', () => select(index));
   return choice;
  });
  function select(index) {
   activeQuoteId = quotes[index].id;
   cards.forEach((card, i) => {
    card.hidden = i !== index;
    choices[i].setAttribute('aria-pressed', String(i === index));
   });
  }
  layout.append(tableWrap, detail);
  records.append(layout);
  select(Math.max(0, quotes.findIndex(quote => quote.id === activeQuoteId)));
 }
 function flowQuoteNode(tag, label, className) {
  const element = document.createElement(tag);
  element.textContent = label;
  if (className) element.className = className;
  return element;
 }
 const requested=new URLSearchParams(location.search).get('request');const select=content.querySelector('[name="requestId"]');if(select&&requests.some(r=>String(r.id)===requested))select.value=requested;
 bindForm('quoteForm',T.createQuote,'Quote saved. The homeowner can review it in their Quotes workspace.');
 document.getElementById('exportQuotes')?.addEventListener('click',()=>{if(!S.hasFeature(user.email,'quotes'))return fail('Your subscription is no longer active.');download('MySpace-quotes.csv',csv([['Reference','Customer','Title','Amount JOD','Status','Valid until'],...quotes.map(q=>[q.id,q.customer,q.title,(q.amountFils/1000).toFixed(3),q.status==='sent'&&q.validUntil<T.today()?'expired':q.status,q.validUntil])]));});
 content.querySelectorAll('[data-pay-quote]').forEach(button=>button.onclick=async()=>{
  button.disabled=true;
  const quote=quotes.find(row=>row.id===button.dataset.payQuote);
  try{if(await P.start(quote)){message='Stripe test payment verified.';render();}}
  catch(error){fail(error.message);button.disabled=false;}
 });
 content.querySelectorAll('[data-quote]').forEach(b=>b.onclick=()=>confirmAction('Confirm your quote decision?','This saves your price and scope decision. Your professional opens the project by accepting the service request.',()=>T.respondQuote(b.dataset.quote,b.dataset.decision),'Quote response saved.'));
 content.querySelectorAll('[data-withdraw]').forEach(b=>b.onclick=()=>confirmAction('Withdraw this quote?','The homeowner will see it as withdrawn and cannot accept it.',()=>T.withdrawQuote(b.dataset.withdraw),'Quote withdrawn.'));
 content.querySelectorAll('[data-download-quote]').forEach(b=>b.onclick=()=>{const q=quotes.find(q=>q.id===b.dataset.downloadQuote);download(q.id+'.txt','MYSPACE — PRICE & SCOPE QUOTE\nNot a payment receipt or tax invoice.\n\n'+q.title+'\nProvider: '+q.providerName+'\nCustomer: '+q.customer+'\nRequest: '+q.requestId+'\nAmount: '+money(q.amountFils)+'\nValid until: '+q.validUntil+'\nStatus: '+(q.status==='sent'&&q.validUntil<T.today()?'expired':q.status)+'\n\nScope:\n'+q.scope+'\n\nAccepting this quote does not process payment or create a project.');});
 }
 if(tab==='milestones'){
 content.innerHTML=(!home?(mEnabled?(projects.length?'<form id="milestoneForm" class="billing-panel tools-form"><h2 class="tools-wide">Add a Delivery Step</h2><label>Project<select name="projectId" required>'+projectOptions(projects)+'</select></label><label>Due date<input type="date" name="dueDate" required></label><label class="tools-wide">Milestone<input name="title" maxlength="120" required placeholder="Approve material samples"></label><button class="billing-button" type="submit">Add Step ↗</button></form>':'<p class="billing-empty">Accept a service request to create a project first.</p>'):lock('milestones')):'')+'<section class="billing-panel tools-records"><h2>Delivery Steps</h2><p class="billing-fine">Milestones track deliverables. They do not automatically change the project’s main status.</p>'+ (data.milestones.length?data.milestones.map(m=>{const p=list('myspace_projects').find(p=>String(p.id)===String(m.projectId));return '<article class="tool-record milestone-record '+(m.completed?'complete':'')+'"><span class="milestone-symbol">'+(m.completed?'✓':'○')+'</span><div><h3>'+esc(m.title)+'</h3><p>'+esc(p?.name||p?.room||m.projectId)+' · Due '+esc(m.dueDate)+'</p><span class="billing-status">'+(m.completed?'Completed':m.dueDate<T.today()?'Overdue':'Planned')+'</span></div>'+ (mEnabled?'<button class="billing-button secondary" data-milestone="'+esc(m.id)+'">'+(m.completed?'Reopen':'Mark complete')+'</button>':'')+'</article>';}).join(''):'<p class="billing-empty">No delivery milestones yet.</p>')+'</section>';
 bindForm('milestoneForm',T.addMilestone,'Milestone added. It is also visible to this project’s homeowner.');content.querySelectorAll('[data-milestone]').forEach(b=>b.onclick=()=>run(()=>T.toggleMilestone(b.dataset.milestone),'Milestone updated.'));
 }
 if(tab==='payments'){
 const paid=projectId=>data.payments.filter(p=>!p.voidedAt&&String(p.projectId)===String(projectId)).reduce((n,p)=>n+p.amountFils,0);
 content.innerHTML=(pEnabled?(projects.length?'<form id="paymentForm" class="billing-panel tools-form"><h2 class="tools-wide">Record a payment you received</h2><p class="billing-fine tools-wide">Manual bookkeeping only. This does not charge a customer, verify a bank transfer, or issue a receipt.</p><label>Project<select name="projectId" required>'+projectOptions(projects)+'</select></label><label>Received amount (JOD)<input type="number" name="amount" min="0.001" max="1000000" step="0.001" required></label><label>Received date<input type="date" name="date" max="'+T.today()+'" value="'+T.today()+'" required></label><label>Reference / note<input name="note" maxlength="200" required placeholder="Bank transfer reference or cash note"></label><button type="submit" class="billing-button">Record received payment</button></form>':'<p class="billing-empty">Your accepted projects will appear here.</p>'):lock('payments'))+'<section class="billing-panel tools-records"><div class="tools-records-heading"><h2>Project payment overview</h2>'+(pEnabled?'<button class="billing-button secondary" id="exportPayments">Export records CSV</button>':'')+'</div><p class="billing-fine">Expected = project budget. Recorded = entries you marked as received, excluding voids. Outstanding = max(budget − recorded, 0); overpayments are shown separately.</p><div class="billing-table-wrap"><table><thead><tr><th>Project</th><th>Expected</th><th>Recorded</th><th>Outstanding</th><th>Overpayment</th></tr></thead><tbody>'+projects.map(p=>{const budget=Math.max(0,Math.round((Number(p.budget)||0)*1000)),total=paid(p.id);return '<tr><td>'+esc(p.name||p.room||p.id)+'</td><td>'+money(budget)+'</td><td>'+money(total)+'</td><td>'+money(Math.max(0,budget-total))+'</td><td>'+money(Math.max(0,total-budget))+'</td></tr>';}).join('')+'</tbody></table></div></section><section class="billing-panel tools-records"><h2>Payment record history</h2>'+data.payments.map(p=>'<article class="tool-record"><div class="tool-record-top"><div><h3>'+money(p.amountFils)+(p.voidedAt?' · Voided':'')+'</h3><p>'+esc(p.note)+' · '+esc(p.date)+'</p><small>Project '+esc(p.projectId)+' · Self-recorded, unverified</small></div>'+(!p.voidedAt&&pEnabled?'<button class="billing-text-button" data-void="'+esc(p.id)+'">Void record</button>':'')+'</div></article>').join('')+(!data.payments.length?'<p class="billing-empty">No payment records yet.</p>':'')+'</section>';
 bindForm('paymentForm',T.addPayment,'Payment record saved. No payment was processed.');content.querySelectorAll('[data-void]').forEach(b=>b.onclick=()=>confirmAction('Void this payment record?','The original record stays in history and will be excluded from totals.',()=>T.voidPayment(b.dataset.void),'Record voided.'));
 document.getElementById('exportPayments')?.addEventListener('click',()=>{if(!S.hasFeature(user.email,'payments'))return fail('A current Business subscription is required.');download('MySpace-payment-records.csv',csv([['Reference','Project','Received JOD','Received date','Note','Status','Verification'],...data.payments.map(p=>[p.id,p.projectId,(p.amountFils/1000).toFixed(3),p.date,p.note,p.voidedAt?'Voided':'Recorded','Unverified provider record'])]));});
 }
 root.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{tab=b.dataset.tab;message='';render();});
}
function fail(text){message=text;const box=document.getElementById('toolsMessage');if(box)box.textContent=text;}
function run(action,success){try{action();message=success;render();}catch(error){fail(error.message);}}
function bindForm(id,action,success){document.getElementById(id)?.addEventListener('submit',e=>{e.preventDefault();const button=e.target.querySelector('button[type="submit"]');if(button)button.disabled=true;try{action(Object.fromEntries(new FormData(e.target)));message=success;render();}catch(error){fail(error.message);if(button)button.disabled=false;}});}
function confirmAction(title,description,action,success){const dialog=document.createElement('dialog');dialog.className='billing-panel';const h=document.createElement('h2'),p=document.createElement('p'),form=document.createElement('form');h.textContent=title;p.textContent=description;form.method='dialog';form.className='billing-actions';form.innerHTML='<button class="billing-button secondary" value="back">Go back</button><button class="billing-button" value="confirm">Confirm</button>';dialog.append(h,p,form);document.body.append(dialog);dialog.addEventListener('close',()=>{if(dialog.returnValue==='confirm')run(action,success);dialog.remove();});dialog.showModal();}
render();
if(home) fetch('/api/stripe-sandbox/config').then(r=>r.ok?r.json():null).then(result=>{
 stripeEnabled=result?.enabled===true;render();
}).catch(()=>{stripeEnabled=false;render();});
const paymentParams=new URLSearchParams(location.search);
const paymentRequest=paymentParams.get('request');
if(home&&paymentParams.get('projectPayment')==='return'&&paymentRequest){
 P.verify(paymentRequest).then(paid=>{
  message=paid?'Stripe test payment verified.':'Stripe has not confirmed the project payment.';
  if(paid)history.replaceState(null,'','provider-tools.html?request='+encodeURIComponent(paymentRequest));
  render();
 }).catch(error=>fail(error.message));
}
if(paymentParams.get('projectPayment')==='cancelled')fail('Stripe Checkout was cancelled.');
window.addEventListener('storage',e=>{if(['myspace_provider_tools_v1','myspace_billing_v1','myspace_project_test_payments','myspace_projects','myspace_service_requests'].includes(e.key))render();});
})();
