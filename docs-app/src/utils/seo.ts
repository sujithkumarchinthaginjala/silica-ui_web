import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { PACKAGE_INFO } from '../constants/packageInfo';
import { CATALOG } from '../data/catalog';
import guides from '../data/guides.json';

const routeMetadata: Record<string, { title: string; description: string }> = {
  '/': {
    title: 'Silica UI \u2013 Web Components for React, Vue, Angular & HTML',
    description: 'Silica UI is an open-source Web Components library for React, Vue, Angular and HTML. Explore 59 component families, live demos, usage examples and API references.',
  },
  '/getting-started': {
    title: 'Getting Started \u2013 Install & Setup | Silica UI',
    description: 'Install Silica UI and use framework-agnostic Web Components in HTML, React, Vue, or Angular with zero runtime dependencies.',
  },
  '/components': {
    title: `Web Components Catalog \u2013 All ${CATALOG.length} Families | Silica UI`,
    description: `Browse all ${CATALOG.length} Silica UI Web Component families with live interactive previews, framework code snippets, and API references.`,
  },
  '/design-system': {
    title: 'Design System \u2013 Themes, Tokens & Layout Utilities | Silica UI',
    description: 'Explore Silica UI themes, semantic color tokens, typography, spacing, border radii, elevation, and modular layout utilities.',
  },
  '/examples': {
    title: 'Application Examples & Workflows | Silica UI',
    description: 'Explore complete Silica UI application workflows including analytics dashboards, workspace settings, onboarding, forms, and AI support.',
  },
  '/components/dialog': {
    title: 'Dialog Web Component \u2013 Usage & API | Silica UI',
    description: 'Install and use the Silica UI Dialog web component. Explore live modal and sheet examples, framework setup, properties, events, slots and CSS parts.',
  },
  '/guides': {
    title: 'Developer guides for HTML, React, Vue and Angular | Silica UI',
    description: 'Learn how to install Silica UI, integrate web components with your framework, apply CSS themes, handle events and validate forms.',
  },
  ...Object.fromEntries(guides.map(guide => [
    '/guides/' + guide.slug, { title: guide.title + ' | Silica UI', description: guide.description },
  ])),
  ...Object.fromEntries(
    CATALOG.filter(item => item.id !== 'dialog').map(item => [
      `/components/${item.id}`,
      {
        title: `${item.name} Web Component \u2013 Usage & API | Silica UI`,
        description: `Install and use the Silica UI ${item.name} web component. ${item.summary} Explore live examples, framework setup, properties, events, slots and CSS parts.`,
      },
    ])
  ),
};

export function getPageMeta(pathname: string, title: string = PACKAGE_INFO.name, description: string = PACKAGE_INFO.description) {
  const path = pathname.replace(/\/+$/, '') || '/';
  return {
    title: routeMetadata[path]?.title ?? (title === PACKAGE_INFO.name ? title : PACKAGE_INFO.name + ' | ' + title),
    description: routeMetadata[path]?.description ?? description,
    canonical: 'https://silica-ui.space' + path,
    robots: /not found/i.test(title) ? 'noindex, follow' : 'index, follow',
  };
}

export function usePageMeta(title: string = PACKAGE_INFO.name, description?: string) {
  const { pathname } = useLocation();
  useEffect(() => {
    const page = getPageMeta(pathname, title, description);
    document.title = page.title;
    let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = page.canonical;

    function setMeta(attribute: 'name' | 'property', key: string, value: string) {
      let meta = document.querySelector('meta[' + attribute + '="' + key + '"]');
      if (!meta) {
        meta = document.createElement('meta');
        meta.setAttribute(attribute, key);
        document.head.appendChild(meta);
      }
      meta.setAttribute('content', value);
    }
    setMeta('name', 'description', page.description);
    setMeta('property', 'og:title', page.title);
    setMeta('property', 'og:description', page.description);
    setMeta('property', 'og:url', page.canonical);
    setMeta('name', 'robots', page.robots);
  }, [title, description, pathname]);
}
