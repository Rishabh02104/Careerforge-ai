export interface ResumeAnalysis {
  localOnly?: boolean;
  skills: string[];
  checks: Record<string, ScoreCheck[]>;
  overallScore: number;
  atsScore: number;
  keywordsScore: number;
  formattingScore: number;
  experienceScore: number;
  strengths: string[];
  improvements: string[];
  missingKeywords: string[];
  suggestedKeywords: string[];
  summary: string;
  jobTitleMatch: string;
}

interface ScoreCheck {
  label: string;
  points: number;
  passed: boolean;
}

export function averageScore(ats: number, keywords: number, structure: number, experience: number) {
  return (ats + keywords + structure + experience) / 4;
}

// Score only observable text signals. AI suggestions never change the grade.
export function scoreResume(raw: string) {
  const normalize = (s: string) => s.toLowerCase().replace(/\s+/g, " ").trim();
  const text = normalize(raw);
  const lines = [...new Set(raw.split(/(?:[.!?]\s+|[•▪●\n])/).map(normalize).filter(Boolean))];
  const actions = /\b(built|created|designed|implemented|developed|automated|architected|launched|shipped|deployed|delivered|managed|led|trained|analy[sz]ed|optimized|integrated|maintained|wrote|migrated|configured|engineered|evaluated|tested|refactored|reduced|increased|improved|scaled|building|developing|designing|managing)\b/;
  const work = lines.filter(line => actions.test(line) && line.split(" ").length >= 5);
  const role = /\b(engineer|developer|architect|scientist|analyst|manager|specialist|designer|consultant|administrator|intern|researcher|programmer|associate|lead|technician|coordinator|director|accountant|writer|recruiter|marketer|teacher|nurse|assistant|strategist|officer)\b/.test(text);
  const term = /\b(python|java|javascript|typescript|sql|react|next\.?js|node\.?js|postgresql|mongodb|docker|kubernetes|aws|azure|gcp|pytorch|tensorflow|opencv|cnn|unet|fastapi|flask|django|llms?|rag|machine learning|computer vision|nlp|git|linux|excel|tableau|power bi|figma|salesforce|seo|crm|agile|scrum|regression|forecasting|a\/b testing|api[s]?|ci\/cd|c\+\+|rust|golang|html|css|vue|angular|spark|pandas|numpy)(?!\w)/g;
  const applied = work.map(line => new Set(line.match(term))).filter(set => set.size);
  const outcomes = lines.filter(line => line.split(" ").length >= 4 && /\b(reduc\w+|increas\w+|improv\w+|accelerat\w+|achiev\w+|sav\w+|boost\w+|grew|cut|lowered|raised|eliminated|shortened|faster|decreased|outperformed|generated|reached|accuracy|precision|recall|f1.score|latency|throughput)\b/.test(line));
  const metrics = new Set(outcomes.flatMap(line =>
    line.match(/\b\d+(?:[.,]\d+)?\s*(?:%|percent\b|x\b|ms\b|seconds?\b|hours?\b|days?\b|minutes?\b|users?\b|requests?\b|points?\b|usd\b|inr\b)/g) ?? []));
  const check = (label: string, points: number, passed: boolean): ScoreCheck => ({label, points, passed});
  const sections = [
    /\b(experience|employment|work history|projects|internships)\b/,
    /\b(skills|technologies|competencies|technical expertise)\b/,
    /\b(education|qualifications|training|certifications)\b/,
    /\b(summary|profile|objective|about me)\b/,
  ].filter(pattern => pattern.test(text)).length;
  const units = lines.filter(s => s.length > 25);
  const checks = {
    ats: [
      check("Email address", 15, /\b[\w.+-]+@[\w.-]+\.[a-z]{2,}\b/.test(text)),
      check("Explicit role or target title", 20, role),
      check("Recognizable work or project section", 20, /\b(experience|employment|work history|projects|internships)\b/.test(text)),
      check("Dates for work or education", 15, /\b(?:19|20)\d{2}\b/.test(text)),
      check("Contact link or phone number", 15, /https?:|linkedin\.|github\.|\+?\d[\d ().-]{8,}\d/.test(text.replace(/\b\d{4}\s*-\s*\d{4}\b/g,""))),
      check("Readable extracted characters", 15, !/[\uFFFD\u0000]/.test(raw) && /\p{L}{3}/u.test(text)),
    ],
    keywords: [
      check("Recognized role title", 15, role),
      check("Skills or tools section", 15, /\b(skills|technologies|competencies|technical expertise)\b/.test(text)),
      check("Recognized tool in an action statement", 25, applied.length > 0),
      check("Second applied skill in a different example", 25, applied.length >= 2 && new Set(applied.flatMap(set=>[...set])).size >= 2),
      check("Three or more distinct technical terms", 20, new Set(text.match(term)).size >= 3),
    ],
    structure: [
      check("At least two recognizable sections", 25, sections >= 2),
      check("Three or more recognizable sections", 15, sections >= 3),
      check("Date range or ongoing position", 20, /\b(?:19|20)\d{2}\s*(?:[-–—]|to)\s*(?:[a-z]+\s+)?(?:present|current|now|(?:19|20)\d{2})\b/.test(text)),
      check("Separate statements or bullet points", 20, units.length >= 3),
      check("Concise statements without long text blocks", 20, units.length >= 3 && units.every(s=>s.split(/\s+/).length <= 65)),
    ],
    experience: [
      check("Action statement of at least five words", 20, work.length > 0),
      check("Decision explained by a constraint or rationale", 15, work.some(line => /\b(because|instead of|rather than|due to|constraint|trade.off|limited|to (reduce|avoid|prevent|improve|address|replace))\b/.test(line))),
      check("Concrete outcome", 15, outcomes.length > 0),
      check("Measured result", 20, metrics.size > 0),
      check("Second measured result", 15, metrics.size >= 2),
      check("Testing, evaluation or usage terms", 15, /\b(tested|tests|testing|validated|benchmarked|evaluated|cross.validation|active users|adopted by|used by)\b/.test(text)),
    ],
  };
  const total = (rows: ScoreCheck[]) => rows.reduce((sum,row) => sum + (row.passed ? row.points : 0),0);
  const atsScore = total(checks.ats);
  const keywordsScore = total(checks.keywords);
  const formattingScore = total(checks.structure);
  const experienceScore = total(checks.experience);
  return {checks, atsScore, keywordsScore, formattingScore, experienceScore,
    overallScore: averageScore(atsScore, keywordsScore, formattingScore, experienceScore)};
}
