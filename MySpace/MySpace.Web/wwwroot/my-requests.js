/* My Requests: lists every service request sent by the signed-in homeowner. Status is read from storage on each load,
   so an Accepted/Rejected decision made by the professional shows up here automatically. */
(() => {
  const list = document.getElementById('rqList');
  const flash = document.getElementById('rqFlash');
  const params = new URLSearchParams(location.search);
  const newId = params.get('new');
  let filter = 'All';

  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const fmtDate = v => {
    if (!v) return 'Not specified';
    const d = new Date(v.length === 10 ? v + 'T00:00:00' : v);
    return isNaN(d) ? esc(v) : d.toLocaleDateString('en-GB', {day:'numeric', month:'short', year:'numeric'});
  };
  const money = n => Number(n) > 0 ? 'JD ' + Number(n).toLocaleString('en-US') : 'Not specified';
  const normStatus = s => ['Accepted', 'Rejected', 'Cancelled'].includes(s) ? s : 'Pending';

  const note = r => {
    const s = normStatus(r.status);
    if (s === 'Accepted') return `<p class="rq-status-note accepted">${esc(r.provider)} accepted your request${r.respondedAt ? ' on ' + fmtDate(r.respondedAt) : ''}. Open the project to follow delivery.</p>`;
    if (s === 'Rejected') return `<p class="rq-status-note rejected">${esc(r.provider)} was unable to take this request${r.respondedAt ? ' (' + fmtDate(r.respondedAt) + ')' : ''}. You can contact another professional.</p>`;
    if(s==='Cancelled')return '<p class="rq-status-note">You cancelled this request.</p>';
    return "";
  };

  const card = r => {
    const s = normStatus(r.status);
    const cls = s.toLowerCase();
    const actions = [
      `<a class="rq-btn rq-service-action" href="service-details.html?id=${encodeURIComponent(r.id)}">Service details</a>`,
      s!=='Cancelled' ? `<a class="rq-btn secondary" href="provider-tools.html?request=${encodeURIComponent(r.id)}">View quote</a>` : '',
      r.providerId && s!=='Cancelled' ? `<a class="rq-btn secondary" href="chat.html?provider=${encodeURIComponent(r.providerId)}">Message</a>` : '',
      s === 'Accepted' ? `<a class="rq-btn request-primary" href="project-detail.html?request=${encodeURIComponent(r.id)}">Open Project</a>` : '',
      s === 'Rejected' && r.providerId ? '<a class="rq-btn" href="desinger.html">Find another professional</a>' : ''
    ].join('');
    return `<article class="rq-card${r.id === newId ? ' is-new' : ''}" id="${esc(r.id)}">
      <div class="rq-top">
        <div><h2 class="rq-title">${esc(r.service || 'Service request')}</h2><p class="rq-byline">${esc([r.provider, r.room].filter(Boolean).join(' · '))}</p></div>
        <span class="rq-pill ${cls}">${s}</span>
      </div>
      <dl class="rq-meta">
        <div class="rq-budget"><dt>Budget</dt><dd>${money(r.budget)}</dd></div>
        <div><dt>Preferred date</dt><dd>${fmtDate(r.date)}</dd></div>
        <div><dt>Submitted</dt><dd>${fmtDate(r.createdAt)}</dd></div>
      </dl>
      ${note(r)}
      ${r.visitDate ? `<p>On-site visit confirmed for ${fmtDate(r.visitDate)} at ${esc(r.visitTime)}.</p>` : ""}
      <details class="rq-details"${r.id === newId ? ' open' : ''}>
        <summary>Request details</summary>
        <h3>Project description</h3><p>${esc(r.description || 'No description provided.')}</p>
        ${r.notes ? `<h3>Additional notes</h3><p>${esc(r.notes)}</p>` : ''}
      </details>
      ${actions ? `<div class="rq-actions">${actions}</div>` : ''}
    </article>`;
  };

  function render() {
    const all = window.MySpaceData.myRequests()
      .slice().sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
    const count = s => all.filter(r => normStatus(r.status) === s).length;
    document.getElementById('statTotal').textContent = all.length;
    document.getElementById('statPending').textContent = count('Pending');
    document.getElementById('statAccepted').textContent = count('Accepted');
    document.getElementById('statRejected').textContent = count('Rejected');

    const shown = filter === 'All' ? all : all.filter(r => normStatus(r.status) === filter);
    if (!shown.length) {
      list.innerHTML = `<div class="rq-empty"><h2>${all.length ? 'No ' + filter.toLowerCase() + ' requests' : 'No requests yet'}</h2><p>${all.length ? 'Try a different filter.' : 'Browse designers and send your first service request.'}</p>${all.length ? '' : '<a class="rq-btn" href="desinger.html">Find a Professional</a>'}</div>`;
      return;
    }
    list.innerHTML = shown.map(card).join('');
  }

  document.querySelectorAll('.rq-filter').forEach(btn => btn.addEventListener('click', () => {
    filter = btn.dataset.filter;
    document.querySelectorAll('.rq-filter').forEach(b => b.classList.toggle('active', b === btn));
    render();
  }));

  if (newId) {
    flash.hidden = false;
    flash.textContent = 'Your request was sent and is now Pending.';
    history.replaceState(null, '', 'my-requests.html');
  }

  render();
  // Pick up decisions made in another tab (e.g. the professional's dashboard) without a manual refresh.
  window.addEventListener('storage', e => { if (e.key === 'myspace_service_requests') render(); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) render(); });
})();
