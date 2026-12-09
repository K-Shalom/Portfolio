import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';
import { siteDocument } from '../backend/modules/site-content/validation.js';
import { siteContentDefaults } from '../src/features/site-content/defaults.js';
import { validateSiteBackup } from '../database/siteTransfer.js';

test('site documents reject malformed optional values, duplicate topics and unexpected backup fields', () => {
  for (const aliases of [null, false, 'alias']) assert.throws(() => siteDocument('skills', { groups: [{ category: 'Test', skills: [{ name: 'Test', status: 'Not rated', aliases }] }] }));
  for (const activities of [null, false, {}]) assert.throws(() => siteDocument('journey', { milestones: [{ date: 'Now', title: 'Test', activities }] }));
  assert.throws(() => siteDocument('profile', { name: 'Test', heroIntro: false }));
  assert.throws(() => siteDocument('skills', { groups: [{ category: 'Test', skills: [] }, { category: 'test', skills: [] }] }));
  assert.throws(() => siteDocument('skills', { groups: [{ category: 'Test', skills: [{ name: 'One', status: 'Familiar' }, { name: 'one', status: 'Familiar' }] }] }));
  assert.throws(() => validateSiteBackup({ format: 1, sections: [], private: true }));
  assert.throws(() => validateSiteBackup({ format: 1, sections: [{ section: 'profile', revision: 0, document: { name: 'Test' } }] }));
});

test('profile documents validate assistant settings and published FAQ JSON', () => {
  const valid = siteDocument('profile', {
    ...siteContentDefaults.profile,
    assistantEnabled: true,
    assistantFaqs: JSON.stringify([{ id: 'faq-1', question: 'How to contact?', answer: 'Use the contact form.', alternatives: ['Reach Shalom'], category: 'Contact', keywords: ['email'], priority: 80, published: true }]),
  });
  assert.equal(valid.assistantEnabled, true);
  assert.match(valid.assistantFaqs, /How to contact/);
  assert.throws(() => siteDocument('profile', { ...siteContentDefaults.profile, assistantEnabled: 'yes' }));
  assert.throws(() => siteDocument('profile', { ...siteContentDefaults.profile, assistantFaqs: '{bad json' }));
  assert.throws(() => siteDocument('profile', { ...siteContentDefaults.profile, assistantFaqs: JSON.stringify([{ id: 'faq-1', question: 'One', answer: 'Two', published: 'yes' }]) }));
});

test('saved content changes actual public profile, education, skills, journey and optional CV rendering', async () => {
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom' });
  try {
    const load = async file => (await vite.ssrLoadModule('/src/' + file)).default;
    const Hero = await load('features/home/Hero.jsx'), About = await load('features/home/About.jsx');
    const Skills = await load('features/skills/Skills.jsx'), Journey = await load('features/journey/Journey.jsx');
    const Footer = await load('components/layout/SiteFooter.jsx');
    const profile = { ...siteContentDefaults.profile, name: 'Synthetic Person', heroLineOne: 'Updated heading', cvUrl: 'https://example.test/cv.pdf', educationInstitution: 'Synthetic institution', github: '', linkedin: '' };
    const hero = renderToStaticMarkup(React.createElement(Hero, { profile }));
    assert.match(hero, /Synthetic Person/); assert.match(hero, /Updated heading/); assert.match(hero, /href="https:\/\/example.test\/cv.pdf"/);
    assert.doesNotMatch(renderToStaticMarkup(React.createElement(Hero, { profile: { ...profile, cvUrl: 'javascript:alert(1)' } })), /View CV/);
    assert.match(renderToStaticMarkup(React.createElement(About, { content: profile })), /Synthetic institution/);
    const skills = renderToStaticMarkup(React.createElement(Skills, { groups: [{ category: 'Synthetic discipline', skills: [{ name: 'Synthetic tool', status: 'Practical Experience', aliases: [] }] }] }));
    assert.match(skills, /Synthetic tool/); assert.match(skills, /Synthetic discipline/); assert.doesNotMatch(skills, /PHP · React/);
    const journey = renderToStaticMarkup(React.createElement(Journey, { content: { milestones: [{ date: 'Synthetic date', title: 'Synthetic milestone', activities: [{ title: 'Synthetic activity', text: 'Details' }] }] } }));
    assert.match(journey, /Synthetic milestone/); assert.match(journey, /Synthetic activity/); assert.doesNotMatch(journey, /TAJYIRE/);
    assert.doesNotMatch(renderToStaticMarkup(React.createElement(Footer, { profile })), /GitHub ↗|LinkedIn ↗/);
  } finally { await vite.close(); }
});
