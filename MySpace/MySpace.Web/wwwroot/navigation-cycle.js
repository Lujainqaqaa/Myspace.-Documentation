/* Navigation, account actions and a short guided journey for each role. */
(() => {
 const data=window.MySpaceData,user=data.read('myspace_current_user',null);
 const file=(location.pathname.split('/').pop()||'index.html').toLowerCase();
 const professional=data.isProfessional(user),admin=file.startsWith('admin-');
 function mountNotifications(actions,account,isAdmin=false){
  const email=String(account.email||'').toLowerCase();
  const key='myspace_notifications';
  const matches=note=>{
   if(note.recipientEmail)return String(note.recipientEmail).toLowerCase()===email;
   if(isAdmin)return note.recipientRole===account.role;
   if(note.recipientRole==='professional')return professional&&(
    !!note.providerId&&String(note.providerId)===String(data.providerId())||String(note.providerEmail||'').toLowerCase()===email
   );
   return note.recipientRole==='all'||note.recipientRole===(professional?'professionals':'homeowners');
  };
  const unread=note=>!note.read&&!note.readBy?.includes(email);
  const bell=document.createElement('button');
  bell.type='button';bell.className='notification-shortcut';bell.title='Notifications';bell.setAttribute('aria-haspopup','dialog');
  bell.innerHTML='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 8a6 6 0 0 0-12 0c0 6-3 6-3 8h18c0-2-3-2-3-8m-8 12a2 2 0 0 0 4 0"/></svg>';
  actions.prepend(bell);
  const target=note=>{
   if(note.type==='service_request')return isAdmin?'admin-bookings.html':'professional-dashboard.html#requests';
   if(note.type==='profile_review')return 'professional-profile.html';
   if(note.type==='profile_submission')return note.profileRole==='Interior Designer'?'admin-designers.html':'admin-providers.html';
   if(note.type==='project_status'&&note.projectId)return 'project-detail.html?request='+encodeURIComponent(note.requestId);
   if(note.type==='project_test_payment'&&isAdmin)return 'admin-projects.html';
   if(note.type==='design_file')return 'project-detail.html?request='+encodeURIComponent(note.requestId)+'#projectDesignFiles';
   if(note.type==='review'&&isAdmin)return 'admin-reviews.html';
   if(note.requestId)return 'service-details.html?id='+encodeURIComponent(note.requestId);
   if(note.type==='message')return 'chat.html?'+new URLSearchParams(professional?{customer:note.customerEmail}:{provider:note.providerId});
   if(note.type==='workbench')return 'provider-tools.html?tab='+encodeURIComponent(note.tab||'quotes');
   if(note.type==='reuse')return isAdmin?'admin-reuse.html':'shop.html#'+(note.reuseRequestId?'reuse-'+encodeURIComponent(note.reuseRequestId):'reuseInbox');
   if(note.type==='support')return isAdmin?'admin-complaints.html':'index.html#support';
   return '';
  };
  const refresh=()=>{
   const count=data.read(key,[]).filter(note=>matches(note)&&unread(note)).length;
   if(count)bell.dataset.unread=String(count);else delete bell.dataset.unread;
   bell.setAttribute('aria-label',count?'Notifications ('+count+' unread)':'Notifications');
  };
  bell.addEventListener('click',()=>{
   const notes=data.read(key,[]);
   const dialog=document.createElement('dialog');
   dialog.className='record-dialog notifications-dialog';dialog.setAttribute('aria-label','Notifications');
   const title=document.createElement('h2');title.textContent='Notifications';dialog.append(title);
   const list=document.createElement('div');list.className='notification-list';dialog.append(list);
   const items=notes.filter(matches);
   if(!items.length){const empty=document.createElement('p');empty.textContent='You are all caught up.';list.append(empty);}
   for(const note of items){
    const item=document.createElement('article'),heading=document.createElement('strong'),body=document.createElement('p');
    heading.textContent=note.title;body.textContent=note.message;item.append(heading,body);
    const href=target(note);
    if(href){const open=document.createElement('a');open.href=href;open.textContent='View details';item.append(open);}
    list.append(item);
    if(unread(note))note.readBy=[...(note.readBy||[]),email];
   }
   const close=document.createElement('button');close.type='button';close.textContent='Close';close.addEventListener('click',()=>dialog.close());dialog.append(close);
   dialog.addEventListener('close',()=>dialog.remove());
   document.body.append(dialog);dialog.showModal();data.write(key,notes);
  });
  window.addEventListener('myspace:notifications',refresh);
  window.addEventListener('storage',e=>{if(e.key===key)refresh();});
  refresh();
 }
 const links=professional?[
  ['professional-dashboard.html','My Work'],['provider-tools.html','Quotes & Delivery'],['myprojects.html','My Projects'],['chat.html','Messages'], ['shop.html','Reuse Furniture']
 ]:[
  ['myhome.html','My Home'],['ai.html','AI Design'],['desinger.html','Find a Professional'], ['my-requests.html','My Requests'],
  ['myprojects.html','My Projects'],['chat.html','Messages'], ['shop.html','Reuse Furniture']
 ];
 const pageActions=professional?{
  'setting.html':[['subscription-account.html','Manage subscription'],['index.html#support','My support tickets']]
 }:{
  'myprojects.html':[['budget.html','Open Budget Planner'],['my-requests.html','View service requests']],

  'setting.html':[['subscription-account.html','Manage subscription'],['index.html#support','My support tickets']]
 };
 const auth=['login.html','signup.html','admin-login.html'].includes(file);
 const parentPage = {
  'professional-profile.html':'professional-dashboard.html',
  'room.html':'myhome.html','room-details.html':'myhome.html',
  'find-furniture.html':'ai.html','profile.html':'desinger.html',
  'service-options.html':'desinger.html','service-request.html':'desinger.html',
  'myrequests.html':'my-requests.html','service-details.html':'my-requests.html',
  'project-detail.html':'myprojects.html','budget.html':'myprojects.html',
  'post-furniture.html':'shop.html','request-reuse.html':'shop.html'
 };
 const currentStep = !professional && file === 'provider-tools.html' ? 'my-requests.html' : parentPage[file] || file;
 const navIcon = href => {
  const key = href.split('#', 1)[0];
  const paths = {
   'professional-dashboard.html':'M3 10l9-7 9 7v10H3z M9 20v-7h6v7',
   'provider-tools.html':'M5 3h10l4 4v14H5z M14 3v5h5 M8 12h8 M8 16h8',
   'myhome.html':'M3 10l9-7 9 7v10H3z M9 20v-7h6v7',
   'ai.html':'M12 2l2.8 7.2L22 12l-7.2 2.8L12 22l-2.8-7.2L2 12l7.2-2.8z',
   'desinger.html':'M12 2l10 5-10 5L2 7z M2 12l10 5 10-5 M2 17l10 5 10-5',
   'my-requests.html':'M3 5h18v14H3z M3 7l9 6 9-6',
   'myprojects.html':'M2 7h8l2 3h10v10H2z M2 7V4h7l3 3h8',
   'chat.html':'M4 4h16v12H9l-5 4z M8 9h8 M8 12h5',
   'shop.html':'M12 20S3 15 3 8a4.5 4.5 0 0 1 9-1 4.5 4.5 0 0 1 9 1c0 7-9 12-9 12z'
  };
  return paths[key] ? '<svg class="walnut-nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + paths[key] + '"/></svg>' : '';
 };
 const active=href=>href===currentStep||(file==='room-details.html'&&href==='myhome.html');
 if(user&&!admin&&!auth&&file!=='index.html'){
  const nav=document.querySelector('nav.main-nav,nav.nav-links,.nav-links');
  if(nav){
   const designer = ['Interior Designer','Designer'].includes(user.role);
   const navigationLinks = new Map(links);
   if (professional) {
    navigationLinks.set('professional-profile.html', 'My Profile');
    navigationLinks.set('subscription-account.html', 'Subscription');
    navigationLinks.set('setting.html', 'Account settings');
   }
   if (professional && !designer) {
    navigationLinks.set('professional-dashboard.html', 'Dashboard');
    navigationLinks.set('professional-dashboard.html#requests', 'Incoming Requests');
    navigationLinks.set('desinger.html', 'Marketplace');
   }
   const activeDestination = professional && navigationLinks.has(file + location.hash)
    ? file + location.hash : professional && navigationLinks.has(file) ? file : currentStep;
   nav.replaceChildren(...Array.from(navigationLinks, ([href,label]) => {
    const anchor = document.createElement('a');
    anchor.href = href;
    anchor.innerHTML = navIcon(href) || (professional ? navIcon('provider-tools.html') : '');
    anchor.append(label);
    if (professional ? href === activeDestination : active(href)) {
     anchor.classList.add('active');
     anchor.setAttribute('aria-current','page');
    }
    return anchor;
   }));
   if (professional && !designer) {
    const sidebarLinks = [...nav.querySelectorAll('a')];
    window.addEventListener('hashchange', () => {
     const destination = navigationLinks.has(file + location.hash) ? file + location.hash : file;
     for (const anchor of sidebarLinks) {
      const selected = anchor.getAttribute('href') === destination;
      anchor.classList.toggle('active', selected);
      if (selected) anchor.setAttribute('aria-current', 'page');
      else anchor.removeAttribute('aria-current');
     }
    });
   }
   nav.setAttribute('aria-label',professional?'Professional navigation':'Homeowner navigation');
   const toggle=document.createElement('button');toggle.type='button';toggle.className='navigation-toggle';toggle.textContent='Menu ☰';toggle.setAttribute('aria-expanded','false');nav.id='workspaceNavigation';toggle.setAttribute('aria-controls',nav.id);nav.before(toggle);toggle.addEventListener('click',()=>{const open=nav.classList.toggle('navigation-open');toggle.setAttribute('aria-expanded',String(open));});
  }
  document.querySelectorAll('header .brand').forEach(a=>a.href=professional?'professional-dashboard.html':'myhome.html');
  const actions=document.querySelector('.nav-actions');
  if(actions){actions.innerHTML='<a class="workspace-account" href="setting.html" aria-label="Account settings">'+String(user.name||'Account').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))+'</a><button type="button" class="logout" id="workspaceLogout">Logout</button>';mountNotifications(actions,user);actions.append(actions.querySelector('.workspace-account'));
   document.getElementById('workspaceLogout').addEventListener('click',()=>data.signOut());}
  const main=document.querySelector('main');
  if(main && professional){const journey=document.createElement('nav');journey.className='workspace-journey';journey.setAttribute('aria-label','Your design journey');const steps=[['professional-profile.html','1. Set Up Profile'],['professional-dashboard.html','2. Accept Request'],['myprojects.html','3. Deliver Project']];journey.innerHTML=steps.map(([href,label])=>'<a href="'+href+'"'+(href===currentStep?' aria-current="step"':'')+'>'+label+'</a>').join('');main.prepend(journey);}
  const nextSteps={
   'professional-profile.html':['Get listed','Fill in your profile and submit it. Once the admin approves it, homeowners can request your service.'],
   'professional-dashboard.html':['Handle requests and projects','Accept a request, share the design file, then select Send for Review.'],
   'project-detail.html':professional?['Deliver your project','Share the final file under Design Files. Send the project for homeowner review from My Work.']:['Review your project','Open Design Files to review each version. Confirm the final delivery when the professional submits it.']
  };
  if(main&&nextSteps[file]){
   const [title,copy]=nextSteps[file];
   const guide=document.createElement('section');
   guide.className='workspace-next-step';
   const heading=document.createElement('strong');
   heading.textContent=title;
   const paragraph=document.createElement('p');
   paragraph.textContent=copy;
   guide.append(heading,paragraph);
   if (file === 'professional-dashboard.html') {
    const actions = main.querySelector('.ms-actions:has(> a[href="chat.html"]):has(> a[href="desinger.html"])');
    if (actions) {
     const messages = actions.querySelector('a[href="chat.html"]');
     actions.prepend(messages);
     actions.classList.add('project-workflow-actions');
     guide.classList.add('project-workflow');
     heading.textContent = 'Requests & projects';
     const steps = document.createElement('ol');
     steps.className = 'project-workflow-steps';
     const artwork = [
      'M3 13h5l2 3h4l2-3h5v7H3z M12 3v9m-4-4 4 4 4-4',
      'M6 3h8l4 4v14H6z M14 3v5h4 M9 12h6m-6 4h6',
      'M22 3 2 11l8 3 3 8 9-19ZM10 14 22 3'
     ];
     ['Accept request','Share design file','Send for review'].forEach((label,index) => {
      const step = document.createElement('li');
      step.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+artwork[index]+'"/></svg>';
      step.append(label);
      steps.append(step);
     });
     paragraph.replaceWith(steps);
     actions.before(guide);
     guide.append(actions);
    }
   }
   const journey=main.querySelector('.workspace-journey');
   if (guide.isConnected || ['myhome.html','professional-dashboard.html'].includes(file)) { if (!guide.isConnected) main.append(guide); } else if(journey)journey.after(guide);else main.prepend(guide);
  }
  const contextualLinks=pageActions[file] || [];
  if(main && contextualLinks.length){
   const actions=document.createElement('div');
   actions.className='workspace-page-actions';
   for(const [href,label] of contextualLinks){
    const link=document.createElement('a');
    link.className='ms-btn secondary';
    link.href=href;
    link.textContent=label;
    actions.append(link);
   }
   const heading=main.querySelector('h1');
   if (['myhome.html','professional-dashboard.html'].includes(file)) main.append(actions);
   else if(heading) (heading.parentElement.tagName==='HEADER'?heading.parentElement:heading).after(actions);
   else main.prepend(actions);
  }
 }
 if(admin&&!auth){
  const header=document.querySelector('.main>.topbar');
  if(header){const actions=document.createElement('div');actions.className='admin-header-actions';const out=document.createElement('button');out.className='primary-btn';out.type='button';out.textContent='Logout';out.addEventListener('click',()=>data.signOutAdmin());const session=data.read('myspace_admin_session',null);if(session){document.querySelector('.admin-utility a[href="admin-notifications.html"]')?.remove();mountNotifications(actions,session,true);}actions.append(out);header.append(actions);}

  const nav=document.querySelector('.side-nav');
  if(nav){const groups=[['Overview',[['admin-dashboard.html','Dashboard']]],['Profile approvals',[['admin-users.html','User accounts'],['admin-designers.html','Designer approvals'],['admin-providers.html','Provider approvals']]],['Requests & projects',[['admin-projects.html','Projects'],['admin-bookings.html','Service requests'],['admin-reuse.html','Reuse furniture'],['admin-reviews.html','Reviews'],['admin-complaints.html','Support']]],['Other tools',[['admin-notifications.html','Notifications'],['admin-subscriptions.html','Subscriptions'],['admin-settings.html','Settings']]]];const session=data.read('myspace_admin_session',null);const permission={moderator:['admin-dashboard.html','admin-projects.html','admin-bookings.html','admin-reuse.html','admin-reviews.html','admin-content.html','admin-notifications.html','admin-reports.html'],support:['admin-dashboard.html','admin-users.html','admin-bookings.html','admin-complaints.html','admin-reports.html']};nav.innerHTML=groups.map(([title,items])=>{const allowed=items.filter(([href])=>session?.role==='admin'||permission[session?.role]?.includes(href));return allowed.length?'<p class="nav-group-label">'+title+'</p>'+allowed.map(([href,label])=>'<a href="'+href+'"'+(file===href?' class="active" aria-current="page"':'')+'>'+label+'</a>').join(''):'';}).join('');
   const primary = document.createElement('div');
   primary.className = 'walnut-admin-primary';
   const overview = [['admin-dashboard.html','Overview'],['admin-users.html','Users'],['admin-projects.html','Projects'],['admin-reports.html','Reports']];
   for (const [href,label] of overview) {
    let link = nav.querySelector('a[href="' + href + '"]');
    if (!link && href==='admin-reports.html' && (session?.role==='admin'||permission[session?.role]?.includes(href))) {
     link=document.createElement('a');
     link.href=href;
    }
    if (!link) continue;
    link.textContent=label;
    if (file===href) {link.classList.add('active');link.setAttribute('aria-current','page');}
    primary.append(link);
   }
   for (const label of nav.querySelectorAll('.nav-group-label')) {
    if (label.nextElementSibling?.tagName !== 'A') label.remove();
   }
   const more = document.createElement('details');
   more.className = 'walnut-admin-more';
   const summary = document.createElement('summary');
   summary.textContent = 'More tools';
   more.append(summary, ...nav.children);
   if (more.querySelector('a.active')) more.open = true;
   nav.append(primary);
   if (more.querySelector('a')) nav.append(more);
  }
 }
})();
