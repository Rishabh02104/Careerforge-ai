import assert from "node:assert/strict";
import {test} from "node:test";
// @ts-expect-error Native Node TypeScript tests require explicit file extensions.
import {averageScore, scoreResume} from "../src/services/resumeAnalyzer.ts";

test("overall score is the exact mean, including fractional points", () => {
  assert.equal(averageScore(90,88,94,90),90.5);
  assert.equal(averageScore(0,0,0,0),0);
});

test("a skills list and dates are not evidence of impact", () => {
  const raw = "Skills: React, SQL, Python. Education: 2022 to 2025.";
  const report = scoreResume(raw);
  assert.equal(report.experienceScore,0);
  // Section heading (15) and three terms (20), no applied skill credit.
  assert.equal(report.keywordsScore,35);
});

test("one verified result receives credit only once", () => {
  const metric = "Reduced latency by 30%";
  const report = scoreResume(metric + ". " + metric);
  assert.equal(report.experienceScore,35);
  for (const rows of Object.values(report.checks)) {
    assert.equal(rows.reduce((sum,row)=>sum+row.points,0),100);
  }
});

test("applied skills and two distinct results improve the same resume", () => {
  const base = "Software Engineer\nSkills: React, SQL, Python\nExperience\n2022-2025";
  const raw = base + "\nBuilt a React dashboard that reduced latency by 30%. Designed SQL reports that saved 12 hours per week.";
  const result = scoreResume(raw);
  assert.deepEqual(scoreResume(raw),result);
  assert.ok(result.keywordsScore > scoreResume(base).keywordsScore);
  assert.equal(result.experienceScore,70);
  assert.equal(result.overallScore,(result.atsScore + result.keywordsScore + result.formattingScore + result.experienceScore)/4);
});
