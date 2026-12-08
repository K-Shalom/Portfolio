import { useEffect } from 'react';
import { profileSeo } from '../../../shared/seo.js';
import { reviewPreview } from '../../config/runtime.js';

export function useProfileSeo(profile) {
  useEffect(() => {
    const seo = profileSeo(profile);
    document.title = seo.title;
    const set = (key, name, value) => document.head.querySelector(`meta[${key}="${name}"]`)?.setAttribute('content', value);
    set('name', 'description', seo.description);
    set('name', 'author', profile.name); set('property', 'og:site_name', profile.name);
    set('property', 'og:title', seo.title); set('property', 'og:description', seo.description);
    set('property', 'og:image', seo.image);
    set('property', 'og:image:alt', `${profile.name} — developer and UI/UX designer`);
    set('name', 'twitter:title', seo.title); set('name', 'twitter:description', seo.description); set('name', 'twitter:image', seo.image);
    set('name', 'twitter:image:alt', `${profile.name} — developer and UI/UX designer`);
    const unknownPath = !['/', '/index.html'].includes(window.location.pathname);
    set('name', 'robots', reviewPreview || unknownPath ? 'noindex, nofollow' : 'index, follow, max-image-preview:large');
    const structured = document.getElementById('portfolio-structured-data');
    if (structured) structured.textContent = JSON.stringify(seo.graph);
  }, [profile]);
}
