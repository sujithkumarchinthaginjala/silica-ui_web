import { Component, Suspense, lazy, useEffect, useState, type ErrorInfo, type ReactNode } from 'react';
import { Link, Route, Routes, useLocation } from 'react-router-dom';
import { UiButton } from 'silica-ui/react';
import { SearchModal } from './components/SearchModal';
import { SplashIntro } from './components/SplashIntro';

const HomePage = lazy(() => import('./pages/HomePage'));
const GettingStartedPage = lazy(() => import('./pages/GettingStartedPage'));
const ComponentsOverviewPage = lazy(() => import('./pages/ComponentsOverviewPage'));
const ComponentDocPage = lazy(() => import('./pages/ComponentDocPage'));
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
              <UiButton
                variant="primary"
                onUiClick={() => {
                  this.setState({ hasError: false, message: '' });
                  window.location.href = '/';
                }}
              >
                Return Home
              </UiButton>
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
            <UiButton variant="primary">Go Home</UiButton>
          </Link>
          <Link to="/components">
            <UiButton variant="secondary">Browse Components</UiButton>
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
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const openSearch = () => setSearchOpen(true);

  return (
    <>
      <SplashIntro />
      <RouteScrollHandler />
      <DocsErrorBoundary>
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/getting-started" element={<GettingStartedPage onOpenSearch={openSearch} />} />
            <Route path="/components" element={<ComponentsOverviewPage onOpenSearch={openSearch} />} />
            <Route path="/components/:componentId" element={<ComponentDocPage onOpenSearch={openSearch} />} />
            <Route path="/design-system" element={<DesignSystemPage onOpenSearch={openSearch} />} />
            <Route path="/examples" element={<ExamplesPage onOpenSearch={openSearch} />} />
            <Route path="*" element={<NotFoundView />} />
          </Routes>
        </Suspense>
      </DocsErrorBoundary>

      <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
