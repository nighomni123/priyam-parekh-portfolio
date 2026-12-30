// My Projects: hybrid Windows-XP Explorer.
// Home shows a Featured row (1-click access) + Brand folders.
// Inside a Brand folder: single-item projects open directly; multi-item projects open as a Project folder
// with a brief card and sections (e.g. Prehype / Coverage / Aftermovie).
import {
  h, setupRoot, menubar, toolbar, statusbar, sideBox, addressbar, msgbox, popupMenu, iconSVG,
  thumbEl, detectType, visibleProjects, openProject, plural,
} from './projects.kit.js';

const TYPE_LABEL = { page: 'Web page', video: 'Video', image: 'Post / Picture', folder: 'Folder' };
const TYPE_ICON = { page: 'web', video: 'video', image: 'image', folder: 'folder' };
const OPENS_IN = {
  page: 'Opens in Priyam Explorer',
  video: 'Opens in Media Player',
  image: 'Opens in Media Player',
  folder: 'Double-click to open folder',
};

const brandOf = (p) => p.brand || p.category || 'Other';
const projectOf = (p) => p.project || p.title || 'Untitled';
const sameLoc = (a, b) => (a.brand || null) === (b.brand || null) && (a.project || null) === (b.project || null);

export default {
  id: 'projects',
  title: 'My Projects',
  icon: 'projects',
  size: [820, 560],
  minSize: [420, 320],
  single: true,
  resizable: true,
  mount(root, ctx) {
    const bag = setupRoot(root);
    let all = [];                             // visible items from site.json
    let loc = { brand: null, project: null }; // navigation state
    let view = 'tiles';                       // tiles | list
    let query = '';
    let selKey = null;                        // selected entry key
    let entries = [];                         // currently displayed selectable entries
    let loaded = false;
    const back = []; const fwd = [];

    // ---------------------------------------------------------------- chrome
    const menus = menubar([
      { label: '&File', items: [
        { label: '&Open', shortcut: 'Enter', disabled: () => !sel(), action: () => openSel() },
        { sep: true },
        { label: '&Close', action: () => ctx.close() },
      ] },
      { label: '&Edit', items: [
        { label: '&Find a Project...', shortcut: 'Ctrl+F', action: () => toggleSearch(true) },
      ] },
      { label: '&View', items: [
        { label: 'T&iles', checked: () => view === 'tiles', action: () => setView('tiles') },
        { label: '&List', checked: () => view === 'list', action: () => setView('list') },
        { sep: true },
        { label: '&Back', shortcut: 'Alt+Left', disabled: () => !back.length, action: () => goBack() },
        { label: '&Forward', shortcut: 'Alt+Right', disabled: () => !fwd.length, action: () => goFwd() },
        { label: '&Up One Level', shortcut: 'Backspace', disabled: () => !loc.brand && !loc.project, action: () => goUp() },
        { sep: true },
        { label: '&Refresh', shortcut: 'F5', action: () => render() },
      ] },
      { label: 'F&avorites', items: [
        { label: 'My Resume', action: () => ctx.openApp('resume') },
        { label: 'Contact Me', action: () => ctx.openApp('contact') },
        { sep: true },
        ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => ({ dynamic: i })),
      ].map((it) => (it.dynamic !== undefined ? {
        get label() { const f = featuredItems()[it.dynamic]; return f ? f.title : ''; },
        hidden: () => !featuredItems()[it.dynamic],
        action: () => { const f = featuredItems()[it.dynamic]; if (f) openProject(ctx, f); },
      } : it)) },
      { label: '&Tools', items: [
        { label: '&Folder Options...', action: () => msgbox(root, { title: 'Folder Options', icon: 'info32', text: 'Featured highlights sit right at the top. Brands and multi-part campaigns open as folders so nothing gets buried.' }) },
      ] },
      { label: '&Help', items: [
        { label: '&About My Projects', action: () => msgbox(root, { title: 'About My Projects', icon: 'info32', text: 'Double-click a Featured highlight to watch immediately, or open a Brand folder to explore full campaigns.\n\nVideos and Instagram posts open in Media Player with an achievements Post-it note beside them.' }) },
      ] },
    ]);
    const tools = toolbar([
      { id: 'back', icon: 'back', label: 'Back', action: () => goBack(), arrow: true },
      { id: 'fwd', icon: 'forward', title: 'Forward', action: () => goFwd(), arrow: true },
      { id: 'up', icon: 'up', title: 'Up', action: () => goUp() },
      '|',
      { id: 'search', icon: 'search', label: 'Search', action: () => toggleSearch() },
      '|',
      { id: 'views', icon: 'views', title: 'Views', arrow: true, action: () => popupMenu(root, tools.btns.views, [
        { label: 'Tiles', checked: view === 'tiles', action: () => setView('tiles') },
        { label: 'List', checked: view === 'list', action: () => setView('list') },
      ]) },
    ]);
    const addr = addressbar({ icon: 'folder', value: 'My Projects', onGo: () => render() });

    const searchInput = h('input', { class: 'xp-input pj-search-input', type: 'search', placeholder: 'Search brand, project, section, role or year', 'aria-label': 'Search projects', spellcheck: 'false' });
    const searchClear = h('button', { class: 'xp-btn pj-search-clear', type: 'button', text: 'Clear' });
    const searchRow = h('div', { class: 'pj-search', hidden: true },
      h('span', { html: iconSVG('search', 16) }), h('label', { text: 'Search projects:' }), searchInput, searchClear);

    const boxTasks = sideBox({ title: 'Project Tasks', items: [] });
    const boxPlaces = sideBox({ title: 'Other Places', items: [
      { icon: 'doc', label: 'My Resume', action: () => ctx.openApp('resume') },
      { icon: 'mail', label: 'Contact Me', action: () => ctx.openApp('contact') },
      { icon: 'person', label: 'About Me', action: () => ctx.openApp('about') },
    ] });
    const boxDetails = sideBox({ title: 'Details', body: h('div') });
    const side = h('aside', { class: 'kx-sidepane', 'aria-label': 'Tasks and details' }, boxTasks, boxPlaces, boxDetails);
    const main = h('div', { class: 'kx-main pj-main', role: 'listbox', tabindex: '0', 'aria-label': 'Projects' });
    const status = statusbar([{ text: 'Loading...', flex: true }, { text: '', width: 190 }]);
    root.append(menus, tools, addr, searchRow, h('div', { class: 'kx-explorer-body' }, side, main), status);

    // ---------------------------------------------------------------- helpers
    const featuredItems = () => all.filter((p) => p.featured);
    const sel = () => entries.find((e) => e.key === selKey) || null;
    function locLabel() {
      const parts = ['My Projects'];
      if (loc.brand) parts.push(loc.brand);
      if (loc.project) parts.push(loc.project);
      return parts.join('\\');
    }
    function windowTitle() {
      if (loc.project) return loc.project;
      if (loc.brand) return loc.brand;
      return 'My Projects';
    }
    function matchesQuery(p, q) {
      if (!q) return true;
      const hay = [
        p.title, p.brand, p.project, p.section, p.category, p.year, p.description,
        p.note && p.note.role, p.note && p.note.text, ...(p.note && p.note.stats ? p.note.stats : []),
      ].filter(Boolean).join(' ').toLowerCase();
      return hay.includes(q);
    }
    function groupBy(list, keyFn) {
      const m = new Map();
      for (const item of list) {
        const k = keyFn(item);
        if (!m.has(k)) m.set(k, []);
        m.get(k).push(item);
      }
      return m;
    }

    // ---------------------------------------------------------------- navigation
    function go(next, record = true) {
      const n = { brand: next.brand || null, project: next.project || null };
      if (sameLoc(n, loc)) return;
      if (record) { back.push({ ...loc }); fwd.length = 0; }
      loc = n; selKey = null;
      render();
    }
    function goUp() {
      if (loc.project) go({ brand: loc.brand, project: null });
      else if (loc.brand) go({ brand: null, project: null });
    }
    function goBack() { if (!back.length) return; fwd.push({ ...loc }); loc = back.pop(); selKey = null; render(); }
    function goFwd() { if (!fwd.length) return; back.push({ ...loc }); loc = fwd.pop(); selKey = null; render(); }
    function setView(v) { view = v; render(); main.focus({ preventScroll: true }); }
    function toggleSearch(force) {
      const on = force !== undefined ? force : searchRow.hidden;
      searchRow.hidden = !on;
      tools.btns.search.classList.toggle('pressed', on);
      if (on) { searchInput.focus(); searchInput.select(); } else { query = ''; searchInput.value = ''; render(); }
    }
    bag.on(searchInput, 'input', () => { query = searchInput.value; render(); });
    bag.on(searchInput, 'keydown', (e) => {
      if (e.key === 'Escape') { e.preventDefault(); toggleSearch(false); main.focus(); }
      if (e.key === 'ArrowDown' || e.key === 'Enter') { e.preventDefault(); const f = entries[0]; if (f) { select(f.key); main.focus(); } }
    });
    bag.on(searchClear, 'click', () => { searchInput.value = ''; query = ''; render(); searchInput.focus(); });

    // ---------------------------------------------------------------- entry builders
    function itemEntry(p, prefix = 'item') {
      const t = detectType(p);
      return {
        key: `${prefix}:${p.id}`,
        kind: 'item',
        item: p,
        type: t,
        title: p.title,
        sub: [p.project && p.project !== p.title ? p.project : brandOf(p), p.section || '', p.year].filter(Boolean).join(' · '),
        category: p.section || projectOf(p),
        year: p.year || '',
        description: p.description || '',
      };
    }
    function folderEntry({ key, title, sub, description, target, count, meta }) {
      return {
        key,
        kind: 'folder',
        type: 'folder',
        title,
        sub,
        category: 'Folder',
        year: '',
        description,
        target,
        count,
        meta,
      };
    }

    function renderEntry(e) {
      const isSel = e.key === selKey;
      const common = {
        class: 'pj-item' + (isSel ? ' sel' : '') + (e.kind === 'folder' ? ' is-folder' : ''),
        role: 'option',
        'aria-selected': String(isSel),
        'data-key': e.key,
        title: e.description || e.title,
      };
      if (view === 'list') {
        return h('div', { ...common, class: common.class + ' pj-row' },
          h('span', { class: 'pj-c pj-c-name' }, h('span', { html: iconSVG(TYPE_ICON[e.type], 16) }), h('span', { class: 'pj-name', text: e.title })),
          h('span', { class: 'pj-c', text: e.category }),
          h('span', { class: 'pj-c', text: e.year }),
          h('span', { class: 'pj-c', text: TYPE_LABEL[e.type] }));
      }
      if (e.kind === 'folder') {
        return h('div', { ...common, class: common.class + ' pj-tile pj-folder-tile' },
          h('span', { class: 'pj-frame pj-folder-frame' },
            h('span', { class: 'pj-folder-ico', html: iconSVG('folder', 42) })),
          h('span', { class: 'pj-meta' },
            h('span', { class: 'pj-name', text: e.title }),
            h('span', { class: 'pj-sub', text: e.sub }),
            e.meta ? h('span', { class: 'pj-sub dim', text: e.meta }) : null));
      }
      return h('div', { ...common, class: common.class + ' pj-tile' },
        h('span', { class: 'pj-frame' }, thumbEl(e.item, 96, 72), h('span', { class: 'pj-badge', html: iconSVG(TYPE_ICON[e.type], 16) })),
        h('span', { class: 'pj-meta' },
          h('span', { class: 'pj-name', text: e.title }),
          h('span', { class: 'pj-sub', text: e.sub }),
          h('span', { class: 'pj-sub', text: TYPE_LABEL[e.type] })));
    }

    function renderGroupHeader(label, count) {
      return h('div', { class: 'pj-group static' },
        h('span', { text: label }),
        count !== undefined ? h('span', { class: 'pj-count', text: `(${count})` }) : null);
    }

    function renderProjectBrief(items) {
      const note = items.map((x) => x.note).find(Boolean);
      if (!note) return null;
      return h('div', { class: 'pj-brief' },
        h('div', { class: 'pj-brief-head' },
          h('b', { text: note.title || loc.project }),
          note.role ? h('span', { class: 'pj-brief-role', text: `Role: ${note.role}` }) : null),
        note.stats && note.stats.length
          ? h('div', { class: 'pj-brief-stats' }, note.stats.map((s) => h('span', { class: 'pj-stat-pill', text: s })))
          : null,
        note.text ? h('p', { class: 'pj-brief-text', text: note.text }) : null);
    }

    function render() {
      const hasParent = !!(loc.brand || loc.project);
      tools.btns.back.disabled = !back.length;
      tools.btns.fwd.disabled = !fwd.length;
      tools.btns.up.disabled = !hasParent;
      tools.btns.back.setIcon(back.length ? 'back' : 'backOff');
      tools.btns.fwd.setIcon(fwd.length ? 'forward' : 'forwardOff');
      addr.set(locLabel(), hasParent ? 'folderOpen' : 'folder');
      ctx.setTitle(windowTitle());
      main.textContent = '';
      main.classList.toggle('pj-listmode', view === 'list');
      entries = [];

      if (!loaded) {
        main.append(h('p', { class: 'pj-empty', text: 'Loading projects...' }));
        renderSide();
        return;
      }

      const q = query.trim().toLowerCase();

      // Search mode: flat filtered results across everything
      if (q) {
        const hits = all.filter((p) => matchesQuery(p, q));
        if (!hits.length) {
          main.append(h('p', { class: 'pj-empty', text: `No projects match "${query.trim()}".` }));
        } else {
          entries = hits.map((p) => itemEntry(p, 'q'));
          if (view === 'list') {
            main.append(h('div', { class: 'pj-head', role: 'presentation' },
              ...['Name', 'Location', 'Year', 'Type'].map((c) => h('span', { class: 'pj-c', text: c }))));
            entries.forEach((e) => main.append(renderEntry(e)));
          } else {
            main.append(renderGroupHeader('Search Results', entries.length), h('div', { class: 'pj-tiles' }, entries.map(renderEntry)));
          }
        }
      } else if (!loc.brand) {
        // HOME: Featured row + Brand folders
        const feat = featuredItems().map((p) => itemEntry(p, 'feat'));
        const brandMap = groupBy(all, brandOf);
        const brands = [...brandMap.entries()].map(([brand, items]) => {
          const projCount = groupBy(items, projectOf).size;
          return folderEntry({
            key: `brand:${brand}`,
            title: brand,
            sub: `${projCount} ${plural(projCount, 'project', 'projects')} · ${items.length} ${plural(items.length, 'item', 'items')}`,
            description: `Open the ${brand} folder`,
            target: { brand, project: null },
            count: items.length,
          });
        });
        entries = [...feat, ...brands];
        if (!entries.length) {
          main.append(h('p', { class: 'pj-empty', text: 'No projects added yet.' }));
        } else if (view === 'list') {
          main.append(h('div', { class: 'pj-head', role: 'presentation' },
            ...['Name', 'Group', 'Year', 'Type'].map((c) => h('span', { class: 'pj-c', text: c }))));
          entries.forEach((e) => main.append(renderEntry(e)));
        } else {
          if (feat.length) {
            main.append(renderGroupHeader('★ Featured — Quick Watch', feat.length), h('div', { class: 'pj-tiles' }, feat.map(renderEntry)));
          }
          if (brands.length) {
            main.append(renderGroupHeader('Brands', brands.length), h('div', { class: 'pj-tiles' }, brands.map(renderEntry)));
          }
        }
      } else if (loc.brand && !loc.project) {
        // BRAND VIEW: 1-item projects open directly; multi-item projects show as folders
        const inBrand = all.filter((p) => brandOf(p) === loc.brand);
        const projMap = groupBy(inBrand, projectOf);
        const direct = [];
        const folders = [];
        for (const [proj, items] of projMap.entries()) {
          if (items.length === 1) {
            direct.push(itemEntry(items[0], 'dir'));
          } else {
            const sections = [...new Set(items.map((x) => x.section).filter(Boolean))];
            const note = items.map((x) => x.note).find(Boolean);
            folders.push(folderEntry({
              key: `proj:${loc.brand}:${proj}`,
              title: proj,
              sub: `${items.length} ${plural(items.length, 'item', 'items')}`,
              meta: sections.join(' · '),
              description: (note && note.text) || `Open ${proj}`,
              target: { brand: loc.brand, project: proj },
              count: items.length,
            }));
          }
        }
        entries = [...direct, ...folders];
        if (!entries.length) {
          main.append(h('p', { class: 'pj-empty', text: 'This brand folder is empty.' }));
        } else if (view === 'list') {
          main.append(h('div', { class: 'pj-head', role: 'presentation' },
            ...['Name', 'Project', 'Year', 'Type'].map((c) => h('span', { class: 'pj-c', text: c }))));
          entries.forEach((e) => main.append(renderEntry(e)));
        } else {
          if (direct.length) {
            main.append(renderGroupHeader('Highlights & Films', direct.length), h('div', { class: 'pj-tiles' }, direct.map(renderEntry)));
          }
          if (folders.length) {
            main.append(renderGroupHeader('Campaign Folders', folders.length), h('div', { class: 'pj-tiles' }, folders.map(renderEntry)));
          }
        }
      } else {
        // PROJECT VIEW: Brief card + items grouped by section (Prehype, Coverage, Aftermovie, ...)
        const inProj = all.filter((p) => brandOf(p) === loc.brand && projectOf(p) === loc.project);
        if (!inProj.length) {
          main.append(h('p', { class: 'pj-empty', text: 'This project folder is empty.' }));
        } else {
          const brief = renderProjectBrief(inProj);
          if (brief && view !== 'list') main.append(brief);
          const secMap = groupBy(inProj, (p) => p.section || 'Content');
          if (view === 'list') {
            entries = inProj.map((p) => itemEntry(p, 'sec'));
            main.append(h('div', { class: 'pj-head', role: 'presentation' },
              ...['Name', 'Section', 'Year', 'Type'].map((c) => h('span', { class: 'pj-c', text: c }))));
            entries.forEach((e) => main.append(renderEntry(e)));
          } else {
            for (const [sec, items] of secMap.entries()) {
              const secEntries = items.map((p) => itemEntry(p, 'sec'));
              entries.push(...secEntries);
              main.append(renderGroupHeader(sec, secEntries.length), h('div', { class: 'pj-tiles' }, secEntries.map(renderEntry)));
            }
          }
        }
      }

      if (!entries.find((e) => e.key === selKey)) selKey = null;
      status.set(0, selKey ? '1 object selected' : `${entries.length} ${plural(entries.length, 'object', 'objects')}`);
      status.set(1, q ? 'Search results' : locLabel());
      renderSide();
    }

    function renderSide() {
      const e = sel();
      boxTasks.setItems([
        { icon: 'open', label: e ? (e.kind === 'folder' ? `Open "${e.title}"` : `Watch / Open`) : 'Open selected', disabled: !e, action: () => openSel() },
        view === 'tiles' ? { icon: 'list', label: 'View as list', action: () => setView('list') } : { icon: 'tiles', label: 'View as tiles', action: () => setView('tiles') },
        { icon: 'search', label: searchRow.hidden ? 'Search projects' : 'Close search', action: () => toggleSearch() },
        (loc.brand || loc.project) ? { icon: 'up', label: 'Up one level', action: () => goUp() } : null,
      ].filter(Boolean));
      const body = h('div', { class: 'pj-details' });
      if (e) {
        body.append(
          h('b', { class: 'pj-d-title', text: e.title }),
          h('span', { class: 'pj-d-line', text: e.sub || '' }),
          e.description ? h('p', { class: 'pj-d-desc', text: e.description }) : null,
          e.kind === 'item' && e.item.note && e.item.note.role
            ? h('span', { class: 'pj-d-line', text: `Role: ${e.item.note.role}` })
            : null,
          h('span', { class: 'pj-d-line dim', text: `${TYPE_LABEL[e.type]}. ${OPENS_IN[e.type]}.` }));
      } else {
        const n = loaded ? entries.length : 0;
        body.append(
          h('b', { class: 'pj-d-title', text: windowTitle() }),
          h('span', { class: 'pj-d-line', text: loaded ? `${n} ${plural(n, 'item', 'items')}` : 'Loading...' }),
          h('p', { class: 'pj-d-desc', text: loc.project
            ? 'Double-click any clip or post to open it with the achievements Post-it note.'
            : 'Double-click a Featured highlight to jump straight in, or double-click a folder to explore.' }));
      }
      boxDetails.setBody(body);
    }

    // ---------------------------------------------------------------- selection + keyboard
    function select(key, scroll = true) {
      selKey = key;
      main.querySelectorAll('.pj-item').forEach((el) => {
        const on = el.dataset.key === key;
        el.classList.toggle('sel', on); el.setAttribute('aria-selected', String(on));
        if (on) {
          const safeId = 'pj-' + key.replace(/[^a-z0-9_-]/gi, '_');
          el.id = safeId;
          main.setAttribute('aria-activedescendant', safeId);
          if (scroll) el.scrollIntoView({ block: 'nearest' });
        }
      });
      status.set(0, sel() ? '1 object selected' : `${entries.length} ${plural(entries.length, 'object', 'objects')}`);
      renderSide();
    }
    function openSel() {
      const e = sel(); if (!e) return;
      ctx.sound && ctx.sound('open');
      if (e.kind === 'folder') go(e.target);
      else openProject(ctx, e.item);
    }

    let lastTap = { key: null, t: 0 };
    bag.on(main, 'click', (ev) => {
      const it = ev.target.closest('.pj-item');
      if (!it) { if (ev.target === main || ev.target.classList.contains('pj-tiles')) select(null, false); return; }
      const key = it.dataset.key;
      if (ctx.isMobile && selKey === key && performance.now() - lastTap.t > 250) { select(key, false); openSel(); return; }
      lastTap = { key, t: performance.now() };
      select(key, false);
    });
    bag.on(main, 'dblclick', (ev) => { const it = ev.target.closest('.pj-item'); if (it) { select(it.dataset.key, false); openSel(); } });
    bag.on(main, 'keydown', (ev) => {
      const items = [...main.querySelectorAll('.pj-item')];
      if (!items.length) return;
      const idx = items.findIndex((el) => el.dataset.key === selKey);
      const cur = items[idx];
      let next = null;
      if (ev.key === 'Enter') { ev.preventDefault(); openSel(); return; }
      if (ev.key === 'ArrowRight') next = items[Math.min(items.length - 1, idx + 1)];
      else if (ev.key === 'ArrowLeft') next = items[Math.max(0, idx - 1)];
      else if (ev.key === 'Home') next = items[0];
      else if (ev.key === 'End') next = items[items.length - 1];
      else if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') {
        if (!cur) next = items[0];
        else {
          const down = ev.key === 'ArrowDown';
          const r = cur.getBoundingClientRect();
          const cands = items.filter((el) => { const q = el.getBoundingClientRect(); return down ? q.top > r.top + 4 : q.top < r.top - 4; });
          if (cands.length) {
            const row = down ? Math.min(...cands.map((el) => el.getBoundingClientRect().top)) : Math.max(...cands.map((el) => el.getBoundingClientRect().top));
            const inRow = cands.filter((el) => Math.abs(el.getBoundingClientRect().top - row) < 4);
            next = inRow.reduce((a, b) => (Math.abs(b.getBoundingClientRect().left - r.left) < Math.abs(a.getBoundingClientRect().left - r.left) ? b : a));
          }
        }
      } else if (ev.key === 'Backspace') { ev.preventDefault(); goUp(); return; }
      if (next) { ev.preventDefault(); select(next.dataset.key); }
    });
    bag.on(main, 'focus', () => { if (!selKey && main.matches(':focus-visible')) { const f = main.querySelector('.pj-item'); if (f) select(f.dataset.key); } });
    bag.on(main, 'contextmenu', (ev) => {
      const it = ev.target.closest('.pj-item');
      ev.preventDefault();
      if (it) {
        select(it.dataset.key, false);
        popupMenu(root, { x: ev.clientX, y: ev.clientY }, [{ label: 'Open', bold: true, action: () => openSel() }, { sep: true }, { label: 'Properties', action: () => props() }]);
      } else {
        popupMenu(root, { x: ev.clientX, y: ev.clientY }, [
          { label: 'Tiles', checked: view === 'tiles', action: () => setView('tiles') },
          { label: 'List', checked: view === 'list', action: () => setView('list') },
          { sep: true }, { label: 'Refresh', action: () => render() },
        ]);
      }
    });
    function props() {
      const e = sel(); if (!e) return;
      msgbox(root, {
        title: `${e.title} Properties`,
        icon: null,
        text: `${e.title}\n\nType: ${TYPE_LABEL[e.type]}\n${e.sub ? e.sub + '\n' : ''}\n${e.description || ''}`,
      });
    }
    bag.on(root, 'keydown', (ev) => {
      if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === 'f') { ev.preventDefault(); toggleSearch(true); }
      else if (ev.altKey && ev.key === 'ArrowLeft') { ev.preventDefault(); goBack(); }
      else if (ev.altKey && ev.key === 'ArrowRight') { ev.preventDefault(); goFwd(); }
      else if (ev.key === 'F5') { ev.preventDefault(); render(); }
    });

    // ---------------------------------------------------------------- data
    let alive = true;
    render();
    ctx.site.then((site) => {
      if (!alive) return;
      all = visibleProjects(site);
      loaded = true;
      if (ctx.args && ctx.args.category && all.some((p) => brandOf(p) === ctx.args.category)) {
        loc = { brand: ctx.args.category, project: null };
      }
      render();
    }).catch(() => { loaded = true; render(); status.set(0, 'Could not load projects'); });

    return {
      unmount() { alive = false; bag.dispose(); },
      onFocus() {},
    };
  },
};
