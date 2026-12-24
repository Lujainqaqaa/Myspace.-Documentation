(() => {
  const modes = {
    remote: {label:'Remote design', description:'Share room photos and measurements in Messages. Review the design and recommendations online.'},
    visit: {label:'On-site visit', description:'Propose a date and neighborhood. The designer confirms a time for a visit and takes measurements in person.'},
    supervision: {label:'Design & implementation supervision', description:'Request a design and agree on the work the designer will oversee, such as furnishing or coordinating trades.'}
  };
  const formats = provider => (provider.deliveryModes ?? (provider.professionalProfile ? ['remote'] : provider.role === 'Interior Designer' ? Object.keys(modes) : ['remote'])).map(mode => mode === 'onsite' ? 'visit' : mode).filter(mode => Object.hasOwn(modes, mode));
  const url = (page, params) => page + '?' + new URLSearchParams(params);
  function node(tag, text, className) {
    const element = document.createElement(tag);
    if (text) element.textContent = text;
    if (className) element.className = className;
    return element;
  }
  function link(label, href, className = 'ms-btn') {
    const anchor = node('a', label, className);
    anchor.href = href;
    return anchor;
  }
  window.MySpaceFlows = {modes, formats, url, node, link};
})();
