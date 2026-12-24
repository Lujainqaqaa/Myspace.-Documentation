/* MySpace service request workflow: homeowner -> provider -> project. */
(() => {
  const data = window.MySpaceData;
  const params = new URLSearchParams(location.search);
  const providerId = params.get('provider');
  const previousProvider = data.read("myspace_selected_provider", null);
  const provider = data.providers.find(p => String(p.id) === String(providerId || previousProvider?.id));
  const user = data.read('myspace_current_user', null) || data.currentUser() || {};
  const rooms = data.rooms();
  const $ = id => document.getElementById(id);
  const providerInput = $('provider');
  const serviceSelect = $('serviceSelect');
  const roomSelect = $('room');
  const info = $('providerInfo');
  const form = $('serviceForm');
  const msg = $('formMessage');

  const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, c => ({
    '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
  }[c]));

  const show = (type, html) => { msg.hidden = false; msg.className = 'ms-alert ' + type; msg.innerHTML = html; };
  const submitBtn = form.querySelector('button[type="submit"]');
  const dateInput = $('preferredDate');

  if (!provider) {
    info.textContent = 'No professional was selected. Return to Designers & Services and choose a professional.';
    submitBtn.disabled = true;
    show('error', 'Select a professional before sending a service request. <a href="desinger.html">Browse designers</a>');
    return;
  }

  const flow = window.MySpaceFlows;
  const deliverySelect = $("deliveryMode");
  const formats = flow.formats(provider);
  const initialMode = params.get("mode");
  for (const mode of formats) deliverySelect.add(new Option(flow.modes[mode].label, mode));
  if (formats.includes(initialMode)) deliverySelect.value = initialMode;

  const visitArea = $("visitArea");
  const descriptionInput = $("description");
  const notesInput = $("notes");
  const descriptionHint = descriptionInput.placeholder;
  const notesHint = notesInput.placeholder;

  function updateFormat() {
    const mode = deliverySelect.value;
    const requiresVisit = mode === "visit";
    $("visitAreaField").hidden = mode === "remote";
    visitArea.required = requiresVisit;
    dateInput.required = requiresVisit;
    descriptionInput.placeholder = requiresVisit
      ? "What should the designer assess or measure during the visit?"
      : mode === "supervision" ? "Describe the design and the implementation you want supervised." : descriptionHint;
    notesInput.placeholder = mode === "remote" ? "Share room measurements here and send photos through Messages." : notesHint;
  }

  deliverySelect.addEventListener("change", updateFormat);
  updateFormat();

  // Past dates cannot be chosen.
  const now = new Date(); now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
  dateInput.min = now.toISOString().slice(0, 10);

  data.write('myspace_selected_provider', provider);
  providerInput.value = `${provider.name} — ${provider.role}`;
  providerInput.readOnly = true;
  info.textContent = `${provider.name} · ${provider.role} · ${provider.city} · Starting at JD ${provider.price}/hr`;

  const services = Array.isArray(provider.services) && provider.services.length ? provider.services : [provider.role];
  serviceSelect.innerHTML = '<option value="">Choose a service</option>' +
    services.map(s => `<option value="${escapeHTML(s)}">${escapeHTML(s)}</option>`).join('');

  if (rooms.length) {
    roomSelect.innerHTML = '<option value="">Choose a room</option>' +
      rooms.map(room => `<option value="${escapeHTML(room.id)}">${escapeHTML(room.name || 'Room')}</option>`).join('') +
      '<option value="Other">Other</option>';
  }

  form.addEventListener('submit', event => {
    if(provider.email&&!window.MySpaceSubscriptions.eligible(provider.email)){event.preventDefault();show('error','This provider is not currently accepting new requests. Choose another professional.');return;}
    event.preventDefault();
    if (!user.email) { show('error', 'Please <a href="login.html">log in</a> to send a service request.'); return; }
    const mode = deliverySelect.value;
    if (!formats.includes(mode)) { show('error', 'Please choose a service format.'); return; }
    if (mode === "visit" && !visitArea.value.trim()) { show("error","Enter the city and neighborhood for the visit."); return; }
    if (!serviceSelect.value) { show('error', 'Please choose the service you need.'); return; }
    if (dateInput.value && dateInput.value < dateInput.min) { show('error', 'Please choose today or a future date.'); return; }
    const description = $('description').value.trim();
    const budget = $('budget').valueAsNumber;
    if (!description) { show('error', 'Describe what you need before sending the request.'); $('description').focus(); return; }
    if ($('budget').validity.badInput || ($('budget').value && (!Number.isFinite(budget) || budget < 0))) {
      show('error', 'Enter a valid non-negative budget.'); $('budget').focus(); return;
    }
    const selectedRoom = rooms.find(r => String(r.id) === String(roomSelect.value));
    const requestId = 'SR-' + Date.now();
    const customerName = user.name || user.fullName || user.username || 'Homeowner';
    const customerEmail = String(user.email || '').toLowerCase();
    const providerEmail = provider.email || `provider-${provider.id}@myspace.demo`;

    const request = {
      id: requestId,
      customer: customerName,
      customerEmail,
      providerId: provider.id,
      provider: provider.name,
      providerRole: provider.role,
      providerEmail,
      service: serviceSelect.value,
      deliveryMode: mode,
      visitArea: mode !== "remote" ? $("visitArea").value.trim() : "",
      roomId: selectedRoom ? selectedRoom.id : null,
      room: selectedRoom ? selectedRoom.name : (roomSelect.value || 'Not specified'),
      date: $('preferredDate').value || '',
      budget: $('budget').value ? budget : 0,
      description,
      notes: $('notes').value.trim(),
      status: 'Pending',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    const requests = data.requests();
    requests.unshift(request);
    data.write('myspace_service_requests', requests);

    const notification={type:'service_request',requestId,title:'New service request',message:`${customerName} requested ${request.service} for ${request.room}.`};
    data.notify({...notification,recipientRole:'professional',providerId:provider.id,providerEmail});
    data.notify({...notification,recipientRole:'admin'});

    // Keep the selected room linked to this request, without changing its budget/progress.
    if (selectedRoom) {
      selectedRoom.pendingServiceRequestId = requestId;
      selectedRoom.requestedDesignerId = provider.id;
      selectedRoom.requestedDesigner = provider.name;
      data.saveRooms(rooms);
    }

    submitBtn.disabled = true;
    show('success', `Your request was sent to <b>${escapeHTML(provider.name)}</b> and is now <b>Pending</b>. Opening <a href="my-requests.html?new=${encodeURIComponent(requestId)}">My Requests</a>…`);
    setTimeout(() => { location.href = 'my-requests.html?new=' + encodeURIComponent(requestId); }, 1400);
  });
})();
