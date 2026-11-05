import test from "node:test";
import assert from "node:assert/strict";
import { processVoiceCommand } from "../voice-assistant.ts";

test("processVoiceCommand parses English SOS triggers", () => {
  const res = processVoiceCommand("Please help me, it's an emergency!");
  assert.equal(res.action, "SOS");
  assert.ok(res.replyText.includes("Emergency SOS"));
});

test("processVoiceCommand parses Hindi / Bengali distress keywords", () => {
  const bachaoRes = processVoiceCommand("Bachao koi mujhe follow kar raha hai");
  assert.equal(bachaoRes.action, "SOS");

  const madadRes = processVoiceCommand("Madad karo jaldi");
  assert.equal(madadRes.action, "SOS");

  const sahajjoRes = processVoiceCommand("Amake sahajjo koro");
  assert.equal(sahajjoRes.action, "SOS");
});

test("processVoiceCommand parses Safe Zones and Journey Guardian queries", () => {
  const zonesRes = processVoiceCommand("Find nearest safe zone or shelter");
  assert.equal(zonesRes.action, "SAFE_ZONES");

  const journeyRes = processVoiceCommand("Start my journey guardian tracking");
  assert.equal(journeyRes.action, "JOURNEY");
});

