import { projectContent } from "./fixtures/projectContent.js";
/* global process */
import test from "node:test";
import assert from "node:assert/strict";
import { createServer } from "vite";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import {
  filterProjects,
  externalProjectUrl,
} from "../src/features/projects/projectModel.js";

test("project archive preserves records, filters categories/search and never exposes drafts", () => {
  const records = [
    {
      id: "existing-one",
      title: "Attendance",
      description: "Timetable integration",
      categories: ["IoT"],
      tags: ["ESP32"],
    },
    {
      id: "existing-two",
      title: "Website",
      description: "Public work",
      categories: ["Web"],
      languages: ["PHP"],
    },
    { id: "private", title: "Secret", published: false, categories: ["Web"] },
  ];
  const before = JSON.stringify(records);
  assert.deepEqual(
    filterProjects(records, "All", "").map((item) => item.id),
    ["existing-one", "existing-two"],
  );
  assert.equal(filterProjects(records, "IoT", " esp32 ")[0].id, "existing-one");
  assert.equal(filterProjects(records, "Web", "php")[0].id, "existing-two");
  assert.equal(filterProjects(records, "All", "secret").length, 0);
  assert.equal(JSON.stringify(records), before);
});

test("project actions reject placeholders, executable URLs and embedded credentials", () => {
  for (const value of [
    "#",
    "",
    "javascript:alert(1)",
    "https://user:password@example.test",
  ])
    assert.equal(externalProjectUrl(value), null);
  assert.equal(
    externalProjectUrl("https://github.com/K-Shalom"),
    "https://github.com/K-Shalom",
  );
});

test("homepage tells the confirmed story and retains keyboard-accessible section links", async () => {
  const vite = await createServer({
    server: { middlewareMode: true },
    appType: "custom",
  });
  try {
    const { default: Hero } = await vite.ssrLoadModule(
      "/src/features/home/Hero.jsx",
    );
    const { default: Building } = await vite.ssrLoadModule(
      "/src/features/home/CurrentlyBuilding.jsx",
    );
    const { default: Journey } = await vite.ssrLoadModule(
      "/src/features/journey/Journey.jsx",
    );
    const { default: Skills } = await vite.ssrLoadModule(
      "/src/features/skills/Skills.jsx",
    );
    const { default: Articles } = await vite.ssrLoadModule(
      "/src/features/articles/Articles.jsx",
    );
    const { default: FormField } = await vite.ssrLoadModule(
      "/src/components/ui/FormField.jsx",
    );
    const hero = renderToStaticMarkup(React.createElement(Hero));
    assert.match(hero, /id="hero-title"/);
    assert.match(hero, /href="#featured"/);
    assert.match(hero, /href="#contact"/);
    const building = renderToStaticMarkup(React.createElement(Building));
    assert.equal(building, "");
    assert.match(renderToStaticMarkup(React.createElement(Journey)), /2027/);
    assert.doesNotMatch(
      renderToStaticMarkup(React.createElement(Skills)),
      /\d+%/,
    );
    const skills = renderToStaticMarkup(React.createElement(Skills));
    assert.match(skills, /Find a tool or discipline/);
    assert.match(skills, /13 disciplines shown/);
    assert.match(skills, /Cybersecurity/);
    assert.match(skills, /Currently Learning/);
    assert.match(skills, /Not rated/);
    assert.doesNotMatch(skills, /<progress|<meter/);
    const journey = renderToStaticMarkup(React.createElement(Journey));
    assert.match(journey, /May 4–June 19, 2026/);
    assert.match(journey, /TAJYIRE Electronics\/Group/);
    assert.match(journey, /LCD 20x4 I2C/);
    assert.match(journey, /Class Representative/);
    const articles = renderToStaticMarkup(
      React.createElement(Articles, {
        articles: [
          { id: "one", title: "A visible article", summary: "A note." },
        ],
      }),
    );
    assert.match(articles, /Search articles &amp; topics/);
    assert.doesNotMatch(articles, /opacity:0/);
    const field = renderToStaticMarkup(
      React.createElement(FormField, {
        label: "Your message",
        name: "message",
        multiline: true,
        value: "Existing text",
        onChange: () => {},
      }),
    );
    const label = field.match(/<label for="([^"]+)">Your message<\/label>/);
    assert.ok(
      label,
      "The textarea has a separate explicit label that excludes its entered value.",
    );
    assert.ok(field.includes(`id="${label[1]}"`));
  } finally {
    await vite.close();
  }
});

test("hosted review mode blocks submissions and authenticated access before any network request", async () => {
  const prior = process.env.VITE_REVIEW_PREVIEW;
  process.env.VITE_REVIEW_PREVIEW = "true";
  const vite = await createServer({
    server: { middlewareMode: true },
    appType: "custom",
  });
  const originalFetch = globalThis.fetch;
  let calls = 0;
  globalThis.fetch = async () => {
    calls++;
    throw new Error("Unexpected network request");
  };
  try {
    const client = await vite.ssrLoadModule("/src/services/api.js");
    for (const path of [
      "/api/request-admin-code",
      "/api/send-email",
      "/api/assistant",
      "/api/projects",
    ]) {
      await assert.rejects(
        client.apiRequest(path, { method: "POST", body: {} }),
        /read-only/,
      );
    }
    await assert.rejects(
      client.apiRequest("/api/projects?includeDrafts=true", { admin: true }),
      /read-only/,
    );
    assert.equal(calls, 0);
  } finally {
    globalThis.fetch = originalFetch;
    if (prior === undefined) delete process.env.VITE_REVIEW_PREVIEW;
    else process.env.VITE_REVIEW_PREVIEW = prior;
    await vite.close();
  }
});

test("case-study routes preserve public visibility and reject malformed links", async () => {
  const vite = await createServer({
    server: { middlewareMode: true },
    appType: "custom",
  });
  try {
    const { projectAtHash } = await vite.ssrLoadModule(
      "/src/features/projects/useProjectRoute.js",
    );
    const records = [
      { id: "real project", title: "Public" },
      { id: "draft", published: false },
    ];
    assert.equal(projectAtHash("#project/real%20project", records), records[0]);
    assert.equal(projectAtHash("#project/draft", records), null);
    assert.equal(projectAtHash("#project/%ZZ", records), null);
    assert.equal(projectAtHash("#project/missing", records), null);
    assert.equal(
      projectAtHash("#project/rp-smart-attendance-preview", records),
      null,
    );
    const { default: Media } = await vite.ssrLoadModule(
      "/src/features/projects/ProjectMedia.jsx",
    );
    const media = renderToStaticMarkup(
      React.createElement(Media, {
        src: "/existing.png",
        title: "Existing project",
      }),
    );
    assert.match(media, /Expand cover image/);
    assert.match(media, /not an application screenshot/);
  } finally {
    await vite.close();
  }
});

test("homepage highlights and workbench reflect CMS flags, edits, removal and draft visibility", async () => {
  const vite = await createServer({
    server: { middlewareMode: true },
    appType: "custom",
  });
  try {
    const { homepageProjects } = await vite.ssrLoadModule(
      "/src/features/home/homeProjects.js",
    );
    const { default: Building } = await vite.ssrLoadModule(
      "/src/features/home/CurrentlyBuilding.jsx",
    );
    const { default: Featured } = await vite.ssrLoadModule(
      "/src/features/home/FeaturedWork.jsx",
    );
    const project = {
      id: "synthetic",
      title: "New synthetic project",
      description: "Owner-supplied summary",
      featured: true,
      currentlyBuilding: true,
      status: "In progress",
      role: "Developer",
      nextSteps: ["Test device integration"],
    };
    const draft = {
      ...project,
      id: "private",
      title: "Private draft",
      published: false,
    };
    assert.deepEqual(homepageProjects([project, draft]).building, [project]);
    const render = (Component, projects) =>
      renderToStaticMarkup(
        React.createElement(Component, { projects, onSelect: () => {} }),
      );
    for (const Component of [Building, Featured]) {
      const markup = render(Component, [project, draft]);
      assert.match(markup, /New synthetic project/);
      assert.doesNotMatch(
        markup,
        /Private draft|RP Smart Attendance|Fingerprint sensor/,
      );
      assert.match(
        render(Component, [{ ...project, title: "Updated project" }]),
        /Updated project/,
      );
      assert.equal(render(Component, []), "");
    }
    assert.match(render(Building, [project]), /Test device integration/);
    assert.equal(
      render(Building, [{ ...project, currentlyBuilding: false }]),
      "",
    );
    assert.equal(render(Featured, [{ ...project, featured: false }]), "");
  } finally {
    await vite.close();
  }
});

test("CMS case study renders editable content safely, retains legacy links and orders without mutating records", async () => {
  const vite = await createServer({
    server: { middlewareMode: true },
    appType: "custom",
    cacheDir: ".local-state/test-case-cache",
  });
  try {
    const { homepageProjects } = await vite.ssrLoadModule(
      "/src/features/home/homeProjects.js",
    );
    const records = [
      { id: "old", featured: true },
      { id: "second", featured: true, featuredOrder: 2 },
      { id: "first", featured: true, featuredOrder: 0 },
      { id: "draft", featured: true, featuredOrder: 0, published: false },
    ];
    const original = JSON.stringify(records);
    assert.deepEqual(
      homepageProjects(records).featured.map((row) => row.id),
      ["first", "second", "old"],
    );
    assert.equal(JSON.stringify(records), original);
    const { projectLinks } = await vite.ssrLoadModule(
      "/src/features/projects/projectModel.js",
    );
    const links = projectLinks({
      ...projectContent,
      github: projectContent.repositories[0].url,
      live: projectContent.repositories[0].url,
    });
    assert.equal(links.repositories.length, 2);
    assert.equal(links.live, null);
    const legacyProfile=projectLinks({...projectContent,github:"https://example.test/profile",live:"https://example.test/profile"});
    assert.equal(legacyProfile.repositories.length,2);assert.equal(legacyProfile.live,null);
    assert.equal(
      projectLinks({ github: "https://example.test/legacy" }).repositories[0]
        .url,
      "https://example.test/legacy",
    );
    assert.equal(
      projectLinks({
        repositories: [{ label: "Bad", url: "javascript:alert(1)" }],
      }).repositories.length,
      0,
    );
    const { default: Study } = await vite.ssrLoadModule(
      "/src/features/projects/ProjectCaseStudy.jsx",
    );
    const markup = renderToStaticMarkup(
      React.createElement(Study, {
        project: {
          ...projectContent,
          problemStatement: "<script>alert(1)</script>",
        },
      }),
    );
    assert.match(markup, /&lt;script&gt;/);
    assert.doesNotMatch(markup, /<script>/);
    assert.match(markup, /System &amp; database architecture/);
    assert.match(markup, /Test device/);
    assert.match(markup, /Integration|Planned/);
    assert.match(markup, /80% eligibility threshold/);
    assert.match(markup, /value="0"/);
    assert.match(markup, /Roles &amp; permissions/);
    assert.match(markup, /Code excerpt/);
    assert.match(markup, /Synthetic test lesson/);
    const unsafeCode = renderToStaticMarkup(React.createElement(Study, { project: { codeSnippet: "<script>synthetic()</script>" } }));
    assert.match(unsafeCode, /&lt;script&gt;/);
    assert.doesNotMatch(unsafeCode, /<script>/);
    const { default: Lab } = await vite.ssrLoadModule("/src/features/lab/DeveloperLab.jsx");
    const lab = renderToStaticMarkup(React.createElement(Lab, {
      projects: [{ ...projectContent, id: "lab-one", title: "Synthetic Lab entry", screenshots: projectContent.screenshots.slice(0, 1) }, { ...projectContent, id: "lab-draft", title: "Private Lab entry", published: false }], onSelect: () => {},
    }));
    assert.match(lab, /Synthetic Lab entry/);
    assert.doesNotMatch(lab, /Private Lab entry/);
    assert.match(lab, /Authentic image pending/);
    assert.equal((lab.match(/<option /g) || []).length, 17);
    assert.match(renderToStaticMarkup(React.createElement(Lab, { projects: [], onSelect: () => {} })), /No experiments published yet/);
    const { default: Systems } = await vite.ssrLoadModule("/src/features/projects/ProjectSystems.jsx");
    assert.equal(renderToStaticMarkup(React.createElement(Systems, { project: { title: "RP Smart Attendance" } })), "");
    const changed = renderToStaticMarkup(React.createElement(Systems, { project: {
      architectureNodes: [{ title: "<script>unsafe</script>", status: "Planned" }],
      scoringRules: [{ label: "Changed score", score: 25 }], eligibilityThreshold: 0,
    } }));
    assert.match(changed, /&lt;script&gt;/);
    assert.doesNotMatch(changed, /<script>/);
    assert.match(changed, /25%/);
    assert.match(changed, /0% eligibility threshold/);
    const { default: Fields } = await vite.ssrLoadModule(
      "/src/features/admin/ProjectContentFields.jsx",
    );
    const editor = renderToStaticMarkup(
      React.createElement(Fields, {
        values: projectContent,
        setValues: () => {},
      }),
    );
    for (const label of [
      "Repository links",
      "Screenshot gallery",
      "Featured order",
      "Problem statement",
      "SEO title",
    ])
      assert.ok(editor.includes(label));
    const { default: Inventory } = await vite.ssrLoadModule("/src/features/admin/ProjectInventory.jsx");
    const inventory = renderToStaticMarkup(React.createElement(Inventory, {
      pending: false,
      editor: { items: [{ id: "proj-7", title: "Smart Attendance System (IoT)" }] },
    }));
    assert.match(inventory, /Owner-confirmed identity/);
    assert.match(inventory, /Review existing: Smart Attendance/);
    assert.doesNotMatch(inventory, /Prepare unpublished draft/);
    assert.equal((inventory.match(/<option /g) || []).length, 19);
    const { default: Media } = await vite.ssrLoadModule(
      "/src/features/projects/ProjectMedia.jsx",
    );
    const gallery = renderToStaticMarkup(
      React.createElement(Media, {
        screenshots: projectContent.screenshots,
        title: projectContent.title,
      }),
    );
    assert.match(gallery, /Authentic image not supplied yet/);
    assert.match(gallery, /Choose project image/);
    assert.doesNotMatch(gallery, /<img/);
  } finally {
    await vite.close();
  }
});
