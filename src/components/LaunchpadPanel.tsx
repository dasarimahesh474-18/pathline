import { useState } from "react";
import { Check, Copy, Loader2, Mic, Send, Sparkles } from "lucide-react";
import type { ApplicationStatus, CareerJourneyData } from "../types/career";
import {
  evaluateMockInterview,
  getMockInterviewQuestion,
  tailorResume,
} from "../services/careerApi";

interface LaunchpadPanelProps {
  journey: CareerJourneyData;
  onUpdateApplicationStatus: (oppId: string, status: ApplicationStatus) => void;
}

type LaunchpadTab = "resume" | "interview" | "tracker";

export function LaunchpadPanel({
  journey,
  onUpdateApplicationStatus,
}: LaunchpadPanelProps) {
  const [subTab, setSubTab] = useState<LaunchpadTab>("resume");
  const [targetRole, setTargetRole] = useState(journey.profile.targetCareer);

  // Resume tailor state
  const [tailorLoading, setTailorLoading] = useState(false);
  const [tailorError, setTailorError] = useState<string | null>(null);
  const [tailored, setTailored] = useState<{
    linkedinHeadline: string;
    professionalSummary: string;
    projectBullets: Array<{ projectTitle: string; bullets: string[] }>;
    readinessFeedback: string[];
  } | null>(null);
  const [copied, setCopied] = useState(false);

  // Mock interview state
  const [qLoading, setQLoading] = useState(false);
  const [interviewError, setInterviewError] = useState<string | null>(null);
  const [currentQ, setCurrentQ] = useState<{
    question: string;
    focusArea: string;
    tipBeforeAnswering: string;
  } | null>(null);
  const [answer, setAnswer] = useState("");
  const [evalLoading, setEvalLoading] = useState(false);
  const [feedback, setFeedback] = useState<{
    clarityAssessment: string;
    whatWorked: string;
    howToStrengthen: string;
    sampleStrongResponse: string;
  } | null>(null);

  const trackedOpportunities = journey.opportunities.filter(
    (o) => o.applicationStatus !== "Discovered"
  );

  async function handleTailorResume() {
    setTailorLoading(true);
    setTailorError(null);
    try {
      const res = await tailorResume({
        profile: journey.profile,
        skills: journey.skills,
        projects: journey.projects,
        targetRole,
      });
      setTailored(res);
    } catch (err) {
      setTailorError(err instanceof Error ? err.message : "Could not tailor resume.");
    } finally {
      setTailorLoading(false);
    }
  }

  function handleCopyResume() {
    const summary = tailored?.professionalSummary || journey.discoverySummary || "";
    const skillsLine = journey.skills.map((s) => `${s.name} (${s.status})`).join(", ");
    const projectsBlock = (
      tailored?.projectBullets ||
      journey.projects.map((p) => ({
        projectTitle: p.title,
        bullets: [p.problemStatement, p.readmePitch],
      }))
    )
      .map(
        (p) =>
          `### ${p.projectTitle}\n` + p.bullets.map((b) => `- ${b}`).join("\n")
      )
      .join("\n\n");

    const markdown = `# ${journey.profile.name}\n${journey.profile.stage} · ${journey.profile.location} · GitHub: ${journey.profile.githubHandle}\n\n**Headline:** ${
      tailored?.linkedinHeadline || journey.profile.targetCareer
    }\n\n## Summary\n${summary}\n\n## Skills\n${skillsLine}\n\n## Projects\n${projectsBlock}`;

    navigator.clipboard.writeText(markdown);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  async function handleGenerateQuestion() {
    setQLoading(true);
    setInterviewError(null);
    setFeedback(null);
    setAnswer("");
    try {
      const q = await getMockInterviewQuestion({
        profile: journey.profile,
        targetRole,
      });
      setCurrentQ(q);
    } catch (err) {
      setInterviewError(err instanceof Error ? err.message : "Could not load question.");
    } finally {
      setQLoading(false);
    }
  }

  async function handleEvaluateAnswer(e: React.FormEvent) {
    e.preventDefault();
    if (!currentQ || !answer.trim()) return;
    setEvalLoading(true);
    setInterviewError(null);
    try {
      const res = await evaluateMockInterview({
        profile: journey.profile,
        targetRole,
        question: currentQ.question,
        answer,
      });
      setFeedback(res);
    } catch (err) {
      setInterviewError(err instanceof Error ? err.message : "Could not evaluate answer.");
    } finally {
      setEvalLoading(false);
    }
  }

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-medium text-blue-600">
            06–07. Professional Identity &amp; Career Launchpad
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            How do I present myself &amp; get selected?
          </h1>
          <p className="text-sm text-slate-600 max-w-2xl">
            Convert your skills and shipped projects into a tailored resume, practice interviews,
            and manage your application pipeline.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
          {(
            [
              { id: "resume", label: "Resume & LinkedIn" },
              { id: "interview", label: "Mock Interview" },
              { id: "tracker", label: "Application Pipeline" },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                subTab === t.id
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </header>

      {/* Shared Target Role Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center gap-3">
        <label htmlFor="target-role-input" className="text-xs font-medium text-slate-700 shrink-0">
          Target Opportunity / Role:
        </label>
        <input
          id="target-role-input"
          type="text"
          value={targetRole}
          onChange={(e) => setTargetRole(e.target.value)}
          className="flex-1 min-w-[220px] px-3 py-1.5 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {subTab === "resume" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Live Structured Resume Preview */}
          <article className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 pb-4">
              <div>
                <h2 className="text-xl font-bold text-slate-900">{journey.profile.name}</h2>
                <p className="text-xs text-slate-600 mt-1">
                  {tailored?.linkedinHeadline || journey.profile.targetCareer}
                </p>
                <p className="text-xs text-slate-500 mt-1 font-mono">
                  {journey.profile.stage} · {journey.profile.location} · github.com/
                  {journey.profile.githubHandle}
                </p>
              </div>
              <button
                type="button"
                onClick={handleCopyResume}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? "Copied Markdown" : "Copy Resume"}</span>
              </button>
            </div>

            <div className="space-y-2">
              <h3 className="text-xs font-semibold text-slate-500">Professional Summary</h3>
              <p className="text-sm text-slate-700 leading-relaxed">
                {tailored?.professionalSummary ||
                  journey.discoverySummary ||
                  journey.profile.confusionNote}
              </p>
            </div>

            <div className="space-y-2">
              <h3 className="text-xs font-semibold text-slate-500">Education &amp; Track</h3>
              <p className="text-sm text-slate-800 font-medium">
                {journey.profile.streamOrDegree}
              </p>
            </div>

            <div className="space-y-2">
              <h3 className="text-xs font-semibold text-slate-500">Verified Skills</h3>
              <p className="text-xs text-slate-700 leading-relaxed">
                {journey.skills.map((s) => `${s.name} (${s.status})`).join(" · ")}
              </p>
            </div>

            <div className="space-y-3">
              <h3 className="text-xs font-semibold text-slate-500">Projects &amp; Builds</h3>
              {journey.projects.length === 0 ? (
                <p className="text-xs text-slate-500">
                  Add a project in Build &amp; Showcase to populate your resume automatically.
                </p>
              ) : (
                <div className="space-y-4">
                  {journey.projects.map((p) => {
                    const tailoredBullets = tailored?.projectBullets.find(
                      (b) => b.projectTitle.toLowerCase() === p.title.toLowerCase()
                    )?.bullets;
                    return (
                      <div key={p.id} className="space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-sm font-semibold text-slate-900">{p.title}</p>
                          <span className="text-xs text-slate-500">{p.status}</span>
                        </div>
                        <p className="text-xs text-slate-500">{p.techStack.join(" · ")}</p>
                        <ul className="list-disc list-inside text-xs text-slate-700 space-y-1 pt-1">
                          {(tailoredBullets || [p.problemStatement, p.readmePitch]).map(
                            (bullet, idx) => (
                              <li key={idx} className="leading-relaxed">
                                {bullet}
                              </li>
                            )
                          )}
                        </ul>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </article>

          {/* AI Tailor & Readiness Feedback */}
          <aside className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <div className="space-y-1 border-b border-slate-100 pb-3">
              <p className="text-xs font-medium text-blue-600">AI Identity Optimizer</p>
              <h2 className="text-base font-semibold text-slate-900">
                Tailor for &ldquo;{targetRole}&rdquo;
              </h2>
              <p className="text-xs text-slate-500">
                Optimizes your headline, summary, and project bullets without inventing fake claims.
              </p>
            </div>

            <button
              type="button"
              onClick={handleTailorResume}
              disabled={tailorLoading}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-medium bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-60 cursor-pointer"
            >
              {tailorLoading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Sparkles className="w-3.5 h-3.5" />
              )}
              <span>{tailorLoading ? "Optimizing Identity..." : "Tailor Resume & LinkedIn"}</span>
            </button>

            {tailorError && (
              <div
                role="alert"
                className="p-3 rounded-lg border border-red-200 bg-red-50 text-xs text-red-700"
              >
                {tailorError}
              </div>
            )}

            {tailored && (
              <div className="space-y-3 pt-2 border-t border-slate-100 text-xs">
                <p className="font-medium text-slate-900">Readiness Feedback</p>
                <ul className="list-disc list-inside space-y-1.5 text-slate-700">
                  {tailored.readinessFeedback.map((fb, idx) => (
                    <li key={idx} className="leading-relaxed">
                      {fb}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </aside>
        </div>
      )}

      {subTab === "interview" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <section className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
              <div>
                <p className="text-xs font-medium text-blue-600">Interactive Practice</p>
                <h2 className="text-base font-semibold text-slate-900">
                  AI Mock Interviewer ({journey.profile.stage})
                </h2>
              </div>
              <button
                type="button"
                onClick={handleGenerateQuestion}
                disabled={qLoading}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0 disabled:opacity-60 cursor-pointer"
              >
                {qLoading ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Mic className="w-3.5 h-3.5" />
                )}
                <span>{currentQ ? "Next Question" : "Start Mock Question"}</span>
              </button>
            </div>

            {interviewError && (
              <div
                role="alert"
                className="p-3 rounded-lg border border-red-200 bg-red-50 text-xs text-red-700"
              >
                {interviewError}
              </div>
            )}

            {!currentQ && !qLoading && (
              <p className="text-sm text-slate-600 py-6">
                Click <span className="font-medium text-slate-900">Start Mock Question</span> to
                practice answering a tailored question for {targetRole}.
              </p>
            )}

            {currentQ && (
              <div className="space-y-4">
                <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-1.5">
                  <p className="text-xs font-medium text-slate-500">
                    Focus: {currentQ.focusArea}
                  </p>
                  <p className="text-sm font-semibold text-slate-900 leading-snug">
                    {currentQ.question}
                  </p>
                  <p className="text-xs text-slate-600 pt-1">
                    Tip: {currentQ.tipBeforeAnswering}
                  </p>
                </div>

                <form onSubmit={handleEvaluateAnswer} className="space-y-3">
                  <textarea
                    rows={5}
                    value={answer}
                    onChange={(e) => setAnswer(e.target.value)}
                    placeholder="Type how you would answer out loud..."
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <button
                    type="submit"
                    disabled={evalLoading || !answer.trim()}
                    className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors disabled:opacity-60 cursor-pointer"
                  >
                    {evalLoading ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Send className="w-3.5 h-3.5" />
                    )}
                    <span>{evalLoading ? "Reviewing..." : "Submit Answer for Feedback"}</span>
                  </button>
                </form>
              </div>
            )}
          </section>

          <aside className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <h2 className="text-base font-semibold text-slate-900 border-b border-slate-100 pb-3">
              Interview Coaching Notes
            </h2>
            {!feedback ? (
              <p className="text-xs text-slate-500 leading-relaxed">
                Submit your response to see structured feedback on clarity, strengths, and a
                stronger sample framing.
              </p>
            ) : (
              <div className="space-y-3 text-xs">
                <div>
                  <p className="font-medium text-slate-500">Assessment</p>
                  <p className="text-sm font-semibold text-slate-900 mt-0.5">
                    {feedback.clarityAssessment}
                  </p>
                </div>
                <div>
                  <p className="font-medium text-slate-500">What Worked</p>
                  <p className="text-slate-700 leading-relaxed mt-0.5">{feedback.whatWorked}</p>
                </div>
                <div>
                  <p className="font-medium text-slate-500">How to Strengthen</p>
                  <p className="text-slate-700 leading-relaxed mt-0.5">
                    {feedback.howToStrengthen}
                  </p>
                </div>
                <div>
                  <p className="font-medium text-slate-500">Sample Strong Framing</p>
                  <p className="text-slate-700 leading-relaxed bg-slate-50 border border-slate-200 rounded-lg p-3 mt-1">
                    {feedback.sampleStrongResponse}
                  </p>
                </div>
              </div>
            )}
          </aside>
        </div>
      )}

      {subTab === "tracker" && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="p-5 border-b border-slate-200 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Active Application Pipeline
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                All hackathons, internships, and fellowships you saved or applied to.
              </p>
            </div>
            <span className="text-xs font-mono tabular-nums text-slate-500">
              {trackedOpportunities.length} active
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                  <th className="py-3 px-4">Opportunity</th>
                  <th className="py-3 px-3">Type</th>
                  <th className="py-3 px-3">Deadline</th>
                  <th className="py-3 px-4 text-right">Stage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {trackedOpportunities.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-8 px-4 text-center text-xs text-slate-500">
                      Save any opportunity in the Opportunities tab to track deadlines here.
                    </td>
                  </tr>
                ) : (
                  trackedOpportunities.map((opp) => (
                    <tr key={opp.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3 px-4">
                        <p className="font-medium text-slate-900">{opp.title}</p>
                        <p className="text-xs text-slate-500">{opp.organizer}</p>
                      </td>
                      <td className="py-3 px-3 text-xs text-slate-600">{opp.type}</td>
                      <td className="py-3 px-3 text-xs font-mono tabular-nums text-slate-600">
                        {opp.deadline}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <select
                          aria-label={`Pipeline stage for ${opp.title}`}
                          value={opp.applicationStatus}
                          onChange={(e) =>
                            onUpdateApplicationStatus(
                              opp.id,
                              e.target.value as ApplicationStatus
                            )
                          }
                          className="px-2.5 py-1 text-xs font-medium bg-slate-50 border border-slate-200 rounded-md cursor-pointer"
                        >
                          <option value="Discovered">Remove</option>
                          <option value="Saved">Saved</option>
                          <option value="Applied">Applied</option>
                          <option value="Interviewing">Interviewing</option>
                          <option value="Selected">Selected</option>
                        </select>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
