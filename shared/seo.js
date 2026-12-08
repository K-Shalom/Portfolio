import { siteContentDefaults } from '../src/features/site-content/defaults.js';
import { externalUrl } from '../src/utils/urls.js';

// Preserve the existing preferred host. Hosting redirects require separate release approval.
export const siteUrl = 'https://www.shalomk.me/';
export const escapeHtml = value => String(value).replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
export const safeJson = value => JSON.stringify(value).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/&/g, '\\u0026');
export const isPreviewBuild = env => env.VITE_REVIEW_PREVIEW === 'true' || Boolean(env.CF_PAGES_BRANCH && env.CF_PAGES_BRANCH !== 'main');

export function profileSeo(profile = siteContentDefaults.profile) {
  // Explicit public fields only: never serialize the CMS profile/assistant settings wholesale.
  const name = String(profile.name || siteContentDefaults.profile.name).slice(0, 120);
  const institution = String(profile.educationInstitution || '').slice(0, 180);
  const title = `${name} | Developer & UI/UX Designer in Rwanda`;
  const description = `${name}, developer and UI/UX designer in Rwanda. ${institution ? `IT student at ${institution}. ` : ''}Explore software, web and IoT projects.`.slice(0, 200);
  const image = externalUrl(profile.portraitUrl) || siteUrl + 'profile.jpeg';
  const person = {
    '@type': 'Person', '@id': siteUrl + '#person', name, url: siteUrl,
    ...(name === 'Shalom Kubwimbabazi' ? { alternateName: ['K-Shalom'] } : {}),
    jobTitle: String(profile.role || '').slice(0, 240), description,
    image, sameAs: ['github', 'linkedin', 'instagram'].map(key => externalUrl(profile[key])).filter(Boolean),
    ...(institution ? { affiliation: { '@type': 'CollegeOrUniversity', name: institution } } : {}),
  };
  return { title, description, image, canonical: siteUrl, graph: {
    '@context': 'https://schema.org', '@graph': [
      person,
      { '@type': 'WebSite', '@id': siteUrl + '#website', url: siteUrl, name, publisher: { '@id': person['@id'] }, inLanguage: 'en' },
      { '@type': 'ProfilePage', '@id': siteUrl + '#webpage', url: siteUrl, name: title, description, mainEntity: { '@id': person['@id'] }, isPartOf: { '@id': siteUrl + '#website' }, inLanguage: 'en' },
    ],
  } };
}

export function seoHead(profile, preview = false) {
  const seo = profileSeo(profile), attribute = escapeHtml;
  const metas = [
    ['name', 'description', seo.description], ['name', 'author', profile.name],
    ['name', 'robots', preview ? 'noindex, nofollow' : 'index, follow, max-image-preview:large'],
    ['property', 'og:type', 'profile'], ['property', 'og:site_name', profile.name],
    ['property', 'og:title', seo.title], ['property', 'og:description', seo.description], ['property', 'og:url', siteUrl],
    ['property', 'og:image', seo.image], ['property', 'og:image:alt', `${profile.name} — developer and UI/UX designer`],
    ['name', 'twitter:card', 'summary'], ['name', 'twitter:title', seo.title], ['name', 'twitter:description', seo.description],
    ['name', 'twitter:image', seo.image], ['name', 'twitter:image:alt', `${profile.name} — developer and UI/UX designer`],
  ];
  return `<title>${attribute(seo.title)}</title>\n<link rel="canonical" href="${siteUrl}" />\n` +
    metas.map(([key, value, content]) => `<meta ${key}="${value}" content="${attribute(content)}" />`).join('\n') +
    `\n<script id="portfolio-structured-data" type="application/ld+json">${safeJson(seo.graph)}</script>`;
}

export function publicIntroduction(profile = siteContentDefaults.profile) {
  return `<main class="wrap section-block" id="home"><h1>${escapeHtml(profile.name)}</h1><p>${escapeHtml(profile.role)} · ${escapeHtml(profile.location)}</p><h2>About ${escapeHtml(profile.name)}</h2><p>${escapeHtml(profile.aboutIntro)}</p><p>${escapeHtml(profile.aboutDescription)}</p><h2>Education</h2><p>${escapeHtml([profile.educationInstitution, profile.educationQualification, profile.educationLevel, profile.educationCompletion].filter(Boolean).join(' · '))}</p><nav aria-label="Portfolio sections"><a href="#featured">Projects</a> · <a href="#skills">Skills</a> · <a href="#journey">Professional journey</a> · <a href="#contact">Contact</a></nav><p>${['github', 'linkedin'].filter(key => externalUrl(profile[key])).map(key => `<a href="${escapeHtml(externalUrl(profile[key]))}">${key === 'github' ? 'GitHub' : 'LinkedIn'}</a>`).join(' · ')}</p></main>`;
}
