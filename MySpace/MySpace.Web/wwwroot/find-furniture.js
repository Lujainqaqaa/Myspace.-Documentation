(async () => {
  const data = window.MySpaceData;
  const flow = window.MySpaceFlows;
  const furniture = window.MySpaceFurniture;
  const params = new URLSearchParams(location.search);
  const lead = document.getElementById('featureLead');
  const panel = document.getElementById('featureResults');
  const room = data.rooms().find(r => String(r.id) === params.get('id'));
  const draft = furniture.draft();
  const designId = params.get('design');
  const saved = data.read('myspace_saved_designs',[]);
  const design = room && [...saved,draft].find(d => d && String(d.roomId) === String(room.id) && d.id === designId);
  const piece = design && furniture.forDesign(design,room)[params.get('piece')];
  if (!piece) {
    lead.textContent = 'Open AI Design and choose a furniture recommendation first.';
    panel.hidden = true;
    return;
  }

  document.getElementById('featureBack').href = flow.url('ai.html',{id:room.id,designId});
  const width = piece.width ? piece.width.join(' to ') + ' cm wide' : '';
  lead.textContent = [piece.name,piece.color,piece.material,width].filter(Boolean).join(' / ') + ' for ' + room.name;
  const form = flow.node('form','','ms-form');
  form.innerHTML = '<label class="ms-field">City or neighborhood<input name="area" maxlength="100" placeholder="e.g. Amman, Jordan" required></label><label class="ms-field">Maximum price per piece (JOD)<input name="limit" type="number" min="0" step="0.001" placeholder="Optional"></label><div class="ms-field full"><button class="ms-btn" type="submit">Update results</button></div>';
  form.elements.area.value = data.currentUser().location || 'Amman, Jordan';
  const results = flow.node('div');
  results.setAttribute('aria-live','polite');
  const aiPanel = flow.node('section','','ms-card furniture-ai-lookup');
  const photoField = flow.node('label','Piece photo (optional)','ms-field');
  const photo = document.createElement('input');
  photo.type = 'file';
  photo.accept = 'image/jpeg,image/png,image/webp';
  photoField.append(photo);
  const suggest = flow.node('button','Suggest similar pieces nearby','ms-btn');
  suggest.type = 'button';
  const aiResults = flow.node('div');
  aiResults.setAttribute('aria-live','polite');
  aiPanel.append(flow.node('h2','AI furniture suggestions'),photoField,suggest,aiResults);
  panel.append(form,aiPanel,results);

  let catalog = [];
  let catalogLoaded = false;
  try {
    catalog = await furniture.catalogue();
    catalogLoaded = true;
  } catch { /* External search remains available when the starter catalogue cannot load. */ }

  const norm = value => String(value ?? '').trim().toLowerCase();
  const price = value => new Intl.NumberFormat('en-JO',{style:'currency',currency:'JOD'}).format(value);
  const matchCategory = entry => furniture.matchesCategory(entry,piece);
  const external = (label,href,style) => {
    const link = flow.link(label,href,style);
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    return link;
  };
  async function photoForLookup(file) {
    if (!file) return null;
    if (file.size > 12 * 1024 * 1024) throw Error('Choose a photo smaller than 12 MB.');
    const bitmap = await createImageBitmap(file);
    try {
      const scale = Math.min(1, 800 / Math.max(bitmap.width,bitmap.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1,Math.round(bitmap.width * scale));
      canvas.height = Math.max(1,Math.round(bitmap.height * scale));
      const context = canvas.getContext('2d');
      context.fillStyle = '#fff';
      context.fillRect(0,0,canvas.width,canvas.height);
      context.drawImage(bitmap,0,0,canvas.width,canvas.height);
      return canvas.toDataURL('image/jpeg',.8);
    } finally { bitmap.close(); }
  }
  suggest.addEventListener('click', async () => {
    if (!form.reportValidity() || !form.elements.area.value.trim()) return;
    const area = form.elements.area.value.trim();
    const limit = form.elements.limit.value === '' ? null : Number(form.elements.limit.value);
    const criteria = [piece.name,piece.color,piece.material,width].filter(Boolean).join(', ');
    const status = flow.node('p','Checking the piece and searching for similar options…');
    aiResults.replaceChildren(status);
    suggest.disabled = true;
    try {
      const image = await photoForLookup(photo.files[0]);
      const response = await fetch('/api/furniture-lookup',{
        method:'POST',headers:{'Content-Type':'application/json'},
        body:JSON.stringify({task:'stores',language:'en',image,
          notes:'Find a similar '+criteria+' near '+area+(limit === null ? '.' : ' for at most '+limit+' JOD.')})
      });
      if (!response.ok) {
        status.textContent = 'AI search is unavailable right now. You can still browse the catalogue below.';
        return;
      }
      const answer = await response.json();
      const label = String(answer.text || '').split('\n')[0].trim();
      const identified = label && !(answer.sources?.length === 0);
      status.textContent = identified ? 'AI identified: '+label : 'The AI could not identify the piece confidently. Search links use the selected recommendation.';
      const map = flow.url('https://www.google.com/maps/search/',{
        api:1,query:[identified ? label.slice(0,120) : piece.name,'furniture stores',area,'Jordan'].join(' ')
      });
      aiResults.append(external('Find nearby stores on Google Maps',map,'ms-btn secondary'),
        flow.node('p','Google Maps shows nearby stores. Check stock and price with the store.'));
      const priced = catalog.filter(item => limit === null || (item.price != null && Number(item.price) <= limit));
      const keywords = norm(label).match(/[a-z0-9]{3,}/g) || [];
      const matches = furniture.rank(priced,piece).map(match => ({
        ...match, similarity:keywords.filter(word => norm([match.item.name,match.item.color,match.item.material].join(' ')).includes(word)).length
      })).sort((a,b) => b.similarity-a.similarity).slice(0,3);
      for (const {item} of matches) {
        if (!/^https:\/\//i.test(item.url || '')) continue;
        const row = flow.node('p');
        row.append(external(item.name,item.url),document.createTextNode(' · '+(item.price == null?'Price not listed':price(item.price))));
        aiResults.append(row);
      }
      if (!matches.length) aiResults.append(flow.node('p',limit === null?'No matching products in the catalogue.':'No matching products with a listed price within your budget.'));
    } catch (error) {
      status.textContent = error.message === 'Choose a photo smaller than 12 MB.' ? error.message : 'Could not complete the AI search. Check the photo and try again.';
    } finally { suggest.disabled = false; }
  });
  function render() {
    const area = form.elements.area.value.trim();
    const limit = form.elements.limit.value === '' ? null : Number(form.elements.limit.value);
    const query = [piece.name,piece.color,piece.material,width,area].filter(Boolean).join(' ');
    const map = flow.url('https://www.google.com/maps/search/', {api:1,query:piece.name+' furniture stores in '+area});
    results.replaceChildren(flow.node('h2','Nearby stores'),
      flow.node('p','Open the map to find stores in this area. Contact the store to check stock.'),
      external('Find nearby stores on Google Maps',map),
      flow.node('h2','Similar products online'),
      flow.node('p',catalogLoaded ? 'Starter catalogue from IKEA Jordan. Confirm current prices, stock and delivery on the product page.' : 'The starter catalogue could not be loaded. You can still search online.'));

    const matches = furniture.rank(catalog.filter(item => limit === null || (item.price != null && item.price <= limit)),piece);
    const online = flow.node('div','','feature-grid');
    for (const {item,reasons} of matches) {
      if (limit !== null) reasons.push('Within your budget');
      const card = flow.node('article','','ms-card');
      const details = [item.store,item.color,item.dimensions,item.price == null?'See store for price':price(item.price)].filter(Boolean).join(' / ');
      card.append(flow.node('h3',item.name),flow.node('p',details),flow.node('p',reasons.join(' / ')),external('View product',item.url));
      online.append(card);
    }
    if (catalogLoaded && !matches.length) online.append(flow.node('p','No starter products match these filters.'));
    results.append(online,external('Search other websites',flow.url('https://www.google.com/search',{q:query+' buy furniture'}),'ms-btn secondary'));

    const city = norm(area).split(',')[0].trim();
    const reuse = data.read('mySpaceFurniturePosts',[]).filter(item => item.status === 'Approved' && item.ownerEmail !== data.email()
      && matchCategory(item) && norm(item.city) && (norm(item.city).includes(city) || city.includes(norm(item.city)))
      && (limit === null || (item.price != null && Number(item.price) <= limit)));
    const secondhand = flow.node('div','','feature-grid');
    for (const item of reuse) {
      const card = flow.node('article','','ms-card');
      card.append(flow.node('h3',item.title || item.name),flow.node('p',[item.city,item.condition,item.mode,item.price === 0?'Free':item.price == null?'':price(item.price)].filter(Boolean).join(' / ')),
        flow.link('View reuse listing',flow.url('request-reuse.html',{listing:item.id})));
      secondhand.append(card);
    }
    if (!reuse.length) secondhand.append(flow.node('p','No matching approved listings in this area yet.'));
    results.append(flow.node('h2','Reuse Furniture'),secondhand,flow.link('Open Reuse Furniture','shop.html','ms-btn secondary'));
  }
  form.addEventListener('submit',event => {
    event.preventDefault();
    if (!form.elements.area.value.trim()) { form.elements.area.value=''; form.elements.area.reportValidity(); return; }
    render();
  });
  render();
})();
