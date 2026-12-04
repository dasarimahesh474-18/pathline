import { useState } from "react";
import { ArrowRight, Check, Loader2, Sparkles } from "lucide-react";
import type { AcademicStage, CareerJourneyData, CareerPathOption } from "../types/career";
import { discoverCareers } from "../services/careerApi";

interface DiscoverPanelProps {
  journey: CareerJourneyData;
  onApplyDiscovery: (payload: {
    claritySummary: string;
    recommendedStreamOrTrack: string;
    paths: CareerPathOption[];
  }) => void;
  onCommitCareerPath: (path: CareerPathOption) => Promise<void>;
}

const SUBJECT_CHIPS = [
  "Math Puzzles",
  "Physics & How Things Work",
  "Visual Design & Sketching",
  "Coding & Apps",
  "Biology & Healthcare",
  "Economics & Business",
  "Writing & Storytelling",
  "Climate & Sustainability",
];

const WORK_STYLES = [
  "Building tangible apps or prototypes",
  "Solving analytical & math problems",
  "Designing visual experiences & products",
  "Researching systems & communicating insights",
];

export function DiscoverPanel({
  journey,
  onApplyDiscovery,
  onCommitCareerPath,
}: DiscoverPanelProps) {
  const [stage, setStage] = useState<AcademicStage>(journey.profile.stage);
  const [subjects, setSubjects] = useState<string[]>(journey.profile.interests);
  const [workStyle, setWorkStyle] = useState<string>(WORK_STYLES[0]);
  const [problemInterest, setProblemInterest] = useState<string>(
    "Helping students learn faster and simplifying everyday tasks"
  );
  const [confusionNote, setConfusionNote] = useState<string>(journey.profile.confusionNote);
  const [loading, setLoading] = useState(false);
  const [committingId, setCommittingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  function toggleSubject(item: string) {
    setSubjects((prev) =>
      prev.includes(item) ? prev.filter((s) => s !== item) : [...prev, item]
    );
  }

  function loadClass10PromptPreset() {
    setStage("Class 10");
    setSubjects(["Math Puzzles", "Visual Design & Sketching", "Coding & Apps"]);
    setConfusionNote(
      "I don't know what career to choose. I don't know what to study, which skills to learn, which projects to build, which hackathons to join, where to find internships or how to get my first job."
    );
  }

  async function handleDiscover(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const result = await discoverCareers(
        { ...journey.profile, stage, interests: subjects },
        {
          stage,
          subjects,
          workStyle,
          problemInterest,
          confusionNote,
        }
      );
      onApplyDiscovery({
        claritySummary: result.claritySummary,
        recommendedStreamOrTrack: result.recommendedStreamOrTrack,
        paths: result.paths,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to analyze career fit.");
    } finally {
      setLoading(false);
    }
  }

  async function handleCommit(path: CareerPathOption) {
    setCommittingId(path.id);
    setError(null);
    try {
      await onCommitCareerPath(path);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to build roadmap for selected path.");
    } finally {
      setCommittingId(null);
    }
  }

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-medium text-blue-600">01. Career Discovery & Stream Guidance</p>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Where should I start?
          </h1>
          <p className="text-sm text-slate-600 max-w-2xl">
            Share your current stage, what subjects spark curiosity, and where you feel stuck.
            Pathline maps concrete streams, degrees, and emerging careers tailored to you.
          </p>
        </div>

        <button
          type="button"
          onClick={loadClass10PromptPreset}
          className="px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Load Class 10 Undecided Scenario
        </button>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Interest & Aptitude Assessment Form */}
        <form
          onSubmit={handleDiscover}
          className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-5"
        >
          <div className="space-y-1.5">
            <label htmlFor="stage-select" className="block text-xs font-medium text-slate-700">
              Current Education Stage
            </label>
            <select
              id="stage-select"
              value={stage}
              onChange={(e) => setStage(e.target.value as AcademicStage)}
              className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="Class 10">Class 10 (Choosing Stream)</option>
              <option value="Class 12 / Intermediate">
                Class 12 / Intermediate (Choosing Degree & Exams)
              </option>
              <option value="Undergraduate">Undergraduate (Skills, Projects & Internships)</option>
              <option value="Final Year / Grad">Final Year / Grad (First Job & Placements)</option>
            </select>
          </div>

          <div className="space-y-2">
            <span className="block text-xs font-medium text-slate-700">
              Subjects & Activities You Naturally Enjoy
            </span>
            <div className="flex flex-wrap gap-2">
              {SUBJECT_CHIPS.map((chip) => {
                const active = subjects.includes(chip);
                return (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => toggleSubject(chip)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                      active
                        ? "bg-slate-900 text-white border-slate-900"
                        : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                    }`}
                  >
                    {chip}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="work-style" className="block text-xs font-medium text-slate-700">
              Preferred Way of Working
            </label>
            <select
              id="work-style"
              value={workStyle}
              onChange={(e) => setWorkStyle(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {WORK_STYLES.map((ws) => (
                <option key={ws} value={ws}>
                  {ws}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="problem-interest" className="block text-xs font-medium text-slate-700">
              Real-World Problems You Care About
            </label>
            <input
              id="problem-interest"
              type="text"
              value={problemInterest}
              onChange={(e) => setProblemInterest(e.target.value)}
              placeholder="e.g., Healthcare access, clean energy, education tools..."
              className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="confusion-note" className="block text-xs font-medium text-slate-700">
              What Feels Most Confusing Right Now?
            </label>
            <textarea
              id="confusion-note"
              rows={4}
              value={confusionNote}
              onChange={(e) => setConfusionNote(e.target.value)}
              placeholder="Describe what you are unsure about..."
              className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {error && (
            <div
              role="alert"
              className="p-3 rounded-lg border border-red-200 bg-red-50 text-xs text-red-700"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-60 cursor-pointer"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Sparkles className="w-4 h-4" />
            )}
            <span>{loading ? "Analyzing Your Fit..." : "Analyze & Recommend Career Paths"}</span>
          </button>
        </form>

        {/* Right: Personalized Recommendations */}
        <div className="lg:col-span-7 space-y-5">
          {journey.recommendedStreamOrTrack && (
            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-2">
              <p className="text-xs font-medium text-blue-600">Recommended Stream & Direction</p>
              <h2 className="text-base font-semibold text-slate-900">
                {journey.recommendedStreamOrTrack}
              </h2>
              {journey.discoverySummary && (
                <p className="text-sm text-slate-600 leading-relaxed">{journey.discoverySummary}</p>
              )}
            </div>
          )}

          {journey.discoveredPaths.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-8 text-center space-y-2">
              <p className="text-sm font-medium text-slate-900">
                Ready to map your career options
              </p>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                Complete the assessment on the left to receive 3 personalized career tracks,
                stream/degree pathways, and starter projects.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {journey.discoveredPaths.map((path, index) => {
                const isSelected = journey.profile.targetCareer
                  .toLowerCase()
                  .includes(path.title.toLowerCase());
                const isCommitting = committingId === path.id;
                return (
                  <article
                    key={path.id}
                    className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div className="space-y-1">
                        <p className="text-xs text-slate-500 font-medium">
                          Option 0{index + 1} · {path.emergingOutlook}
                        </p>
                        <h3 className="text-lg font-semibold text-slate-900">{path.title}</h3>
                        <p className="text-sm text-slate-600">{path.tagline}</p>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleCommit(path)}
                        disabled={isCommitting}
                        className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          isSelected
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : "bg-slate-900 text-white hover:bg-slate-800"
                        }`}
                      >
                        {isCommitting ? (
                          <>
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            <span>Updating OS...</span>
                          </>
                        ) : isSelected ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>Active Career Goal</span>
                          </>
                        ) : (
                          <>
                            <span>Commit to This Path</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </>
                        )}
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-slate-100 text-xs">
                      <div className="space-y-1">
                        <p className="font-medium text-slate-500">Why It Fits You</p>
                        <p className="text-slate-700 leading-relaxed">{path.fitReason}</p>
                      </div>
                      <div className="space-y-1">
                        <p className="font-medium text-slate-500">Stream & Degree Pathway</p>
                        <p className="text-slate-700 leading-relaxed">{path.streamAndDegree}</p>
                      </div>
                      <div className="space-y-1">
                        <p className="font-medium text-slate-500">Day in the Life</p>
                        <p className="text-slate-700 leading-relaxed">{path.dayInLife}</p>
                      </div>
                      <div className="space-y-1">
                        <p className="font-medium text-slate-500">First Project & Starter Skills</p>
                        <p className="text-slate-700 leading-relaxed">{path.firstProjectIdea}</p>
                        <p className="text-slate-500 pt-0.5">
                          {path.starterSkills.join(" · ")}
                        </p>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
