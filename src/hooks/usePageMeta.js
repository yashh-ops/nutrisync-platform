import { useEffect } from 'react';

// Sets the tab title and meta description from admin-managed SEO text, and restores the originals when leaving.
export function usePageMeta(seo) {
  useEffect(() => {
    if (!seo?.title && !seo?.description) return undefined;
    const previousTitle = document.title;
    let tag = document.querySelector('meta[name="description"]');
    const created = !tag;
    if (!tag) {
      tag = document.createElement('meta');
      tag.setAttribute('name', 'description');
      document.head.appendChild(tag);
    }
    const previousDescription = tag.getAttribute('content');
    if (seo.title) document.title = seo.title;
    if (seo.description) tag.setAttribute('content', seo.description);
    return () => {
      document.title = previousTitle;
      if (created) tag.remove();
      else if (previousDescription !== null) tag.setAttribute('content', previousDescription);
    };
  }, [seo?.title, seo?.description]);
}
