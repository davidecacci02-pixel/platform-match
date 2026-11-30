"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  BarChart3,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import {
  AIStrategyOutput,
  BusinessDiscovery,
  MarketingAssessmentExtension,
} from "@/lib/business-schema";
import { build30DayGrowthPlan } from "@/lib/growth-plan";
import { PLATFORMS_DATA } from "@/lib/platforms";
import { RecommendationEngineResult } from "@/lib/recommendation-engine";
import { SocialIcon } from "./SocialIcon";

interface GrowthPlanTabProps {
  results: RecommendationEngineResult;
  business?: Partial<BusinessDiscovery> | null;
  extension?: Partial<MarketingAssessmentExtension> | null;
  strategy?: AIStrategyOutput | null;
}

export function GrowthPlanTab({
  results,
  business,
  extension,
  strategy,
}: GrowthPlanTabProps) {
  const plan = useMemo(
    () => build30DayGrowthPlan(results, business, extension, strategy),
    [results, business, extension, strategy]
  );

  const storageKey = `platform_match_growth_checklist_${results.calculatedAt || "default"}`;
  const [checkedTasks, setCheckedTasks] = useState<Record<string, boolean>>({});
  const [copiedIdeaIdx, setCopiedIdeaIdx] = useState<number | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === "object") {
          setCheckedTasks(parsed);
        }
      }
    } catch {
      // Ignore storage read errors
    }
  }, [storageKey]);

  const toggleTask = (taskId: string) => {
    setCheckedTasks((prev) => {
      const next = { ...prev, [taskId]: !prev[taskId] };
      try {
        localStorage.setItem(storageKey, JSON.stringify(next));
      } catch {
        // Ignore storage write errors
      }
      return next;
    });
  };

  const resetChecklist = () => {
    setCheckedTasks({});
    try {
      localStorage.removeItem(storageKey);
    } catch {
      // Ignore storage remove errors
    }
  };

  const handleCopyPost = (idx: number, hook: string, cta: string) => {
    if (typeof navigator === "undefined" || !navigator.clipboard) return;
    navigator.clipboard
      .writeText(`Hook: ${hook}\n\nCTA: ${cta}`)
      .then(() => {
        setCopiedIdeaIdx(idx);
        setTimeout(() => setCopiedIdeaIdx((curr) => (curr === idx ? null : curr)), 2000);
      })
      .catch(() => {});
  };

  const totalTasks = plan.weeks.reduce((sum, w) => sum + w.tasks.length, 0);
  const completedTasks = plan.weeks.reduce(
    (sum, w) => sum + w.tasks.filter((t) => checkedTasks[t.id]).length,
    0
  );
  const progressPct = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* 1. Clean Summary & Execution Progress */}
      <section className="bg-white rounded-[2.5rem] p-6 sm:p-9 border border-slate-200/90 shadow-sm space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#002D72] text-white text-[11px] font-black uppercase tracking-wider">
                <Calendar className="w-3.5 h-3.5 text-[#FFB81C]" />
                30-Day Execution Plan
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-100 text-slate-700 text-[11px] font-bold">
                <Clock className="w-3 h-3 text-[#002D72]" />
                {plan.cadenceLabel} ({plan.timeBudgetLabel})
              </span>
            </div>

            <h2 className="text-xl sm:text-2xl font-black text-slate-950 tracking-tight">
              {plan.headline}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 font-medium leading-relaxed">
              {plan.subheadline} <span className="text-slate-800 font-semibold">{plan.effortSplitLabel}.</span>
            </p>
          </div>

          {/* Interactive Progress Widget */}
          <div className="bg-[#FAF9F6] border border-slate-200 rounded-2xl p-4 sm:min-w-[230px] space-y-2.5">
            <div className="flex items-center justify-between text-xs font-black text-slate-900">
              <span>Checklist Progress</span>
              <span className="text-[#002D72]">{progressPct}%</span>
            </div>
            <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-[#002D72] rounded-full transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500">
              <span>
                {completedTasks} of {totalTasks} actions done
              </span>
              {completedTasks > 0 && (
                <button
                  type="button"
                  onClick={resetChecklist}
                  className="inline-flex items-center gap-1 text-slate-500 hover:text-[#002D72] font-bold transition-colors"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Reset</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 2. 4-Week Interactive Roadmap */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {plan.weeks.map((week) => {
          const weekDone = week.tasks.filter((t) => checkedTasks[t.id]).length;
          const isWeekComplete = weekDone === week.tasks.length;

          return (
            <div
              key={week.weekNumber}
              className={`bg-white rounded-[2rem] p-6 border transition-all space-y-4 shadow-sm ${
                isWeekComplete ? "border-emerald-300 bg-emerald-50/20" : "border-slate-200/90"
              }`}
            >
              <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#002D72]/10 text-[#002D72] text-[10px] font-black uppercase tracking-wider">
                      Week {week.weekNumber}
                    </span>
                    <span className="text-[11px] font-bold text-slate-400">{week.daysLabel}</span>
                  </div>
                  <h3 className="font-black text-base sm:text-lg text-slate-950">{week.title}</h3>
                  <p className="text-xs text-slate-500 font-medium">{week.focus}</p>
                </div>

                <span
                  className={`px-2.5 py-1 rounded-full text-[11px] font-black flex-shrink-0 ${
                    isWeekComplete
                      ? "bg-emerald-100 text-emerald-800"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {weekDone}/{week.tasks.length}
                </span>
              </div>

              <ul className="space-y-2.5">
                {week.tasks.map((task) => {
                  const isChecked = !!checkedTasks[task.id];
                  return (
                    <li key={task.id}>
                      <button
                        type="button"
                        onClick={() => toggleTask(task.id)}
                        className={`w-full text-left p-3 rounded-xl border transition-all flex items-start gap-3 ${
                          isChecked
                            ? "bg-emerald-50/70 border-emerald-200 text-slate-500"
                            : "bg-[#FAF9F6] hover:bg-slate-100/80 border-slate-200/80 text-slate-800"
                        }`}
                      >
                        <span
                          className={`mt-0.5 w-5 h-5 rounded-md flex items-center justify-center flex-shrink-0 border transition-colors ${
                            isChecked
                              ? "bg-emerald-600 border-emerald-600 text-white"
                              : "bg-white border-slate-300 text-transparent"
                          }`}
                        >
                          <Check className="w-3.5 h-3.5" />
                        </span>
                        <span
                          className={`text-xs font-medium leading-relaxed ${
                            isChecked ? "line-through text-slate-400" : "text-slate-800"
                          }`}
                        >
                          {task.text}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </section>

      {/* 3. 3 Ready-to-Publish Post Ideas */}
      <section className="bg-white rounded-[2.5rem] p-6 sm:p-9 border border-slate-200/90 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 pb-3 border-b border-slate-100">
          <div>
            <h3 className="text-xl font-black text-slate-950 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#FFB81C]" />
              <span>3 Ready-to-Use Post Ideas</span>
            </h3>
            <p className="text-xs text-slate-500 font-medium">
              Copy a hook and CTA directly into your Week 2 &amp; Week 3 publishing schedule.
            </p>
          </div>
          <span className="text-xs font-bold text-slate-400">Tailored to your goal</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {plan.postIdeas.map((idea, idx) => {
            const meta = PLATFORMS_DATA[idea.platformId];
            const isCopied = copiedIdeaIdx === idx;

            return (
              <div
                key={idx}
                className="bg-[#FAF9F6] border border-slate-200/90 rounded-2xl p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className="w-7 h-7 rounded-lg flex items-center justify-center text-white flex-shrink-0"
                        style={{ backgroundColor: meta.brandColor }}
                      >
                        <SocialIcon platform={idea.platformId} size={14} className="text-white" />
                      </span>
                      <span className="text-xs font-black text-slate-900">{idea.platformName}</span>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full bg-white border border-slate-200 text-[10px] font-bold text-slate-600 truncate max-w-[140px]">
                      {idea.format}
                    </span>
                  </div>

                  <h4 className="font-black text-sm text-slate-950 leading-snug">{idea.title}</h4>

                  <div className="p-3 rounded-xl bg-white border border-slate-200/80 space-y-1">
                    <span className="block text-[10px] font-black uppercase tracking-wider text-[#002D72]">
                      Opening Hook
                    </span>
                    <p className="text-xs text-slate-700 font-medium leading-relaxed">{idea.hook}</p>
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed">
                    <strong className="text-slate-900">CTA:</strong> {idea.cta}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => handleCopyPost(idx, idea.hook, idea.cta)}
                  className={`w-full py-2.5 px-3 rounded-xl text-xs font-bold border transition-all flex items-center justify-center gap-1.5 ${
                    isCopied
                      ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                      : "bg-white hover:bg-slate-100 border-slate-200 text-slate-700"
                  }`}
                >
                  {isCopied ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Copied Hook &amp; CTA</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 text-[#002D72]" />
                      <span>Copy Hook &amp; CTA</span>
                    </>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. 3 Key Metrics to Track */}
      <section className="bg-white rounded-[2.5rem] p-6 sm:p-9 border border-slate-200/90 shadow-sm space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 pb-3 border-b border-slate-100">
          <div>
            <h3 className="text-xl font-black text-slate-950 flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-[#002D72]" />
              <span>3 Key Metrics to Track</span>
            </h3>
            <p className="text-xs text-slate-500 font-medium">
              Check only these numbers—skip vanity metrics and focus on what drives your goal.
            </p>
          </div>
          <span className="text-xs font-bold text-slate-400">Day 14 &amp; Day 30 review</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {plan.kpis.map((item, idx) => (
            <div
              key={idx}
              className="bg-[#FAF9F6] border border-slate-200/90 rounded-2xl p-5 space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-black uppercase tracking-wider text-[#002D72] bg-[#002D72]/10 px-2.5 py-0.5 rounded-full">
                  KPI 0{idx + 1}
                </span>
                <span className="text-[11px] font-bold text-slate-500">{item.cadence}</span>
              </div>
              <h4 className="font-black text-sm text-slate-950">{item.metric}</h4>
              <p className="text-xs text-slate-600 font-medium leading-relaxed">
                {item.whyItMatters}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
