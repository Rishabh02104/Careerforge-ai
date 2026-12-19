# CareerForge.AI

[Open CareerForge](https://careerforge-ai-red.vercel.app/) · [Resume scoring tests](tests/resume.test.mts) · [Practice tests](tests/practice.test.mts)

CareerForge helps job seekers review a resume, practice interviews and plan what to study next. It is an active development project built with Next.js, TypeScript and React.

## Resume analysis

Upload a PDF, DOCX or TXT file, or paste resume text. The analyzer separates ATS readability, keywords, structure and experience. The overall score is the arithmetic mean of those four values, independent of generated advice.

An early report returned 92 for scores of 90, 88, 94 and 90. The correct result is **90.5**. The [scoring implementation](src/services/resumeAnalyzer.ts) has regression tests for fractional results, repeated evidence and the distinction between listing a skill and demonstrating its use.

This is a diagnostic rubric, not an employer's ATS or a prediction of hiring outcomes.

## Practice and feedback

The app includes interview practice, coding exercises and career roadmaps. AI feedback depends on the configured provider. Use sample data when testing: text sent for generated feedback can be processed by an external service.

## Local development

Use Node.js 24. Install dependencies with `npm ci`. Set `GROQ_API_KEY` in an untracked `.env.local` for provider-backed features. Optionally specify `GROQ_MODEL`.

```sh
npm run dev
# In a second terminal
node --test tests/resume.test.mts tests/practice.test.mts
npm run build
```

Open http://localhost:3000. Keep provider keys server-side.
