![ CareerForge.AI | Resume analysis and interview practice ](assets/cover.svg)

# CareerForge.AI

[Open CareerForge](https://careerforge-ai-red.vercel.app/) · [Resume scoring tests](tests/resume.test.mts) · [Practice tests](tests/practice.test.mts)

CareerForge helps job seekers review a resume, practice interviews and plan what to study next. It is an active development project built with Next.js, TypeScript and React.

## Start with one resume, then change one thing

Open [Resume Analyzer](https://careerforge-ai-red.vercel.app/resume) and paste a fictional resume. Keep a copy of the first report. Change one bullet to describe a specific action, the tool used and the outcome. Run it again and compare the experience component.

The point of this exercise is to see **which evidence moved the score**. Never invent a result to satisfy the rubric. A concrete description of the work is more useful than an unsupported percentage.

```mermaid
flowchart LR
  A[Upload or paste] --> B[Resume text]
  B --> C[Readability]
  B --> D[Keywords]
  B --> E[Structure]
  B --> F[Experience]
  C & D & E & F --> G[Arithmetic mean]
  B -.-> H[Generated guidance]
  G --> I[Report]
  H --> I
```

## Resume analysis

Upload a PDF, DOCX or TXT file, or paste resume text. The analyzer separates ATS readability, keywords, structure and experience. The overall score is the arithmetic mean of those four values, independent of generated advice.

An early report returned 92 for scores of 90, 88, 94 and 90. The correct result is **90.5**. The [scoring implementation](src/services/resumeAnalyzer.ts) has regression tests for fractional results, repeated evidence and the distinction between listing a skill and demonstrating its use.

This is a diagnostic rubric, not an employer's ATS or a prediction of hiring outcomes.

### Reconstructing the scoring bug

| Component | Example report | What to inspect |
| --- | ---: | --- |
| ATS readability | 90 | Can the parser recover the content? |
| Keywords | 88 | Which terms are present in the document? |
| Structure | 94 | Can a reader locate each section? |
| Experience | 90 | Does the document show how skills were applied? |
| **Mean** | **90.5** | **362 divided by 4** |

The old headline and the breakdown could disagree. The regression test now protects fractional scores as well as whole numbers. The four inputs above are from the original problem report, not a benchmark for other candidates.

### What counts as evidence?

| Change to the input | Expected behavior |
| --- | --- |
| Add dates next to a list of technologies | Dates alone do not demonstrate impact. |
| Repeat one result in two sections | Count that result once. |
| Describe a tool in use and add two distinct results | Give credit for the additional evidence. |

See the [resume tests](tests/resume.test.mts) for the paired examples. They isolate behavior that would be hard to diagnose from a single end-to-end report.

## Practice and feedback

The app includes interview practice, coding exercises and career roadmaps. AI feedback depends on the configured provider. Use sample data when testing: text sent for generated feedback can be processed by an external service.

### A tour through the implementation

- **[Interview practice](src/services/interviewService.ts):** follow the service behind the [interview screen](src/app/interview/page.tsx). Compare the answer with the question before acting on generated advice.
- **[Skill coverage](src/services/practice.ts):** keyword checks distinguish whole terms from accidental substrings. A short skill name embedded in an unrelated word shouldn't count.
- **[Coding practice](src/services/codeRunner.ts):** the test suite includes incorrect and nonterminating submissions, then checks that another program can still run.
- **[Learning roadmap](src/app/roadmap/page.tsx):** use a specific gap from practice as a study target, then revisit the same question to see whether the explanation improves.

## Local development

Use Node.js 24. Install dependencies with `npm ci`. Set `GROQ_API_KEY` in an untracked `.env.local` for provider-backed features. Optionally specify `GROQ_MODEL`.

```sh
npm run dev
# In a second terminal
node --test tests/resume.test.mts tests/practice.test.mts
npm run build
```

Open http://localhost:3000. Keep provider keys server-side.

---

[Rishavendra Sharma](https://github.com/Rishabh02104) · [Portfolio V2](https://rishavendra-os-v2.vercel.app/) · [Kaggle learning notes](https://rishavendra-os-v2.vercel.app/#kaggle-hub)
