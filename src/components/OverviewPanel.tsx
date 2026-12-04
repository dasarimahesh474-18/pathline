import { useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Circle,
  Compass,
  Loader2,
  RefreshCw,
} from "lucide-react";
import type { CareerJourneyData, NavTab } from "../types/career";
import { generateWeeklyPlan } from "../services/careerApi";

interface OverviewPanelProps {
  journey: CareerJourneyData;
  onToggleWeeklyTask: (taskId: string) => void;
  onUpdateWeeklyPlan: (plan: CareerJourneyData["weeklyPlan"]) => void;
  onNavigate: (tab: NavTab) => void;
  onOpenAgent: (prefill?: string) => void;
}

export function OverviewPanel({
  journey,
  onToggleWeeklyTask,
  onUpdateWeeklyPlan,
  onNavigate,
  onOpenAgent,
}: OverviewPanelProps) {
  const [loadingPlan, setLoadingPlan] = useState(false);
  const [planError, setPlanError] = useState<string | null>(null);
  const [heroError, setHeroError] = useState(false);

  const completedMilestones = journey.milestones.filter((m) => m.completed).length;
  const masteredSkills = journey.skills.filter((s) => s.status === "Mastered").length;
  const shippedProjects = journey.projects.filter((p) => p.status === "Shipped").length;
  const activeApplications = journey.opportunities.filter(
    (o) => o.applicationStatus !== "Discovered"
  ).length;

  async function handleRefreshPlan() {
    setLoadingPlan(true);
    setPlanError(null);
    try {
      const next = await generateWeeklyPlan({
        profile: journey.profile,
        milestones: journey.milestones,
        skills: journey.skills,
        projects: journey.projects,
        opportunities: journey.opportunities.filter(
          (o) => o.applicationStatus !== "Discovered"
        ),
      });
      onUpdateWeeklyPlan({
        ...next,
        completedTaskIds: [],
      });
    } catch (err) {
      setPlanError(err instanceof Error ? err.message : "Could not refresh weekly plan.");
    } finally {
      setLoadingPlan(false);
    }
  }

  return (
    <div className="space-y-8">
      {/* Hero Focus Strip — 2-column balanced layout */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="lg:col-span-7 p-6 lg:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 font-medium">
              <span>{journey.profile.stage}</span>
              <span aria-hidden="true">·</span>
              <span>{journey.profile.location}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{journey.profile.hoursPerWeek} hrs/week available</span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 max-w-2xl [text-wrap:balance]">
              {journey.profile.targetCareer}
            </h1>

            <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-2xl">
              {journey.discoverySummary || journey.profile.confusionNote}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => onNavigate("discover")}
              className="px-4 py-2.5 text-sm font-medium bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Refine Career Direction
            </button>
            <button
              type="button"
              onClick={() =>
                onOpenAgent(
                  `Given my current stage (${journey.profile.stage}) and goal (${journey.profile.targetCareer}), what is the single highest-leverage thing I should focus on this week?`
                )
              }
              className="px-4 py-2.5 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Ask Agent About Next Step
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 relative min-h-[220px] bg-slate-100 border-t lg:border-t-0 lg:border-l border-slate-200">
          {!heroError ? (
            <img
              src="/src/assets/images/hero_career_atlas_1796378559227.jpg"
              alt="Architectural brass compass over topographic contour map representing structured career planning"
              referrerPolicy="no-referrer"
              onError={() => setHeroError(true)}
              className="w-full h-full object-cover lg:absolute lg:inset-0"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-slate-100 text-slate-500">
              <Compass className="w-8 h-8 mb-2 text-slate-400" />
              <p className="text-sm font-medium text-slate-700">Career Atlas</p>
            </div>
          )}
          <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-slate-950/80 via-slate-950/45 to-transparent text-white">
            <p className="text-xs text-slate-200 font-medium">Current Academic Path</p>
            <p className="text-sm font-semibold leading-snug mt-0.5">
              {journey.profile.streamOrDegree}
            </p>
          </div>
        </div>
      </section>

      {/* 4-column Progress Summary Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => onNavigate("roadmap")}
          className="text-left bg-white border border-slate-200 rounded-xl p-5 hover:border-slate-300 transition-colors cursor-pointer"
        >
          <p className="text-xs font-medium text-slate-500">Roadmap Milestones</p>
          <p className="mt-2 text-2xl font-bold text-slate-900 tabular-nums">
            {completedMilestones} / {journey.milestones.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">Completed steps</p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate("learn")}
          className="text-left bg-white border border-slate-200 rounded-xl p-5 hover:border-slate-300 transition-colors cursor-pointer"
        >
          <p className="text-xs font-medium text-slate-500">Core Skills</p>
          <p className="mt-2 text-2xl font-bold text-slate-900 tabular-nums">
            {masteredSkills} / {journey.skills.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">Mastered in workspace</p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate("projects")}
          className="text-left bg-white border border-slate-200 rounded-xl p-5 hover:border-slate-300 transition-colors cursor-pointer"
        >
          <p className="text-xs font-medium text-slate-500">Portfolio Builds</p>
          <p className="mt-2 text-2xl font-bold text-slate-900 tabular-nums">
            {shippedProjects} / {journey.projects.length}
          </p>
          <p className="mt-1 text-xs text-slate-500">Shipped to GitHub</p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate("opportunities")}
          className="text-left bg-white border border-slate-200 rounded-xl p-5 hover:border-slate-300 transition-colors cursor-pointer"
        >
          <p className="text-xs font-medium text-slate-500">Tracked Opportunities</p>
          <p className="mt-2 text-2xl font-bold text-slate-900 tabular-nums">
            {activeApplications}
          </p>
          <p className="mt-1 text-xs text-slate-500">Saved or active</p>
        </button>
      </section>

      {/* Main Split: Weekly Action Plan + Proactive Agent Nudges */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Weekly Career Action Plan */}
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
            <div className="space-y-1">
              <p className="text-xs font-medium text-blue-600">Personal Weekly Action Plan</p>
              <h2 className="text-lg font-semibold text-slate-900">
                {journey.weeklyPlan.weeklyTheme}
              </h2>
              <p className="text-sm text-slate-600 max-w-2xl">{journey.weeklyPlan.coachNote}</p>
            </div>
            <button
              type="button"
              onClick={handleRefreshPlan}
              disabled={loadingPlan}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 disabled:opacity-60 cursor-pointer"
            >
              {loadingPlan ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <RefreshCw className="w-3.5 h-3.5" />
              )}
              <span>{loadingPlan ? "Updating..." : "Regenerate Weekly Plan"}</span>
            </button>
          </div>

          {planError && (
            <div
              role="alert"
              className="p-3 rounded-lg border border-red-200 bg-red-50 text-xs text-red-700"
            >
              {planError}
            </div>
          )}

          <div className="divide-y divide-slate-100">
            {journey.weeklyPlan.tasks.map((task) => {
              const done = journey.weeklyPlan.completedTaskIds.includes(task.id);
              return (
                <div
                  key={task.id}
                  className="py-3.5 first:pt-0 last:pb-0 flex items-start gap-3.5"
                >
                  <button
                    type="button"
                    onClick={() => onToggleWeeklyTask(task.id)}
                    aria-label={done ? `Mark ${task.title} incomplete` : `Mark ${task.title} done`}
                    className="mt-0.5 text-slate-400 hover:text-blue-600 transition-colors cursor-pointer shrink-0"
                  >
                    {done ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                    ) : (
                      <Circle className="w-5 h-5" />
                    )}
                  </button>
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-mono tabular-nums">{task.dayLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span>{task.pillar}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{task.durationMinutes} min</span>
                    </div>
                    <p
                      className={`text-sm font-medium ${
                        done ? "line-through text-slate-400" : "text-slate-900"
                      }`}
                    >
                      {task.title}
                    </p>
                    <p className="text-xs text-slate-500 leading-relaxed">{task.whyItMatters}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Proactive Agent Briefing */}
        <aside className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div className="border-b border-slate-100 pb-3">
            <h2 className="text-base font-semibold text-slate-900">Agent Radar</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Connected insights across your roadmap, skills, and deadlines.
            </p>
          </div>

          <div className="divide-y divide-slate-100">
            {journey.weeklyPlan.proactiveAlerts.map((alert, idx) => (
              <div key={idx} className="py-3.5 first:pt-0 last:pb-0 space-y-1.5">
                <p className="text-sm font-medium text-slate-900">{alert.title}</p>
                <p className="text-xs text-slate-600 leading-relaxed">{alert.detail}</p>
                <button
                  type="button"
                  onClick={() => {
                    const tab = (alert.targetTab || "overview") as NavTab;
                    const validTabs: NavTab[] = [
                      "overview",
                      "discover",
                      "roadmap",
                      "learn",
                      "projects",
                      "opportunities",
                      "launchpad",
                    ];
                    onNavigate(validTabs.includes(tab) ? tab : "overview");
                  }}
                  className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700 pt-1 cursor-pointer"
                >
                  <span>Open section</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-slate-100">
            <p className="text-xs text-slate-500 mb-2">Student Context Note</p>
            <p className="text-xs text-slate-700 leading-relaxed bg-slate-50 border border-slate-200 rounded-lg p-3">
              “{journey.profile.confusionNote}”
            </p>
          </div>
        </aside>
      </section>
    </div>
  );
}
