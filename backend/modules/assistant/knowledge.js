import { buildAssistantKnowledge } from '../../../shared/assistantKnowledge.js';
import { siteContentDefaults } from '../../../src/features/site-content/defaults.js';
import { siteDocument } from '../site-content/validation.js';

// Per-process public cache; failed reads are never cached. A write invalidates pending reads too.
export function assistantKnowledgeCache(repository, now = Date.now) {
  let version = 0;
  const entries = new Map();
  const read = async (key, loader) => {
    const cached = entries.get(key);
    if (cached && cached.expires > now()) return { value: await cached.promise, hit: true };
    const revision = version;
    const promise = Promise.resolve().then(loader);
    const entry = { promise, expires: now() + 60000 };
    entries.set(key, entry);
    try { const value = await promise; if (revision !== version && entries.get(key) === entry) entries.delete(key); return { value, hit: false }; }
    catch (error) { if (entries.get(key) === entry) entries.delete(key); throw error; }
  };
  return {
    invalidate() { version++; entries.clear(); },
    async load(question) {
      const keys = ['site'];
      if (!/^(who is shalom|what is .*name|where .*study|how .*contact|how .*reach|what programming languages|.*github)/i.test(question)) keys.push('projects');
      for (const [pattern, key] of [[/article|writing/i, 'articles'], [/certif|credential|award/i, 'certificates'], [/event|hackathon/i, 'events']]) if (pattern.test(question)) keys.push(key);
      const results = await Promise.all(keys.map(key => read(key, () => key === 'site' ? repository.readSiteContent() : repository.assistantList ? repository.assistantList(key) : repository.list(key))));
      const data = Object.fromEntries(keys.map((key, index) => [key, results[index].value]));
      const saved = Object.fromEntries(data.site.map(row => [row.section, siteDocument(row.section, row.document)]));
      return { knowledge: buildAssistantKnowledge({ ...data, profile: { ...siteContentDefaults.profile, ...saved.profile }, skills: saved.skills || siteContentDefaults.skills, journey: saved.journey || siteContentDefaults.journey }), cacheHit: results.every(item => item.hit) };
    },
  };
}
