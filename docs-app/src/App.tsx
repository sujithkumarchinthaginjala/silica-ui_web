import { Component, Suspense, lazy, useCallback, useEffect, useRef, useState, type ErrorInfo, type ReactNode } from 'react';
import { Link, Route, Routes, useLocation, useNavigate, useParams } from 'react-router-dom';
import { SilicaLogoMark } from './components/SilicaLogoMark';
import { isDocumentationArea } from './data/documentation';
import catalogRoutes from './data/catalog-routes.json';
import { observeOverlayLayers } from './utils/overlayLayers';

const HomePage = lazy(() => import('./pages/HomePage'));
const GettingStartedPage = lazy(() => import('./pages/GettingStartedPage'));
const ComponentCatalog = lazy(() => import('./pages/ComponentCatalog'));
const DesignSystemPage = lazy(() => import('./pages/DesignSystemPage'));
const ExamplesPage = lazy(() => import('./pages/ExamplesPage'));
const GuidePage = lazy(() => import('./pages/GuidePage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));
const loadSearchModal = () => import('./components/SearchModal');
const SearchModal = lazy(loadSearchModal);

class DocsErrorBoundary extends Component<{ children: ReactNode }, { hasError: boolean }> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Silica UI documentation error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="route-state">
          <h1>Unable to load this page</h1>
          <p>Refresh to try again or return to the component catalog.</p>
          <div className="route-state-actions">
            <button type="button" onClick={() => window.location.reload()}>Try again</button>
            <Link to="/components">Browse components</Link>
          </div>
        </main>
      );
    }
    return this.props.children;
  }
}

function RouteScrollHandler() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    const scrollToSection = () => {
      if (!hash) {
        window.scrollTo({ top: 0, behavior: 'instant' });
        return true;
      }

      let id = hash.slice(1);
      try { id = decodeURIComponent(id); } catch { /* Keep the original fragment. */ }
      const target = document.getElementById(id);
      if (!target) return false;
      target.scrollIntoView({ block: 'start', behavior: 'instant' });
      return true;
    };

    if (scrollToSection()) return;

    // A deep link can arrive before its lazy documentation route is mounted.
    const observer = new MutationObserver(() => {
      if (scrollToSection()) observer.disconnect();
    });
    observer.observe(document.getElementById('root') ?? document.body, { childList: true, subtree: true });
    const timeout = window.setTimeout(() => observer.disconnect(), 5000);
    return () => {
      observer.disconnect();
      window.clearTimeout(timeout);
    };
  }, [pathname, hash]);

  return null;
}

function ComponentRoute() {
  const { '*': slug = '' } = useParams();
  return catalogRoutes.componentSlugs.includes(slug.replace(/\/+$/, '')) ? <ComponentCatalog /> : <NotFoundPage />;
}

function GuideRoute() {
  const { slug } = useParams();
  return catalogRoutes.pages.includes('/guides/' + slug) ? <GuidePage /> : <NotFoundPage />;
}

function PageLoader() {
  return (
    <div role="status" className="route-loader">
      <div className="route-loader-stage" aria-hidden="true">
        <div className="route-loader-track" />
        <div className="route-loader-mark"><SilicaLogoMark className="route-loader-logo" /></div>
      </div>
      <span className="route-loader-label">Loading Silica UI</span>
    </div>
  );
}

export default function App() {
  useEffect(() => observeOverlayLayers(), []);
  const [searchPhase, setSearchPhase] = useState<'closed' | 'open' | 'closing'>('closed');
  const searchOpen = searchPhase !== 'closed';
  const searchTrigger = useRef<HTMLElement | null>(null);
  const searchDestination = useRef<string | null>(null);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const isCatalog = isDocumentationArea(pathname);

  useEffect(() => {
    if (!searchOpen || isCatalog) return;
    const root = document.documentElement;
    root.setAttribute('data-search-open', '');
    return () => root.removeAttribute('data-search-open');
  }, [searchOpen, isCatalog]);

  function openSearch() {
    if (searchPhase !== 'closed') return;
    // Keep the search button as the return target when the shortcut starts from the page.
    const focused = document.activeElement;
    searchTrigger.current = focused instanceof HTMLElement && focused !== document.body
      ? focused
      : document.querySelector<HTMLButtonElement>('.home-search');
    searchDestination.current = null;
    setSearchPhase('open');
  }

  function closeSearch(to?: string) {
    if (searchPhase !== 'open') return;
    searchDestination.current = to ?? null;
    setSearchPhase('closing');
  }

  const finishSearchClose = useCallback(() => {
    const destination = searchDestination.current;
    const trigger = searchTrigger.current;
    searchDestination.current = null;
    setSearchPhase('closed');
    if (destination && destination !== pathname) navigate(destination);
    else requestAnimationFrame(() => trigger?.focus({ preventScroll: true }));
  }, [navigate, pathname]);

  useEffect(() => {
    if (pathname !== '/') return;
    // Warm the palette after the initial route has had time to load.
    const timeout = window.setTimeout(() => { void loadSearchModal().catch(() => {}); }, 1000);
    return () => window.clearTimeout(timeout);
  }, [pathname]);

  useEffect(() => {
    if (isCatalog) {
      searchDestination.current = null;
      setSearchPhase('closed');
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (!isCatalog && (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        if (searchOpen) closeSearch();
        else openSearch();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isCatalog, searchPhase]);

  return (
    <>
      <RouteScrollHandler />
      <DocsErrorBoundary key={pathname}>
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/" element={<HomePage onOpenSearch={openSearch} searchOpen={searchOpen} />} />
            <Route path="/getting-started" element={<GettingStartedPage />} />
            <Route path="/components/*" element={<ComponentRoute />} />
            <Route path="/design-system" element={<DesignSystemPage />} />
            <Route path="/examples" element={<ExamplesPage />} />
            <Route path="/guides" element={<GuidePage />} />
            <Route path="/guides/:slug" element={<GuideRoute />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
        {!isCatalog && searchOpen && (
          <Suspense fallback={null}>
            <SearchModal closing={searchPhase === 'closing'} onClose={closeSearch} onExited={finishSearchClose} />
          </Suspense>
        )}
      </DocsErrorBoundary>
    </>
  );
}
