import assert from "node:assert/strict";
import test from "node:test";
import { sectionFromEngagement } from "../src/lib/section-engagement.ts";

const keys = ["home", "about", "projects", "experience", "skills", "journal", "contact"];
test("passing a section never opens its popup", () => {
  assert.equal(sectionFromEngagement(null, { type: "nearby", key: "about" }, keys), null);
});
test("proximity neither replaces an open popup nor reopens a dismissed one", () => {
  assert.equal(sectionFromEngagement("projects", { type: "nearby", key: "skills" }, keys), "projects");
  assert.equal(sectionFromEngagement(null, { type: "nearby", key: "projects" }, keys), null);
});
test("a click, deliberate hover, and landing each select the requested section", () => {
  for (const type of ["visit", "preview", "arrive"]) {
    assert.equal(sectionFromEngagement(null, { type, key: "skills" }, keys), "skills");
  }
});
test("taking off closes notes; unrelated events and leaving another section do not", () => {
  assert.equal(sectionFromEngagement("about", { type: "flight" }, keys), null);
  assert.equal(sectionFromEngagement("about", { type: "mode", mode: "overview" }, keys), null);
  assert.equal(sectionFromEngagement("about", { type: "progress" }, keys), "about");
  assert.equal(sectionFromEngagement("about", { type: "leave", key: "home" }, keys), "about");
  assert.equal(sectionFromEngagement("about", { type: "visit", key: "unknown" }, keys), "about");
});
