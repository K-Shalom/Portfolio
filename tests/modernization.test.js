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
    assert.match(building, /hardware integration is not yet complete/);
    assert.match(building, /Backend repository/);
    assert.match(building, /Frontend repository/);
    assert.match(renderToStaticMarkup(React.createElement(Journey)), /2027/);
    assert.doesNotMatch(
      renderToStaticMarkup(React.createElement(Skills)),
      /\d+%/,
    );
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
      projectAtHash("#project/rp-smart-attendance-preview", records).title,
      "RP Smart Attendance",
    );
    const { default: CaseStudy } = await vite.ssrLoadModule(
      "/src/features/projects/AttendanceCaseStudy.jsx",
    );
    const markup = renderToStaticMarkup(React.createElement(CaseStudy));
    for (const score of ["0%", "50%", "95%", "100%", "80%"])
      assert.ok(markup.includes(score));
    assert.match(markup, /integration remains in progress/);
    assert.match(markup, /not deployed across Rwanda Polytechnic/);
    assert.match(markup, /not an application screenshot/);
    assert.match(markup, /Backend repository/);
    assert.match(markup, /Frontend repository/);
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
