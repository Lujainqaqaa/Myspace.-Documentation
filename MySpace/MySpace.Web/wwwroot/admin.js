/* Live admin views use the same records as the homeowner and professional workspaces. */
(() => {
 const d=window.MySpaceData,session=d.read('myspace_admin_session',null),file=location.pathname.split('/').pop();
 if(!session){location.replace('admin-login.html');return;}
 const permissions={moderator:['admin-dashboard.html','admin-projects.html','admin-bookings.html','admin-reuse.html','admin-reviews.html','admin-content.html','admin-notifications.html','admin-reports.html'],support:['admin-dashboard.html','admin-users.html','admin-bookings.html','admin-complaints.html','admin-reports.html']};
 if(session.role!=='admin'&&!permissions[session.role]?.includes(file)){location.replace('admin-dashboard.html');return;}
 const esc=v=>String(v??'—').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const list=k=>{const value=d.read(k,[]);return Array.isArray(value)?value:[];};
 const configs={
 'admin-users.html':{key:'myspace_users',title:'User accounts',fields:['name','email','role','joined','status'],statuses:['Active','Suspended']},
 'admin-projects.html':{key:'myspace_projects',title:'Projects',fields:['name','customer','designer','room','budget','started','status','testPayment']},
 'admin-bookings.html':{key:'myspace_service_requests',title:'Service requests',fields:['id','customer','provider','service','deliveryMode','room','date','budget','status']},
 'admin-reuse.html':{key:'mySpaceFurniturePosts',title:'Furniture listings',fields:['name','owner','category','condition','location','status'],statuses:['Approved','Hidden','Rejected']},
 'admin-reviews.html':{key:'myspace_reviews',title:'Reviews',fields:['customer','provider','rating','review','status'],statuses:['Published','Hidden','Rejected']},
 'admin-complaints.html':{key:'myspace_complaints',title:'Support tickets',fields:['customer','email','issue','createdAt','status'],statuses:['Open','In Review','Resolved']},
 'admin-content.html':{key:'myspace_content',title:'Content library',fields:['title','type','body','status'],statuses:['Draft','Published','Hidden'],create:true},
 'admin-notifications.html':{key:'myspace_notifications',title:'Notifications',fields:['title','message','recipientRole','createdAt','read'],create:true},
 'admin-reports.html':{title:'Platform report'}
 };
 const logout=()=>d.signOutAdmin();
 const av=document.getElementById('adminAvatar');if(av){av.textContent=session.name?.[0]||'A';av.addEventListener('click',()=>location.href=session.role==='admin'?'admin-settings.html':'admin-dashboard.html');}
 const bottom = document.querySelector('.side-bottom');
 if (bottom) {
  const name = String(session.name || 'Account');
  const role = ({admin:'Administrator',moderator:'Moderator',support:'Support'})[session.role] || String(session.role || '');
  bottom.classList.add('admin-account-card');
  bottom.innerHTML = '<div class="admin-account-identity"><span class="admin-account-initial" aria-hidden="true">' +
   esc(Array.from(name.trim())[0] || 'A') + '</span><span class="admin-account-label"><strong>' + esc(name) +
   '</strong><small>' + esc(role) + '</small></span></div>' +
   '<button type="button" class="row-actions" id="adminSignOut"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M11 4H5v16h6M9 12h12m-4-4 4 4-4 4"/></svg>Log out</button>';
  document.getElementById('adminSignOut').addEventListener('click', logout);
 }
 let content=document.getElementById('adminPageContent');
 if(file==='admin-dashboard.html'){
  content=document.querySelector('.main');
  const users=list('myspace_users'),profiles=list('myspace_professional_profiles'),requests=list('myspace_service_requests'),projects=list('myspace_projects'),pending=profiles.filter(p=>p.status==='pending_review');
  content.innerHTML='<header class="topbar"><div><p class="eyebrow">MYSPACE ADMINISTRATION</p><h1>Platform overview</h1><p>Accounts, approvals and activity in one place.</p></div></header><section class="admin-metrics">'+[['Accounts',users.length],['Awaiting review',pending.length],['Service requests',requests.length],['Projects',projects.length]].map(([label,n])=>'<article class="metric-card"><span>'+label+'</span><strong>'+n+'</strong></article>').join('')+'</section><section class="dashboard-grid"><article class="panel"><h2>Review professional profiles</h2><p>'+pending.length+' applications are waiting for your decision.</p><div class="quick-actions"><a href="admin-designers.html">Designer approvals</a><a href="admin-providers.html">Provider approvals</a></div></article><article class="panel"><h2>Track service activity</h2><p>'+requests.filter(r=>r.status==='Pending').length+' requests await a professional response.</p><div class="quick-actions"><a href="admin-bookings.html">Service requests</a><a href="admin-projects.html">Projects</a></div></article></section><section class="panel recent-registrations"><h2>Recent activity</h2>'+users.slice(-8).reverse().map(u=>'<p><strong>'+esc(u.name)+'</strong> · '+esc(u.role)+' · '+esc(u.email)+'</p>').join('')+(users.length?'':'<div class="admin-empty-state"><div><strong>No accounts yet</strong><p>New sign-ups will appear here.</p></div></div>')+'</section>';
 }
 function rowsFor(cfg){
  if(file==='admin-projects.html'){
   const receipts=new Map(list('myspace_project_test_payments').map(record=>[record.requestId,record]));
   const projects=list(cfg.key).map(project=>{
    const receipt=receipts.get(project.requestId);
    return receipt?{...project,testPayment:'Paid · Sandbox · '+(receipt.amountCents/100).toFixed(2)+' USD'}:project;
   });
   return [...projects,...d.allRooms().filter(r=>!projects.some(p=>String(p.roomId)===String(r.id))).map(r=>({id:'ROOM-'+r.id,name:r.name,customer:r.ownerEmail,designer:r.designer||'Self-managed',room:r.name,budget:r.budget,status:d.statusFor(r.progress),roomRecord:true}))];
  }if(file==='admin-reuse.html')return list(cfg.key).map(r=>({...r,name:r.title||r.name,location:r.city||r.location}));return list(cfg.key);
 }
 const cfg=configs[file];
 if(cfg&&content){
  if(file==='admin-reports.html'){
   const metrics=[['Registered accounts',list('myspace_users').length],['Approved professionals',list('myspace_professional_profiles').filter(p=>p.status==='approved').length],['Rooms',d.allRooms().length],['Saved designs',list('myspace_saved_designs').length],['Service requests',list('myspace_service_requests').length],['Accepted projects',list('myspace_projects').length],['Active demo subscriptions',window.MySpaceSubscriptions.ledger().subscriptions.filter(s=>window.MySpaceSubscriptions.active(s)).length],['Simulated subscription billings JOD',window.MySpaceSubscriptions.ledger().invoices.reduce((n,i)=>n+i.amountFils,0)/1000],['Real subscription revenue JOD',0]];
   content.innerHTML='<section class="table-panel"><h2>Current platform report</h2>'+metrics.map(([label,n])=>'<p>'+label+': <strong>'+n+'</strong></p>').join('')+'<button class="primary-btn" id="exportReport">Download CSV</button></section>';
   document.getElementById('exportReport').addEventListener('click',()=>{const url=URL.createObjectURL(new Blob(['Metric,Value\r\n'+metrics.map(r=>r.join(',')).join('\r\n')],{type:'text/csv'}));const a=document.createElement('a');a.href=url;a.download='myspace-report.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);});
  }else{
   function render(){const rows=rowsFor(cfg);content.innerHTML='<section class="table-panel"><div class="table-head"><div><p class="eyebrow">PLATFORM RECORDS</p><h2>'+cfg.title+' <small>('+rows.length+')</small></h2></div><input id="recordSearch" type="search" aria-label="Search records" placeholder="Search records…">'+(cfg.create?'<button class="primary-btn" id="createRecord">Create new</button>':'')+'</div><div class="table-wrap"><table><thead><tr>'+cfg.fields.map(f=>'<th>'+esc(f.replace(/([A-Z])/g,' $1'))+'</th>').join('')+'<th>Action</th></tr></thead><tbody>'+rows.map((r,i)=>'<tr data-search="'+esc(cfg.fields.map(f=>r[f]).join(' ').toLowerCase())+'">'+cfg.fields.map(f=>'<td>'+esc(r[f]??(f==='status'?'Available':'—'))+'</td>').join('')+'<td><button class="row-actions" data-open="'+i+'" type="button" aria-label="View details" title="View details"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" aria-hidden="true"><path d="M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6S2 12 2 12Z"/><circle cx="12" cy="12" r="2.75"/></svg></button></td></tr>').join('')+'</tbody></table></div>'+(rows.length?'':'<div class="admin-empty-state"><div><strong>No records yet</strong><p>New activity will appear here.</p></div></div>')+'</section>';
    if(file==='admin-reuse.html'){
     const requests=list('mySpaceFurnitureRequests');
     const rows=requests.map(r=>'<tr><td>'+esc(r.item?.name||'Furniture')+'</td><td>'+esc(r.customerEmail||'—')+'</td><td>'+esc(r.ownerEmail||'—')+'</td><td>'+esc(r.status||'Pending')+'</td></tr>').join('');
     content.insertAdjacentHTML('beforeend','<section class="table-panel" id="adminFurnitureRequests"><div class="table-head"><h2>Furniture requests</h2></div>'+(rows?'<div class="table-wrap"><table><thead><tr><th>Item</th><th>Requester</th><th>Listing owner</th><th>Status</th></tr></thead><tbody>'+rows+'</tbody></table></div>':'<p>No furniture requests yet.</p>')+'</section>');
    }
    document.getElementById('recordSearch').addEventListener('input',e=>content.querySelectorAll('[data-search]').forEach(row=>row.hidden=!row.dataset.search.includes(e.target.value.toLowerCase())));
    content.querySelectorAll('[data-open]').forEach(b=>b.addEventListener('click',()=>openEditor(rows[Number(b.dataset.open)],false)));
    document.getElementById('createRecord')?.addEventListener('click',()=>openEditor({},true));
   }
   function openEditor(record,create){
    const dialog=document.createElement('dialog');dialog.className='record-dialog';
    const edit=!!cfg.statuses&&!record.roomRecord||(create&&cfg.create);
    dialog.innerHTML='<form method="dialog"><div class="table-head"><h2>'+(create?'Create record':'Record details')+'</h2><button value="cancel" class="row-actions">Close ×</button></div>'+cfg.fields.filter(f=>!create||!['createdAt','read'].includes(f)).map(f=>'<label>'+esc(f)+'<'+(f==='body'||f==='message'?'textarea':'input')+' name="'+f+'" '+(!create?'disabled':'required')+' '+(f!=='body'&&f!=='message'?'value="'+esc(record[f]??'')+'"':'')+'>'+(f==='body'||f==='message'?esc(record[f]??'')+'</textarea>':'')+'</label>').join('')+(!create&&cfg.statuses?'<label>Status<select name="newStatus">'+cfg.statuses.map(st=>'<option'+(record.status===st?' selected':'')+'>'+st+'</option>').join('')+'</select></label>':'')+(record.description?'<p>'+esc(record.description)+'</p>':'')+(file==='admin-bookings.html'?'<p>Acceptance and rejection are managed by the addressed professional in their Requests page.</p>':'')+(edit?'<button class="primary-btn" type="submit" value="save">Save changes</button>':'')+'<p class="notice" role="status"></p></form>';
    document.body.append(dialog);dialog.showModal();dialog.addEventListener('close',()=>dialog.remove());
    dialog.querySelector('form').addEventListener('submit',e=>{if(e.submitter?.value!=='save')return;e.preventDefault();try{const values=Object.fromEntries(new FormData(e.target));const all=list(cfg.key);if(create){all.unshift({...values,id:'REC-'+crypto.randomUUID(),createdAt:new Date().toISOString(),read:false});}else{const row=all.find(r=>r.id===record.id||(!r.id&&r.email===record.email));if(row&&row.status!==values.newStatus){row.status=values.newStatus;d.write(cfg.key,all);if(file==='admin-reuse.html'&&row.ownerEmail)d.notify({recipientEmail:row.ownerEmail,type:'reuse',title:'Furniture listing '+row.status.toLowerCase(),message:row.title||row.name});if(file==='admin-complaints.html'&&(row.ownerEmail||row.id==='demo-support'))d.notify({recipientEmail:row.ownerEmail||row.email,type:'support',title:'Support request updated',message:row.issue+' · '+row.status});}}if(create)d.write(cfg.key,all);dialog.close();render();}catch{dialog.querySelector('[role="status"]').textContent='Could not save. Browser storage may be full.';}});
   }
   render();
  }
 }
 if(file==='admin-settings.html'&&content){content.innerHTML='<section class="table-panel"><h2>Admin account settings</h2><form id="adminSettings" class="settings-form"><label>Display name<input name="name" value="'+esc(session.name)+'" required></label><label>Email<input value="'+esc(session.email)+'" disabled></label><button class="primary-btn">Save changes</button><p id="settingsStatus" role="status"></p></form></section>';document.getElementById('adminSettings').addEventListener('submit',e=>{e.preventDefault();session.name=new FormData(e.target).get('name').trim();d.write('myspace_admin_session',session);document.getElementById('settingsStatus').textContent='Settings saved.';});}
 window.addEventListener('storage',e=>{if(e.key!=='myspace_current_user')location.reload();});
})();
