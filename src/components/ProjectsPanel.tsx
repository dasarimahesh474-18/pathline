import { useState } from "react";
import { ExternalLink, FolderGit2, Loader2, Plus, Sparkles } from "lucide-react";
import type { CareerJourneyData, ProjectItem, ProjectStatus } from "../types/career";
import { architectProject } from "../services/careerApi";

interface ProjectsPanelProps {
  journey: CareerJourneyData;
  onAddProject: (project: ProjectItem) => void;
  onUpdateProject: (projectId: string, patch: Partial<ProjectItem>) => void;
}

export function ProjectsPanel({
  journey,
  onAddProject,
  onUpdateProject,
}: ProjectsPanelProps) {
  const [ideaInput, setIdeaInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [blueprint, setBlueprint] = useState<{
    title: string;
    problemStatement: string;
    techStack: string[];
    buildSteps: string[];
    architectureSummary: string;
    readmePitch: string;
    openSourceIdea: string;
  } | null>(null);

  async function handleGenerateBlueprint(custom?: string) {
    setLoading(true);
    setError(null);
    try {
      const result = await architectProject({
        profile: journey.profile,
        customPrompt: custom ?? (ideaInput.trim() || undefined),
      });
      setBlueprint(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not generate project blueprint.");
    } finally {
      setLoading(false);
    }
  }

  function handleSaveBlueprint() {
    if (!blueprint) return;
    onAddProject({
      id: `pr-${Date.now()}`,
      title: blueprint.title,
      problemStatement: blueprint.problemStatement,
      techStack: blueprint.techStack,
      status: "Planned",
      githubUrl: `https://github.com/${journey.profile.githubHandle || "student"}/${blueprint.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "")}`,
      buildSteps: blueprint.buildSteps,
      architectureSummary: blueprint.architectureSummary,
      readmePitch: blueprint.readmePitch,
      openSourceIdea: blueprint.openSourceIdea,
    });
    setBlueprint(null);
    setIdeaInput("");
  }

  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-medium text-blue-600">04. Build & Showcase</p>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            What can I create to prove my skills?
          </h1>
          <p className="text-sm text-slate-600 max-w-2xl">
            Turn classroom concepts into real portfolio projects, GitHub repositories, and
            open-source contributions calibrated to {journey.profile.stage}.
          </p>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Portfolio Projects List */}
        <div className="lg:col-span-7 space-y-4">
          {journey.projects.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-8 text-center space-y-2">
              <FolderGit2 className="w-6 h-6 mx-auto text-slate-400" />
              <p className="text-sm font-medium text-slate-900">No projects planned yet</p>
              <p className="text-xs text-slate-500">
                Use the AI Project Architect on the right to design your first real build.
              </p>
            </div>
          ) : (
            journey.projects.map((project) => (
              <article
                key={project.id}
                className="bg-white border border-slate-200 rounded-xl p-6 space-y-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1">
                    <p className="text-xs text-slate-500 font-medium">
                      {project.techStack.join(" · ")}
                    </p>
                    <h2 className="text-lg font-semibold text-slate-900">{project.title}</h2>
                  </div>

                  <select
                    aria-label={`Status for ${project.title}`}
                    value={project.status}
                    onChange={(e) =>
                      onUpdateProject(project.id, {
                        status: e.target.value as ProjectStatus,
                      })
                    }
                    className={`px-2.5 py-1.5 text-xs font-medium rounded-lg border cursor-pointer focus:outline-none ${
                      project.status === "Shipped"
                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                        : project.status === "Building"
                        ? "bg-amber-50 text-amber-800 border-amber-200"
                        : "bg-slate-50 text-slate-700 border-slate-200"
                    }`}
                  >
                    <option value="Planned">Planned</option>
                    <option value="Building">Building</option>
                    <option value="Shipped">Shipped</option>
                  </select>
                </div>

                <p className="text-sm text-slate-600 leading-relaxed">
                  {project.problemStatement}
                </p>

                <div className="space-y-1.5 pt-2 border-t border-slate-100">
                  <p className="text-xs font-medium text-slate-500">Build Plan</p>
                  <ol className="list-decimal list-inside space-y-1 text-xs text-slate-700">
                    {project.buildSteps.map((step, i) => (
                      <li key={i} className="leading-relaxed">
                        {step}
                      </li>
                    ))}
                  </ol>
                </div>

                <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex-1 min-w-[220px]">
                    <label className="sr-only" htmlFor={`repo-${project.id}`}>
                      GitHub Repository URL
                    </label>
                    <input
                      id={`repo-${project.id}`}
                      type="url"
                      value={project.githubUrl}
                      onChange={(e) =>
                        onUpdateProject(project.id, { githubUrl: e.target.value })
                      }
                      placeholder="https://github.com/username/project"
                      className="w-full px-3 py-1.5 text-xs font-mono bg-slate-50 border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  {project.githubUrl && (
                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-600 hover:text-blue-700 whitespace-nowrap shrink-0"
                    >
                      <span>Repository</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>

                {project.openSourceIdea && (
                  <p className="text-xs text-slate-500">
                    <span className="font-medium text-slate-700">Open-source angle:</span>{" "}
                    {project.openSourceIdea}
                  </p>
                )}
              </article>
            ))
          )}
        </div>

        {/* Right: AI Project Architect */}
        <section className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div className="border-b border-slate-100 pb-3 space-y-1">
            <p className="text-xs font-medium text-blue-600">AI Project Architect</p>
            <h2 className="text-base font-semibold text-slate-900">
              Design Your Next Portfolio Build
            </h2>
            <p className="text-xs text-slate-500">
              Leave blank to let Pathline propose a level-appropriate project, or describe an idea.
            </p>
          </div>

          <div className="space-y-3">
            <textarea
              rows={3}
              value={ideaInput}
              onChange={(e) => setIdeaInput(e.target.value)}
              placeholder="Optional: e.g., A bus route tracker for my school/college, or leave blank for a tailored idea..."
              className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => handleGenerateBlueprint()}
                disabled={loading}
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-medium bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0 disabled:opacity-60 cursor-pointer"
              >
                {loading ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Sparkles className="w-3.5 h-3.5" />
                )}
                <span>
                  {loading
                    ? "Architecting..."
                    : ideaInput.trim()
                    ? "Build Blueprint for Idea"
                    : "Suggest Project for My Level"}
                </span>
              </button>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="p-3 rounded-lg border border-red-200 bg-red-50 text-xs text-red-700"
            >
              {error}
            </div>
          )}

          {blueprint && (
            <div className="pt-4 border-t border-slate-100 space-y-3">
              <div className="space-y-1">
                <p className="text-xs text-slate-500">{blueprint.techStack.join(" · ")}</p>
                <h3 className="text-base font-semibold text-slate-900">{blueprint.title}</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {blueprint.problemStatement}
                </p>
              </div>

              <div className="space-y-1">
                <p className="text-xs font-medium text-slate-700">Architecture</p>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {blueprint.architectureSummary}
                </p>
              </div>

              <div className="space-y-1">
                <p className="text-xs font-medium text-slate-700">Step-by-Step Build</p>
                <ol className="list-decimal list-inside space-y-1 text-xs text-slate-600">
                  {blueprint.buildSteps.map((s, idx) => (
                    <li key={idx}>{s}</li>
                  ))}
                </ol>
              </div>

              <div className="space-y-1">
                <p className="text-xs font-medium text-slate-700">GitHub README Pitch</p>
                <p className="text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-lg p-2.5">
                  {blueprint.readmePitch}
                </p>
              </div>

              <button
                type="button"
                onClick={handleSaveBlueprint}
                className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-medium bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Project to Portfolio</span>
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
