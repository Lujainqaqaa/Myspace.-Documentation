(() => {
  const data = window.MySpaceData;
  const flow = window.MySpaceFlows;
  const id = new URLSearchParams(location.search).get('provider');
  const current = data.read('myspace_selected_provider', null);
  const provider = data.providers.find(p => String(p.id) === String(id || current?.id));
  const lead = document.getElementById('featureLead');
  const grid = document.getElementById('featureResults');
  if (!provider) { lead.textContent = 'Choose an available professional from Designers & Services first.'; return; }
  const formats = flow.formats(provider);
  lead.textContent = formats.length ? 'Choose how to work with ' + provider.name + '.' : 'This professional has no service formats available.';
  document.getElementById('featureBack').href = flow.url('profile.html', {provider:provider.id});
  document.getElementById('featureBack').textContent = 'Back to professional profile';
  for (const mode of formats) {
    const option = flow.modes[mode];
    const card = flow.node('article', '', 'ms-card');
    card.append(flow.node('h2',option.label), flow.node('p',option.description),
      flow.link('Choose ' + option.label, flow.url('service-request.html', {provider:provider.id, mode})));
    grid.append(card);
  }
})();
