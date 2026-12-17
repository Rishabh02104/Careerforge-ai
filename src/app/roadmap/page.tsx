"use client";

import {progressKey} from "@/lib/progress";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";

import {PATHS, type RoadmapNode, type RoadmapPath, type RoadmapCategory, type NodeStatus} from "@/lib/paths";

function NodeCard({
  node,
  isSelected,
  onClick,
  color,
}: {
  node: RoadmapNode;
  isSelected: boolean;
  onClick: () => void;
  color: string;
}) {
  const statusConfig = {
    completed: { icon: "✓", bg: "bg-green-500/10", border: "border-green-500/30", text: "text-green-400" },
    current:   { icon: "▶", bg: "bg-cyan-500/10",  border: "border-cyan-500/30",  text: "text-cyan-400"  },
    locked:    { icon: "🔒", bg: "bg-white/3",      border: "border-white/8",      text: "text-slate-500" },
  }[node.status];

  return (
    <motion.button
      onClick={onClick}
      className={`w-full text-left rounded-2xl border p-4 transition-all ${statusConfig.bg} ${
        isSelected
          ? "border-opacity-100 shadow-lg"
          : statusConfig.border
      } ${node.status === "locked" ? "opacity-40 cursor-not-allowed" : ""}`}
      style={isSelected ? { borderColor: color + "80", boxShadow: `0 0 20px ${color}20` } : {}}
      whileHover={node.status !== "locked" ? { x: 4 } : {}}
      whileTap={node.status !== "locked" ? { scale: 0.98 } : {}}
      disabled={node.status === "locked"}
    >
      <div className="flex items-start gap-3">
        {/* Status icon */}
        <div
          className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5 border ${statusConfig.border} ${statusConfig.bg} ${statusConfig.text}`}
        >
          {statusConfig.icon}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2 mb-1">
            <h4 className={`font-semibold text-sm ${node.status === "locked" ? "text-slate-500" : "text-white"}`}>
              {node.title}
            </h4>
            <span className="text-[10px] text-slate-500 flex-shrink-0">
              {node.estimatedWeeks}w
            </span>
          </div>
          <p className="text-xs text-slate-500 leading-relaxed line-clamp-2">
            {node.desc}
          </p>
          {node.status !== "locked" && (
            <div className="flex items-center gap-1.5 mt-2">
              <span
                className="text-[10px] font-medium px-2 py-0.5 rounded-full"
                style={{ color, background: color + "15", border: `1px solid ${color}25` }}
              >
                +{node.xp} XP
              </span>
            </div>
          )}
        </div>
      </div>
    </motion.button>
  );
}

function NodeDetail({
  node,
  color,
  onMarkComplete,
}: {
  node: RoadmapNode;
  color: string;
  onMarkComplete: () => void;
}) {
  return (
    <motion.div
      key={node.id}
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ duration: 0.3 }}
      className="flex flex-col gap-5"
    >
      {/* Header */}
      <div>
        <div className="flex items-center gap-3 mb-2">
          <div
            className={`text-xs font-semibold px-3 py-1 rounded-full border ${
              node.status === "completed"
                ? "bg-green-500/10 text-green-400 border-green-500/20"
                : node.status === "current"
                ? "bg-cyan-500/10 text-cyan-400 border-cyan-500/20"
                : "bg-white/5 text-slate-400 border-white/10"
            }`}
          >
            {node.status === "completed"
              ? "✓ Completed"
              : node.status === "current"
              ? "▶ In Progress"
              : "🔒 Locked"}
          </div>
          <span className="text-xs text-slate-500">
            {node.estimatedWeeks} weeks estimated
          </span>
          <span
            className="text-xs font-medium px-2 py-0.5 rounded-full ml-auto"
            style={{ color, background: color + "15", border: `1px solid ${color}25` }}
          >
            +{node.xp} XP
          </span>
        </div>
        <h3 className="text-xl font-bold text-white mb-2">{node.title}</h3>
        <p className="text-slate-400 text-sm leading-relaxed">{node.desc}</p>
      </div>

      {/* Skills */}
      <div>
        <p className="text-[10px] text-slate-400 uppercase tracking-widest mb-3">
          Skills you'll learn
        </p>
        <div className="flex flex-wrap gap-2">
          {node.skills.map((skill) => (
            <span
              key={skill}
              className="text-xs px-3 py-1.5 rounded-full border font-medium"
              style={{
                color,
                background: color + "10",
                border: `1px solid ${color}25`,
              }}
            >
              {skill}
            </span>
          ))}
        </div>
      </div>

      {/* Resources */}
      <div>
        <p className="text-[10px] text-slate-400 uppercase tracking-widest mb-3">
          Recommended resources
        </p>
        <div className="flex flex-col gap-2">
          {node.resources.map((resource, i) => (
            <div
              key={resource}
              className="flex items-center gap-3 rounded-xl border border-white/8 bg-white/3 px-4 py-2.5"
            >
              <span
                className="w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold flex-shrink-0"
                style={{ background: color + "20", color }}
              >
                {i + 1}
              </span>
              <span className="text-sm text-slate-300">{resource}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Action */}
      {node.status === "current" && (
        <motion.button
          onClick={onMarkComplete}
          className="w-full rounded-xl py-3 text-sm font-semibold text-black"
          style={{ background: color }}
          whileHover={{ scale: 1.02, boxShadow: `0 8px 30px ${color}40` }}
          whileTap={{ scale: 0.97 }}
        >
          Mark as Complete ✓
        </motion.button>
      )}
      {node.status === "locked" && (
        <div className="rounded-xl border border-white/8 bg-white/3 py-3 text-sm text-slate-500 text-center">
          🔒 Complete previous steps to unlock
        </div>
      )}
      {node.status === "completed" && (
        <div
          className="rounded-xl py-3 text-sm font-medium text-center"
          style={{
            background: "rgba(34,197,94,0.1)",
            border: "1px solid rgba(34,197,94,0.2)",
            color: "#4ade80",
          }}
        >
          ✓ Completed — great work!
        </div>
      )}
    </motion.div>
  );
}

export default function RoadmapPage() {
  const { user } = useAuth();
  const [selectedPath, setSelectedPath] = useState<RoadmapCategory>("fullstack");
  const [completedNodes, setCompletedNodes] = useState<Record<string, string[]>>({});
  const [selectedNode, setSelectedNode] = useState<string>("fs1");

  // Read progress from localStorage
  useEffect(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem(progressKey("cf_roadmap_progress"));
      if (saved) {
        try {
          setCompletedNodes(JSON.parse(saved));
        } catch (e) {
          console.error(e);
        }
      }
    }
  }, []);

  const currentPath = PATHS.find((p) => p.id === selectedPath)!;

  // Compute dynamic nodes status
  const getDynamicNodes = (path: RoadmapPath): RoadmapNode[] => {
    const completedList = completedNodes[path.id] || [];
    let foundCurrent = false;

    return path.nodes.map((node) => {
      let status: NodeStatus = "locked";
      if (completedList.includes(node.id)) {
        status = "completed";
      } else if (!foundCurrent) {
        status = "current";
        foundCurrent = true;
      }
      return { ...node, status };
    });
  };

  const dynamicNodes = getDynamicNodes(currentPath);
  const currentNode = dynamicNodes.find((n) => n.id === selectedNode) ?? dynamicNodes[0];

  // Reset selected node when path changes to the first active/current node
  useEffect(() => {
    const firstCurrent = dynamicNodes.find((n) => n.status === "current") ?? dynamicNodes.find((n) => n.status === "completed") ?? dynamicNodes[0];
    setSelectedNode(firstCurrent.id);
  }, [selectedPath, completedNodes]);

  // Progress calculation
  const completedCount = dynamicNodes.filter((n) => n.status === "completed").length;
  const totalCount = dynamicNodes.length;
  const progress = Math.round((completedCount / totalCount) * 100);
  const totalXP = dynamicNodes
    .filter((n) => n.status === "completed")
    .reduce((sum, n) => sum + n.xp, 0);

  // Handlers
  const handleMarkComplete = () => {
    const pathCompleted = completedNodes[currentPath.id] || [];
    if (!pathCompleted.includes(currentNode.id)) {
      const updated = {
        ...completedNodes,
        [currentPath.id]: [...pathCompleted, currentNode.id],
      };
      setCompletedNodes(updated);
      if (typeof window !== "undefined") {
        localStorage.setItem(progressKey("cf_roadmap_progress"), JSON.stringify(updated));
      }
    }
  };

  const handleResetProgress = () => {
    if (!window.confirm("Reset progress for " + currentPath.title + "?")) return;
    const updated = {
      ...completedNodes,
      [currentPath.id]: [],
    };
    setCompletedNodes(updated);
    if (typeof window !== "undefined") {
      localStorage.setItem(progressKey("cf_roadmap_progress"), JSON.stringify(updated));
    }
  };

  return (
    <main className="min-h-screen bg-[#050816] text-white">
      <div className="flex flex-col lg:h-dvh lg:overflow-hidden">

        {/* ── Top bar ──────────────────────────────────────────────────────── */}
        <div className="flex flex-wrap items-center justify-between px-4 py-4 border-b border-white/5 flex-shrink-0 gap-4">
          <div className="flex items-center gap-4">
            <Link href="/" className="text-cyan-400 text-sm hover:underline">
              ← Home
            </Link>
            <div className="flex items-center gap-2">
              <span className="text-white font-bold">Career Roadmap</span>
              <span className="text-[10px] border border-cyan-500/20 bg-cyan-500/10 text-cyan-400 rounded-full px-2 py-0.5">
                Interactive
              </span>
            </div>
          </div>

          {/* XP + progress */}
          <div className="flex items-center gap-4 flex-wrap">
            <div className="flex items-center gap-2">
              <span className="text-[10px] text-slate-400 uppercase tracking-widest">
                XP Earned
              </span>
              <span
                className="text-sm font-bold"
                style={{ color: currentPath.color }}
              >
                {totalXP}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-24 h-1.5 bg-white/8 rounded-full overflow-hidden">
                <motion.div
                  className="h-full rounded-full"
                  style={{ background: currentPath.color }}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.8, ease: "easeOut" }}
                />
              </div>
              <span className="text-xs text-slate-400">{progress}%</span>
            </div>

            <motion.button
              onClick={handleResetProgress}
              disabled={completedCount === 0}
              className="rounded-xl border border-red-500/25 bg-red-500/5 hover:bg-red-500/15 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-red-400 disabled:opacity-30 disabled:pointer-events-none transition"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
            >
              Reset Path
            </motion.button>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row flex-1 lg:overflow-hidden">

          {/* ── Path selector sidebar ──────────────────────────────────────── */}
          <div className="hidden lg:flex lg:w-56 border-r border-white/5 flex-col flex-shrink-0 overflow-y-auto">
            <div className="p-4">
              <p className="text-[10px] text-slate-400 uppercase tracking-widest mb-3">
                Career Paths
              </p>
              {PATHS.map((path) => {
                const dynamicPathNodes = getDynamicNodes(path);
                const done = dynamicPathNodes.filter((n) => n.status === "completed").length;
                return (
                  <motion.button
                    key={path.id}
                    onClick={() => setSelectedPath(path.id)}
                    className={`w-full text-left rounded-xl p-3 mb-1.5 border transition ${
                      selectedPath === path.id
                        ? "bg-white/5"
                        : "border-transparent hover:bg-white/3"
                    }`}
                    style={
                      selectedPath === path.id
                        ? { borderColor: path.color + "33" }
                        : {}
                    }
                    whileHover={{ x: 3 }}
                  >
                    <div className="flex items-center gap-2 mb-1.5">
                      <span className="text-base">{path.icon}</span>
                      <span className="text-xs font-medium text-white truncate">
                        {path.title}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-1 bg-white/5 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all"
                          style={{
                            width: `${(done / path.nodes.length) * 100}%`,
                            background: path.color,
                          }}
                        />
                      </div>
                      <span className="text-[9px] text-slate-500">
                        {done}/{path.nodes.length}
                      </span>
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </div>

          {/* ── Node list ──────────────────────────────────────────────────── */}
          <select aria-label="Career path" className="lg:hidden m-4 p-3 bg-slate-900 text-white" value={selectedPath}
            onChange={e=>setSelectedPath(e.target.value as RoadmapCategory)}>
            {PATHS.map(path=><option value={path.id} key={path.id}>{path.title}</option>)}
          </select>
          <div className="w-full lg:w-80 border-r border-white/5 flex flex-col flex-shrink-0">
            <div className="p-4 border-b border-white/5">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-lg">{currentPath.icon}</span>
                <h2 className="font-bold text-white text-sm">
                  {currentPath.title}
                </h2>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                {currentPath.desc}
              </p>
            </div>

            <div className="h-52 lg:h-auto lg:flex-1 overflow-y-auto p-3 flex flex-col gap-2">
              {dynamicNodes.map((node, i) => (
                <div key={node.id} className="relative">
                  {/* Connector line */}
                  {i < dynamicNodes.length - 1 && (
                    <div
                      className="absolute left-7 top-full w-px h-2 z-10"
                      style={{
                        background:
                          node.status === "completed"
                            ? currentPath.color + "60"
                            : "rgba(255,255,255,0.08)",
                      }}
                    />
                  )}
                  <NodeCard
                    node={node}
                    isSelected={selectedNode === node.id}
                    onClick={() => {
                      if (node.status !== "locked") setSelectedNode(node.id);
                    }}
                    color={currentPath.color}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* ── Node detail ─────────────────────────────────────────────────── */}
          <div className="flex-1 overflow-y-auto p-6">
            <AnimatePresence mode="wait">
              <NodeDetail
                key={currentNode.id}
                node={currentNode}
                color={currentPath.color}
                onMarkComplete={handleMarkComplete}
              />
            </AnimatePresence>
          </div>

        </div>
      </div>
    </main>
  );
}
