/* My Projects combines homeowner rooms with projects created from accepted service requests.
   The requests themselves (Pending / Accepted / Rejected) are listed in My Requests. */
const projectsList = document.getElementById('projectsList');
const ownerGallery = !window.MySpaceData.isProfessional();
const projectPage = projectsList.closest('main');
const designerGallery = !ownerGallery;
if (designerGallery) {
  projectPage.classList.add('designer-project-gallery');
  projectPage.querySelector('.subtitle').textContent = 'Track client projects, budgets, and delivery.';
}
if (ownerGallery) {
  projectPage.classList.add('owner-project-gallery');
  const heading = projectPage.querySelector('.page-heading');
  const actions = document.createElement('div');
  actions.className = 'gallery-actions';
  actions.innerHTML = '<a href="budget.html">Budget Planner</a><a href="provider-tools.html">Quotes &amp; Delivery</a>';
  heading.append(actions);
  const paths = [
    'M12 3 3 8l9 5 9-5-9-5ZM3 12l9 5 9-5M3 16l9 5 9-5',
    'M8 12l3 3 5-6M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z',
    'M19 7V4L4 7m0 0h16v13H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2Zm16 5h-5v4h5',
    'M2 4h3l3 12h11l3-9H6M10 21h.01M18 21h.01'
  ];
  projectPage.querySelectorAll('.stat-card').forEach((card,index)=>{
    card.insertAdjacentHTML('afterbegin','<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[index]+'"/></svg>');
  });
}
const money = n => 'JD ' + Number(n || 0).toLocaleString('en-US');
const safe = s => String(s ?? '').replace(/[&<>"']/g, c => ({
  '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
}[c]));
const read = (key, fallback=[]) => {
  try { return JSON.parse(localStorage.getItem(key) || 'null') ?? fallback; }
  catch (_) { return fallback; }
};

function getProjects() {
  const professional=window.MySpaceData.isProfessional();
  const rooms = professional?[]:window.MySpaceData.rooms();
  const roomProjects = rooms
    .filter(r => !r.acceptedProjectId)
    .map(r => ({
      id:r.id, name:r.name, designer:r.designer||'Self-managed',
      designerId:r.designerId||'', budget:Number(r.budget||0), spent:Number(r.spent||0),
      progress:Math.max(0,Math.min(100,Number(r.progress||0))),
      status:window.MySpaceData.statusFor(r.progress),
      image:r.image||'homeeee.jpg',
      description:r.details?.description||`${r.style||'Personal'} room design · ${r.details?.size||'Size not entered'} m²`,
      roomId:r.id
    }));
  const accepted = read('myspace_projects', []).filter(p =>
    ['Accepted','In Progress','Awaiting confirmation','Changes requested','Completed'].includes(p.status)
  ).filter(p => professional?window.MySpaceData.providerOwns(p):window.MySpaceData.isMine(p))
   .map(p => ({
     ...p,
     image:rooms.find(room=>String(room.acceptedProjectId)===String(p.id))?.image||p.image,
     roomId:p.roomId || rooms.find(r=>String(r.acceptedProjectId)===String(p.id))?.id,
     name:p.name || p.room || p.service || 'Service Project',
     designer:p.designer || 'Assigned professional',
     designerId:p.designerId || p.providerId || '',
     serviceBudget:Number(p.budget||0),
     budget:Number(rooms.find(r=>String(r.id)===String(p.roomId))?.budget??p.budget??0), spent:Number(rooms.find(r=>String(r.id)===String(p.roomId))?.spent??p.spent??0),
     progress:Number(p.progress||0), status:p.status,
     description:p.description || `${p.service || 'Requested service'} · ${p.room || 'Room not specified'}`
   }));
  return [...accepted, ...roomProjects];
}

function savedDesignMarkup(project) {
  if(project.roomId==null||window.MySpaceData.isProfessional())return '';
  const saved=read('myspace_saved_designs',[]);
  const designs=(Array.isArray(saved)?saved:[]).filter(d=>String(d.roomId)===String(project.roomId));
  if(!designs.length)return '';
  return '<section class="saved-room-designs" aria-label="Saved room designs"><h3>Saved Designs ('+designs.length+')</h3>'+designs.map(d=>'<p><a class="button button-outline" href="ai.html?id='+encodeURIComponent(project.roomId)+'&amp;designId='+encodeURIComponent(d.id)+'">Open Design: '+safe(d.name||d.style||'Room design')+'</a> <small>'+safe(new Date(d.savedAt).toLocaleString())+'</small></p>').join('')+'</section>';
}

function render() {
  const projects = getProjects().filter(p=>(p.name+' '+p.designer+' '+(p.room||'')+' '+(designerGallery ? p.customer||'' : '')).toLowerCase().includes(document.getElementById('projectSearch')?.value.toLowerCase()||'')).filter(p=>!document.getElementById('projectStatusFilter')?.value||p.status===document.getElementById('projectStatusFilter').value);
  projectsList.innerHTML = projects.length ? projects.map(p => `
    <article class="project-card" data-room-id="${safe(p.roomId??'')}">
      <div class="project-image"><img src="${safe(p.image || 'homeeee.jpg')}" alt="${safe(p.name)}" loading="lazy"></div>
      <div class="project-info">
        <div class="project-topline">
          <div class="project-title-area"><h2 class="project-title">${safe(p.name)}</h2><p class="designer">${designerGallery ? safe(p.customer || 'Client not specified') : 'Designer: ' + safe(p.designer)}</p>
          ${p.service && !designerGallery ? `<p class="designer">Service: ${safe(p.service)} · Service budget: ${money(p.serviceBudget)}</p>` : ''}</div>
          <div class="project-actions"><span class="status ${({'Completed':'completed','Planning':'planning','Near Complete':'near-complete','Not Started':'not-started','Accepted':'accepted'})[p.status]||'progress'}">${safe(p.status)}</span><button class="button" data-view-project="${safe(p.id)}">View Project</button></div>
        </div>
        <div class="project-metrics"><span>Budget <strong>${money(p.budget)}</strong></span><span>Spent <strong>${money(p.spent)}</strong></span><span class="project-room" ${designerGallery ? 'hidden' : ''}>Room: ${safe(p.room || p.name)}</span></div>
        ${savedDesignMarkup(p)}
        <p class="designer" ${designerGallery ? 'hidden' : ''}>Start date: ${safe(p.started||'Not started')}</p>
        <div class="progress-header"><span>Progress</span><strong>${Number(p.progress||0)}%</strong></div>
        <div class="progress-track" role="progressbar" aria-label="${safe(p.name)} progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Number(p.progress||0)}"><div class="progress-fill ${p.status==='Completed'?'done':''}" style="width:${Number(p.progress||0)}%"></div></div>
      </div>
    </article>`).join('') : '<p class="empty-state">No projects yet. Add a room in My Home, or send a service request - a project appears here once the professional accepts it.</p>';

  if (ownerGallery) {
    for (const card of projectsList.querySelectorAll('.project-card')) {
      const info = card.querySelector('.project-info');
      const footer = document.createElement('div');
      footer.className = 'gallery-card-footer';
      const designs = info.querySelector('.saved-room-designs');
      footer.append(info.querySelector('[data-view-project]'));
      const progress = document.createElement('div');
      progress.className = 'gallery-progress';
      progress.append(info.querySelector('.progress-header'), info.querySelector('.progress-track'));
      if (designs) progress.append(designs);
      info.append(progress, footer);
    }
  }
  const active = projects.filter(p => p.status !== 'Completed');
  const completed = projects.filter(p => p.status === 'Completed');
  const budget = projects.reduce((a,p) => a + Number(p.budget||0), 0);
  const spent = projects.reduce((a,p) => a + Number(p.spent||0), 0);
  document.getElementById('activeCount').textContent = active.length;
  document.getElementById('completedCount').textContent = completed.length;
  document.getElementById('totalBudget').textContent = money(budget);
  document.getElementById('totalSpent').textContent = money(spent);
}

projectsList.addEventListener('click', event => {
  const button = event.target.closest('[data-view-project]');
  if (!button) return;
  const project = getProjects().find(p => String(p.id) === button.dataset.viewProject);
  if (!project) return;
  localStorage.setItem('myspace_selected_project', JSON.stringify(project));
  location.href = 'project-detail.html';
});
document.getElementById('avatarButton')?.addEventListener('click', () => location.href='setting.html');
document.getElementById('logoutButton')?.addEventListener('click', () => {
  localStorage.removeItem('myspace_current_user');
  location.href='index.html';
});
const toolbar=document.createElement('section');toolbar.className='project-toolbar';toolbar.innerHTML='<input id="projectSearch" type="search" aria-label="Search projects" placeholder="Search room or designer…"><select id="projectStatusFilter" aria-label="Filter projects by status"><option value="">All statuses</option>'+['Not Started','Planning','Accepted','In Progress','Near Complete','Awaiting confirmation','Changes requested','Completed'].map(s=>'<option>'+s+'</option>').join('')+'</select>';
if (designerGallery) toolbar.querySelector('input').placeholder = 'Search by room or client…';
projectsList.before(toolbar);toolbar.addEventListener('input',render);toolbar.addEventListener('change',render);
render();
const targetRoom=new URLSearchParams(location.search).get('roomId');
if(targetRoom){
 const card=[...projectsList.querySelectorAll('[data-room-id]')].find(el=>el.dataset.roomId===targetRoom);
 if(card){card.scrollIntoView({block:'center'});card.setAttribute('tabindex','-1');card.focus({preventScroll:true});card.style.outline='2px solid #4D0E13';}
}

window.addEventListener('storage',event=>{if(['myspace_projects','myspace_rooms','myspace_saved_designs'].includes(event.key))render();});
