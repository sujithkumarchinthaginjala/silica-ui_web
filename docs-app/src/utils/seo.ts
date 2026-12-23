import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { PACKAGE_INFO } from '../constants/packageInfo';

export function usePageMeta(title: string, description?: string) {
  const { pathname } = useLocation();
  useEffect(() => {
    document.title = title === PACKAGE_INFO.name ? PACKAGE_INFO.name : PACKAGE_INFO.name + ' | ' + title;
    const canonicalUrl = 'https://silica-ui.space' + (pathname.replace(/\/+$/, '') || '/');
    let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = canonicalUrl;
    function setMeta(attribute: 'name' | 'property', key: string, value: string) {
      let meta = document.querySelector('meta[' + attribute + '="' + key + '"]');
      if (!meta) {
        meta = document.createElement('meta');
        meta.setAttribute(attribute, key);
        document.head.appendChild(meta);
      }
      meta.setAttribute('content', value);
    }
    setMeta('name', 'description', description ?? PACKAGE_INFO.description);
    setMeta('property', 'og:title', document.title);
    setMeta('property', 'og:description', description ?? PACKAGE_INFO.description);
    setMeta('property', 'og:url', canonicalUrl);
    setMeta('name', 'robots', /not found/i.test(title) ? 'noindex, follow' : 'index, follow');
  }, [title, description, pathname]);
}
