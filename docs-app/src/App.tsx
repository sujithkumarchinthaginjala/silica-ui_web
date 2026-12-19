import { Component, Suspense, lazy, useEffect, useState, type ErrorInfo, type ReactNode } from 'react';
import { Link, Route, Routes, useLocation } from 'react-router-dom';
import { SilButton } from './components/silicaBindings';
import { SearchModal } from './components/SearchModal';
import { isDocumentationArea } from './data/documentation';
import { observeOverlayLayers } from './utils/overlayLayers';
import { usePageMeta } from './utils/seo';

const HomePage = lazy(() => import('./pages/HomePage'));
const GettingStartedPage = lazy(() => import('./pages/GettingStartedPage'));
const ComponentCatalog = lazy(() => import('./pages/ComponentCatalog'));
const DesignSystemPage = lazy(() => import('./pages/DesignSystemPage'));
const ExamplesPage = lazy(() => import('./pages/ExamplesPage'));

class DocsErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean; message: string }
> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error.message || 'Unexpected rendering error.' };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Silica Docs boundary caught error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <main style={{ maxWidth: 640, margin: '80px auto', padding: 24 }}>
          <div className="silica-panel indexed">
            <div className="doc-kicker">Runtime Recovery</div>
            <h1 className="doc-title" style={{ marginTop: 8 }}>Unable to render documentation view</h1>
            <p className="doc-lead" style={{ marginTop: 8 }}>{this.state.message}</p>
            <div style={{ marginTop: 16, display: 'flex', gap: 10 }}>
              <SilButton
                variant="primary"
                onSilClick={() => {
                  this.setState({ hasError: false, message: '' });
                  window.location.href = '/';
                }}
              >
                Return Home
              </SilButton>
            </div>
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
    if (!hash) {
      window.scrollTo({ top: 0, behavior: 'auto' });
      return;
    }

    const id = hash.slice(1);
    const attemptScroll = () => {
      const target = document.getElementById(id);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return true;
      }
      return false;
    };

    if (!attemptScroll()) {
      const timer = setTimeout(attemptScroll, 140);
      return () => clearTimeout(timer);
    }
  }, [pathname, hash]);

  return null;
}

function NotFoundView() {
  usePageMeta('Page not found', 'The requested Silica UI documentation page does not exist.');
  return (
    <main style={{ maxWidth: 680, margin: '80px auto', padding: 24 }}>
      <div className="silica-panel indexed">
        <div className="doc-kicker">404 · Route Not Found</div>
        <h1 className="doc-title" style={{ marginTop: 8 }}>Page not found</h1>
        <p className="doc-lead" style={{ marginTop: 8 }}>
          The requested Silica UI documentation route does not exist.
        </p>
        <div style={{ display: 'flex', gap: 10, marginTop: 18, flexWrap: 'wrap' }}>
          <Link to="/">
            <SilButton variant="primary">Go Home</SilButton>
          </Link>
          <Link to="/components">
            <SilButton variant="secondary">Browse Components</SilButton>
          </Link>
        </div>
      </div>
    </main>
  );
}

function PageLoader() {
  return (
    <div
      role="status"
      aria-live="polite"
      style={{
        minHeight: '50vh',
        display: 'grid',
        placeItems: 'center',
        fontFamily: 'var(--font-family-mono)',
        fontSize: 12,
        color: 'var(--muted)',
      }}
    >
      Loading Silica documentation…
    </div>
  );
}

export default function App() {
  useEffect(() => observeOverlayLayers(), []);
  const [searchOpen, setSearchOpen] = useState(false);
  const { pathname } = useLocation();
  const isCatalog = isDocumentationArea(pathname);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!isCatalog && (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isCatalog]);

  return (
    <>
      <RouteScrollHandler />
      <DocsErrorBoundary>
        <Suspense fallback={pathname === '/' ? null : <PageLoader />}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/getting-started" element={<GettingStartedPage />} />
            <Route path="/components/*" element={<ComponentCatalog />} />
            <Route path="/design-system" element={<DesignSystemPage />} />
            <Route path="/examples" element={<ExamplesPage />} />
            <Route path="*" element={<NotFoundView />} />
          </Routes>
        </Suspense>
      </DocsErrorBoundary>

      {!isCatalog && <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />}
    </>
  );
}

