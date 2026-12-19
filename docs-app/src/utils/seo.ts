import { useEffect } from 'react';
import { PACKAGE_INFO } from '../constants/packageInfo';

export function usePageMeta(title: string, description?: string) {
  useEffect(() => {
    document.title = title === PACKAGE_INFO.name ? PACKAGE_INFO.name : `${PACKAGE_INFO.name} | ${title}`;
    if (description) {
      let meta = document.querySelector('meta[name="description"]');
      if (!meta) {
        meta = document.createElement('meta');
        meta.setAttribute('name', 'description');
        document.head.appendChild(meta);
      }
      meta.setAttribute('content', description);
    }
  }, [title, description]);
}

