import { useState } from "react";
import { BookOpen, CheckCircle2, Loader2, Plus, Send } from "lucide-react";
import type { CareerJourneyData, SkillItem, SkillStatus } from "../types/career";
import { evaluateSkillChallenge, generateSkillChallenge } from "../services/careerApi";

interface LearnPanelProps {
  journey: CareerJourneyData;
  onUpdateSkillStatus: (skillId: string, status: SkillStatus) => void;
  onAddSkill: (skill: SkillItem) => void;
}

export function LearnPanel({
  journey,
  onUpdateSkillStatus,
  onAddSkill,
}: LearnPanelProps) {
  const [filter, setFilter] = useState<"All" | SkillStatus>("All");
  const [selectedSkill, setSelectedSkill] = useState<SkillItem | null>(
    journey.skills[0] || null
  );

  const [challengeLoading, setChallengeLoading] = useState(false);
  const [challengeData, setChallengeData] = useState<{
    microLesson: string;
    challengePrompt: string;
    keyHints: string[];
  } | null>(null);
  const [answer, setAnswer] = useState("");
  const [evalLoading, setEvalLoading] = useState(false);
  const [evalResult, setEvalResult] = useState<{
    verdict: string;
    readyToMaster: boolean;
    strengths: string;
    improvementTip: string;
    modelExplanation: string;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [newSkillName, setNewSkillName] = useState("");
  const [newSkillHours, setNewSkillHours] = useState(10);

  const filteredSkills = journey.skills.filter((s) =>
    filter === "All" ? true : s.status === filter
  );

  async function startSkillPractice(skill: SkillItem) {
    setSelectedSkill(skill);
    setChallengeLoading(true);
    setChallengeData(null);
    setEvalResult(null);
    setAnswer("");
    setError(null);
    try {
      const data = await generateSkillChallenge({
        skillName: skill.name,
        stage: journey.profile.stage,
        targetCareer: journey.profile.targetCareer,
      });
      setChallengeData(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load skill challenge.");
    } finally {
      setChallengeLoading(false);
    }
  }

  async function submitPractice(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedSkill || !challengeData || !answer.trim()) return;
    setEvalLoading(true);
    setError(null);
    try {
      const res = await evaluateSkillChallenge({
        skillName: selectedSkill.name,
        stage: journey.profile.stage,
        targetCareer: journey.profile.targetCareer,
        question: challengeData.challengePrompt,
        userAnswer: answer,
      });
      setEvalResult(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not evaluate answer.");
    } finally {
      setEvalLoading(false);
    }
  }

  function handleAddSkill(e: React.FormEvent) {
    e.preventDefault();
    if (!newSkillName.trim()) return;
    onAddSkill({
      id: `sk-${Date.now()}`,
      name: newSkillName.trim(),
      category: "Custom Focus",
      priority: "Core",
      status: "Gap",
      estimatedHours: Number(newSkillHours) || 10,
      nextResource: "Generate a micro-lesson & practice prompt using the tutor panel.",
    });
    setNewSkillName("");
  }

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-medium text-blue-600">03. Learn & Upskill</p>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            What should I learn next?
          </h1>
          <p className="text-sm text-slate-600 max-w-2xl">
            Identify exact skill gaps for {journey.profile.targetCareer}, track progress, and
            practice with instant AI feedback.
          </p>
        </div>

        {/* Interactive segmented filter */}
        <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
          {(["All", "Gap", "Learning", "Mastered"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                filter === tab
                  ? "bg-white text-slate-900 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Skill Gap Table */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                    <th className="py-3 px-4">Skill</th>
                    <th className="py-3 px-3">Priority</th>
                    <th className="py-3 px-3 text-right">Est.</th>
                    <th className="py-3 px-3">Status</th>
                    <th className="py-3 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {filteredSkills.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-8 px-4 text-center text-xs text-slate-500">
                        No skills match the &ldquo;{filter}&rdquo; filter.
                      </td>
                    </tr>
                  ) : (
                    filteredSkills.map((skill) => (
                      <tr
                        key={skill.id}
                        className="hover:bg-slate-50/80 transition-colors"
                      >
                        <td className="py-3 px-4">
                          <p className="font-medium text-slate-900">{skill.name}</p>
                          <p className="text-xs text-slate-500 mt-0.5">
                            {skill.category} · {skill.nextResource}
                          </p>
                        </td>
                        <td className="py-3 px-3 text-xs text-slate-600 whitespace-nowrap">
                          {skill.priority}
                        </td>
                        <td className="py-3 px-3 text-xs font-mono tabular-nums text-slate-600 text-right whitespace-nowrap">
                          {skill.estimatedHours}h
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap">
                          <select
                            aria-label={`Status for ${skill.name}`}
                            value={skill.status}
                            onChange={(e) =>
                              onUpdateSkillStatus(skill.id, e.target.value as SkillStatus)
                            }
                            className={`px-2 py-1 text-xs font-medium rounded-md border cursor-pointer focus:outline-none ${
                              skill.status === "Mastered"
                                ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                : skill.status === "Learning"
                                ? "bg-amber-50 text-amber-800 border-amber-200"
                                : "bg-slate-50 text-slate-700 border-slate-200"
                            }`}
                          >
                            <option value="Gap">Gap</option>
                            <option value="Learning">Learning</option>
                            <option value="Mastered">Mastered</option>
                          </select>
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => startSkillPractice(skill)}
                            className="px-3 py-1.5 text-xs font-medium text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded-md transition-colors cursor-pointer"
                          >
                            Practice
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <form
            onSubmit={handleAddSkill}
            className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center gap-3"
          >
            <input
              type="text"
              value={newSkillName}
              onChange={(e) => setNewSkillName(e.target.value)}
              placeholder="Add another skill to track (e.g., SQL Joins, Figma Auto-Layout)"
              className="flex-1 min-w-[200px] px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <input
              type="number"
              min={1}
              max={120}
              value={newSkillHours}
              onChange={(e) => setNewSkillHours(Number(e.target.value))}
              aria-label="Estimated study hours"
              className="w-20 px-3 py-2 text-xs font-mono tabular-nums bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Skill</span>
            </button>
          </form>
        </div>

        {/* Right: Interactive AI Skill Tutor & Challenge */}
        <section className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
            <div>
              <p className="text-xs font-medium text-blue-600">Interactive Skill Coach</p>
              <h2 className="text-base font-semibold text-slate-900">
                {selectedSkill ? selectedSkill.name : "Select a skill to practice"}
              </h2>
            </div>
            {selectedSkill && (
              <button
                type="button"
                onClick={() => startSkillPractice(selectedSkill)}
                disabled={challengeLoading}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0 disabled:opacity-60 cursor-pointer"
              >
                {challengeLoading ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <BookOpen className="w-3.5 h-3.5" />
                )}
                <span>{challengeData ? "New Challenge" : "Start Micro-Lesson"}</span>
              </button>
            )}
          </div>

          {error && (
            <div
              role="alert"
              className="p-3 rounded-lg border border-red-200 bg-red-50 text-xs text-red-700"
            >
              {error}
            </div>
          )}

          {challengeLoading && (
            <div className="py-10 flex flex-col items-center justify-center text-slate-500 gap-2">
              <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
              <p className="text-xs">Preparing tailored lesson &amp; challenge...</p>
            </div>
          )}

          {!challengeLoading && !challengeData && selectedSkill && (
            <div className="py-6 space-y-3">
              <p className="text-sm text-slate-600 leading-relaxed">
                Click <span className="font-medium text-slate-900">Start Micro-Lesson</span> to get
                a 20-minute concept brief and a real-world practice scenario calibrated for{" "}
                {journey.profile.stage}.
              </p>
              <p className="text-xs text-slate-500">
                Recommended next step: {selectedSkill.nextResource}
              </p>
            </div>
          )}

          {challengeData && (
            <div className="space-y-4">
              <div className="space-y-1.5">
                <p className="text-xs font-medium text-slate-500">20-Minute Micro-Lesson</p>
                <p className="text-xs text-slate-700 leading-relaxed bg-slate-50 border border-slate-200 rounded-lg p-3">
                  {challengeData.microLesson}
                </p>
              </div>

              <div className="space-y-1.5">
                <p className="text-xs font-medium text-slate-500">Practical Check</p>
                <p className="text-sm font-medium text-slate-900 leading-snug">
                  {challengeData.challengePrompt}
                </p>
                <p className="text-xs text-slate-500">
                  Key concepts: {challengeData.keyHints.join(" · ")}
                </p>
              </div>

              <form onSubmit={submitPractice} className="space-y-3">
                <textarea
                  rows={4}
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  placeholder="Write your approach, pseudocode, or explanation here..."
                  className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                  type="submit"
                  disabled={evalLoading || !answer.trim()}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-medium bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors disabled:opacity-60 cursor-pointer"
                >
                  {evalLoading ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Send className="w-3.5 h-3.5" />
                  )}
                  <span>{evalLoading ? "Evaluating..." : "Check My Understanding"}</span>
                </button>
              </form>

              {evalResult && selectedSkill && (
                <div className="pt-3 border-t border-slate-100 space-y-2.5 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-slate-900">{evalResult.verdict}</span>
                    {evalResult.readyToMaster && selectedSkill.status !== "Mastered" && (
                      <button
                        type="button"
                        onClick={() => onUpdateSkillStatus(selectedSkill.id, "Mastered")}
                        className="inline-flex items-center gap-1 px-2.5 py-1 bg-emerald-600 text-white rounded-md hover:bg-emerald-700 transition-colors cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Mark Mastered</span>
                      </button>
                    )}
                  </div>
                  <p className="text-slate-700 leading-relaxed">
                    <span className="font-medium text-slate-900">What worked:</span>{" "}
                    {evalResult.strengths}
                  </p>
                  <p className="text-slate-700 leading-relaxed">
                    <span className="font-medium text-slate-900">To sharpen:</span>{" "}
                    {evalResult.improvementTip}
                  </p>
                  <p className="text-slate-600 leading-relaxed bg-slate-50 border border-slate-200 rounded-lg p-3">
                    <span className="font-medium text-slate-900 block mb-1">
                      Reference Explanation
                    </span>
                    {evalResult.modelExplanation}
                  </p>
                </div>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
