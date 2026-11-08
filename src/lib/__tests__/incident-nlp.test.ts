import test from "node:test";
import assert from "node:assert/strict";
import { analyzeIncidentText } from "../incident-nlp.server.ts";

test("analyzeIncidentText classifies weapon attacks as CRITICAL", () => {
  const result = analyzeIncidentText(
    "A man attacked me with a knife in the dark alleyway and grabbed my bag.",
  );
  assert.equal(result.suggestedSeverity, "CRITICAL");
  assert.equal(result.requiresEmergencyEscalation, true);
  assert.ok(result.threatKeywordsDetected.includes("knife"));
  assert.ok(result.threatKeywordsDetected.includes("attacked"));
});

test("analyzeIncidentText classifies stalking as HIGH", () => {
  const result = analyzeIncidentText(
    "Two unknown persons followed and stalked me for 4 blocks towards metro.",
  );
  assert.equal(result.suggestedSeverity, "HIGH");
  assert.ok(result.threatKeywordsDetected.includes("stalked"));
  assert.ok(result.threatKeywordsDetected.includes("followed"));
});

test("analyzeIncidentText classifies infrastructure issues correctly", () => {
  const result = analyzeIncidentText("The streetlight has been dark and broken near the bus stop.");
  assert.equal(result.suggestedCategory, "POOR_LIGHTING");
  assert.equal(result.requiresEmergencyEscalation, false);
});
