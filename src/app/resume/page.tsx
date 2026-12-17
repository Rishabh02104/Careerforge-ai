"use client";

import {progressKey} from "@/lib/progress";
import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ResumeAnalysis } from "@/services/resumeAnalyzer";
import { useAuth } from "@/context/AuthContext";

type UploadState = "idle" | "analyzing" | "done" | "error";

function ScoreRing({ score, color, size = 80 }: { score: number; color: string; size?: number }) {
  const r = size / 2 - 8;
  const circ = 2 * Math.PI * r;
  const offset = circ - (score / 100) * circ;

  return (
    <div className="relative shrink-0 flex items-center justify-center" style={{ width: size, height: size }}>
      <svg className="absolute" width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle
          cx={size / 2} cy={size / 2} r={r}
          fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="6"
        />
        <motion.circle
          cx={size / 2} cy={size / 2} r={r}
          fill="none" stroke={color} strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={circ}
          initial={{ strokeDashoffset: circ }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.5, ease: "easeOut", delay: 0.3 }}
          style={{ transform: "rotate(-90deg)", transformOrigin: "center" }}
        />
      </svg>
      <motion.span
        className="font-bold text-white"
        style={{ fontSize: size * (Number.isInteger(score) ? 0.22 : 0.18) }}
        initial={{ opacity: 0, scale: 0.5 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.8 }}
      >
        {score}
      </motion.span>
    </div>
  );
}

function AnalysisResult({ analysis }: { analysis: ResumeAnalysis }) {
const scoreColor =
  analysis.overallScore === 0
    ? "#f87171"
    : analysis.overallScore >= 80
    ? "#22d3ee"
    : analysis.overallScore >= 60
    ? "#a78bfa"
    : "#f87171";

  const scoreLabel = analysis.overallScore >= 90 ? "Excellent"
    : analysis.overallScore >= 80 ? "Strong"
    : analysis.overallScore >= 65 ? "Room to improve" : "Needs work";

  const subScores = [
    { key: "ats", label: "ATS readability",    value: analysis.atsScore,        color: "#22d3ee" },
    { key: "keywords", label: "Skill evidence",     value: analysis.keywordsScore,   color: "#8b5cf6" },
    { key: "structure", label: "Text structure",   value: analysis.formattingScore, color: "#06b6d4" },
    { key: "experience", label: "Experience",   value: analysis.experienceScore, color: "#a78bfa" },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="flex flex-col gap-6"
    >
      {/* Overall score */}
      <div className="rounded-2xl border border-white/10 bg-white/3 backdrop-blur-xl p-6">
        <div className="flex flex-col sm:flex-row items-center gap-6">
          <ScoreRing score={analysis.overallScore} color={scoreColor} size={100} />
          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <span className="text-2xl font-bold text-white">{scoreLabel}</span>
              <span
                className="text-xs px-2 py-0.5 rounded-full border font-medium"
                style={{ color: scoreColor, borderColor: scoreColor + "33", background: scoreColor + "11" }}
              >
                {analysis.jobTitleMatch}
              </span>
            </div>
            <p className="text-slate-400 text-sm leading-relaxed">{analysis.summary}</p>
            <p className="mt-3 text-sm text-cyan-300">
              ({subScores.map(s => s.value).join(" + ")}) / 4 = {analysis.overallScore} out of 100
            </p>
            <p className="mt-1 text-xs text-slate-400">CareerForge estimate based on extracted text. Visual layout and fit for a specific vacancy are not scored.</p>
          </div>
        </div>
      </div>

      {/* Sub scores */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {subScores.map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="rounded-2xl border border-white/8 bg-white/3 p-4 flex flex-col items-center gap-2"
            whileHover={{ y: -3, borderColor: s.color + "44" }}
          >
            <ScoreRing score={s.value} color={s.color} size={64} />
            <span className="text-[11px] text-slate-400 text-center">{s.label}</span>
            <details className="w-full text-xs leading-relaxed">
              <summary className="text-center cursor-pointer text-cyan-300">Score breakdown</summary>
              {analysis.checks[s.key].map(row => <div key={row.label} className="flex justify-between gap-1 border-t border-white/10 py-2 mt-1">
                <span className="text-slate-300">{row.label}</span>
                <span className={row.passed ? "text-green-300" : "text-amber-300"}>{row.passed ? row.points : 0}/{row.points}</span>
              </div>)}
            </details>
          </motion.div>
        ))}
      </div>

      {/* Strengths + Improvements */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
          className="rounded-2xl border border-green-500/15 bg-green-500/5 p-5"
        >
          <h3 className="text-sm font-semibold text-green-400 mb-3 flex items-center gap-2">
            <span>✅</span> Strengths
          </h3>
          <ul className="flex flex-col gap-2">
            {analysis.strengths.map((s, i) => (
              <motion.li
                key={i}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 + i * 0.08 }}
                className="flex items-start gap-2 text-sm text-slate-300"
              >
                <span className="text-green-400 mt-0.5 text-xs">✦</span>
                {s}
              </motion.li>
            ))}
          </ul>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
          className="rounded-2xl border border-amber-500/15 bg-amber-500/5 p-5"
        >
          <h3 className="text-sm font-semibold text-amber-400 mb-3 flex items-center gap-2">
            <span>⚡</span> Improvements
          </h3>
          <ul className="flex flex-col gap-2">
            {analysis.improvements.map((s, i) => (
              <motion.li
                key={i}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 + i * 0.08 }}
                className="flex items-start gap-2 text-sm text-slate-300"
              >
                <span className="text-amber-400 mt-0.5 text-xs">→</span>
                {s}
              </motion.li>
            ))}
          </ul>
        </motion.div>
      </div>

      {!analysis.localOnly && (analysis.missingKeywords.length > 0 || analysis.suggestedKeywords.length > 0) && (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="rounded-2xl border border-white/8 bg-white/3 p-5"
      >
        <h3 className="text-sm font-semibold text-white mb-4">Keyword Analysis</h3>
        <div className="flex flex-col gap-4">
          <div>
            <p className="text-[10px] text-red-400 uppercase tracking-widest mb-2">Potential gaps · include only if accurate</p>
            <div className="flex flex-wrap gap-2">
              {analysis.missingKeywords.map((k, i) => (
                <motion.span
                  key={k}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.6 + i * 0.05 }}
                  className="text-xs px-3 py-1 rounded-full border border-red-500/20 bg-red-500/8 text-red-400"
                >
                  {k}
                </motion.span>
              ))}
            </div>
          </div>
          <div>
            <p className="text-[10px] text-cyan-400 uppercase tracking-widest mb-2">Skills to support with examples</p>
            <div className="flex flex-wrap gap-2">
              {analysis.suggestedKeywords.map((k, i) => (
                <motion.span
                  key={k}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.7 + i * 0.05 }}
                  className="text-xs px-3 py-1 rounded-full border border-cyan-500/20 bg-cyan-500/8 text-cyan-400"
                >
                  + {k}
                </motion.span>
              ))}
            </div>
          </div>
        </div>
      </motion.div>

      )}
      {/* Actions */}
      <div className="flex gap-3 flex-wrap">
        <Link href="/dashboard">
          <motion.button
            className="rounded-xl bg-cyan-500 px-6 py-2.5 text-sm font-semibold text-black"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
          >
            Save to Dashboard →
          </motion.button>
        </Link>
        <Link href="/practice">
          <motion.button
            className="rounded-xl border border-purple-500/30 bg-purple-500/10 px-6 py-2.5 text-sm text-purple-400"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
          >
            Practice Interview →
          </motion.button>
        </Link>
      </div>
    </motion.div>
  );
}

export default function ResumePage() {
  const { user } = useAuth();
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadState, setUploadState] = useState<UploadState>("idle");
  const [analysis, setAnalysis] = useState<ResumeAnalysis | null>(null);
  const [fileName, setFileName] = useState("");
  const [dragOver, setDragOver] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [showPasteFallback, setShowPasteFallback] = useState(false);
  const [pastedText, setPastedText] = useState("");

  const [retryFile, setRetryFile] = useState<File | null>(null);

  async function analyze(input: File | string) {
    setRetryFile(null);
    const key = progressKey("cf_last_resume_analysis");
    setFileName(typeof input === "string" ? "Pasted Resume Text" : input.name);
    setUploadState("analyzing");
    setErrorMsg("");
    setAnalysis(null);
    try {
      const form = new FormData();
      if (typeof input !== "string") {
        if (input.size > 4 * 1024 * 1024) throw new Error("File exceeds 4 MB. Paste the text instead.");
        form.append("file", input);
      }
      const response = await fetch("/api/analyze-resume", {
        method: "POST",
        ...(typeof input === "string"
          ? {headers: {"Content-Type":"application/json"}, body: JSON.stringify({text: input})}
          : {body: form}),
      });
      const result = await response.json().catch(() => null);
      if (!response.ok || !result) {
        if (response.status === 422) setShowPasteFallback(true);
        throw new Error(result?.error || "Analysis unavailable. Try again.");
      }
      try { localStorage.setItem(key, JSON.stringify(result)); }
      catch { /* Private browsing can block storage. Still display the analysis. */ }
      setAnalysis(result);
      setUploadState("done");
      setPastedText("");
      setShowPasteFallback(false);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Analysis failed.");
      if (typeof input !== "string" && input.size <= 4 * 1024 * 1024 && input.size && /\.(txt|pdf|docx)$/i.test(input.name)) {
        setRetryFile(input);
      }
      setUploadState("error");
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) analyze(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) analyze(file);
  };

  return (
    <main className="min-h-screen bg-[#050816] text-white px-6 py-10">
      <div className="max-w-4xl mx-auto">

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <Link href={user ? "/dashboard" : "/"} className="text-cyan-400 text-sm hover:underline mb-4 inline-block">
            ← Back
          </Link>
          <div className="flex items-center gap-3 mb-2">
            <div className="inline-block rounded-full border border-cyan-500/25 bg-cyan-500/10 px-4 py-1.5 text-xs text-cyan-400">
              📄 AI Resume Analyzer
            </div>
          </div>
          <h1 className="text-4xl font-bold">
            Analyze Your{" "}
            <span className="bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
              Resume
            </span>
          </h1>
          <p className="text-slate-400 mt-2 text-sm max-w-xl">
            Get an evidence-based resume review with a score breakdown and specific edits.
          </p>
        </motion.div>

        {/* Upload zone */}
        <AnimatePresence mode="wait">
          {uploadState === "idle" || uploadState === "error" ? (
            <motion.div
              key="upload"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="mb-8"
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.docx,.txt"
                className="hidden"
                onChange={handleFileChange}
              />

              <motion.div
                role="button" tabIndex={0}
                onKeyDown={e => {if (e.key === "Enter" || e.key === " ") {e.preventDefault();fileInputRef.current?.click()}}}
                onClick={() => fileInputRef.current?.click()}
                onDragOver={e => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onDrop={handleDrop}
                animate={dragOver ? { scale: 1.02, borderColor: "rgba(34,211,238,0.6)" } : {}}
                className="relative rounded-2xl border-2 border-dashed border-white/15 bg-white/2 p-12 text-center cursor-pointer transition-all hover:border-cyan-500/40 hover:bg-cyan-500/3"
              >
                {/* Animated dots */}
                <motion.div
                  className="absolute inset-0 rounded-2xl pointer-events-none overflow-hidden"
                  animate={{ opacity: dragOver ? 0.3 : 0 }}
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/10 to-blue-500/10" />
                </motion.div>

                <motion.div
                  className="text-5xl mb-4"
                  animate={{ y: [0, -6, 0] }}
                  transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
                >
                  📄
                </motion.div>
                <h3 className="text-lg font-semibold text-white mb-2">
                  {dragOver ? "Drop it here!" : "Drop your resume here"}
                </h3>
                <p className="text-slate-400 text-sm mb-4">
                  or click to browse files
                </p>
                <span className="text-[10px] text-slate-500 border border-white/10 rounded-full px-3 py-1">
                  PDF · DOCX · TXT · 4 MB max
                </span>

                </motion.div>
                <button className="mt-4 text-cyan-400" aria-expanded={showPasteFallback}
                  onClick={() => setShowPasteFallback(v => !v)}>
                  {showPasteFallback ? "Hide text editor" : "Paste resume text"}
                </button>
                {(errorMsg || showPasteFallback) && (
                  <div className="mt-4 flex flex-col gap-3">
                    {errorMsg && <motion.p role="alert"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="text-red-400 text-sm"
                    >
                      ⚠️ {errorMsg}
                    </motion.p>}
                    {retryFile && (
                      <button className="text-sm text-cyan-400 break-all" onClick={() => analyze(retryFile)}>
                        Retry analysis of {retryFile.name}
                      </button>
                    )}
                    {showPasteFallback && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="w-full max-w-xl mx-auto flex flex-col gap-3 p-4 bg-white/5 border border-white/10 rounded-2xl"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <textarea
                          value={pastedText}
                          onChange={(e) => setPastedText(e.target.value)}
                          placeholder="Paste your resume content here (experience, skills, projects)..."
                          rows={6}
                          className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-600 focus:outline-none focus:border-cyan-500/40 resize-none leading-relaxed transition"
                        />
                        <motion.button
                          onClick={() => analyze(pastedText)}
                          className="rounded-xl bg-cyan-500 py-2.5 font-semibold text-black text-xs shadow-lg shadow-cyan-500/10"
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.97 }}
                        >
                          Analyze Pasted Resume →
                        </motion.button>
                      </motion.div>
                    )}
                  </div>
                )}
            </motion.div>
          ) : uploadState === "analyzing" ? (
            <motion.div
              key="loading"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mb-8 rounded-2xl border border-white/10 bg-white/3 backdrop-blur-xl p-10 text-center"
            >
              {/* Animated core */}
              <div className="relative w-20 h-20 mx-auto mb-6">
                {[0, 1, 2].map(i => (
                  <motion.div
                    key={i}
                    className="absolute inset-0 rounded-full border border-cyan-500/30"
                    animate={{ scale: [1, 1.8, 1], opacity: [0.6, 0, 0.6] }}
                    transition={{ duration: 2, repeat: Infinity, delay: i * 0.6 }}
                  />
                ))}
                <div className="absolute inset-0 flex items-center justify-center">
                  <motion.div
                    className="w-10 h-10 rounded-full bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center text-xl"
                    animate={{ rotate: 360 }}
                    transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                  >
                    🔍
                  </motion.div>
                </div>
              </div>

              <h3 className="text-lg font-semibold text-white mb-2">
                Analyzing {fileName}
              </h3>

              <p role="status" className="text-cyan-400">Waiting for the resume analysis...</p>
            </motion.div>
          ) : null}
        </AnimatePresence>

        {/* Results */}
        <AnimatePresence>
          {uploadState === "done" && analysis && (
            <div>
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h2 className="text-xl font-bold text-white">Analysis Results</h2>
                  <p className="text-slate-400 text-xs mt-0.5">{fileName}</p>
                </div>
                <motion.button
                  onClick={() => {
                    setUploadState("idle");
                    setAnalysis(null);
                    setFileName("");
                  }}
                  className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-xs text-slate-300"
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                >
                  ↑ Upload New Resume
                </motion.button>
              </div>
              <AnalysisResult analysis={analysis} />
            </div>
          )}
        </AnimatePresence>
      </div>
    </main>
  );
}
