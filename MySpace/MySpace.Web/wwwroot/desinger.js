/* Designer directory. Contact opens a conversation with this exact provider. */
const providers = window.MySpaceData.providers;
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const grid=document.getElementById('providerGrid'), searchInput=document.getElementById('searchInput'), sortSelect=document.getElementById('sortSelect'), emptyState=document.getElementById('emptyState');
const categoryButtons=[...document.querySelectorAll('.category')]; let activeCategory='All';
function renderProviders(){
 const q=searchInput.value.trim().toLowerCase();
 let visible=providers.filter(p=>(activeCategory==='All'||p.category===activeCategory||(activeCategory==='Decoration'&&p.tags.some(t=>['Luxury','Modern','Minimal'].includes(t))))&&[p.name,p.role,p.city,p.category,...p.tags].join(' ').toLowerCase().includes(q));
 if(sortSelect.value==='price-low')visible.sort((a,b)=>a.price-b.price);else if(sortSelect.value==='price-high')visible.sort((a,b)=>b.price-a.price);else if(sortSelect.value==='name')visible.sort((a,b)=>a.name.localeCompare(b.name));else visible.sort((a,b)=>b.rating-a.rating);
 grid.innerHTML=visible.map(p=>`<article class="provider-card"><div class="card-photo"><img src="${esc(p.image)}" alt="${esc(p.name)}" loading="lazy"><span class="provider-avatar">${esc(p.name.split(' ').map(x=>x[0]).slice(0,2).join(''))}</span><span class="hourly-rate">JD ${Number(p.price||0)}/hr</span></div><div class="card-body">${p.email&&window.MySpaceSubscriptions.active(window.MySpaceSubscriptions.get(p.email))&&window.MySpaceSubscriptions.getPlan(window.MySpaceSubscriptions.get(p.email).planId)?.badge?`<span class="plan-directory-badge">${esc(window.MySpaceSubscriptions.getPlan(window.MySpaceSubscriptions.get(p.email).planId).badge)}</span>`:''}<h2 class="provider-name">${esc(p.name)}</h2><p class="provider-role">${esc(p.role)} · ${esc(p.city)}</p><div class="rating"><span class="stars">★★★★★</span><span>${Number(p.rating||0).toFixed(1)} (${Number(p.reviews||0)} reviews)</span></div><div class="tags">${(p.tags||[]).map(t=>`<span class="tag">${esc(t)}</span>`).join('')}</div><div class="card-actions"><button type="button" class="button button-outline" data-action="profile" data-id="${esc(p.id)}" aria-label="View ${esc(p.name)} profile">View Profile</button><button type="button" class="button button-primary" data-action="contact" data-id="${esc(p.id)}" aria-label="Contact ${esc(p.name)}">Contact</button></div></div></article>`).join('');
 emptyState.hidden=visible.length>0;
}
categoryButtons.forEach(b=>b.addEventListener('click',()=>{activeCategory=b.dataset.category;categoryButtons.forEach(x=>x.classList.toggle('active',x===b));renderProviders();}));
searchInput.addEventListener('input',renderProviders);sortSelect.addEventListener('change',renderProviders);
grid.addEventListener('click', e => {
  const button = e.target.closest('button[data-action][data-id]');
  if (!button) return;
  const selectedProvider = providers.find(item => String(item.id) === String(button.dataset.id));
  if (!selectedProvider) { console.error('Selected designer was not found:', button.dataset.id); return; }
  localStorage.setItem('myspace_selected_provider', JSON.stringify(selectedProvider));
  const destination = button.dataset.action === 'contact' ? 'chat.html' : 'profile.html';
  const target = new URL(destination, window.location.href);
  target.searchParams.set('provider', selectedProvider.id);
  window.location.href = target.href;
});
document.getElementById('avatarButton')?.addEventListener('click',()=>location.href='setting.html');
document.getElementById('logoutButton')?.addEventListener('click',()=>{localStorage.removeItem('myspace_current_user');location.href='index.html';});
renderProviders();
