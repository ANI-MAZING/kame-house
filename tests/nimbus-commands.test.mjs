import assert from "node:assert/strict";
import test from "node:test";
import { parseNimbusCommand } from "../src/lib/nimbus-commands.ts";

test("the requested summary command and common dictated variations produce a biography", () => {
  for (const request of ["give summary about Aniruddha", "Give me a summary about Aniruddha.", "Who is Aniruddha Gharat?", "Tell me about Aniruddha", "Summarise Aniruddha’s background, please.", "Introduce yourself", "Summary"]) {
    assert.deepEqual(parseNimbusCommand(request), { kind: "summary" }, request);
  }
});
test("dictated navigation handles punctuation, polite wording, and section aliases", () => {
  const cases = [["Please, show my projects!", "projects"], ["Open skills.", "skills"], ["Take me home", "home"], ["Show my work experience", "experience"], ["Visit Goku’s childhood home", "about"], ["Go to Dende’s Lookout", "skills"], ["Open the Capsule Corp spaceship", "contact"], ["Read the journal", "journal"], ["Show Folio", "projects"]];
  for (const [text, key] of cases) assert.deepEqual(parseNimbusCommand(text), { kind: "visit", key }, text);
});
test("lighting and map commands route independently from navigation", () => {
  assert.deepEqual(parseNimbusCommand("Night mode"), { kind: "lighting", night: true });
  assert.deepEqual(parseNimbusCommand("Turn off night mode"), { kind: "lighting", night: false });
  assert.deepEqual(parseNimbusCommand("Switch to daylight"), { kind: "lighting", night: false });
  assert.deepEqual(parseNimbusCommand("Show the whole planet"), { kind: "overview" });
});
test("the imported portfolio products are reachable by their names", () => {
  for (const name of ["Orange", "GoGym", "QKD Xplore", "SnapUI", "Vorde", "Auspex Enterprises"])
    assert.deepEqual(parseNimbusCommand(`Show ${name}`), { kind: "visit", key: "projects" });
});
test("negated, ambiguous, unsupported, and unrelated requests do not execute commands", () => {
  for (const text of ["", "Don't open projects", "Open skills and projects", "Open projects and enable night mode", "Day and night mode", "Give a summary about someone else", "What is his favorite food?", "a".repeat(241)]) {
    assert.deepEqual(parseNimbusCommand(text), { kind: "unknown" }, text);
  }
});
