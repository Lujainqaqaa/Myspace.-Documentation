(() => {
  const local = (english, arabic) => document.documentElement.lang === 'ar' ? arabic : english;
  const panel = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3"/><path d="M9 4v16"/></svg>';
  const narrow = matchMedia('(max-width: 980px)');

  function connectRail(shell, rail, key) {
    const nav = rail.querySelector('nav');
    if (!nav || rail.querySelector('.ice-rail-switch')) return;
    const button = document.createElement('button');
    button.className = 'ice-rail-switch';
    button.type = 'button';
    button.innerHTML = panel;
    nav.id ||= 'ice-workspace-rail';
    button.setAttribute('aria-controls', nav.id);
    rail.prepend(button);
    shell.classList.add('ice-rail-ready');
    for (const link of nav.querySelectorAll('a')) {
      for (const node of [...link.childNodes]) {
        if (node.nodeType !== Node.TEXT_NODE || !node.textContent.trim()) continue;
        const label = document.createElement('span');
        label.className = 'ice-rail-text';
        node.replaceWith(label);
        label.append(node);
      }
    }
    let saved;
    try { saved = localStorage.getItem(key); } catch {}
    function render() {
      const folded = saved ? saved === 'folded' : narrow.matches;
      shell.classList.toggle('ice-rail-folded', folded);
      button.setAttribute('aria-expanded', String(!folded));
      button.title = folded ? local('Expand sidebar', 'توسيع القائمة الجانبية') : local('Collapse sidebar', 'طي القائمة الجانبية');
      button.setAttribute('aria-label', button.title);
    }
    button.onclick = () => {
      saved = shell.classList.contains('ice-rail-folded') ? 'open' : 'folded';
      try { localStorage.setItem(key, saved); } catch {}
      render();
    };
    narrow.addEventListener('change', render);
    document.addEventListener('myspace-language-change', render);
    render();
  }

  function mountRails() {
    const rail = document.querySelector('.admin-shell > .sidebar');
    if (rail) {
      const shell = rail.parentElement;
      const toolbar = rail.querySelector('.admin-utility');
      if (toolbar) rail.after(toolbar);
      connectRail(shell, rail, document.body.hasAttribute('data-professional-role') ? 'myspace-ice-professional' : 'myspace-ice-admin');
    }
    const account = window.MySpaceData?.read('myspace_current_user', null);
    const main = document.querySelector('main');
    const navigation = document.getElementById('workspaceNavigation');
    const header = navigation?.closest('header');
    const actions = header?.querySelector('.nav-actions');
    const designer = ['Interior Designer', 'Designer'].includes(account?.role);
    const professional = window.MySpaceData?.isProfessional(account);
    if ((!professional && account?.role !== 'Homeowner') || !main || !actions || main.closest('.ice-owner-shell')) return;

    const shell = document.createElement('div');
    shell.className = 'ice-owner-shell';
    const aside = document.createElement('aside');
    aside.className = 'ice-owner-rail';
    const brand = document.createElement('a');
    brand.className = 'ice-owner-brand';
    brand.href = professional ? '/professional-dashboard.html' : '/myhome.html';
    brand.setAttribute('aria-label', 'MySpace');
    brand.innerHTML = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2C6.5 2 3 7 3 12c0 2.8 1.2 5.3 3.1 7 .8-3.5 3.5-6.5 7.4-7.5C10.6 13 9 15 9 17.5c0 3 2 5.3 4.8 5.5C17.5 23.1 21 18.5 21 13c0-6-4-11-9-11Z"/></svg><span class="ice-rail-text">MySpace</span>';
    const nav = document.createElement('nav');
    nav.className = 'side-nav';
    nav.setAttribute('aria-label', designer ? local('Designer navigation', 'تنقّل المصمّم') : professional ? local('Provider navigation', 'تنقّل مقدّم الخدمة') : local('Homeowner navigation', 'تنقّل صاحب البيت'));
    nav.append(...navigation.querySelectorAll('a[href]'));
    const support = document.createElement('a');
    support.href = 'index.html#support';
    support.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3.5"/><path d="m6 6 3.5 3.5m5 5L18 18M6 18l3.5-3.5m5-5L18 6"/></svg>';
    support.append(local('Support', 'الدعم'));
    nav.append(support);
    const logout = document.createElement('button');
    logout.type = 'button';
    logout.className = 'ice-owner-logout';
    logout.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M11 4H5v16h6m3-12 4 4-4 4m-5-4h9"/></svg><span class="ice-rail-text"></span>';
    const syncLogoutLabel = () => { logout.lastElementChild.textContent = local('Logout', 'تسجيل الخروج'); };
    syncLogoutLabel();
    document.addEventListener('myspace-language-change', syncLogoutLabel);
    logout.addEventListener('click', () => window.MySpaceData.signOut());
    aside.append(brand, nav, logout);
    main.before(shell);
    const toolbar = document.createElement('div');
    toolbar.className = 'ice-owner-toolbar';
    toolbar.append(actions);
    const accountLink = actions.querySelector('.workspace-account');
    const exit = actions.querySelector('#workspaceLogout');
    const label = document.createElement('span');
    const role = document.createElement('small');
    label.className = 'ice-owner-identity';
    label.append(accountLink.textContent, role);
    const photo = document.createElement('img');
    photo.src = '/experience/assets/curated-living.jpg';
    photo.alt = '';
    accountLink.replaceChildren(photo, label);
    actions.prepend(accountLink);
    exit.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 20H4V9a5 5 0 0 1 10 0v11m-4-7h11m-4-4 4 4-4 4"/></svg>';
    const syncToolbar = () => {
      role.textContent = designer ? local('Interior Designer', 'مصمّم داخلي') : professional ? local('Service Provider', 'مقدّم خدمة') : local('Homeowner', 'صاحب البيت');
      exit.title = local('Logout', 'تسجيل الخروج');
      exit.setAttribute('aria-label', exit.title);
    };
    syncToolbar();
    document.addEventListener('myspace-language-change', syncToolbar);
    header.hidden = true;
    header.classList.add('ice-owner-previous-header');
    shell.append(aside, toolbar, main);
    connectRail(shell, aside, designer ? 'myspace-ice-designer' : professional ? 'myspace-ice-provider' : 'myspace-ice-homeowner');
  }

  function mountHero() {
    const hero = document.querySelector('.studio-home .studio-hero');
    const wrap = hero?.querySelector('.wrap');
    if (!wrap || wrap.querySelector('.ice-light-switch')) return;
    const controls = document.createElement('div');
    controls.className = 'ice-light-switch';
    controls.setAttribute('role', 'group');
    controls.innerHTML = '<button type="button" data-light="day"></button><button type="button" data-light="evening"></button>';
    const furniture = document.createElement('details');
    furniture.className = 'ice-furniture';
    furniture.innerHTML = '<summary><span aria-hidden="true">●</span></summary><div class="ice-furniture-card">' +
      '<img src="/experience/assets/pearl-chair.png" alt=""><div><strong></strong><a href="/find-furniture.html"></a></div></div>';
    const [day, evening] = controls.children;
    const setLighting = mode => {
      hero.dataset.light = mode;
      day.setAttribute('aria-pressed', String(mode === 'day'));
      evening.setAttribute('aria-pressed', String(mode === 'evening'));
    };
    const labels = () => {
      controls.setAttribute('aria-label', local('Room lighting', 'إضاءة الغرفة'));
      day.textContent = local('☀ Day', '☀ نهار');
      evening.textContent = local('☾ Evening', '☾ مساء');
      furniture.querySelector('summary').setAttribute('aria-label', local('Explore lounge chair', 'استكشاف كرسي الاسترخاء'));
      furniture.querySelector('strong').textContent = local('Arc Lounge Chair', 'كرسي آرك للاسترخاء');
      furniture.querySelector('a').textContent = local('Find similar furniture', 'ابحث عن أثاث مشابه');
    };
    labels();
    day.onclick = () => setLighting('day');
    evening.onclick = () => setLighting('evening');
    setLighting('day');
    let primaryActions = wrap.querySelector('.hero-primary-actions');
    if (!primaryActions) {
      primaryActions = document.createElement('div');
      primaryActions.className = 'hero-primary-actions';
      const primaryLink = wrap.querySelector('.row .btn:not(.outline)');
      if (primaryLink) {
        primaryLink.before(primaryActions);
        primaryActions.append(primaryLink);
      } else {
        wrap.append(primaryActions);
      }
    }
    primaryActions.append(controls);
    hero.append(furniture);
  }

  document.addEventListener('DOMContentLoaded', () => {
    if (document.body.classList.contains('site-experience')) {
      const main = document.querySelector('#main');
      if (!main) return;
      mountHero();
      new MutationObserver(mountHero).observe(main, {childList:true});
      document.addEventListener('myspace-language-change', () => {
        document.querySelector('.ice-light-switch')?.remove();
        document.querySelector('.ice-furniture')?.remove();
        mountHero();
      });
      return;
    }
    document.body.classList.add('ice-workspace');
    const form = document.querySelector('.walnut-auth .form-content');
    if (form) {
      const brand = document.createElement('span');
      brand.className = 'ice-brand';
      brand.textContent = 'MySpace';
      form.prepend(brand);
    }
    mountRails();
    window.addEventListener('load', mountRails, {once:true});
  });
})();
