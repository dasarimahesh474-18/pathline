import { useMemo, useState } from "react";
import { Loader2, Search, Sparkles } from "lucide-react";
import type {
  ApplicationStatus,
  CareerJourneyData,
  OpportunityItem,
  OpportunityType,
} from "../types/career";
import { coachOpportunity } from "../services/careerApi";

interface OpportunitiesPanelProps {
  journey: CareerJourneyData;
  onUpdateApplicationStatus: (oppId: string, status: ApplicationStatus) => void;
}

const FILTER_TYPES: Array<"All" | OpportunityType> = [
  "All",
  "Buildathon",
  "Hackathon",
  "Internship",
  "Scholarship",
  "Fellowship",
  "Workshop",
];

export function OpportunitiesPanel({
  journey,
  onUpdateApplicationStatus,
}: OpportunitiesPanelProps) {
  const [typeFilter, setTypeFilter] = useState<"All" | OpportunityType>("All");
  const [stageOnly, setStageOnly] = useState(true);
  const [search, setSearch] = useState("");

  const [selectedOpp, setSelectedOpp] = useState<OpportunityItem | null>(null);
  const [coachLoading, setCoachLoading] = useState(false);
  const [coachError, setCoachError] = useState<string | null>(null);
  const [coachData, setCoachData] = useState<{
    eligibilityVerdict: string;
    readinessMatch: string;
    prepChecklist: string[];
    suggestedPitchOrIdea: string;
  } | null>(null);

  const studentSkillNames = useMemo(
    () => new Set(journey.skills.map((s) => s.name.toLowerCase())),
    [journey.skills]
  );

  const filtered = useMemo(() => {
    return journey.opportunities.filter((opp) => {
      if (typeFilter !== "All" && opp.type !== typeFilter) return false;
      if (stageOnly && !opp.stageEligibility.includes(journey.profile.stage)) {
        return false;
      }
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          opp.title.toLowerCase().includes(q) ||
          opp.organizer.toLowerCase().includes(q) ||
          opp.summary.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [journey.opportunities, journey.profile.stage, search, stageOnly, typeFilter]);

  async function handleAnalyzeOpportunity(opp: OpportunityItem) {
    setSelectedOpp(opp);
    setCoachLoading(true);
    setCoachData(null);
    setCoachError(null);
    try {
      const result = await coachOpportunity({
        profile: journey.profile,
        skills: journey.skills,
        projects: journey.projects,
        opportunity: opp,
      });
      setCoachData(result);
    } catch (err) {
      setCoachError(err instanceof Error ? err.message : "Could not analyze opportunity.");
    } finally {
      setCoachLoading(false);
    }
  }

  return (
    <div className="space-y-8">
      <header className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-medium text-blue-600">05. Unified Opportunity Discovery</p>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Where can I participate right now?
            </h1>
            <p className="text-sm text-slate-600 max-w-2xl">
              Hackathons, buildathons, internships, scholarships, and workshops filtered for{" "}
              {journey.profile.stage} with deadlines and live AI eligibility coaching.
            </p>
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={stageOnly}
              onChange={(e) => setStageOnly(e.target.checked)}
              className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
            />
            <span>Match my stage ({journey.profile.stage})</span>
          </label>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
            {FILTER_TYPES.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTypeFilter(t)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  typeFilter === t
                    ? "bg-white text-slate-900 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search opportunities..."
              className="w-full pl-8 pr-3 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Opportunity Feed */}
        <div className="lg:col-span-7 space-y-4">
          {filtered.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-8 text-center space-y-2">
              <p className="text-sm font-medium text-slate-900">
                No opportunities match those filters
              </p>
              <p className="text-xs text-slate-500">
                Try unchecking &ldquo;Match my stage&rdquo; to preview upcoming college/grad tracks.
              </p>
            </div>
          ) : (
            filtered.map((opp) => {
              const matchedSkills = opp.requiredSkills.filter((req) =>
                Array.from(studentSkillNames).some(
                  (sk) =>
                    sk.includes(req.toLowerCase()) || req.toLowerCase().includes(sk)
                )
              ).length;
              const eligible = opp.stageEligibility.includes(journey.profile.stage);

              return (
                <article
                  key={opp.id}
                  className="bg-white border border-slate-200 rounded-xl p-5 space-y-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1">
                      <p className="text-xs text-slate-500 font-medium">
                        {opp.type} · {opp.mode} · {opp.location} · Closes{" "}
                        <span className="font-mono tabular-nums text-slate-700">
                          {opp.deadline}
                        </span>
                      </p>
                      <h2 className="text-base font-semibold text-slate-900">{opp.title}</h2>
                      <p className="text-xs text-slate-500">{opp.organizer}</p>
                    </div>

                    <select
                      aria-label={`Application status for ${opp.title}`}
                      value={opp.applicationStatus}
                      onChange={(e) =>
                        onUpdateApplicationStatus(opp.id, e.target.value as ApplicationStatus)
                      }
                      className={`px-2.5 py-1.5 text-xs font-medium rounded-lg border cursor-pointer focus:outline-none ${
                        opp.applicationStatus === "Selected"
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                          : opp.applicationStatus === "Applied" ||
                            opp.applicationStatus === "Interviewing"
                          ? "bg-blue-50 text-blue-700 border-blue-200"
                          : opp.applicationStatus === "Saved"
                          ? "bg-amber-50 text-amber-800 border-amber-200"
                          : "bg-slate-50 text-slate-700 border-slate-200"
                      }`}
                    >
                      <option value="Discovered">Not Saved</option>
                      <option value="Saved">Saved</option>
                      <option value="Applied">Applied</option>
                      <option value="Interviewing">Interviewing</option>
                      <option value="Selected">Selected</option>
                    </select>
                  </div>

                  <p className="text-xs text-slate-600 leading-relaxed">{opp.summary}</p>

                  <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs">
                    <div className="text-slate-500">
                      <span className="font-medium text-slate-700">
                        {eligible ? "Eligible for your stage" : `Open to ${opp.stageEligibility.join(", ")}`}
                      </span>
                      <span aria-hidden="true"> · </span>
                      <span className="tabular-nums">
                        {matchedSkills}/{opp.requiredSkills.length} skills overlap
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleAnalyzeOpportunity(opp)}
                      className="inline-flex items-center gap-1.5 font-medium text-blue-600 hover:text-blue-700 cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>AI Eligibility &amp; Pitch Helper</span>
                    </button>
                  </div>
                </article>
              );
            })
          )}
        </div>

        {/* Right: AI Eligibility & Pitch Coach */}
        <aside className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div className="border-b border-slate-100 pb-3">
            <p className="text-xs font-medium text-blue-600">Application Strategist</p>
            <h2 className="text-base font-semibold text-slate-900">
              {selectedOpp ? selectedOpp.title : "Select an opportunity"}
            </h2>
          </div>

          {!selectedOpp && (
            <p className="text-xs text-slate-600 leading-relaxed py-4">
              Click <span className="font-medium text-slate-900">AI Eligibility &amp; Pitch Helper</span>{" "}
              on any hackathon, internship, or fellowship to get a candid readiness check,
              pre-deadline checklist, and tailored project angle.
            </p>
          )}

          {coachLoading && (
            <div className="py-10 flex flex-col items-center justify-center text-slate-500 gap-2">
              <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
              <p className="text-xs">Evaluating eligibility and crafting pitch...</p>
            </div>
          )}

          {coachError && (
            <div
              role="alert"
              className="p-3 rounded-lg border border-red-200 bg-red-50 text-xs text-red-700"
            >
              {coachError}
            </div>
          )}

          {coachData && !coachLoading && (
            <div className="space-y-4 text-xs">
              <div className="space-y-1">
                <p className="font-medium text-slate-500">Eligibility &amp; Readiness</p>
                <p className="text-sm font-semibold text-slate-900">
                  {coachData.eligibilityVerdict}
                </p>
                <p className="text-slate-600 leading-relaxed">{coachData.readinessMatch}</p>
              </div>

              <div className="space-y-1.5">
                <p className="font-medium text-slate-500">Action Checklist Before Deadline</p>
                <ul className="list-disc list-inside space-y-1 text-slate-700">
                  {coachData.prepChecklist.map((item, idx) => (
                    <li key={idx} className="leading-relaxed">
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-1">
                <p className="font-medium text-slate-500">Suggested Application / Hackathon Angle</p>
                <p className="text-slate-700 leading-relaxed bg-slate-50 border border-slate-200 rounded-lg p-3">
                  {coachData.suggestedPitchOrIdea}
                </p>
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
