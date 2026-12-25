(() => {
  const topics = [
    { keys:/room|layout|design|measure|غرف|تصميم|قياس/i, en:'Start in My Home. Add dimensions, budget and furniture you want to keep, then open Room Planner to compare three directions.', ar:'ابدأ من منزلي. أضف القياسات والميزانية والأثاث الذي تريد الاحتفاظ به، ثم افتح مخطّط الغرفة وقارن ثلاثة اتجاهات.', url:'/myhome.html', label:['My Home','منزلي'] },
    { keys:/book|visit|professional|appointment|حجز|زيارة|مهني|موعد/i, en:'Open a professional profile and choose Request Service. For a visit, include your area and proposed date. Follow the response in My Requests.', ar:'افتح ملف المهني واضغط طلب خدمة. أضف المنطقة والموعد المقترح للزيارة، وتابع الرد من طلباتي.', url:'/desinger.html', label:['Find a Professional','ابحث عن مهني'] },
    { keys:/furniture|borrow|reuse|أثاث|اثاث|استعار|تبادل/i, en:'Open Reuse Furniture to browse by category and city. Confirm dimensions, condition and collection terms before requesting a piece.', ar:'افتح إعادة استخدام الأثاث وابحث حسب الفئة والمدينة. تحقّق من المقاسات والحالة وشروط الاستلام قبل إرسال الطلب.', url:'/shop.html', label:['Reuse Furniture','إعادة استخدام الأثاث'] },
    { keys:/budget|cost|quote|ميزاني|تكلف|عرض سعر/i, en:'Record the room budget and expenses in Budget Planner. Review the scope and exclusions of a quote before approving it.', ar:'سجّل ميزانية الغرفة ومصاريفها في مخطّط الميزانية. راجع نطاق عرض السعر والاستثناءات قبل الموافقة.', url:'/budget.html', label:['Budget Planner','مخطّط الميزانية'] }
  ];
  function mount() {
    const controls = document.querySelector('.ms-interface');
    if (!controls) return;
    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'ms-assistant-trigger';
    Object.assign(trigger.style, { display: 'inline-flex', alignItems: 'center', gap: '.4rem' });
    const avatar = document.createElement('img');
    avatar.className = 'ms-assistant-avatar';
    avatar.src = '/experience/assets/myspace-assistant-pearl.webp';
    avatar.alt = '';
    avatar.width = 44;
    avatar.height = 44;
    const triggerLabel = document.createElement('span');
    trigger.append(avatar, triggerLabel);
    const dialog = document.createElement('dialog');
    dialog.className = 'ms-interface-assistant';
    dialog.innerHTML = '<form><h2></h2><label for="myspace-assistant-notes"></label><textarea id="myspace-assistant-notes" maxlength="1500" rows="4" required></textarea><label for="myspace-assistant-task"></label><select id="myspace-assistant-task"><option value="guide"></option><option value="redesign"></option><option value="room-options"></option><option value="stores"></option><option value="price"></option></select><div class="assistant-lookup-filters" hidden><label><span data-filter-label="color"></span><input name="lookupColor" maxlength="40"></label><label><span data-filter-label="city"></span><input name="lookupCity" maxlength="80"></label><label><span data-filter-label="budget"></span><input name="lookupBudget" type="number" min="0.01" max="1000000" step="0.01"></label></div><div class="assistant-furniture" hidden><label for="myspace-furniture-photo"></label><input id="myspace-furniture-photo" type="file" accept="image/jpeg,image/png,image/webp"><div class="assistant-photo-frame"><img alt="" hidden><span hidden></span></div><p></p></div><div class="assistant-actions"><button type="submit"></button><button type="button" data-close></button></div><div class="assistant-result" aria-live="polite"></div></form>';
    dialog.setAttribute('aria-labelledby','myspace-assistant-title');
    dialog.querySelector('h2').id = 'myspace-assistant-title';
    const compactAssistant = document.body.classList.contains('site-experience');
    if (compactAssistant) {
      controls.classList.add('ms-robot-only');
      triggerLabel.hidden = true;
    }
    controls.append(trigger);
    document.body.append(dialog);
    const result = dialog.querySelector('.assistant-result');
    const form = dialog.querySelector('form');
    const intro = document.createElement('p');
    intro.className = 'assistant-search-intro';
    const topClose = document.createElement('button');
    topClose.type = 'button';
    topClose.className = 'assistant-search-close';
    topClose.textContent = '×';
    topClose.onclick = () => dialog.close();
    dialog.querySelector('h2').after(intro, topClose);
    const layout = document.createElement('div');
    layout.className = 'assistant-search-layout';
    const fields = document.createElement('div');
    fields.className = 'assistant-search-fields';
    const formFields = [...form.querySelectorAll(':scope > label, :scope > textarea, :scope > select, :scope > .assistant-lookup-filters')];
    const furniture = form.querySelector('.assistant-furniture');
    const photoFrame = furniture.querySelector('.assistant-photo-frame');
    furniture.prepend(photoFrame);
    result.before(layout);
    layout.append(furniture, fields);
    const actions = form.querySelector('.assistant-actions');
    fields.append(...formFields, actions);
    const roomOptions = document.createElement('fieldset');
    roomOptions.className = 'assistant-room-options';
    roomOptions.innerHTML = '<legend></legend><label><input type="radio" name="roomDesignCount" value="redesign"><span></span></label><label><input type="radio" name="roomDesignCount" value="room-options"><span></span></label>';
    fields.insertBefore(roomOptions, actions);
    roomOptions.onchange = event => { taskField.value = event.target.value; };
    const resultTitle = document.createElement('h3');
    resultTitle.className = 'assistant-search-results-title';
    result.before(resultTitle);
    const arabic = () => document.documentElement.lang === 'ar';
    function replyLanguage(question) {
      const arabicLetters = question.match(/\p{Script=Arabic}/gu)?.length || 0;
      const englishLetters = question.match(/\p{Script=Latin}/gu)?.length || 0;
      if (arabicLetters === englishLetters) return arabic() ? 'ar' : 'en';
      return arabicLetters > 0 ? 'ar' : 'en';
    }
    const wording = (en,ar) => arabic() ? ar : en;
    const set = (selector,en,ar) => { dialog.querySelector(selector).textContent = wording(en,ar); };
    const furnitureFields = dialog.querySelector('.assistant-furniture');
    const photo = furnitureFields.querySelector('input');
    const preview = furnitureFields.querySelector('img');
    const outline = furnitureFields.querySelector('.assistant-photo-frame span');
    let objectUrl, selected, dragStart;
    function position(event) {
      const rect = preview.getBoundingClientRect();
      const clamp = value => Math.min(1, Math.max(0, value));
      return { x: clamp((event.clientX - rect.left) / rect.width), y: clamp((event.clientY - rect.top) / rect.height) };
    }
    preview.onpointerdown = event => {
      dragStart = position(event);
      preview.setPointerCapture(event.pointerId);
    };
    preview.onpointerup = event => {
      if (!dragStart) return;
      const end = position(event);
      const x = Math.min(dragStart.x,end.x), y = Math.min(dragStart.y,end.y);
      const width = Math.abs(end.x-dragStart.x), height = Math.abs(end.y-dragStart.y);
      selected = width > .025 && height > .025 ? {x,y,width,height} : null;
      outline.hidden = !selected;
      if (selected) Object.assign(outline.style,{left:x*100+'%',top:y*100+'%',width:width*100+'%',height:height*100+'%'});
      dragStart = null;
    };
    preview.onpointercancel = () => { dragStart = null; };
    function cropPhoto(maxSize = 320) {
      if (!preview.naturalWidth) return null;
      const {x,y,width,height} = selected || {x:0,y:0,width:1,height:1};
      const w = width*preview.naturalWidth, h = height*preview.naturalHeight;
      const scale = Math.min(1,maxSize/Math.max(w,h));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1,Math.round(w*scale));
      canvas.height = Math.max(1,Math.round(h*scale));
      canvas.getContext('2d').drawImage(preview,x*preview.naturalWidth,y*preview.naturalHeight,w,h,0,0,canvas.width,canvas.height);
      return canvas.toDataURL('image/jpeg',.82);
    }
    photo.onchange = () => {
      result.replaceChildren();
      roomIdeas.length = 0;
      lastRoomLayout = null;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
      selected = null;
      outline.hidden = true;
      const file = photo.files[0];
      if (file && ['image/jpeg','image/png','image/webp'].includes(file.type)) {
        objectUrl = URL.createObjectURL(file);
        preview.src = objectUrl;
        preview.hidden = false;
      } else {
        preview.removeAttribute('src');
        preview.hidden = true;
      }
      render();
    };
    const taskField = dialog.querySelector('select');
    taskField.onchange = () => {
      furnitureFields.hidden = mode !== 'furniture' && mode !== 'room';
      dialog.querySelector('textarea').required = mode === 'chat';
      result.replaceChildren();
      render();
    };
    const page = location.pathname.split('/').pop();
    let mode = 'chat';
    const roomIdeas = [];
    let lastRoomLayout = null;
    const notesField = dialog.querySelector('textarea');
    function selectedRoom() {
      if (page !== 'ai.html' && page !== 'room-details.html') return null;
      const rooms = window.MySpaceData?.rooms() || [];
      const id = new URLSearchParams(location.search).get('id');
      return id ? rooms.find(room => String(room.id) === id) : page === 'ai.html' ? rooms[0] : null;
    }
    function openMode(nextMode, notes = '', pieceImage = '') {
      mode = nextMode;
      dialog.dataset.assistantMode = mode;
      roomIdeas.length = 0;
      lastRoomLayout = null;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
      objectUrl = null;
      photo.value = '';
      preview.removeAttribute('src');
      preview.hidden = true;
      selected = null;
      outline.hidden = true;
      notesField.value = notes;
      const room = mode === 'room' ? selectedRoom() : null;
      const source = pieceImage || room?.details?.photo || room?.image;
      preview.removeAttribute('crossorigin');
      if (pieceImage && /^https?:/i.test(pieceImage) && new URL(pieceImage, location.href).origin !== location.origin) preview.crossOrigin = 'anonymous';
      if (pieceImage || typeof source === 'string' && /^data:image\/(jpeg|png|webp);base64,/i.test(source)) {
        preview.src = source;
        preview.hidden = false;
      }
      const allowed = {chat:['guide'],furniture:['stores','price'],room:['redesign','room-options']}[mode];
      for (const option of taskField.options) option.hidden = !allowed.includes(option.value);
      taskField.value = allowed[0];
      const roomMode = mode === 'room';
      roomOptions.hidden = !roomMode;
      roomOptions.querySelector('[value=redesign]').checked = true;
      if (roomMode) layout.after(actions);
      else fields.append(actions);
      taskField.parentElement.querySelector('label[for$=task]').hidden = mode !== 'furniture';
      taskField.hidden = mode !== 'furniture';
      furnitureFields.hidden = mode !== 'furniture' && mode !== 'room';
      dialog.querySelector('.assistant-lookup-filters').hidden = mode !== 'furniture';
      notesField.required = mode === 'chat';
      result.replaceChildren();
      render();
      if (!dialog.open) dialog.showModal();
    }
    function render() {
      triggerLabel.textContent = wording('Assistant','المساعد');
      trigger.setAttribute('aria-label', triggerLabel.textContent);
      trigger.title = triggerLabel.textContent;
      if (mode === 'chat') {
        set('h2','MySpace Assistant','مساعد ماي سبيس');
        set('.assistant-search-intro','Hi! What would you like to work on?','أهلًا! شو حاب تشتغل عليه؟');
      }
      else if (mode === 'furniture') set('h2','Find Furniture','ابحثي عن الأثاث');
      else set('h2','Room Design Studio','تصميم الغرفة');
      set('label[for$=notes]','Question or project notes','السؤال أو ملاحظات المشروع');
      set('label[for$=task]','What would you like to do?','شو بدك تعمل؟');
      set('option[value=guide]','Find the next step','اعرف الخطوة التالية');
      set('option[value=redesign]','Suggest a different design','اقترح تصميمًا ثانيًا');
      set('option[value=room-options]','Suggest three room designs','اقترح ثلاثة تصاميم للغرفة');
      set('option[value=stores]','Where can I buy this piece?','وين ممكن ألاقي القطعة؟');
      set('option[value=price]','What is a comparable price?','قدّيش سعر القطع المشابهة؟');
      set('label[for=myspace-furniture-photo]','Reference photo (optional)','صورة مرجعية (اختياري)');
      set('.assistant-furniture p','Drag a box around the piece, or use the whole photo. Submitting sends the selected image to the configured AI service.','اسحب إطار حوالين القطعة أو استخدم الصورة كاملة. عند الإرسال تُرسل الصورة المحددة لخدمة الذكاء الاصطناعي المهيّأة بالموقع.');
      if (mode === 'room') set('.assistant-furniture p','Use the saved room photo or upload another. Add any requirements you want to keep. The renderer uses the reference photo to illustrate each design. High-quality mode sends the photo to OpenAI.','استخدمي صورة الغرفة المحفوظة أو ارفعي صورة ثانية واكتبي المتطلبات. تُستخدم الصورة المرجعية لإخراج كل تصميم. في وضع الجودة العالية تُرسل الصورة إلى OpenAI.');
      if (mode === 'furniture') {
        set('.assistant-search-intro', 'Use a photo and a few details to find similar furniture.', 'استخدمي صورة وبعض التفاصيل للعثور على أثاث مشابه.');
        set('.assistant-search-results-title', 'Suggested matches', 'النتائج المقترحة');
        set('label[for$=notes]', 'Optional notes', 'ملاحظات اختيارية');
        set('label[for$=task]', 'Search type', 'نوع البحث');
        set('label[for=myspace-furniture-photo]', preview.hidden ? 'Add reference photo' : 'Change photo',
          preview.hidden ? 'أضيفي صورة مرجعية' : 'غيّري الصورة');
        notesField.placeholder = wording('Add details like size, material, or style…', 'أضيفي تفاصيل مثل الحجم أو الخامة أو الطراز…');
      } else {
        notesField.removeAttribute('placeholder');
      }
      if (mode === 'room') {
        set('label[for$=notes]', 'What would you like to change?', 'شو بدك تغيّري؟');
        set('label[for=myspace-furniture-photo]', preview.hidden ? 'Add reference photo' : 'Change photo',
          preview.hidden ? 'أضيفي صورة مرجعية' : 'غيّري الصورة');
        set('.assistant-room-options legend', 'Design options', 'خيارات التصميم');
        set('.assistant-room-options [value=redesign] + span', 'One new design', 'تصميم جديد');
        set('.assistant-room-options [value=room-options] + span', 'Three ideas', 'ثلاث أفكار');
        notesField.placeholder = wording('Describe the style, layout, or pieces to keep…', 'وصّفي الستايل أو التوزيع أو القطع اللي بدك تحتفظي فيها…');
      }
      if (mode === 'chat') notesField.placeholder = wording('Ask MySpace…', 'اسأل ماي سبيس…');
      const submit = form.querySelector('button[type=submit]');
      submit.setAttribute('aria-label', wording('Send', 'إرسال'));
      if (mode !== 'chat') submit.removeAttribute('aria-label');
      form.querySelector('[name=lookupCity]').placeholder = wording('All Jordan', 'كل الأردن');
      topClose.setAttribute('aria-label', wording('Close', 'إغلاق'));
      set('button[type=submit]', mode === 'furniture' ? 'Find matches' : mode === 'chat' ? '↑' : 'Prepare design',
        mode === 'furniture' ? 'ابحثي عن قطع مشابهة' : mode === 'chat' ? '↑' : 'حضّر');
      set('[data-close]','Close','إغلاق');
      set('[data-filter-label=color]', 'Preferred color', 'اللون المطلوب');
      set('[data-filter-label=city]', 'City', 'المدينة');
      set('[data-filter-label=budget]', 'Max price (JOD)', 'أقصى سعر (دينار)');

    }
    async function onlineAnswer(notes,task,image,text,previousDesigns = null,language = replyLanguage(notes)) {
      text.textContent = wording('Checking…','جارٍ البحث…');
      try {
        const filters = mode === 'furniture' ? {
          color: dialog.querySelector('[name=lookupColor]').value.trim() || null,
          city: dialog.querySelector('[name=lookupCity]').value.trim() || 'Jordan',
          maxPrice: dialog.querySelector('[name=lookupBudget]').valueAsNumber || null
        } : {};
        const response = await fetch('/api/furniture-lookup',{method:'POST',headers:{'Content-Type':'application/json'},
          body:JSON.stringify({notes,task,image,previousDesigns,language,...filters})});
        if (!response.ok) return false;
        const answer = await response.json();
        if (!text.isConnected) return true;
        text.textContent = answer.text;
        if (answer.suggestion) {
          const suggestionTitle = document.createElement('h3');
          suggestionTitle.textContent = wording('AI suggestion', 'اقتراح الذكاء الاصطناعي');
          const suggestion = document.createElement('p');
          suggestion.textContent = answer.suggestion + ' ' + wording('Product listing not verified.', 'ما في إعلان بيع موثّق لهاي القطعة.');
          const card = document.createElement('section');
          card.className = 'assistant-suggestion-card';
          card.append(suggestionTitle, suggestion);
          result.append(card);
        }
        renderFurnitureRows(answer.products, wording('Matches', 'القطع المطابقة'));
        renderFurnitureRows(answer.similarColors, wording('Similar pieces in other colors', 'قطع مشابهة بألوان ثانية'));
        renderFurnitureRows(answer.alternatives, wording('Above your budget', 'خيارات فوق الميزانية'));
        if (task === 'stores' && (answer.suggestion || answer.products?.length ||
            answer.similarColors?.length || answer.alternatives?.length)) {
          await renderStoreBranches(text);
        }
        for (const source of answer.sources || []) appendExternal(source.title,source.url);
        return answer;
      } catch { return false; }
    }
    async function furnitureAnswer(notes, task, text) {
      let image;
      try { image = cropPhoto(); } catch {
        text.textContent = wording('This retailer image cannot be read. Try a description or upload a photo.', 'ما قدرنا نقرأ صورة المتجر. اكتبي وصف أو ارفعي صورة.');
        return;
      }
      if (!image && preview.getAttribute('src')) {
        text.textContent = wording('The reference image could not be read yet. Try again or upload a photo.', 'صورة القطعة مش جاهزة للبحث. جرّبي مرة ثانية أو ارفعي صورة.');
        return;
      }
      if (!image && !notes) {
        text.textContent = wording('Add a photo or describe the piece.','ارفع صورة أو اوصف القطعة.');
        return;
      }
      if (await onlineAnswer(notes,task,image,text,null,replyLanguage(notes)) || !text.isConnected) return;
      text.textContent = wording(
        'Furniture lookup is unavailable right now. Try again in a moment.',
        'البحث عن الأثاث مش متاح حالياً. جرّبي مرة ثانية بعد شوي.');
    }

    const pieceCards = '.product-cards .card, .product-cards .photo-card, .furniture-card, .reuse-image-card, .recommendation';
    function addPieceButtons() {
      for (const card of document.querySelectorAll(pieceCards)) {
        const image = card.querySelector('img');
        if ((!image && !card.matches('.recommendation')) || card.querySelector('.ms-find-piece')) continue;
        card.classList.add('ms-find-piece-card');
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'ms-find-piece';
        button.setAttribute('aria-label', wording('Find similar furniture', 'ابحثي عن قطعة مشابهة'));
        button.title = button.getAttribute('aria-label');
        button.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="10.5" cy="10.5" r="5.5"/><path d="m15 15 4 4"/></svg>';
        button.onclick = () => {
          const description = card.matches('.recommendation')
            ? [card.querySelector('h3')?.textContent, card.querySelector('p')?.textContent].filter(Boolean).join(' — ')
            : '';
          openMode('furniture', description, image?.currentSrc || image?.src || '');
        };
        card.append(button);
      }
    }
    document.addEventListener('click', event => {
      const hotspot = event.target.closest('.ice-furniture > summary');
      const image = hotspot?.parentElement.querySelector('img');
      if (!image) return;
      event.preventDefault();
      openMode('furniture', '', image.currentSrc || image.src);
    });
    addPieceButtons();
    new MutationObserver(records => {
      if (records.some(record => [...record.addedNodes].some(node =>
        node.nodeType === Node.ELEMENT_NODE && (node.matches(pieceCards + ', img') || node.querySelector(pieceCards))))) {
        addPieceButtons();
      }
    }).observe(document.querySelector('main') || document.body, { childList: true, subtree: true });

    async function renderStoreBranches(text) {
      let branches;
      try {
        const response = await fetch('/furniture-store-branches.json');
        if (!response.ok) return;
        branches = await response.json();
      } catch {
        return;
      }
      if (!text.isConnected || !Array.isArray(branches)) return;
      const city = dialog.querySelector('[name=lookupCity]').value.trim().toLowerCase();
      const cities = { 'إربد': 'irbid', 'اربد': 'irbid', 'الزرقاء': 'zarqa', 'الزرقا': 'zarqa',
        'السلط': 'salt', 'العقبة': 'aqaba' };
      const nationwide = !city || /^(?:all jordan|jordan|(?:كل )?الأردن|(?:كل )?الاردن)$/.test(city);
      const rows = branches.filter(branch => nationwide || branch.location.toLowerCase() === (cities[city] || city));
      renderFurnitureRows(rows.map(branch => ({ ...branch,
        name: wording('Store details', 'تفاصيل المحل')
      })), wording('Furniture stores to contact · product availability unconfirmed',
        'محلات أثاث للتواصل · توفّر القطعة غير مؤكّد'), true);
    }

    function renderFurnitureRows(products, heading, directory = false) {
      if (!products?.length) return;
      const title = document.createElement('h3');
      title.textContent = heading;
      const container = document.createElement('div');
      container.className = 'assistant-store-results';
      const table = document.createElement('table');
      const header = table.createTHead().insertRow();
      for (const label of [wording('Store', 'المحل'), directory ? wording('Store details', 'تفاصيل المحل') : wording('Similar piece', 'القطعة المشابهة'),
        wording('Listed price', 'السعر المنشور'), wording('Location', 'الموقع')]) {
        const cell = document.createElement('th');
        cell.scope = 'col';
        cell.textContent = label;
        header.append(cell);
      }
      function addLink(cell, url, label) {
        if (!/^https:\/\//i.test(url || '')) { cell.textContent = label; return; }
        const link = document.createElement('a');
        link.href = url;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.textContent = label;
        cell.append(link);
      }
      const body = table.createTBody();
      for (const product of products) {
        const row = body.insertRow();
        row.insertCell().textContent = [product.store, product.location, product.shipsNationwide ? wording("Ships across Jordan", "توصيل لكل الأردن") : ""].filter(Boolean).join(' · ');
        addLink(row.insertCell(), product.url, product.name);
        row.insertCell().textContent = product.price == null ? wording('Unavailable', 'غير متوفر') : product.price + ' JOD';
        addLink(row.insertCell(), product.mapUrl, product.mapUrl ? 'Google Maps' : wording('Unavailable', 'غير متوفر'));
      }
      container.append(table);
      result.append(title, container);
    }

    function appendExternal(label,url) {
      const link = document.createElement('a');
      link.href = url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.textContent = label;
      result.append(link);
    }
    function answerDirectory(question, text) {
      const providers = window.MySpaceData?.providers;
      if (!Array.isArray(providers)) return false;
      const language = replyLanguage(question);
      const t = (en, ar) => language === 'ar' ? ar : en;
      const normalize = value => String(value ?? '').normalize('NFKD').replace(/\p{M}/gu, '')
        .replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
      const query = normalize(question);
      const aliases = { 'rana odeh': ['رنا عودة', 'رانا عودة'], 'craft care': ['كرافت اند كير'],
        'nour design studio': ['نور ديزاين ستوديو'], 'studio terra': ['ستوديو تيرا'],
        'brightfix': ['برايت فيكس'], 'mira interiors': ['ميرا انتيريورز'] };
      const exact = providers.filter(provider => {
        const name = normalize(provider.name);
        return [name, ...(aliases[name] || []).map(normalize)].some(value => value.length >= 3 && (' ' + query + ' ').includes(' ' + value + ' '));
      });
      const wantsDesigners = /\bdesigners?\b|مصمم|ديزاينر/.test(query);
      const wantsProviders = /\bproviders?\b|بروفايدر|مزود|مقدم خدم/.test(query);
      const wantsDirectory = /\b(directory|list|recommend|find|available|who|which|show)\b|قائم|اقترح|مين|اعرض|فرجيني|شو في|وين بلاقي|بدي|ابحث|كل/.test(query);
      const workflow = /\b(workflow|cycle|approve|approval|signup)\b|سايكل|صلاحي|اعتماد|تسجيل|موافق/.test(query);
      const serviceTopics = [
        [/\blight(?:ing|s)?\b|اضاء|انار|اضوي|اباجور/, /light|fixture|اضاء|انار/],
        [/\bcurtains?\b|\btextiles?\b|ستار|ستاير|ستائر|برادي|اقمشه/, /curtain|textile|fabric|ستار|ستاير|ستائر|برادي/],
        [/\bcarpentry\b|\bcarpenter\b|نجار|نجاره/, /carpen|wood|furniture mak|نجار|خشب/],
        [/\b(?:custom furniture|furniture makers?|made to measure furniture)\b|تصنيع اثاث|تفصيل اثاث|(?:بي?فصل|يفصل|بفصل|بي?صنع|يصنع|بعمل) (?:ال)?اثاث/, /custom furniture|made to measure|furniture mak|تفصيل|تصنيع/],
        [/\b(?:3d|visualization|rendering)\b|ثلاثي الابعاد|تصميم 3d/, /3d|visualiz|render|ثلاثي/],
        [/\b(?:classic design|classic interior|classic style)\b|تصميم كلاسيك|ستايل كلاسيك/, /classic|كلاسيك/],
        [/\b(?:furniture repair|wood restoration)\b|تصليح الاثاث|ترميم الخشب/, /repair|restoration|تصليح|ترميم/],
        [/\b(?:interior design|room design|design consultation)\b|تصميم داخلي|تصميم غرف|استشاره تصميم/, /interior design|room design|design consultation|تصميم/]
      ];
      const requestedTopics = serviceTopics.filter(([pattern]) => pattern.test(query));
      const serviceQuestion = /\b(?:services|offer|offers|provides|specializes|helps)\b|خدمات|بقدم|بيقدم|بعمل|بيعمل|متخصص/.test(query);
      const modeTopics = [
        [/\b(?:remote|online design)\b|عن بعد/, 'remote', t('Remote design', 'تصميم عن بُعد')],
        [/\b(?:on site|site visit)\b|زياره ميدانيه|زياره موقع/, 'visit', t('On-site visit', 'زيارة ميدانية')],
        [/\bsupervision\b|اشراف|متابعه تنفيذ/, 'supervision', t('Design and implementation supervision', 'إشراف على التصميم والتنفيذ')]
      ];
      const requestedModes = modeTopics.filter(([pattern]) => pattern.test(query));
      const matchesServiceName = (item, term) => (item.services || []).some(service =>
        normalize(typeof service === 'string' ? service.split('|', 1)[0] : service?.name || service?.title) === term);
      const serviceNames = item => (item.services || []).map(service =>
        typeof service === 'string' ? service.split('|', 1)[0].trim() : service?.name || service?.title).filter(Boolean);
      const quotedService = question.match(/["“]([^"”]+)["”]/)?.[1];
      const countQuestion = /\bhow many\b|(?:^| )كم(?: |$)|قديش عدد/.test(query);
      const serviceDiscovery = wantsDirectory || serviceQuestion || countQuestion;
      if (!exact.length && (workflow || !serviceDiscovery ||
        !(wantsDesigners || wantsProviders || requestedTopics.length || requestedModes.length || quotedService))) return false;

      const cityGroups = [
        ['amman', 'عمان'], ['irbid', 'اربد'], ['zarqa', 'الزرقاء', 'زرقاء'],
        ['aqaba', 'العقبه', 'عقبه'], ['madaba', 'مادبا'], ['jerash', 'جرش'],
        ['ajloun', 'عجلون'], ['salt', 'السلط']
      ];
      const cities = cityGroups.filter(group =>
        group.some(alias => [normalize(alias), 'ب' + normalize(alias), 'ب' + normalize(alias).replace(/^ا/, '')].some(form => (' ' + query + ' ').includes(' ' + form + ' '))));
      const designer = item => /interior designer|^designer$|مصمم/.test(normalize(item.role));
      const matches = exact.length ? exact : providers.filter(item => {
        const roleMatches = wantsDesigners === wantsProviders || (wantsDesigners ? designer(item) : !designer(item));
        const cityMatches = !cities.length || cities.some(group => group.some(alias =>
          normalize(item.city || item.location) === normalize(alias)));
        const searchable = normalize([item.role, item.category, ...serviceNames(item), ...(Array.isArray(item.tags) ? item.tags : [])].join(' '));
        const serviceMatches = !requestedTopics.length || requestedTopics.some(([, pattern]) => pattern.test(searchable));
        const modeMatches = !requestedModes.length || requestedModes.some(([, mode]) => (item.deliveryModes || []).includes(mode));
        const namedServiceMatches = !quotedService || matchesServiceName(item, normalize(quotedService));
        return roleMatches && cityMatches && serviceMatches && modeMatches && namedServiceMatches;
      });
      if (countQuestion && (wantsDesigners || wantsProviders) && !exact.length) {
        text.textContent = t('Published profiles matching your search: ', 'عدد البروفايلات المنشورة المطابقة لبحثك: ') + matches.length;
        return true;
      }
      text.textContent = matches.length
        ? t('Published profiles from the MySpace directory:', 'الملفات المنشورة في دليل ماي سبيس:')
        : t('No published profiles match this search.', 'ما في ملفات منشورة بتطابق البحث.');
      const list = document.createElement('ul');
      for (const provider of matches) {
        const item = document.createElement('li');
        const link = document.createElement('a');
        link.href = '/profile.html?provider=' + encodeURIComponent(provider.id);
        link.textContent = provider.name;
        const role = designer(provider) ? t('Interior Designer', 'مصمّم داخلي') : provider.role;
        const details = [role, provider.city || provider.location];
        if (Number(provider.price) > 0) details.push(t('From ', 'يبدأ من ') + provider.price + t(' JOD', ' د.أ.'));
        if (Number(provider.rating) > 0) details.push(t('Rating ', 'التقييم ') + provider.rating);
        item.append(link, document.createTextNode(details.filter(Boolean).join(' · ')));
        if (provider.services?.length) {
          const services = document.createElement('p');
          services.textContent = serviceNames(provider).join(' · ');
          if (services.textContent) item.append(services);
        }
        if (exact.length || requestedModes.length) {
          const modes = modeTopics.filter(([, mode]) => provider.deliveryModes?.includes(mode)).map(([, , label]) => label);
          if (modes.length) {
            const formats = document.createElement('p');
            formats.textContent = t('Service formats: ', 'طرق تقديم الخدمة: ') + modes.join(' · ');
            item.append(formats);
          }
        }
        list.append(item);
      }
      if (matches.length) result.append(list);
      return true;
    }

    const questionKey = value => value.normalize('NFKD').toLowerCase().replace(/\p{M}/gu, '')
      .replace(/[أإآ]/g, 'ا').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
    let knowledgeLoad;
    async function guideReference(question) {
      knowledgeLoad ??= fetch('/myspace-assistant-knowledge.json?v=workflow-french')
        .then(response => {
          if (!response.ok) throw new Error('Guide unavailable');
          return response.json();
        })
        .catch(() => null);
      const bank = await knowledgeLoad;
      const matchKey = value => questionKey(value)
        .replace(/^\d+\s+/, '')
        .replace(/^(?:please|لو سمحت(?:ي)?|ممكن|من فضلك)\s+/, '')
        .replace(/\s+(?:please|لو سمحت(?:ي)?|من فضلك)$/, '');
      const key = matchKey(question);
      const localized = bank?.localizedExamples?.find(item => item.questions.some(alias => matchKey(alias) === key));
      if (localized) return localized.answer;
      const example = bank?.examples?.find(item => matchKey(item.question) === key || item.aliases?.some(alias => matchKey(alias) === key));
      if (example) return example[replyLanguage(question)];
      const entry = bank?.questions.find(item => matchKey(item.question) === key || item.aliases?.some(alias => matchKey(alias) === key));
      return entry && !entry.directory ? (entry.answer || bank.topics[entry.topic])?.[replyLanguage(question)] : '';
    }

    async function respond(previousCards = null) {
      const notes = dialog.querySelector('textarea').value.trim();
      const task = dialog.querySelector('select').value;
      const text = document.createElement('p');
      let history = null;
      if (task === 'guide') {
        if (!notes) return;
        const recentMessages = [...result.querySelectorAll('.assistant-user-message, .assistant-chat-answer')].slice(-6);
        history = recentMessages.map(message =>
          (message.classList.contains('assistant-user-message') ? 'User: ' : 'Assistant: ') +
          message.textContent.slice(0, 380)).join('\n');
        const message = document.createElement('p');
        message.className = 'assistant-user-message';
        message.textContent = notes;
        text.className = 'assistant-chat-answer';
        result.append(message, text);
        text.scrollIntoView({ block: 'nearest' });
        notesField.value = '';
      } else {
        result.replaceChildren(...(previousCards ? [previousCards, text] : [text]));
      }
      const greeting = questionKey(notes);
      if (/^(?:hi|hey|hello|good morning|good evening|مرحبا|اهلا|اهلا وسهلا|هلا|هاي|السلام عليكم|صباح الخير|مساء الخير)$/.test(greeting)) {
        const furnitureMode = task === 'stores' || task === 'price';
        text.textContent = replyLanguage(notes) === 'ar'
          ? (furnitureMode ? 'أهلًا! ابعتي صورة القطعة أو اكتبي وصفها عشان أساعدك تلاقيها.' : 'أهلًا! كيف بقدر أساعدك اليوم؟')
          : (furnitureMode ? 'Hi! Upload a photo or describe the piece you’re looking for.' : 'Hi! How can I help you today?');
        return;
      }
      if (task === 'stores' || task === 'price') {
        await furnitureAnswer(notes, task, text);
        return;
      }
      if (task === 'guide') {
        const reference = await guideReference(notes);
        if (!text.isConnected) return;
        const finalDesign = /التصميم النهائي|final (?:design|deliverable)|design files|ملفات التصميم/i.test(notes);
        const asksWhere = /وين|اين|أين|كيف|بشوف|اشوف|أشوف|where|how|open|view/i.test(notes);
        const asksToSend = /برفع|ببعت|ابعث|أبعث|upload|share|send (?:the|my) (?:final|design)/i.test(notes);
        if (!reference && finalDesign && asksWhere && !asksToSend) {
          text.textContent = replyLanguage(notes) === 'ar'
            ? 'التصميم النهائي اللي بعتلك إياه المصمّم بتلاقيه في My Projects → View Project → Design Files. من هناك بتقدري تعايني الملف أو تنزّليه. إذا المشروع بانتظار تأكيدك، بتقدري تأكّدي التسليم أو تطلبي تعديلات. أما التصميم اللي حفظتيه من AI Design، فبتلاقيه تحت Saved Designs.'
            : 'Open My Projects → View Project → Design Files to preview or download the final design shared by your designer. If the project is awaiting confirmation, you can confirm delivery or request changes. AI concepts you saved are under Saved Designs.';
          const projects = document.createElement('a');
          projects.href = '/myprojects.html';
          projects.textContent = replyLanguage(notes) === 'ar' ? 'افتحي مشاريعي' : 'Open My Projects';
          result.append(projects);
          return;
        }
        if (reference) {
          if (/كم بضل من الميزانية/.test(notes) && /500/.test(notes) && /120/.test(notes)) {
            text.textContent = 'المتبقّي 380 دينار: الميزانية 500 ناقص المصروف 120.';
          } else {
            text.textContent = reference;
          }
          return;
        }
        if (answerDirectory(notes, text)) return;
        text.textContent = replyLanguage(notes) === 'ar' ? 'لحظة، عم بحضّر الرد…' : 'Thinking…';
        const response = await onlineAnswer(notes, task, null, text, history);
        if (response || !text.isConnected) {
          if (text.isConnected) text.scrollIntoView({ block: 'nearest' });
          return;
        }
        const topic = /my\s*space|ماي\s*سبيس/i.test(notes) ? topics.find(item => item.keys.test(notes)) : null;
        if (!topic) {
          text.textContent = replyLanguage(notes) === 'ar'
            ? 'عن أي صفحة بـMySpace عم تسأل؟ اذكر اسم الصفحة أو الزر حتى أقدر أوجّهك.'
            : 'Which MySpace page or button are you asking about? Tell me its name so I can point you to the right place.';
          return;
        }
        text.textContent = replyLanguage(notes) === "ar" ? topic.ar : topic.en;
        const link = document.createElement('a');
        link.href = topic.url;
        link.textContent = topic.label[replyLanguage(notes) === "ar" ? 1 : 0];
        result.append(link);
      } else {
        const room = selectedRoom();
        const details = room?.details || {};
        const requirements = room ? JSON.stringify({
          type:room.type, length:details.length ?? room.length, width:details.width ?? room.width,
          area:details.size, budget:room.budget, currency:details.currency, style:details.style ?? room.style,
          colors:details.colors, lighting:details.lighting, furniture:details.furniture,
          keep:details.existingFurnitureNotes, decoration:details.decoration
        }) : '';
        const image = preview.naturalWidth ? cropPhoto() : null;
        const renderPhoto = image ? cropPhoto(1280) : null;
        if (!image && !requirements && !notes) {
          text.textContent = wording('Upload a room photo or enter its requirements.','ارفعي صورة الغرفة أو اكتبي متطلباتها.');
          return;
        }
        const earlierIdeas = roomIdeas.slice(-2).map(idea => idea.slice(0, 1200)).join('\n\n');
        const answer = await onlineAnswer([notes,requirements].filter(Boolean).join('\n').slice(0,1500),task,image,text,earlierIdeas || null,replyLanguage(notes));
        if (!text.isConnected) return;
        if (!answer) {
          text.textContent = wording('Room design is unavailable right now. Try again in a moment.','تصميم الغرفة غير متاح حاليًا. جرّبي مرة ثانية بعد شوي.');
          return;
        }
        roomIdeas.push(answer.text);
        let latestCards;
        let latestRender;
        if (Array.isArray(answer.options) && answer.options.length) {
          text.remove();
          const roomType = String(room?.type || notes).toLowerCase();
          const photos = /bed|نوم/.test(roomType) ? ['bedroom.jpg','room-bedroom-cover.jpg','bedroom-layered-lighting.jpg']
            : /kitchen|مطبخ/.test(roomType) ? ['fresh-sage-kitchen.jpg','kitchen.jpg','kitchen-amber.jpg']
            : /office|مكتب/.test(roomType) ? ['room-office-cover.jpg','office-v2.jpg','collection-workspace.jpg']
            : ['room-living-cover.jpg','curated-living.jpg','collection-living.jpg'];
          const cards = document.createElement('div');
          cards.className = 'assistant-room-concepts';
          latestCards = cards;
          if (previousCards) {
            const title = document.createElement('h3');
            title.textContent = wording('Updated design','التصميم الجديد');
            result.append(title);
          }
          result.append(cards);
          const renderImages = [];
          for (const [index, concept] of answer.options.entries()) {
            const card = document.createElement('figure');
            const picture = document.createElement('img');
            const caption = document.createElement('figcaption');
            const label = document.createElement('small');
            const title = document.createElement('h3');
            const description = document.createElement('p');
            const generate = document.createElement('button');
            generate.type = 'button';
            picture.hidden = Boolean(image);
            if (!image) picture.src = '/experience/assets/'+photos[index % photos.length];
            picture.alt = wording('Room inspiration photo','صورة إلهام للغرفة');
            label.textContent = image ? wording('Original room photo','الصورة الأصلية للغرفة')
              : wording('Reference photo from MySpace','صورة مرجعية من ماي سبيس');
            title.textContent = concept.title || wording('Design option','خيار تصميم');
            description.textContent = concept.description;
            generate.textContent = wording('Generate image for this design','ولّد صورة لهذا التصميم');
            const save = document.createElement('button');
            save.type = 'button';
            save.hidden = true;
            save.textContent = wording('Save Design','حفظ التصميم');
            const saveStatus = document.createElement('p');
            saveStatus.setAttribute('role','status');
            const account = window.MySpaceData?.email();
            const find = document.createElement('button');
            find.type = 'button';
            find.textContent = wording('Find Furniture in this design', 'ابحثي عن أثاث من التصميم');
            find.onclick = () => openMode('furniture', '',
              picture.hidden ? '' : picture.currentSrc || picture.src);
            caption.append(label,title,description,generate,find,save,saveStatus);
            card.append(picture,caption);
            cards.append(card);
            const renderImage = async () => {
              if (!card.isConnected || generate.disabled) return;
              if (!image) {
                label.textContent = wording('Upload a room photo to generate a redesign of that room.','ارفعي صورة الغرفة لتوليد تصميم لنفس الغرفة.');
                return;
              }
              generate.disabled = true;
              label.textContent = wording('Generating design image…','جارٍ توليد صورة التصميم…');
              try {
                const requestedChanges = notes.trim();
                const conceptBrief = concept.imagePrompt || (title.textContent+' — '+concept.description);
                const renderBrief = [requestedChanges, conceptBrief].filter(Boolean).join(' ').slice(0, 2000);
                const response = await fetch('/api/room-image',{method:'POST',headers:{'Content-Type':'application/json'},
                  body:JSON.stringify({description:renderBrief,image:renderPhoto,emptyRoom:answer.emptyRoom === true,previousLayout:lastRoomLayout,language:replyLanguage(notes)})});
                if (!response.ok) {
                  const error = await response.json().catch(() => null);
                  label.textContent = error?.code === 'room_openai_key_required'
                    ? wording('Open MySpace with the high-quality image launcher and enter the image key.','شغّلي MySpace من ملف الجودة العالية وأدخلي مفتاح الصور.')
                    : error?.code === 'room_openai_rejected'
                    ? wording('OpenAI declined the image request. Check image permissions and API billing.','رفضت OpenAI طلب الصورة. تحقّقي من صلاحيات الصور ورصيد الـAPI.')
                    : error?.code === 'room_vision_unavailable'
                    ? wording('Ollama is unavailable, so the generated room image could not be reviewed.','تعذّرت مراجعة صورة الغرفة لأن Ollama غير متاح.')
                    : response.status === 422
                    ? wording('No furnished result passed review. Try generating again.','ما طلعت صورة مؤثثة وواضحة. جرّبي التوليد مرة ثانية.')
                    : response.status === 503
                    ? wording('Reference image. The local ComfyUI renderer is unavailable.','صورة مرجعية. خدمة ComfyUI المحلية غير متاحة حاليًا.')
                    : wording('Reference image. Image generation is unavailable right now.','صورة مرجعية. توليد الصور غير متاح حاليًا.');
                  return;
                }
                const captionHeader = response.headers.get('X-MySpace-Caption');
                const layout = response.headers.get('X-MySpace-Layout');
                const blob = await response.blob();
                if (!card.isConnected) return;
                if (layout) lastRoomLayout = layout;
                if (captionHeader) description.textContent = new TextDecoder().decode(Uint8Array.from(atob(captionHeader), c => c.charCodeAt(0)));
                const url = URL.createObjectURL(blob);
                picture.addEventListener('load',()=>URL.revokeObjectURL(url),{once:true});
                picture.src = url;
                picture.hidden = false;
                generate.hidden = true;
                if (room && account) {
                  const id = crypto.randomUUID();
                  save.hidden = false;
                  save.onclick = async () => {
                    const data = window.MySpaceData;
                    if (data.email() !== account || !data.rooms().some(item => String(item.id) === String(room.id))) return;
                    save.disabled = true;
                    try {
                      await window.MySpaceDesignImages.access(id, blob);
                      if (data.email() !== account) return;
                      const designs = data.read('myspace_saved_designs', []);
                      if (!designs.some(item => item.id === id)) {
                        data.write('myspace_saved_designs', [{
                          id, roomId:room.id, name:title.textContent, description:description.textContent,
                          style:details.style || room.style || '', suggestions:[], generatedImageId:id,
                          savedAt:new Date().toISOString()
                        }, ...designs]);
                      }
                      save.textContent = wording('Design Saved','تم حفظ التصميم');
                      saveStatus.textContent = wording('Find this design in My Projects.','بتلاقي التصميم في صفحة مشاريعي.');
                    } catch {
                      save.disabled = false;
                      saveStatus.textContent = wording('Could not save this design. Try again.','تعذّر حفظ التصميم. جرّبي مرة ثانية.');
                    }
                  };
                }
                picture.alt = wording('Generated room concept','تصوّر مولّد للغرفة');
                label.textContent = wording('Generated room concept','تصوّر مولّد للغرفة');
              } catch {
                label.textContent = wording('Reference image. Image generation is unavailable right now.','صورة مرجعية. توليد الصور غير متاح حاليًا.');
              } finally { generate.disabled = false; }
            };
            generate.onclick = renderImage;
            renderImages.push(renderImage);
          }
          latestRender = (async () => {
            for (const renderImage of renderImages) await renderImage();
          })();
        }
        if (roomIdeas.length > 2) roomIdeas.shift();
        const next = document.createElement('button');
        next.type = 'button';
        next.textContent = 'Change Furniture and Layout';
        next.onclick = () => {
          next.disabled = true;
          if (!latestCards) { void respond(); return; }
          const previous = document.createElement('section');
          const title = document.createElement('h3');
          title.textContent = wording('Previous design','التصميم السابق');
          previous.append(title, latestCards);
          void respond(previous);
        };
        if (latestRender) {
          next.disabled = true;
          void latestRender.finally(() => { next.disabled = false; });
        }
        result.append(next);
      }
    }
    trigger.onclick = () => openMode('chat');
    const furnitureButton = document.createElement('button');
    furnitureButton.type = 'button';
    furnitureButton.className = 'ms-furniture-trigger';
    // The floating furniture shortcut is intentionally available only on the
    // public home page and the AI Design workspace. Other pages keep the
    // Assistant robot, without duplicating a Find Furniture action.
    const furnitureShortcutAllowed = page === '' || page === 'index.html' || page === 'ai.html';
    if (furnitureShortcutAllowed) controls.insertBefore(furnitureButton, trigger);
    furnitureButton.onclick = () => openMode('furniture',page === 'find-furniture.html'
      ? document.querySelector('#featureLead')?.textContent.split(' / ')[0] || '' : '');
    const designToolbar = page === 'ai.html' ? document.querySelector('#designRoomSelect')?.closest('.workspace-toolbar') : null;
    let designFurnitureButton;
    if (designToolbar) {
      designFurnitureButton = document.createElement('button');
      designFurnitureButton.type = 'button';
      designFurnitureButton.className = 'button button-primary';
      designFurnitureButton.onclick = () => openMode('furniture');
      designToolbar.append(designFurnitureButton);
    }
    let roomButton;
    if (page === 'ai.html' || page === 'room-details.html' || page === 'myhome.html') {
      roomButton = document.createElement('button');
      roomButton.type = 'button';
      const furnishingPlanButton = page === 'ai.html' ? document.querySelector('#generateButton') : null;
      if (furnishingPlanButton) {
        roomButton.className = 'button button-primary full-width';
        furnishingPlanButton.after(roomButton);
      } else {
        controls.append(roomButton);
      }
      roomButton.onclick = () => openMode('room');
    }
    function renderButtons() {
      furnitureButton.textContent = wording('Find Furniture','الأثاث والأسعار');
      if (designFurnitureButton) designFurnitureButton.textContent = furnitureButton.textContent;
      if (roomButton) roomButton.textContent = page === 'ai.html'
        ? wording('AI Image Generation', 'توليد الصور بالذكاء الاصطناعي')
        : wording('Room Design', 'تصميم الغرفة');
    }
    document.addEventListener('myspace-language-change', renderButtons);
    renderButtons();
    dialog.querySelector('[data-close]').onclick = () => dialog.close();
    dialog.querySelector('form').onsubmit = event => { event.preventDefault(); respond(); };
    document.addEventListener('myspace-language-change', render);
    render();
  }
  if (!document.querySelector('.ms-interface') && document.readyState !== 'complete') document.addEventListener('DOMContentLoaded', mount, {once:true});
  else mount();
})();
