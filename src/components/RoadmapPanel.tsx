import { useState } from "react";
import { CheckCircle2, Circle, Loader2, Plus, RefreshCw } from "lucide-react";
import type { CareerJourneyData, Milestone } from "../types/career";
import { generateRoadmap } from "../services/careerApi";

interface RoadmapPanelProps {
  journey: CareerJourneyData;
  onToggleMilestone: (id: string) => void;
  onAddMilestone: (milestone: Milestone) => void;
  onReplaceRoadmap: (payload: {
    milestones: Milestone[];
    alternativePaths: Array<{ title: string; bridgeNote: string }>;
  }) => void;
}

export function RoadmapPanel({
  journey,
  onToggleMilestone,
  onAddMilestone,
  onReplaceRoadmap,
}: RoadmapPanelProps) {
  const [horizon, setHorizon] = useState("Next 12–24 months from current stage");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [newTitle, setNewTitle] = useState("");
  const [newTimeframe, setNewTimeframe] = useState("This Month");
  const [newDeliverable, setNewDeliverable] = useState("");

  const completedCount = journey.milestones.filter((m) => m.completed).length;

  async function handleRegenerate() {
    setLoading(true);
    setError(null);
    try {
      const data = await generateRoadmap(
        journey.profile,
        journey.profile.targetCareer,
        horizon
      );
      const nextMilestones: Milestone[] = data.milestones.map((m, idx) => ({
        id: m.id || `ms-${Date.now()}-${idx}`,
        phase: m.phase,
        timeframe: m.timeframe,
        title: m.title,
        description: m.description,
        category: m.category,
        deliverable: m.deliverable,
        completed: false,
      }));
      onReplaceRoadmap({
        milestones: nextMilestones,
        alternativePaths: data.alternativePaths || [],
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not regenerate roadmap.");
    } finally {
      setLoading(false);
    }
  }

  function handleCustomAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!newTitle.trim()) return;
    onAddMilestone({
      id: `ms-custom-${Date.now()}`,
      phase: `0${journey.milestones.length + 1}. Personal Milestone`,
      timeframe: newTimeframe || "Flexible",
      title: newTitle.trim(),
      description: "Added manually to your career roadmap.",
      category: "Custom",
      deliverable: newDeliverable.trim() || "Documented proof of completion",
      completed: false,
    });
    setNewTitle("");
    setNewDeliverable("");
  }

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-medium text-blue-600">02. Actionable Career Roadmap</p>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            What&apos;s next on my path?
          </h1>
          <p className="text-sm text-slate-600 max-w-2xl">
            Step-by-step milestones from {journey.profile.stage} toward{" "}
            <span className="font-medium text-slate-900">{journey.profile.targetCareer}</span>.
            Check off milestones as you complete them.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Roadmap Horizon"
            value={horizon}
            onChange={(e) => setHorizon(e.target.value)}
            className="px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="Next 6 months intensive sprint">6-Month Intensive</option>
            <option value="Next 12–24 months from current stage">12–24 Month Track</option>
            <option value="Full 4-year school to first job plan">School to First Job</option>
          </select>
          <button
            type="button"
            onClick={handleRegenerate}
            disabled={loading}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0 disabled:opacity-60 cursor-pointer"
          >
            {loading ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <RefreshCw className="w-3.5 h-3.5" />
            )}
            <span>{loading ? "Generating..." : "Rebuild Roadmap with AI"}</span>
          </button>
        </div>
      </header>

      {error && (
        <div
          role="alert"
          className="p-3 rounded-lg border border-red-200 bg-red-50 text-xs text-red-700"
        >
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Milestones Timeline */}
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-base font-semibold text-slate-900">Milestone Sequence</h2>
            <span className="text-xs font-mono tabular-nums text-slate-500">
              {completedCount} of {journey.milestones.length} completed
            </span>
          </div>

          <div className="divide-y divide-slate-100">
            {journey.milestones.map((m) => (
              <div key={m.id} className="py-4 first:pt-1 last:pb-1 flex items-start gap-4">
                <button
                  type="button"
                  onClick={() => onToggleMilestone(m.id)}
                  aria-label={m.completed ? `Uncheck ${m.title}` : `Complete ${m.title}`}
                  className="mt-0.5 text-slate-400 hover:text-blue-600 transition-colors shrink-0 cursor-pointer"
                >
                  {m.completed ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                  ) : (
                    <Circle className="w-5 h-5" />
                  )}
                </button>
                <div className="min-w-0 flex-1 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="font-medium text-slate-700">{m.phase}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{m.timeframe}</span>
                    <span aria-hidden="true">·</span>
                    <span>{m.category}</span>
                  </div>
                  <h3
                    className={`text-sm font-semibold ${
                      m.completed ? "line-through text-slate-400" : "text-slate-900"
                    }`}
                  >
                    {m.title}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{m.description}</p>
                  <p className="text-xs text-slate-500 pt-0.5">
                    <span className="font-medium text-slate-700">Deliverable:</span>{" "}
                    {m.deliverable}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Alternative Pathways & Add Custom Milestone */}
        <div className="lg:col-span-4 space-y-6">
          <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <div className="border-b border-slate-100 pb-3">
              <h2 className="text-base font-semibold text-slate-900">Alternative Pathways</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Adjacent pivots that build on the same foundation.
              </p>
            </div>
            {journey.alternativePaths.length === 0 ? (
              <p className="text-xs text-slate-500">
                Rebuild your roadmap to explore adjacent alternative careers.
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {journey.alternativePaths.map((alt, i) => (
                  <div key={i} className="py-3 first:pt-0 last:pb-0 space-y-1">
                    <p className="text-sm font-medium text-slate-900">{alt.title}</p>
                    <p className="text-xs text-slate-600 leading-relaxed">{alt.bridgeNote}</p>
                  </div>
                ))}
              </div>
            )}
          </section>

          <form
            onSubmit={handleCustomAdd}
            className="bg-white border border-slate-200 rounded-xl p-6 space-y-3"
          >
            <h2 className="text-base font-semibold text-slate-900">Add Custom Milestone</h2>
            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Milestone title (e.g., Complete Python CLI)"
              className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <input
              type="text"
              value={newTimeframe}
              onChange={(e) => setNewTimeframe(e.target.value)}
              placeholder="Timeframe (e.g., Weeks 3–4)"
              className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <input
              type="text"
              value={newDeliverable}
              onChange={(e) => setNewDeliverable(e.target.value)}
              placeholder="Expected deliverable"
              className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add to Roadmap</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
