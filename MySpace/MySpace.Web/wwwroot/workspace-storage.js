/* Keep the original synchronous data API and durably sync its workspace records to SQL. */
(() => {
  'use strict';

  const endpoint = '/api/workspace';
  const header = { 'X-MySpace-Workspace': '1' };
  const pendingPrefix = 'myspace_sql_pending:';
  const storage = window.localStorage;
  const read = Storage.prototype.getItem.bind(storage);
  const write = Storage.prototype.setItem;
  const remove = Storage.prototype.removeItem;
  const known = new Set([
    'myspace_rooms', 'myspace_room_ownership_migrated', 'myspace_room_projects', 'myspace_saved_designs',
    'myspace_service_requests', 'myspace_projects', 'myspace_project_test_payments',
    'myspace_provider_tools_v1', 'myspace_billing_v1', 'myspace_professional_profiles',
    'myspace_messages', 'myspace_notifications', 'myspace_reviews', 'myspace_complaints',
    'myspace_content', 'myspace_newsletter', 'mySpaceFurniturePosts', 'mySpaceFurnitureRequests'
  ]);
  const tracked = key => key.length <= 400 && (known.has(key) ||
    key.startsWith('myspace_expenses:') || key.startsWith('myspace_home_budget:') ||
    key.startsWith('myspace_project_notes_'));
  const keys = () => Array.from({ length: storage.length }, (_, index) => storage.key(index)).filter(Boolean);
  const overflow = new Map();
  let ready = false;
  let running = false;
  let timer;
  let retry = 2000;

  function status(state) {
    document.documentElement.dataset.workspaceStorage = state;
    window.dispatchEvent(new CustomEvent('myspace:workspace-storage', { detail: state }));
  }

  function queue(key) {
    const revision = crypto.randomUUID();
    try {
      write.call(storage, pendingPrefix + key, revision);
      overflow.delete(key);
    } catch {
      overflow.set(key, revision);
    }
    if (document.documentElement.dataset.workspaceStorage !== 'pending') status('pending');
  }

  function hydrate(records) {
    for (const [key, value] of Object.entries(records)) {
      if (!tracked(key) || pendingRevision(key) || (value !== null && typeof value !== 'string')) continue;
      if (value === null) remove.call(storage, key);
      else write.call(storage, key, value);
    }
    for (const key of keys()) {
      if (tracked(key) && !Object.hasOwn(records, key) && !pendingRevision(key)) queue(key);
    }
    ready = true;
  }

  function pendingRevision(key) {
    return overflow.get(key) ?? read(pendingPrefix + key);
  }

  function unsent() {
    return new Set([...keys().filter(key => key.startsWith(pendingPrefix))
      .map(key => key.slice(pendingPrefix.length)).filter(tracked), ...overflow.keys()]);
  }

  // Existing page scripts render synchronously from localStorage, so hydrate before they run.
  try {
    const request = new XMLHttpRequest();
    request.open('GET', endpoint, false);
    request.setRequestHeader('X-MySpace-Workspace', '1');
    request.send();
    if (request.status === 200) hydrate(JSON.parse(request.responseText));
  } catch {
    // The existing cache is usable while the SQL server is temporarily unavailable.
  }

  Storage.prototype.setItem = function (key, value) {
    write.call(this, key, value);
    if (this === storage && tracked(String(key))) {
      queue(String(key));
      schedule(80);
    }
  };

  Storage.prototype.removeItem = function (key) {
    remove.call(this, key);
    if (this === storage && tracked(String(key))) {
      queue(String(key));
      schedule(80);
    }
  };

  function schedule(delay) {
    clearTimeout(timer);
    timer = setTimeout(flush, delay);
  }

  async function send() {
    if (!ready) {
      const response = await fetch(endpoint, { headers: header, cache: 'no-store' });
      if (!response.ok) throw new Error('Workspace database unavailable');
      hydrate(await response.json());
    }
    for (const key of unsent()) {
      const revision = pendingRevision(key);
      if (!revision) continue;
      const response = await fetch(endpoint, {
        method: 'PUT',
        headers: { ...header, 'Content-Type': 'application/json' },
        body: JSON.stringify({ key, value: read(key) })
      });
      if (response.status === 403) ready = false;
      if (!response.ok) throw new Error('Workspace change not saved');
      if (pendingRevision(key) === revision) {
        remove.call(storage, pendingPrefix + key);
        overflow.delete(key);
      }
    }
  }

  async function flush() {
    if (running) return;
    running = true;
    try {
      if (navigator.locks) await navigator.locks.request('myspace-workspace-sync', send);
      else await send();
      status(unsent().size ? 'pending' : 'saved');
      retry = 2000;
      if (unsent().size) schedule(80);
    } catch {
      status('pending');
      schedule(retry);
      retry = Math.min(retry * 2, 30000);
    } finally {
      running = false;
    }
  }

  window.MySpaceWorkspaceReset = async function () {
    if (!navigator.locks) throw new Error('Open this page in Chrome or Edge to start a clean workspace.');
    await navigator.locks.request('myspace-workspace-sync', async () => {
      const response = await fetch(endpoint + '/fresh', { method: 'POST', headers: header });
      if (!response.ok) throw new Error('Could not start a clean workspace. Restart MySpace from Visual Studio and try again.');
      clearTimeout(timer);
      overflow.clear();
      const sessionKeys = ['loggedInUser','currentUser','mySpaceCurrentUser','user','loggedInEmail'];
      for (const key of keys()) {
        if (/^myspace[_-]/i.test(key) || /^mySpaceFurniture/.test(key) || sessionKeys.includes(key)) remove.call(storage,key);
      }
      write.call(storage,'myspace_clean_workspace',crypto.randomUUID());
      sessionStorage.removeItem('myspace_tab_session');
    });
  };

  window.addEventListener('online', () => schedule(0));
  window.addEventListener('storage', event => {
    if (event.storageArea === storage && event.key?.startsWith(pendingPrefix) && event.newValue) schedule(80);
  });
  if (!ready || unsent().size) schedule(80);
  else status('saved');
})();
