/* Read-only admin presentation. Does not write records or change permissions. */
(function () {
  'use strict';
  const norm = value => String(value ?? '').trim().toLowerCase().replace(/_/g, ' ');
  const percent = (part, total) => total > 0 ? Math.round(part / total * 100) : 0;
  const summarize = rows => {
    const groups = new Map();
    rows.forEach(row => { const label = norm(row.status) || 'unspecified'; groups.set(label, (groups.get(label) || 0) + 1); });
    return Array.from(groups, ([label, count]) => ({label, count, percent: percent(count, rows.length)})).sort((a,b) => b.count-a.count);
  };
  if (typeof module !== 'undefined' && module.exports) { module.exports = {norm, percent, summarize}; return; }
  const start = () => {
    const data = window.MySpaceData;
    if (!data || !data.read('myspace_admin_session', null) || !document.querySelector('.admin-shell')) return;
    const file = location.pathname.split('/').pop();
    const dashboard = file === 'admin-dashboard.html';
    const settings = file === 'admin-settings.html';
    const list = key => { const rows = data.read(key, []); return Array.isArray(rows) ? rows.filter(row => row && typeof row === 'object') : []; };
    const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    const arrow = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M5 19 19 5M5 5h14v14"/></svg>';
    const icons = [
      '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M17 4a4 4 0 0 1 0 8M22 21v-2a4 4 0 0 0-3-4"/><circle cx="9" cy="7" r="4"/>',
      '<path d="M9 12l2 2 4-4M12 3l8 3v6c0 5-8 9-8 9s-8-4-8-9V6z"/>',
      '<path d="M4 5h16v16H4zM8 2v6M16 2v6M4 11h16M8 15h3"/>',
      '<path d="M3 7h7l2 3h9v11H3zM3 7V4h7l2 3"/>'
    ];
    const main = document.querySelector('.main');
    const host = document.createElement('section'); host.className = 'ms-insights'; host.setAttribute('aria-label', 'Live administration insights');
    main.querySelector('.topbar')?.insertAdjacentElement('afterend', host);
    if (!host.isConnected) main.prepend(host);
    const configs = {
      'admin-users.html':['myspace_users','Account status','Users'],
      'admin-projects.html':['myspace_projects','Project status','Projects'],
      'admin-bookings.html':['myspace_service_requests','Request status','Service requests'],
      'admin-reuse.html':['mySpaceFurniturePosts','Listing status','Furniture listings'],
      'admin-reviews.html':['myspace_reviews','Review status','Reviews'],
      'admin-complaints.html':['myspace_complaints','Ticket status','Support tickets'],
      'admin-content.html':['myspace_content','Content status','Content records'],
      'admin-notifications.html':['myspace_notifications','Read status','Notifications']
    };
    const activity = dashboard ? main.querySelector('.recent-registrations') : null;
    const dashboardActions = dashboard ? main.querySelector('.dashboard-grid') : null;
    function render() {
      const users=list('myspace_users'), profiles=list('myspace_professional_profiles'), requests=list('myspace_service_requests'), projects=list('myspace_projects');
      const approved=profiles.filter(p=>norm(p.status)==='approved').length;
      const pending=profiles.filter(p=>norm(p.status)==='pending review').length;
      let rows=profiles, chartTitle='Professional approvals', collection='Professional profiles', target='admin-designers.html';
      let cards=[['Registered accounts',users.length,'Accounts on the platform','admin-users.html'],['Approved professionals',approved,percent(approved,profiles.length)+'% of submitted profiles','admin-providers.html'],['Service requests',requests.length,'All saved service requests','admin-bookings.html'],['Projects',projects.length,'Saved project records','admin-projects.html']];
      if (dashboard) {
        rows = projects;
        chartTitle = 'Project status';
        collection = 'Current saved projects';
        const active = projects.filter(project => ['active','accepted','in progress'].includes(norm(project.status))).length;
        cards = [['Users',users.length,'Registered accounts','admin-users.html'],['Active projects',active,'Projects underway','admin-projects.html'],['Pending reviews',pending,'Professional profiles awaiting review','admin-designers.html']];
      }
      if(configs[file]) {
        const cfg=configs[file]; rows=list(cfg[0]); chartTitle=cfg[1]; collection=cfg[2];target=file;
        if(file==='admin-projects.html' && typeof data.allRooms==='function') {
          rows=[...rows,...data.allRooms().filter(r=>!rows.some(p=>String(p.roomId)===String(r.id))).map(r=>({...r,status:data.statusFor(r.progress)}))];
        }
        if(file==='admin-notifications.html') rows=rows.map(r=>({...r,status:r.read===true?'Read':'Unread'}));
      } else if(file==='admin-providers.html'||file==='admin-designers.html') {
        rows=profiles.filter(p=>file==='admin-designers.html'?p.role==='Interior Designer':p.role!=='Interior Designer'); collection=file==='admin-designers.html'?'Designer applications':'Provider applications';target=file;
      }
      const segments=summarize(rows);
      if (settings) {
        host.innerHTML = '<div class="settings-metrics">' + cards.map(([label, count, detail, href], index) =>
          '<a class="settings-stat" href="' + href + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">' + icons[index] + '</svg><strong>' + count + '</strong><span>' + label + '</span><small>' + detail + '</small></a>'
        ).join('') + '</div><article class="settings-approvals"><h2>Professional approvals</h2><div class="settings-approval-body"><div class="settings-record-count"><strong>' + rows.length + '</strong><span>Total records</span></div><div class="settings-approval-status">' + (segments.length ? segments.map(({label, count, percent}) =>
          '<div class="settings-status-row"><span>' + escape(label) + '</span><meter min="0" max="100" value="' + percent + '" aria-label="' + escape(label) + '"></meter><strong>' + percent + '%</strong><span>' + count + '</span></div>'
        ).join('') : '<p>No professional profiles yet.</p>') + '</div></div></article>';
        return;
      }
      if(configs[file]||file==='admin-providers.html'||file==='admin-designers.html') {
        const leading=segments[0];
        const needsReview=rows.filter(r=>['pending','pending review','open','in review','draft','unread'].includes(norm(r.status))).length;
        const ready=rows.filter(r=>['active','approved','published','completed','resolved','accepted','read'].includes(norm(r.status))).length;
        cards=[['Total records',rows.length,collection,target],['Needs attention',needsReview,percent(needsReview,rows.length)+'% of this collection',target],['Active / completed',ready,percent(ready,rows.length)+'% of this collection',target],['Largest status',leading?leading.percent+'%':'—',leading?leading.label+' · '+leading.count+' records':'No records available',target]];
      }
      const areas=[['Accounts',users.length,'admin-users.html'],['Professionals',profiles.length,'admin-providers.html'],['Requests',requests.length,'admin-bookings.html'],['Projects',projects.length,'admin-projects.html'],['Furniture',list('mySpaceFurniturePosts').length,'admin-reuse.html']];
      const chartBars = dashboard ? summarize(projects).map(({label,count}) => [label,count,'admin-projects.html']) : areas;
      const max=Math.max(1,...chartBars.map(a=>a[1]));
      const colors=['#0b2530','#861523','#8497a0','#ad5963','#355b6c','#d58e97','#687780'];
      let cursor=0; const stops=segments.map((s,i)=>{const begin=cursor;cursor+=s.count/Math.max(1,rows.length)*100;return colors[i%colors.length]+' '+begin+'% '+cursor+'%';});
      host.innerHTML='<div class="insight-caption"><span><i></i> LIVE WORKSPACE</span><small>Current saved records · '+escape(new Date().toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'}))+'</small></div>'+
        '<div class="insight-kpis">'+cards.map((c,i)=>'<a class="insight-kpi" href="'+c[3]+'"><div class="kpi-top"><span class="kpi-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">'+icons[i]+'</svg></span><span class="kpi-arrow">'+arrow+'</span></div><strong>'+escape(c[1])+'</strong><span class="kpi-label">'+escape(c[0])+'</span><small>'+escape(c[2])+'</small><span class="kpi-rule"></span></a>').join('')+'</div>'+
        '<div class="insight-charts"><article class="insight-chart volume-chart"><header><div><span class="insight-eyebrow">THE BIG PICTURE</span><h2>'+ (dashboard ? 'Project status' : 'Activity across MySpace') +'</h2><p>'+ (dashboard ? 'Current saved projects' : 'Total saved records in each area') +'</p></div></header><div class="volume-bars">'+(chartBars.length ? chartBars.map(a=>'<a href="'+a[2]+'" class="volume-column'+(dashboard ? ' walnut-status-column' : '')+'" aria-label="'+escape(a[0])+': '+a[1]+' records"><strong>'+a[1]+'</strong>'+(dashboard ? '<div class="walnut-bar-track" aria-hidden="true"><div class="walnut-project-bar" style="height:'+Math.round(110*a[1]/max)+'px"></div></div>' : '<div class="volume-track"><span style="--bar-size:'+percent(a[1],max)+'%"></span></div>')+'<small>'+escape(a[0])+'</small></a>').join('') : '<p>No projects yet.</p>')+'</div><footer>Record counts · each bar uses the same scale</footer></article>'+
        '<article class="insight-chart distribution-chart'+(file === "admin-users.html" || chartTitle === "Professional approvals" ? " compact-status-chart" : (dashboard || file === "admin-projects.html") ? " project-status-chart" : "")+'"><header><div><span class="insight-eyebrow">STATUS BREAKDOWN</span><h2>'+chartTitle+'</h2><p>'+escape(collection)+'</p></div><span class="chart-live">Current</span></header><div class="distribution-body"><div class="insight-donut" role="img" aria-label="'+escape(segments.map(s=>s.label+': '+s.count+' ('+s.percent+'%)').join(', ')||'No saved records')+'" style="--donut:conic-gradient('+(stops.length?stops.join(','):'#cdd7dc 0% 100%')+')"><div><strong>'+rows.length+'</strong><small>Total records</small></div></div><div class="donut-legend">'+(segments.length?segments.map((s,i)=>'<div><i style="--legend-color:'+colors[i%colors.length]+'"></i><span>'+escape(s.label)+'</span><span class="legend-values"><strong>'+s.percent+'%</strong><span aria-hidden="true">·</span><small>'+s.count+(s.count === 1 ? ' record' : ' records')+'</small></span></div>').join(''):'<p class="chart-empty-caption"><strong>No records yet.</strong><br>Statistics appear as your platform grows.</p>')+'</div></div><footer>'+rows.length+' records · percentages rounded to whole numbers</footer></article></div>'+
        '<div class="insight-action"><span class="action-symbol">↗</span><div><strong>'+pending+' professional profiles awaiting review</strong><span>Keep your marketplace curated and up to date.</span></div><a href="admin-designers.html">Review applications '+arrow+'</a></div>';
      if (dashboard) {
        const charts = host.querySelector('.insight-charts');
        const mainStack = document.createElement('div');
        mainStack.className = 'dashboard-content-stack';
        const sideStack = document.createElement('div');
        sideStack.className = 'dashboard-side-stack';
        mainStack.append(charts.querySelector('.volume-chart'));
        if (activity) {
          activity.classList.add('walnut-recent-activity');
          mainStack.append(activity);
        }
        sideStack.append(charts.querySelector('.project-status-chart'));
        if (dashboardActions) {
          dashboardActions.classList.add('dashboard-side-actions');
          sideStack.append(dashboardActions);
        }
        charts.append(mainStack, sideStack);
      }
    }
    render();
    let timer;
    const root=document.getElementById('adminPageContent');
    if(root) new MutationObserver(()=>{clearTimeout(timer);timer=setTimeout(render,90);}).observe(root,{childList:true,subtree:true});
    window.addEventListener('pageshow',render);
  };
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',start,{once:true}); else start();
})();
