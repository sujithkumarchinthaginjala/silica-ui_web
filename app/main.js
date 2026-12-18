import gsap from 'gsap';
import '../src/register.js';
import { Snackbar, prefersReducedMotion } from '../src/index.js';
import { COMPONENT_CATEGORIES, COMPONENT_CATALOG } from './catalog.js';
import { DOC_GROUPS, renderDocPage } from './docs-pages.js';

// ============================================================================
// ORDERED ROUTE MANIFEST (PURE COMPONENT LIBRARY APPLICATION)
// ============================================================================

const ALL_PAGES = [
  ...COMPONENT_CATALOG.map((c) => ({
    route: `comp/${c.id}`,
    title: c.name,
    group: `Components · ${c.muiCategory}`,
    tag: c.tag,
    keywords: `${c.tag} ${c.summary} ${(c.howItWorks || []).map((h) => h.title).join(' ')}`,
  })),
  { route: 'theming', title: 'Tokens & Scale', group: 'System & Architecture', keywords: 'chalk graphite colors palette 36 44 52' },
  { route: 'standards', title: 'How Silica Works', group: 'System & Architecture', keywords: 'matte contour radii motion shadow dom' },
  { route: 'playground', title: 'Release Console', group: 'Live Application', keywords: 'demo workflow console stepper modal toast' },
];

// ============================================================================
// APP STATE
// ============================================================================

const STORAGE_THEME_KEY = 'silica-app-theme';

const appState = {
  route: 'home', // 'home' | 'comp/<id>' | 'theming' | 'standards' | 'playground'
  theme: 'light',
  contourOn: true,
  solidEdges: false,
  dir: 'ltr',
  motionSpeed: '0.8',
  snippetLang: 'html',
  collapsedGroups: new Set(),
  componentProps: {},
  telemetry: [],
};

for (const item of COMPONENT_CATALOG) {
  appState.componentProps[item.id] = { ...item.defaults };
}

// ============================================================================
// DOM REFERENCES
// ============================================================================

const homeView = document.getElementById('home-view');
const appShell = document.getElementById('app-shell');
const docsArticle = document.getElementById('docs-article');
const sidebarTree = document.getElementById('sidebar-tree');
const mobileSidebarTree = document.getElementById('mobile-sidebar-tree');
const mobileNavBtn = document.getElementById('mobile-nav-btn');
const mobileNavModal = document.getElementById('mobile-nav-modal');
const tocList = document.getElementById('toc-list');

const foldItems = Array.from(document.querySelectorAll('.fold-item'));
const foldButtons = Array.from(document.querySelectorAll('.fold-btn'));
const backHomeBtn = document.getElementById('back-home-btn');
const homeThemeFlip = document.getElementById('home-theme-flip');

const ctrlTheme = document.getElementById('ctrl-theme');
const ctrlContour = document.getElementById('ctrl-contour');
const ctrlEdges = document.getElementById('ctrl-edges');
const ctrlDir = document.getElementById('ctrl-dir');

const searchTrigger = document.getElementById('search-trigger');
const searchModal = document.getElementById('search-modal');
const searchModalInput = document.getElementById('search-modal-input');
const searchResults = document.getElementById('search-results');

let tocObserver = null;

// ============================================================================
// SYSTEM APPEARANCE (THEME / CONTOUR / SOLID EDGE / RTL)
// ============================================================================

function applySystemSettings() {
  const html = document.documentElement;
  html.setAttribute('data-theme', appState.theme);
  html.dir = appState.dir;
  html.classList.toggle('contour-off', !appState.contourOn);
  html.classList.toggle('solid-edges', appState.solidEdges);
  html.style.setProperty('--ui-motion-speed', appState.motionSpeed);

  if (ctrlTheme) {
    ctrlTheme.textContent = appState.theme === 'dark' ? 'Graphite' : 'Chalk';
    ctrlTheme.setAttribute('aria-pressed', String(appState.theme === 'dark'));
  }
  if (ctrlContour) {
    ctrlContour.textContent = `Contour: ${appState.contourOn ? 'On' : 'Off'}`;
    ctrlContour.setAttribute('aria-pressed', String(appState.contourOn));
  }
  if (ctrlEdges) {
    ctrlEdges.textContent = `Solid Edge: ${appState.solidEdges ? 'On' : 'Off'}`;
    ctrlEdges.setAttribute('aria-pressed', String(appState.solidEdges));
  }
  if (ctrlDir) {
    ctrlDir.textContent = appState.dir.toUpperCase();
    ctrlDir.setAttribute('aria-pressed', String(appState.dir === 'rtl'));
  }
  if (homeThemeFlip) {
    homeThemeFlip.textContent =
      appState.theme === 'dark' ? 'Switch to Chalk Light' : 'Switch to Graphite Dark';
  }
}

function initThemeFromEnvironment() {
  const paramTheme = new URLSearchParams(location.search).get('theme');
  let stored = null;
  try {
    stored = localStorage.getItem(STORAGE_THEME_KEY);
  } catch {}
  if (paramTheme === 'dark' || paramTheme === 'light') {
    appState.theme = paramTheme;
  } else if (stored === 'dark' || stored === 'light') {
    appState.theme = stored;
  }
  applySystemSettings();
}

function toggleTheme() {
  appState.theme = appState.theme === 'dark' ? 'light' : 'dark';
  try {
    localStorage.setItem(STORAGE_THEME_KEY, appState.theme);
  } catch {}
  applySystemSettings();
}

// ============================================================================
// ROUTING
// ============================================================================

function normalizeRoute(raw) {
  const clean = (raw || '').replace(/^#\/?/, '');
  if (!clean || clean === 'home') return 'home';
  if (ALL_PAGES.some((p) => p.route === clean)) return clean;
  if (clean.startsWith('explorer/')) {
    const id = clean.split('/')[1];
    if (COMPONENT_CATALOG.some((c) => c.id === id)) return `comp/${id}`;
  }
  if (clean === 'explorer') return 'comp/button';
  if (clean === 'tokens') return 'theming';
  return 'home';
}

function navigateTo(route, { pushHash = true } = {}) {
  const next = normalizeRoute(route);
  appState.route = next;
  appState.telemetry = [];

  if (pushHash) {
    const nextHash = `#${next}`;
    if (location.hash !== nextHash) {
      history.pushState(null, '', nextHash);
    }
  }

  if (mobileNavModal?.open) {
    mobileNavModal.close('nav');
  }

  renderCurrentView();
}

function syncFromHash() {
  appState.route = normalizeRoute(location.hash);
  renderCurrentView();
}

// ============================================================================
// HOME SCREEN: LOGO + FOLDED BUTTON STRIPS
// ============================================================================

function populateHomeFoldPills() {
  const groups = {
    inputs: COMPONENT_CATALOG.filter((c) => c.muiCategory === 'Inputs'),
    surfaces: COMPONENT_CATALOG.filter(
      (c) => c.muiCategory === 'Surfaces' || c.muiCategory === 'Navigation' || c.muiCategory === 'Data Display'
    ),
    feedback: COMPONENT_CATALOG.filter((c) => c.muiCategory === 'Feedback'),
  };

  for (const [key, items] of Object.entries(groups)) {
    const mount = document.querySelector(`[data-fold-pills="${key}"]`);
    if (!mount) continue;
    mount.innerHTML = '';
    for (const item of items) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'fold-pill';
      btn.textContent = item.name;
      btn.addEventListener('click', () => navigateTo(`comp/${item.id}`));
      mount.appendChild(btn);
    }
  }
}

function setFoldOpen(itemEl, open, { immediate = false } = {}) {
  const btn = itemEl.querySelector('.fold-btn');
  const panel = itemEl.querySelector('.fold-panel');
  if (!btn || !panel) return;

  const isCurrentlyOpen = itemEl.classList.contains('is-open');
  if (isCurrentlyOpen === open && panel.hidden === !open) return;

  btn.setAttribute('aria-expanded', String(open));
  itemEl.classList.toggle('is-open', open);
  gsap.killTweensOf(panel);

  if (immediate || prefersReducedMotion()) {
    panel.hidden = !open;
    panel.style.height = '';
    panel.style.opacity = '';
    panel.style.overflow = '';
    return;
  }

  if (open) {
    panel.hidden = false;
    const targetH = panel.scrollHeight;
    panel.style.overflow = 'hidden';
    gsap.fromTo(
      panel,
      { height: 0, opacity: 0 },
      {
        height: targetH,
        opacity: 1,
        duration: 0.28,
        ease: 'expo.out',
        onComplete: () => {
          panel.style.height = '';
          panel.style.opacity = '';
          panel.style.overflow = '';
        },
      }
    );
  } else {
    const currentH = panel.offsetHeight;
    panel.style.overflow = 'hidden';
    gsap.fromTo(
      panel,
      { height: currentH, opacity: 1 },
      {
        height: 0,
        opacity: 0,
        duration: 0.2,
        ease: 'power2.in',
        onComplete: () => {
          if (!itemEl.classList.contains('is-open')) {
            panel.hidden = true;
          }
          panel.style.height = '';
          panel.style.opacity = '';
          panel.style.overflow = '';
        },
      }
    );
  }
}

function collapseAllFolds({ immediate = false, except = null } = {}) {
  for (const item of foldItems) {
    if (item !== except) setFoldOpen(item, false, { immediate });
  }
}

function bindHomeFolds() {
  foldItems.forEach((item, idx) => {
    const btn = item.querySelector('.fold-btn');
    btn?.addEventListener('click', () => {
      const willOpen = !item.classList.contains('is-open');
      if (willOpen) {
        collapseAllFolds({ except: item });
        setFoldOpen(item, true);
      } else {
        setFoldOpen(item, false);
      }
    });

    btn?.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        foldButtons[(idx + 1) % foldButtons.length].focus();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        foldButtons[(idx - 1 + foldButtons.length) % foldButtons.length].focus();
      } else if (e.key === 'Home') {
        e.preventDefault();
        foldButtons[0].focus();
      } else if (e.key === 'End') {
        e.preventDefault();
        foldButtons[foldButtons.length - 1].focus();
      } else if (e.key === 'Escape' && item.classList.contains('is-open')) {
        e.preventDefault();
        setFoldOpen(item, false);
      }
    });
  });

  homeView.querySelectorAll('[data-go-page]').forEach((el) => {
    el.addEventListener('click', () => {
      navigateTo(el.getAttribute('data-go-page'));
    });
  });

  homeThemeFlip?.addEventListener('click', toggleTheme);
}

// ============================================================================
// SIDEBAR TREE NAVIGATION
// ============================================================================

function renderSidebarTree(mountEl) {
  if (!mountEl) return;
  mountEl.innerHTML = '';

  const chevronSvg = `<svg class="nav-group-chevron" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M4 6L8 10L12 6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

  for (const group of DOC_GROUPS) {
    const groupWrap = document.createElement('div');
    groupWrap.className = 'nav-group';

    const isCollapsed = appState.collapsedGroups.has(group.id);

    const groupBtn = document.createElement('button');
    groupBtn.type = 'button';
    groupBtn.className = 'nav-group-btn';
    groupBtn.setAttribute('aria-expanded', String(!isCollapsed));
    groupBtn.innerHTML = `<span>${group.label}</span>${chevronSvg}`;

    const itemsWrap = document.createElement('div');
    itemsWrap.className = 'nav-group-items';
    itemsWrap.hidden = isCollapsed;

    groupBtn.addEventListener('click', () => {
      const nextExpanded = groupBtn.getAttribute('aria-expanded') !== 'true';
      groupBtn.setAttribute('aria-expanded', String(nextExpanded));
      itemsWrap.hidden = !nextExpanded;
      if (nextExpanded) appState.collapsedGroups.delete(group.id);
      else appState.collapsedGroups.add(group.id);
    });

    if (group.isComponentsTree) {
      for (const cat of COMPONENT_CATEGORIES) {
        const subTitle = document.createElement('div');
        subTitle.className = 'nav-subcat';
        subTitle.textContent = cat.label;
        itemsWrap.appendChild(subTitle);

        const comps = COMPONENT_CATALOG.filter((c) => c.muiCategory === cat.id);
        for (const c of comps) {
          const route = `comp/${c.id}`;
          const link = document.createElement('button');
          link.type = 'button';
          link.className = `nav-link ${appState.route === route ? 'is-active' : ''}`;
          link.setAttribute('data-nav-route', route);
          if (appState.route === route) link.setAttribute('aria-current', 'page');
          link.innerHTML = `<span>${c.name}</span><span class="nav-link-tag">&lt;${c.tag}&gt;</span>`;
          link.addEventListener('click', () => navigateTo(route));
          itemsWrap.appendChild(link);
        }
      }
    } else {
      for (const item of group.items) {
        const link = document.createElement('button');
        link.type = 'button';
        link.className = `nav-link ${appState.route === item.id ? 'is-active' : ''}`;
        link.setAttribute('data-nav-route', item.id);
        if (appState.route === item.id) link.setAttribute('aria-current', 'page');
        link.textContent = item.label;
        link.addEventListener('click', () => navigateTo(item.id));
        itemsWrap.appendChild(link);
      }
    }

    groupWrap.append(groupBtn, itemsWrap);
    mountEl.appendChild(groupWrap);
  }
}

// ============================================================================
// DEMO BOX HELPER (STAGE + TOOLBAR + EXPANDABLE CODE)
// ============================================================================

function createDemoBox({ id, caption = 'Interactive Demo', stretch = false, defaultCodeOpen = false, render, snippets, onLog }) {
  const box = document.createElement('div');
  box.className = 'demo-box';
  if (id) box.dataset.demoId = id;

  const stage = document.createElement('div');
  stage.className = `demo-stage ${stretch ? 'stretch' : ''}`;

  let currentBg = 'canvas';
  let codeOpen = defaultCodeOpen;
  let lang = appState.snippetLang || 'html';

  const toolbar = document.createElement('div');
  toolbar.className = 'demo-toolbar';

  const left = document.createElement('div');
  left.className = 'demo-toolbar-left';
  const cap = document.createElement('span');
  cap.className = 'demo-caption';
  cap.textContent = caption;
  left.appendChild(cap);

  const right = document.createElement('div');
  right.className = 'demo-toolbar-right';

  const bgBtn = document.createElement('ui-button');
  bgBtn.size = 'sm';
  bgBtn.variant = 'ghost';
  bgBtn.textContent = 'Bg: Canvas';
  bgBtn.addEventListener('ui-click', () => {
    const order = ['canvas', 'surface', 'tinted', 'split'];
    currentBg = order[(order.indexOf(currentBg) + 1) % order.length];
    stage.classList.remove('bg-surface', 'bg-tinted', 'bg-split');
    if (currentBg !== 'canvas') stage.classList.add(`bg-${currentBg}`);
    bgBtn.textContent = `Bg: ${currentBg[0].toUpperCase() + currentBg.slice(1)}`;
  });

  const codeBtn = document.createElement('ui-button');
  codeBtn.size = 'sm';
  codeBtn.variant = 'secondary';
  codeBtn.textContent = codeOpen ? 'Hide code' : 'Show code';
  codeBtn.setAttribute('aria-expanded', String(codeOpen));

  const copyBtn = document.createElement('ui-button');
  copyBtn.size = 'sm';
  copyBtn.variant = 'ghost';
  copyBtn.textContent = 'Copy';

  right.append(bgBtn, copyBtn, codeBtn);
  toolbar.append(left, right);

  const codeDrawer = document.createElement('div');
  codeDrawer.className = 'demo-code-drawer';
  codeDrawer.hidden = !codeOpen;

  const codeHead = document.createElement('div');
  codeHead.className = 'demo-code-head';

  const langTabs = document.createElement('ui-tabs');
  langTabs.setAttribute('size', 'sm');
  langTabs.value = lang;
  langTabs.innerHTML = `
    <ui-tab-panel value="html" label="HTML"></ui-tab-panel>
    <ui-tab-panel value="react" label="React"></ui-tab-panel>
    <ui-tab-panel value="vue" label="Vue"></ui-tab-panel>
    <ui-tab-panel value="angular" label="Angular"></ui-tab-panel>
  `;

  const pre = document.createElement('pre');
  pre.className = 'code-pre';
  pre.tabIndex = 0;
  pre.setAttribute('aria-label', `${caption} code snippet`);

  const getSnippetText = () => {
    const raw = snippets?.[lang] ?? snippets?.html ?? '';
    return typeof raw === 'function' ? raw() : raw;
  };

  const syncCode = () => {
    pre.textContent = getSnippetText();
  };

  langTabs.addEventListener('ui-tabs-change', (e) => {
    lang = e.detail.value;
    appState.snippetLang = lang;
    syncCode();
  });

  codeBtn.addEventListener('ui-click', () => {
    codeOpen = !codeOpen;
    codeDrawer.hidden = !codeOpen;
    codeBtn.textContent = codeOpen ? 'Hide code' : 'Show code';
    codeBtn.setAttribute('aria-expanded', String(codeOpen));
    if (codeOpen) syncCode();
  });

  copyBtn.addEventListener('ui-click', async () => {
    const text = getSnippetText();
    try {
      await navigator.clipboard.writeText(text);
    } catch {}
    Snackbar.show({ message: `Copied ${lang.toUpperCase()} code`, variant: 'success', duration: 2400 });
  });

  codeHead.appendChild(langTabs);
  codeDrawer.append(codeHead, pre);

  const log = onLog || (() => {});
  render(stage, log);
  syncCode();

  box.append(stage, toolbar, codeDrawer);
  return box;
}

// ============================================================================
// COMPONENT VIEW RENDERER (DEMOS + INTERACTIVE WORKBENCH + HOW IT WORKS + CODE + API)
// ============================================================================

function renderComponentPage(compId) {
  const item = COMPONENT_CATALOG.find((c) => c.id === compId) || COMPONENT_CATALOG[0];
  const state = appState.componentProps[item.id];
  const sections = [];

  // 1. Focused Specimen Demo Boxes
  for (const demo of item.demos || []) {
    sections.push({
      id: demo.id,
      heading: demo.title,
      build(sec) {
        if (demo.description) {
          const p = document.createElement('p');
          p.className = 'doc-p muted';
          p.textContent = demo.description;
          sec.appendChild(p);
        }
        sec.appendChild(
          createDemoBox({
            id: demo.id,
            caption: `${item.name} · ${demo.title}`,
            stretch: Boolean(demo.stretch),
            render: demo.render,
            snippets: demo.snippets,
          })
        );
      },
    });
  }

  // 2. Interactive Props Workbench, Live Code & Event Telemetry
  sections.push({
    id: 'interactive-playground',
    heading: 'Interactive workbench & code',
    build(sec) {
      const desc = document.createElement('p');
      desc.className = 'doc-p muted';
      desc.textContent = `Configure <${item.tag}> attributes in real time—the live component, generated code snippet, and CustomEvent telemetry update together.`;
      sec.appendChild(desc);

      const split = document.createElement('div');
      split.className = 'workbench-split';

      const telemetryBox = document.createElement('div');
      telemetryBox.className = 'inspector-box';
      telemetryBox.innerHTML = `<div class="box-heading"><span>Event Telemetry</span></div>`;
      const clearBtn = document.createElement('ui-button');
      clearBtn.size = 'sm';
      clearBtn.variant = 'ghost';
      clearBtn.textContent = 'Clear';
      telemetryBox.querySelector('.box-heading').appendChild(clearBtn);

      const telemetryList = document.createElement('div');
      telemetryList.className = 'telemetry-list';
      telemetryBox.appendChild(telemetryList);

      const renderTelemetry = () => {
        telemetryList.innerHTML = '';
        if (!appState.telemetry.length) {
          const empty = document.createElement('div');
          empty.className = 'telemetry-empty';
          empty.textContent = 'Interact with the live specimen to record CustomEvents.';
          telemetryList.appendChild(empty);
          return;
        }
        for (const entry of appState.telemetry) {
          const row = document.createElement('div');
          row.className = 'telemetry-row';
          row.innerHTML = `<span class="telemetry-evt">${entry.name}</span><span></span>`;
          row.lastElementChild.textContent = JSON.stringify(entry.detail);
          telemetryList.appendChild(row);
        }
      };

      const logEvent = (name, detail = {}) => {
        appState.telemetry.unshift({ name, detail });
        if (appState.telemetry.length > 8) appState.telemetry.pop();
        renderTelemetry();
      };

      clearBtn.addEventListener('ui-click', () => {
        appState.telemetry = [];
        renderTelemetry();
      });

      const leftCol = document.createElement('div');
      leftCol.style.cssText = 'display:flex;flex-direction:column;gap:14px;min-width:0;';

      const dynamicSnippets = {
        html: () => item.snippets.html(appState.componentProps[item.id]),
        react: () => item.snippets.react(appState.componentProps[item.id]),
        vue: () => item.snippets.vue(appState.componentProps[item.id]),
        angular: () => item.snippets.angular(appState.componentProps[item.id]),
      };

      const demoBox = createDemoBox({
        id: 'live-workbench',
        caption: `<${item.tag}> Live Workbench`,
        stretch: Boolean(item.stretch),
        defaultCodeOpen: true,
        render: (stage) => item.render(stage, appState.componentProps[item.id], logEvent),
        snippets: dynamicSnippets,
      });

      const stageEl = demoBox.querySelector('.demo-stage');
      const preEl = demoBox.querySelector('.code-pre');
      const refreshWorkbench = () => {
        stageEl.innerHTML = '';
        item.render(stageEl, appState.componentProps[item.id], logEvent);
        if (preEl) {
          const fn = item.snippets[appState.snippetLang] || item.snippets.html;
          preEl.textContent = fn(appState.componentProps[item.id]);
        }
      };

      leftCol.append(demoBox, telemetryBox);

      const inspector = document.createElement('div');
      inspector.className = 'inspector-box';
      const head = document.createElement('div');
      head.className = 'box-heading';
      head.innerHTML = `<span>Props &amp; Attributes</span>`;
      const resetBtn = document.createElement('ui-button');
      resetBtn.size = 'sm';
      resetBtn.variant = 'ghost';
      resetBtn.textContent = 'Reset';
      resetBtn.addEventListener('ui-click', () => {
        appState.componentProps[item.id] = { ...item.defaults };
        renderCurrentView();
      });
      head.appendChild(resetBtn);
      inspector.appendChild(head);

      for (const ctrl of item.controls) {
        const field = document.createElement('div');
        field.className = 'control-field';
        if (ctrl.type === 'select') {
          const lbl = document.createElement('span');
          lbl.className = 'control-caption';
          lbl.textContent = ctrl.label;
          const dd = document.createElement('ui-dropdown');
          dd.size = 'sm';
          dd.value = String(state[ctrl.key]);
          dd.setAttribute('aria-label', ctrl.label);
          dd.innerHTML = ctrl.options.map((o) => `<option value="${o.value}">${o.label}</option>`).join('');
          dd.addEventListener('ui-dropdown-change', (e) => {
            state[ctrl.key] = e.detail.value;
            refreshWorkbench();
          });
          field.append(lbl, dd);
        } else if (ctrl.type === 'toggle') {
          const tg = document.createElement('ui-toggle');
          tg.size = 'sm';
          tg.checked = Boolean(state[ctrl.key]);
          tg.textContent = ctrl.label;
          tg.addEventListener('ui-toggle-change', (e) => {
            state[ctrl.key] = e.detail.checked;
            refreshWorkbench();
          });
          field.appendChild(tg);
        } else if (ctrl.type === 'text') {
          const inp = document.createElement('ui-input');
          inp.setAttribute('size', 'sm');
          inp.setAttribute('label', ctrl.label);
          inp.value = String(state[ctrl.key] ?? '');
          inp.addEventListener('ui-input', (e) => {
            state[ctrl.key] = e.detail.value;
            refreshWorkbench();
          });
          field.appendChild(inp);
        }
        inspector.appendChild(field);
      }

      renderTelemetry();
      split.append(leftCol, inspector);
      sec.appendChild(split);
    },
  });

  // 3. How the Component Works (Internals & Architecture)
  sections.push({
    id: 'how-it-works',
    heading: 'How it works',
    build(sec) {
      const grid = document.createElement('div');
      grid.className = 'how-grid';
      (item.howItWorks || []).forEach((step, idx) => {
        const card = document.createElement('div');
        card.className = 'how-card';
        card.innerHTML = `
          <span class="how-card-idx">${String(idx + 1).padStart(2, '0')} / MECHANIC</span>
          <h3>${step.title}</h3>
          <p>${step.detail}</p>
        `;
        grid.appendChild(card);
      });
      sec.appendChild(grid);
    },
  });

  // 4. API Reference Table
  sections.push({
    id: 'api-reference',
    heading: 'API',
    build(sec) {
      const wrap = document.createElement('div');
      wrap.className = 'api-table-wrap';
      wrap.innerHTML = `
        <table class="api-table">
          <thead>
            <tr><th>Name</th><th>Type</th><th>Description</th></tr>
          </thead>
          <tbody>
            ${item.api
              .map(([sym, kind, desc]) => `<tr><td><code>${sym}</code></td><td>${kind}</td><td>${desc}</td></tr>`)
              .join('')}
          </tbody>
        </table>
      `;
      sec.appendChild(wrap);
    },
  });

  return {
    breadcrumb: ['Silica UI', 'Components', item.muiCategory, item.name],
    title: item.name,
    tag: `<${item.tag}>`,
    lead: item.summary,
    badges: item.badges,
    sections,
  };
}

// ============================================================================
// MAIN ARTICLE, TOC & PREV/NEXT PAGER RENDERER
// ============================================================================

function renderCurrentView() {
  const isHome = appState.route === 'home';
  homeView.hidden = !isHome;
  appShell.hidden = isHome;

  if (isHome) {
    collapseAllFolds({ immediate: true });
    return;
  }

  renderSidebarTree(sidebarTree);
  renderSidebarTree(mobileSidebarTree);

  const pageSpec = appState.route.startsWith('comp/')
    ? renderComponentPage(appState.route.slice(5))
    : renderDocPage(appState.route, {
        createDemoBox,
        navigateTo,
        appState,
        applySystemSettings,
      });

  docsArticle.innerHTML = '';

  const header = document.createElement('header');
  header.className = 'doc-header';
  header.innerHTML = `
    <div class="doc-breadcrumb"></div>
    <div class="doc-title-row">
      <h1 class="doc-title"></h1>
      <code class="doc-tag-pill"></code>
    </div>
    <p class="doc-lead"></p>
    <div class="doc-badges">${pageSpec.badges.map((b) => `<span class="meta-chip">${b}</span>`).join('')}</div>
  `;
  header.querySelector('.doc-breadcrumb').textContent = pageSpec.breadcrumb.join(' / ');
  header.querySelector('.doc-title').textContent = pageSpec.title;
  header.querySelector('.doc-tag-pill').textContent = pageSpec.tag;
  header.querySelector('.doc-lead').textContent = pageSpec.lead;
  docsArticle.appendChild(header);

  tocList.innerHTML = '';
  const sectionEls = [];

  for (const secSpec of pageSpec.sections) {
    const sec = document.createElement('section');
    sec.className = 'doc-section';
    sec.id = `sec-${secSpec.id}`;

    const h2 = document.createElement('h2');
    h2.className = 'doc-h2';
    h2.textContent = secSpec.heading;
    sec.appendChild(h2);

    secSpec.build(sec);
    docsArticle.appendChild(sec);
    sectionEls.push(sec);

    const tocBtn = document.createElement('button');
    tocBtn.type = 'button';
    tocBtn.className = 'toc-link';
    tocBtn.dataset.tocTarget = sec.id;
    tocBtn.textContent = secSpec.heading;
    tocBtn.addEventListener('click', () => {
      sec.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
      setActiveToc(sec.id);
    });
    tocList.appendChild(tocBtn);
  }

  if (sectionEls.length) {
    setActiveToc(sectionEls[0].id);
  }
  setupTocScrollSpy(sectionEls);

  const idx = ALL_PAGES.findIndex((p) => p.route === appState.route);
  if (idx >= 0) {
    const pager = document.createElement('nav');
    pager.className = 'prev-next-grid';
    pager.setAttribute('aria-label', 'Component pagination');

    const prevPage = idx > 0 ? ALL_PAGES[idx - 1] : null;
    const nextPage = idx < ALL_PAGES.length - 1 ? ALL_PAGES[idx + 1] : null;

    if (prevPage) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pager-btn';
      btn.innerHTML = `<span class="pager-kicker">Previous</span><span class="pager-title">&larr; ${prevPage.title}</span>`;
      btn.addEventListener('click', () => navigateTo(prevPage.route));
      pager.appendChild(btn);
    }

    if (nextPage) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pager-btn is-next';
      btn.innerHTML = `<span class="pager-kicker">Next</span><span class="pager-title">${nextPage.title} &rarr;</span>`;
      btn.addEventListener('click', () => navigateTo(nextPage.route));
      pager.appendChild(btn);
    }

    docsArticle.appendChild(pager);
  }

  window.scrollTo({ top: 0, behavior: 'auto' });
}

function setActiveToc(secId) {
  tocList.querySelectorAll('.toc-link').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.tocTarget === secId);
  });
}

function setupTocScrollSpy(sectionEls) {
  if (tocObserver) {
    tocObserver.disconnect();
    tocObserver = null;
  }
  if (!sectionEls.length || typeof IntersectionObserver === 'undefined') return;
  tocObserver = new IntersectionObserver(
    (entries) => {
      const visible = entries.find((e) => e.isIntersecting);
      if (visible) setActiveToc(visible.target.id);
    },
    { rootMargin: '-80px 0px -65% 0px', threshold: 0.01 }
  );
  for (const el of sectionEls) tocObserver.observe(el);
}

// ============================================================================
// COMMAND SEARCH MODAL (CTRL+K / CMD+K)
// ============================================================================

function renderSearchResults(query = '') {
  if (!searchResults) return;
  const q = query.trim().toLowerCase();
  const matches = ALL_PAGES.filter(
    (p) =>
      !q ||
      p.title.toLowerCase().includes(q) ||
      p.group.toLowerCase().includes(q) ||
      (p.tag && p.tag.toLowerCase().includes(q)) ||
      p.keywords.toLowerCase().includes(q)
  );

  searchResults.innerHTML = '';
  if (!matches.length) {
    const empty = document.createElement('div');
    empty.className = 'telemetry-empty';
    empty.textContent = 'No matching components or tokens.';
    searchResults.appendChild(empty);
    return;
  }

  for (const p of matches.slice(0, 10)) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'search-result-btn';
    btn.setAttribute('role', 'option');
    btn.innerHTML = `<span>${p.title}</span><span class="search-result-cat">${p.group}</span>`;
    btn.addEventListener('click', () => {
      searchModal.close('select');
      navigateTo(p.route);
    });
    searchResults.appendChild(btn);
  }
}

function openSearchModal() {
  renderSearchResults('');
  searchModal.show(searchTrigger);
  setTimeout(() => {
    const native = searchModalInput.shadowRoot?.querySelector('input');
    native?.focus();
  }, 60);
}

// ============================================================================
// HEADER & GLOBAL EVENT WIRING
// ============================================================================

backHomeBtn?.addEventListener('click', () => navigateTo('home'));

mobileNavBtn?.addEventListener('click', () => {
  mobileNavModal?.show(mobileNavBtn);
});

ctrlTheme?.addEventListener('ui-click', toggleTheme);

ctrlContour?.addEventListener('ui-click', () => {
  appState.contourOn = !appState.contourOn;
  applySystemSettings();
});

ctrlEdges?.addEventListener('ui-click', () => {
  appState.solidEdges = !appState.solidEdges;
  applySystemSettings();
});

ctrlDir?.addEventListener('ui-click', () => {
  appState.dir = appState.dir === 'ltr' ? 'rtl' : 'ltr';
  applySystemSettings();
});

searchTrigger?.addEventListener('click', openSearchModal);
searchModalInput?.addEventListener('ui-input', (e) => renderSearchResults(e.detail.value));

document.addEventListener('keydown', (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    if (appState.route === 'home') {
      navigateTo('comp/button');
    }
    openSearchModal();
  }
});

window.addEventListener('hashchange', syncFromHash);

// ============================================================================
// BOOTSTRAP
// ============================================================================

initThemeFromEnvironment();
populateHomeFoldPills();
bindHomeFolds();
syncFromHash();
