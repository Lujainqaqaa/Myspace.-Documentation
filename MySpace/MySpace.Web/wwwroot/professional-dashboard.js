/* Professional workspace: profile review, homeowner requests and project updates. */
(() => {
  const data=window.MySpaceData,user=data.currentUser()||{},email=String(user.email||'').toLowerCase();
  const account=data.read('myspace_users',[]).find(a=>String(a.email||'').toLowerCase()===email);
  const role=user.role||account?.role;
  const professionalRoles=['Interior Designer','Service Provider','Designer','Provider'];
  if(!email){location.replace('login.html');return;}
  if(!professionalRoles.includes(role)){location.replace('myhome.html');return;}
  const profiles=data.read('myspace_professional_profiles',[]),profile=profiles.find(p=>String(p.email||'').toLowerCase()===email);
  const provider=profile?data.providers.find(p=>String(p.id)===String(profile.id)):null;
  const providerId=profile?.id||user.providerId||'';
  const read=(k,f=[])=>data.read(k,f),write=(k,v)=>data.write(k,v);
  const safe=v=>String(v??'—').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const isDesigner = role === 'Interior Designer' || role === 'Designer';
  document.body.dataset.professionalRole = isDesigner ? 'designer' : 'provider';
  if (!isDesigner) {
    document.getElementById('requests').before(document.getElementById('professionalProjects'));
  }
  document.getElementById('welcome').textContent = isDesigner ? 'Designer Dashboard' : 'Service Provider Dashboard';
  document.getElementById('professionalGreeting').textContent = 'Welcome back, ' + (user.name || 'Professional') + '. Manage your requests, projects, and public profile.';
  const title=document.getElementById('profileStateTitle'),text=document.getElementById('profileStateText'),action=document.getElementById('profileAction');
  const state=profile?.status||'missing';
  const labels={missing:['Set up your professional profile','Add your biography, specialties, services, availability and portfolio, then submit it to the MySpace team.','Create profile'],draft:['Your profile is a draft','Finish the required fields and submit your profile for review.','Continue profile'],pending_review:['Your profile is being reviewed','Your profile will be listed in Designers & Services after an administrator approves it.','Edit submitted profile'],approved:['Your profile is live','Homeowners can find your profile, review your work and send you service requests.','Update profile'],rejected:['Your profile needs updates','Review your details, make the requested changes and submit again.','Update and resubmit']};
  [title.textContent,text.textContent,action.textContent]=labels[state]||labels.missing;
  if(state==='approved'&&provider){action.href='profile.html?provider='+encodeURIComponent(provider.id);}
  const requestRows=document.getElementById('requestRows'),projectRows=document.getElementById('projectRows');
  const belongs=r=>data.providerOwns(r);
  const thumbnail = image => `<img class="professional-record-photo" src="${image}" alt="" loading="lazy">`;
  const statusChip = status => {
    const tone = ({Pending:"pending", Completed:"completed", Accepted:"accepted", Rejected:"rejected", "In Progress":"progress"})[status] || "";
    return `<span class="ms-status ${tone}">${safe(status)}</span>`;
  };
  const budgetLabel = value => `JD ${Number(value || 0).toLocaleString()}`;
  function render(){
    const requests=read('myspace_service_requests').filter(belongs);
    document.getElementById('requestCount').textContent=requests.length;
    document.getElementById('pendingCount').textContent=requests.filter(r=>r.status==='Pending').length;
    const requestCard = request => {
      const roomLabel = request.room || '';
      const photo = /kids|child/i.test(roomLabel) ? 'fresh-kids-room.jpg'
        : /kitchen/i.test(roomLabel) ? 'fresh-sage-kitchen.jpg' : 'collection-living.jpg';
      const actions = request.status === "Pending"
        ? `<button class="ms-btn" data-request="${safe(request.id)}" data-status="Accepted">Accept request</button><button class="ms-btn secondary" data-request="${safe(request.id)}" data-status="Rejected">Decline</button>`
        : request.status === "Accepted" ? `<a class="ms-btn secondary" href="#projectRows">Project started</a>` : "";
      return `<li class="professional-record" data-state="${safe(request.status)}">
        ${thumbnail("/experience/assets/" + photo)}
        <div class="professional-record-copy"><h3>${safe(request.service || "Service request")}</h3>
          <p>${safe(request.customer)} · ${safe(roomLabel)}</p>
          <div class="request-budget"><strong>${budgetLabel(request.budget)}</strong>${statusChip(request.status)}</div>
        </div>
        <div class="professional-record-actions">
          <div class="request-decisions">${actions}</div>
          <div class="request-links">
          <details><summary>Request details</summary>
            <p>${safe(request.description || "No description")}</p><p>${safe(request.notes || "")}</p>
            <p>Preferred date: ${safe(request.date || "Flexible")}</p>
            <a href="service-details.html?id=${encodeURIComponent(request.id)}">Service details &amp; visit</a>
          </details>
          <a href="chat.html?customer=${encodeURIComponent(request.customerEmail || "")}">Message</a>
          </div></div>
      </li>`;
    };
    const groups = [
      ['Awaiting your response', requests.filter(request => request.status === 'Pending')],
      ['Previous requests', requests.filter(request => request.status !== 'Pending')]
    ];
    requestRows.innerHTML = groups.filter(([, items]) => items.length).map(([title, items]) =>
      '<li class="request-group-heading"><h3>' + title + '</h3>' + (items[0].status === 'Pending' ? '<span class="request-count">' + items.length + (items.length === 1 ? ' new request' : ' new requests') + '</span>' : '') + '</li>' + items.map(requestCard).join('')
    ).join('');
    document.getElementById('noRequests').hidden=requests.length>0;
    const projects=read('myspace_projects').filter(p=>(providerId&&String(p.providerId||p.designerId)===String(providerId))||String(p.providerEmail||'').toLowerCase()===email);
    document.getElementById('activeCount').textContent=projects.filter(p=>p.status!=='Completed').length;
    const notes=read('myspace_notifications').filter(n=>n.recipientEmail?String(n.recipientEmail).toLowerCase()===email:n.recipientRole==='professional'&&((providerId&&String(n.providerId)===String(providerId))||String(n.providerEmail||'').toLowerCase()===email));
    const unread = note => !note.read && !note.readBy?.includes(email);
    const counter = document.getElementById('notificationCount');
    const inbox = document.getElementById('professionalNotifications');
    const updateCount = () => { counter.textContent = notes.filter(unread).length + ' unread'; };
    updateCount();
    inbox.innerHTML = notes.length ? notes.slice(0,8).map((note,index) => {
      const quote = note.type === 'workbench' && note.tab === 'quotes';
      const destination = quote ? 'provider-tools.html?' + new URLSearchParams(note.quoteId ? {tab:'quotes',quote:note.quoteId} : {tab:'quotes'})
        : note.requestId ? 'service-details.html?' + new URLSearchParams({id:note.requestId}) : '';
      const date = new Date(note.createdAt);
      return `<details class="designer-notification" data-note-index="${index}" data-unread="${unread(note)}">
        <summary><span class="designer-note-icon" aria-hidden="true">${quote ? '✓' : 'ⓘ'}</span><strong>${safe(note.title)}</strong><small>${safe(Number.isNaN(date.getTime()) ? '' : date.toLocaleDateString())}</small></summary>
        <div class="designer-notification-body"><p>${safe(note.message)}</p>
        ${destination ? `<a href="${safe(destination)}">${quote ? (note.quoteId ? 'View quote' : 'View quotes') : 'View request'} →</a>` : ''}</div></details>`;
    }).join('') : 'No new notifications.';
    inbox.querySelectorAll('.designer-notification').forEach(item => {
      item.addEventListener('toggle', () => {
        const note = notes[Number(item.dataset.noteIndex)];
        if (!item.open || !note.id || !unread(note)) return;
        const all = read('myspace_notifications');
        const saved = all.find(entry => entry.id === note.id);
        if (!saved) return;
        saved.readBy = [...new Set([...(saved.readBy || []),email])];
        write('myspace_notifications',all);
        note.readBy = saved.readBy;
        item.dataset.unread = 'false';
        updateCount();
      });
    });
    const projectCard = project => {
      const update = project.status === "Accepted" ? "Start project" : project.status === "Changes requested" ? "Send updated delivery" : "Send for review";
      const action = project.status === "Completed" ? "Done"
        : project.status === "Awaiting confirmation" ? "<span>Waiting for homeowner review</span>"
        : `<button class="ms-btn" data-project="${safe(project.id)}">${update}</button>`;
      const files = project.requestId ? `<a href="project-detail.html?request=${encodeURIComponent(project.requestId)}#projectDesignFiles">Design files</a>` : "";
      const note = project.status === "Changes requested" && project.revisionNote ? `<p>${safe(project.revisionNote)}</p>` : "";
      return `<li class="professional-record" data-state="${safe(project.status)}">
        ${thumbnail(project.image || (/kitchen/i.test(project.room || "") ? "/experience/assets/fresh-sage-kitchen.jpg" : "/experience/assets/collection-living.jpg"))}
        <div class="professional-record-copy"><h3>${safe(project.room || project.service)}</h3>
          <p>${safe(project.customer)} · ${budgetLabel(project.budget)}</p>${note}${files}
        </div>
        <div class="professional-record-actions">${statusChip(project.status)}${action}</div>
      </li>`;
    };
    const projectGroups = [
      ['Awaiting homeowner review', 'review', projects.filter(project => project.status === 'Awaiting confirmation')],
      ['Active projects', 'active', projects.filter(project => !['Awaiting confirmation', 'Completed'].includes(project.status))],
      ['Completed', 'completed', projects.filter(project => project.status === 'Completed')]
    ];
    projectRows.innerHTML = projectGroups.filter(([, , items]) => items.length).map(([title, state, items]) =>
      '<li class="request-group-heading" data-group="' + state + '"><h3>' + title + '</h3></li>' + items.map(projectCard).join('')
    ).join('');
    document.getElementById('noProjects').hidden=projects.length>0;
  }
  function notifyHomeowner(request,title,message,projectId){
   if(request.customerEmail)data.notify({recipientEmail:request.customerEmail,type:projectId?'project_status':'project_update',projectId,requestId:request.id,title,message});
  }
  requestRows.addEventListener('click',e=>{const b=e.target.closest('[data-request]');if(!b)return;const requests=read('myspace_service_requests'),r=requests.find(x=>String(x.id)===b.dataset.request);if(!r||r.status!=='Pending'||!belongs(r))return;r.status=b.dataset.status;r.respondedAt=new Date().toISOString();write('myspace_service_requests',requests);
    if(r.status==='Accepted'){const projects=read('myspace_projects');let p=projects.find(x=>x.requestId===r.id);if(!p){p={id:'PR-'+r.id,requestId:r.id,customer:r.customer,customerEmail:r.customerEmail,providerId:r.providerId,providerEmail:r.providerEmail,designer:r.provider,designerId:r.providerId,name:r.room||r.service,room:r.room,roomId:r.roomId,service:r.service,deliveryMode:r.deliveryMode,description:r.description,budget:Number(r.budget||0),spent:0,progress:0,status:'Accepted',started:new Date().toISOString().slice(0,10),createdAt:new Date().toISOString()};projects.unshift(p);write('myspace_projects',projects);}const rooms=data.allRooms(),room=rooms.find(x=>String(x.id)===String(r.roomId));if(room){room.designer=r.provider;room.designerId=r.providerId;room.acceptedProjectId=p.id;if(room.pendingServiceRequestId===r.id)room.pendingServiceRequestId='';data.saveAllRooms(rooms);}notifyHomeowner(r,'Service request accepted',`${r.provider} accepted your ${r.service} request.`);}else {
     const rooms=data.allRooms(),room=rooms.find(x=>String(x.id)===String(r.roomId));
     if(room?.pendingServiceRequestId===r.id){room.pendingServiceRequestId='';room.requestedDesignerId='';room.requestedDesigner='';data.saveAllRooms(rooms);}
     notifyHomeowner(r,'Service request declined',`${r.provider} declined your ${r.service} request.`);}render();
  });
  projectRows.addEventListener('click',e=>{const b=e.target.closest('[data-project]');if(!b)return;const projects=read('myspace_projects'),p=projects.find(x=>String(x.id)===b.dataset.project);if(!p||!data.providerOwns(p))return;if(p.status==='Accepted'){p.status='In Progress';p.progress=50;}else if(['In Progress','Changes requested'].includes(p.status)){p.status='Awaiting confirmation';p.progress=90;p.submittedAt=new Date().toISOString();}else return;write('myspace_projects',projects);const requests=read('myspace_service_requests'),req=requests.find(r=>r.id===p.requestId);if(req){req.status='Accepted';req.updatedAt=new Date().toISOString();write('myspace_service_requests',requests);notifyHomeowner(req,'Project progress updated',`${p.designer} marked ${p.room||p.service} as ${p.status}.`,p.id);}if(p.roomId){const rooms=data.allRooms(),room=rooms.find(x=>String(x.id)===String(p.roomId));if(room){room.progress=p.progress;room.status=data.statusFor(p.progress);data.saveAllRooms(rooms);}}render();});
  document.getElementById('avatarButton')?.addEventListener('click',()=>location.href='professional-profile.html');
  window.addEventListener('storage',e=>{if(['myspace_service_requests','myspace_projects','myspace_notifications'].includes(e.key))render();});
  window.addEventListener('myspace:notifications',render);
  render();
})();
