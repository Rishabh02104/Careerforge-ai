import {test} from "node:test";
import assert from "node:assert/strict";
// @ts-expect-error Node's native TypeScript loader requires the explicit extension.
import {checkCode} from "../src/services/codeRunner.ts";
// @ts-expect-error Node's native TypeScript loader requires the explicit extension.
import {findSkills, matchJobs} from "../src/lib/jobs.ts";

test("skill coverage uses exact keywords instead of substrings", () => {
  const skills = findSkills("React TypeScript Node.js. I go to meetups about Reactivity.");
  assert.deepEqual(skills, ["React","TypeScript","Node.js"]);
  assert.equal(matchJobs(skills)[0].matchScore,60);
  assert.equal(matchJobs([])[0].matchScore,0);
});

test("incorrect and nonterminating programs fail without breaking subsequent runs", async () => {
  await assert.rejects(checkCode(1,"function twoSum(){return []}"), /Test 1/);
  await assert.rejects(checkCode(1,"function twoSum(){while(true){}}"), {message:"interrupted"});
  assert.equal(await checkCode(1,`function twoSum(a,t){
    for(let i=0;i<a.length;i++){
      const j=a.indexOf(t-a[i],i+1);
      if(j>=0)return [i,j];
    }
  }`),3);
});
