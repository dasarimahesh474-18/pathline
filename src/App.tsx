import { useEffect, useState } from "react";
import {
  BookOpen,
  Briefcase,
  Calendar,
  Compass,
  FolderGit2,
  LayoutDashboard,
  Map,
  Menu,
  MessageSquare,
  Plus,
  RotateCcw,
  X,
} from "lucide-react";
import { INITIAL_JOURNEYS, SEED_OPPORTUNITIES } from "./data/seedJourneys";
import { generateRoadmap } from "./services/careerApi";
import type {
  AcademicStage,
  AgentMessage,
  ApplicationStatus,
  CareerJourneyData,
  CareerPathOption,
  Milestone,
  NavTab,
  ProjectItem,
  SkillItem,
  SkillStatus,
  SuggestedAction,
} from "./types/career";
import { AvatarImg } from "./components/AvatarImg";
import { OverviewPanel } from "./components/OverviewPanel";
import { DiscoverPanel } from "./components/DiscoverPanel";
import { RoadmapPanel } from "./components/RoadmapPanel";
import { LearnPanel } from "./components/LearnPanel";
import { ProjectsPanel } from "./components/ProjectsPanel";
import { OpportunitiesPanel } from "./components/OpportunitiesPanel";
import { LaunchpadPanel } from "./components/LaunchpadPanel";
import { AgentDrawer } from "./components/AgentDrawer";
import { CreateProfileModal } from "./components/CreateProfileModal";

const STORAGE_KEY = "pathline_career_os_v1";

const NAV_ITEMS: Array<{
  id: NavTab;
  label: string;
  icon: typeof LayoutDashboard;
}> = [
  { id: "overview", label: "My Journey", icon: LayoutDashboard },
  { id: "discover", label: "Discover Career", icon: Compass },
  { id: "roadmap", label: "Career Roadmap", icon: Map },
  { id: "learn", label: "Learn & Upskill", icon: BookOpen },
  { id: "projects", label: "Build & Showcase", icon: FolderGit2 },
  { id: "opportunities", label: "Opportunities", icon: Calendar },
  { id: "launchpad", label: "Identity & Jobs", icon: Briefcase },
];

function loadInitialState(): {
  journeys: CareerJourneyData[];
  activeId: string;
} {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as {
        journeys: CareerJourneyData[];
        activeId: string;
      };
      if (Array.isArray(parsed.journeys) && parsed.journeys.length > 0) {
        return parsed;
      }
    }
  } catch {
    // Fallback to initial seed journeys
  }
  return {
    journeys: INITIAL_JOURNEYS,
    activeId: INITIAL_JOURNEYS[0].profile.id,
  };
}

export default function App() {
  const [store, setStore] = useState(loadInitialState);
  const [activeTab, setActiveTab] = useState<NavTab>("overview");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [agentOpen, setAgentOpen] = useState(false);
  const [agentPrefill, setAgentPrefill] = useState<string | null>(null);
  const [createModalOpen, setCreateModalOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    } catch {
      // Ignore storage quota errors
    }
  }, [store]);

  const activeJourney =
    store.journeys.find((j) => j.profile.id === store.activeId) || store.journeys[0];

  function updateActiveJourney(
    updater: (prev: CareerJourneyData) => CareerJourneyData
  ) {
    setStore((prev) => ({
      ...prev,
      journeys: prev.journeys.map((j) =>
        j.profile.id === activeJourney.profile.id ? updater(j) : j
      ),
    }));
  }

  function handleSwitchProfile(id: string) {
    setStore((prev) => ({ ...prev, activeId: id }));
    setMobileMenuOpen(false);
  }

  function handleResetDemo() {
    localStorage.removeItem(STORAGE_KEY);
    setStore({
      journeys: INITIAL_JOURNEYS,
      activeId: INITIAL_JOURNEYS[0].profile.id,
    });
    setActiveTab("overview");
  }

  function handleCreateProfile(payload: {
    name: string;
    stage: AcademicStage;
    location: string;
    interests: string[];
    confusionNote: string;
    hoursPerWeek: number;
  }) {
    const id = `student-${Date.now()}`;
    const newJourney: CareerJourneyData = {
      profile: {
        id,
        name: payload.name,
        avatar: "",
        stage: payload.stage,
        location: payload.location,
        interests: payload.interests,
        targetCareer: "Exploring Career Direction",
        streamOrDegree: `${payload.stage} · Undecided`,
        confusionNote: payload.confusionNote,
        hoursPerWeek: payload.hoursPerWeek,
        githubHandle: payload.name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      },
      discoveredPaths: [],
      milestones: [
        {
          id: `ms-init-${Date.now()}`,
          phase: "01. Clarity Assessment",
          timeframe: "Day 1",
          title: "Complete Career Discovery Assessment",
          description:
            "Identify your top 3 aligned career directions and recommended academic track.",
          category: "Discovery",
          deliverable: "Selected target career path",
          completed: false,
        },
      ],
      alternativePaths: [],
      skills: [
        {
          id: `sk-init-${Date.now()}`,
          name: "Problem Framing",
          category: "Core Fluency",
          priority: "Core",
          status: "Learning",
          estimatedHours: 6,
          nextResource: "Write down 2 problems you notice in school or daily life.",
        },
      ],
      projects: [],
      opportunities: SEED_OPPORTUNITIES,
      weeklyPlan: {
        weeklyTheme: "Start with Career Clarity",
        coachNote:
          "Begin in Discover Career to map your interests into concrete paths, then lock your roadmap.",
        tasks: [
          {
            id: `wt-init-${Date.now()}`,
            dayLabel: "Today · 15m",
            title: "Run Career Discovery Assessment",
            pillar: "Discover",
            durationMinutes: 15,
            whyItMatters: "Turns uncertainty into 3 concrete paths you can compare.",
          },
        ],
        proactiveAlerts: [
          {
            title: "Start with Career Discovery",
            detail: "Your personalized roadmap and skill gap plan will unlock once you pick a path.",
            targetTab: "discover",
          },
        ],
        completedTaskIds: [],
      },
      agentMessages: [
        {
          id: `msg-init-${Date.now()}`,
          role: "assistant",
          content: `Welcome, ${payload.name}. Let's turn career uncertainty into a clear step-by-step plan for ${payload.stage}. Open Discover Career or ask me any question right here.`,
          timestamp: "Just now",
        },
      ],
    };

    setStore((prev) => ({
      journeys: [...prev.journeys, newJourney],
      activeId: id,
    }));
    setActiveTab("discover");
  }

  async function handleCommitCareerPath(path: CareerPathOption) {
    const roadmap = await generateRoadmap(activeJourney.profile, path.title);
    const nextMilestones: Milestone[] = roadmap.milestones.map((m, idx) => ({
      id: m.id || `ms-${Date.now()}-${idx}`,
      phase: m.phase,
      timeframe: m.timeframe,
      title: m.title,
      description: m.description,
      category: m.category,
      deliverable: m.deliverable,
      completed: false,
    }));
    const nextSkills: SkillItem[] = roadmap.recommendedSkills.map((s, idx) => ({
      id: s.id || `sk-${Date.now()}-${idx}`,
      name: s.name,
      category: s.category,
      priority: s.priority,
      status: "Gap",
      estimatedHours: Number(s.estimatedHours) || 10,
      nextResource: s.nextResource,
    }));

    updateActiveJourney((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        targetCareer: path.title,
        streamOrDegree: path.streamAndDegree,
      },
      milestones: nextMilestones,
      alternativePaths: roadmap.alternativePaths || [],
      skills: nextSkills,
    }));
    setActiveTab("roadmap");
  }

  function handleAcceptAgentAction(action: SuggestedAction) {
    if (action.type === "add_skill") {
      updateActiveJourney((prev) => ({
        ...prev,
        skills: [
          ...prev.skills,
          {
            id: `sk-agent-${Date.now()}`,
            name: action.payloadTitle,
            category: "Agent Recommended",
            priority: "Core",
            status: "Learning",
            estimatedHours: 8,
            nextResource: action.payloadDetail,
          },
        ],
      }));
    } else if (action.type === "add_milestone") {
      updateActiveJourney((prev) => ({
        ...prev,
        milestones: [
          ...prev.milestones,
          {
            id: `ms-agent-${Date.now()}`,
            phase: `0${prev.milestones.length + 1}. Agent Step`,
            timeframe: "This Week",
            title: action.payloadTitle,
            description: action.payloadDetail,
            category: "Agent Plan",
            deliverable: action.payloadDetail,
            completed: false,
          },
        ],
      }));
    } else if (action.type === "add_project") {
      updateActiveJourney((prev) => ({
        ...prev,
        projects: [
          ...prev.projects,
          {
            id: `pr-agent-${Date.now()}`,
            title: action.payloadTitle,
            problemStatement: action.payloadDetail,
            techStack: ["Starter Stack"],
            status: "Planned",
            githubUrl: "",
            buildSteps: [action.payloadDetail],
            architectureSummary: "Suggested by Pathline Career Agent.",
            readmePitch: action.payloadDetail,
          },
        ],
      }));
    }
  }

  const currentNavLabel =
    NAV_ITEMS.find((item) => item.id === activeTab)?.label || "My Journey";

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white border-r border-slate-200">
      <div className="px-5 py-5 border-b border-slate-200">
        <span className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap">
          Pathline
        </span>
      </div>

      {/* Student Journey Switcher */}
      <div className="p-4 border-b border-slate-200 space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-slate-500">Student Journey</span>
          <button
            type="button"
            onClick={() => setCreateModalOpen(true)}
            className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New</span>
          </button>
        </div>

        <div className="space-y-1">
          {store.journeys.map((j) => {
            const active = j.profile.id === activeJourney.profile.id;
            return (
              <button
                key={j.profile.id}
                type="button"
                onClick={() => handleSwitchProfile(j.profile.id)}
                className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-left transition-colors cursor-pointer ${
                  active
                    ? "bg-slate-900 text-white"
                    : "hover:bg-slate-100 text-slate-700"
                }`}
              >
                <AvatarImg src={j.profile.avatar} name={j.profile.name} className="w-7 h-7" />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold truncate">{j.profile.name}</p>
                  <p
                    className={`text-[11px] truncate ${
                      active ? "text-slate-300" : "text-slate-500"
                    }`}
                  >
                    {j.profile.stage}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Navigation */}
      <nav aria-label="Career OS Sections" className="flex-1 p-3 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setActiveTab(item.id);
                setMobileMenuOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                active
                  ? "bg-blue-50 text-blue-700"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Footer Action */}
      <div className="p-4 border-t border-slate-200">
        <button
          type="button"
          onClick={handleResetDemo}
          className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Demo Journeys</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden flex bg-slate-950/35">
          <div className="w-72 h-full relative">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(false)}
              aria-label="Close navigation"
              className="absolute right-3 top-4 z-10 p-1.5 text-slate-500 hover:text-slate-900 rounded-lg"
            >
              <X className="w-4 h-4" />
            </button>
            {sidebarContent}
          </div>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar Contract: Breadcrumb / Context — Primary Action */}
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-xs border-b border-slate-200 px-4 sm:px-8 py-3.5 flex items-center justify-between gap-6">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation"
              className="lg:hidden p-2 -ml-2 text-slate-600 hover:text-slate-900 rounded-lg cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0 truncate">
              <span className="text-slate-500 whitespace-nowrap shrink-0">
                {activeJourney.profile.name}
              </span>
              <span className="text-slate-300" aria-hidden="true">
                /
              </span>
              <span className="font-semibold text-slate-900 truncate">
                {currentNavLabel}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setAgentOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>Ask Career Agent</span>
          </button>
        </header>

        <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-8 py-8">
          {activeTab === "overview" && (
            <OverviewPanel
              journey={activeJourney}
              onToggleWeeklyTask={(taskId) =>
                updateActiveJourney((prev) => {
                  const exists = prev.weeklyPlan.completedTaskIds.includes(taskId);
                  return {
                    ...prev,
                    weeklyPlan: {
                      ...prev.weeklyPlan,
                      completedTaskIds: exists
                        ? prev.weeklyPlan.completedTaskIds.filter((id) => id !== taskId)
                        : [...prev.weeklyPlan.completedTaskIds, taskId],
                    },
                  };
                })
              }
              onUpdateWeeklyPlan={(plan) =>
                updateActiveJourney((prev) => ({ ...prev, weeklyPlan: plan }))
              }
              onNavigate={setActiveTab}
              onOpenAgent={(prefill) => {
                if (prefill) setAgentPrefill(prefill);
                setAgentOpen(true);
              }}
            />
          )}

          {activeTab === "discover" && (
            <DiscoverPanel
              journey={activeJourney}
              onApplyDiscovery={(payload) =>
                updateActiveJourney((prev) => ({
                  ...prev,
                  discoverySummary: payload.claritySummary,
                  recommendedStreamOrTrack: payload.recommendedStreamOrTrack,
                  discoveredPaths: payload.paths,
                }))
              }
              onCommitCareerPath={handleCommitCareerPath}
            />
          )}

          {activeTab === "roadmap" && (
            <RoadmapPanel
              journey={activeJourney}
              onToggleMilestone={(id) =>
                updateActiveJourney((prev) => ({
                  ...prev,
                  milestones: prev.milestones.map((m) =>
                    m.id === id ? { ...m, completed: !m.completed } : m
                  ),
                }))
              }
              onAddMilestone={(milestone) =>
                updateActiveJourney((prev) => ({
                  ...prev,
                  milestones: [...prev.milestones, milestone],
                }))
              }
              onReplaceRoadmap={(payload) =>
                updateActiveJourney((prev) => ({
                  ...prev,
                  milestones: payload.milestones,
                  alternativePaths: payload.alternativePaths,
                }))
              }
            />
          )}

          {activeTab === "learn" && (
            <LearnPanel
              journey={activeJourney}
              onUpdateSkillStatus={(skillId, status: SkillStatus) =>
                updateActiveJourney((prev) => ({
                  ...prev,
                  skills: prev.skills.map((s) =>
                    s.id === skillId ? { ...s, status } : s
                  ),
                }))
              }
              onAddSkill={(skill) =>
                updateActiveJourney((prev) => ({
                  ...prev,
                  skills: [...prev.skills, skill],
                }))
              }
            />
          )}

          {activeTab === "projects" && (
            <ProjectsPanel
              journey={activeJourney}
              onAddProject={(project: ProjectItem) =>
                updateActiveJourney((prev) => ({
                  ...prev,
                  projects: [project, ...prev.projects],
                }))
              }
              onUpdateProject={(projectId, patch) =>
                updateActiveJourney((prev) => ({
                  ...prev,
                  projects: prev.projects.map((p) =>
                    p.id === projectId ? { ...p, ...patch } : p
                  ),
                }))
              }
            />
          )}

          {activeTab === "opportunities" && (
            <OpportunitiesPanel
              journey={activeJourney}
              onUpdateApplicationStatus={(oppId, status: ApplicationStatus) =>
                updateActiveJourney((prev) => ({
                  ...prev,
                  opportunities: prev.opportunities.map((o) =>
                    o.id === oppId ? { ...o, applicationStatus: status } : o
                  ),
                }))
              }
            />
          )}

          {activeTab === "launchpad" && (
            <LaunchpadPanel
              journey={activeJourney}
              onUpdateApplicationStatus={(oppId, status: ApplicationStatus) =>
                updateActiveJourney((prev) => ({
                  ...prev,
                  opportunities: prev.opportunities.map((o) =>
                    o.id === oppId ? { ...o, applicationStatus: status } : o
                  ),
                }))
              }
            />
          )}
        </main>
      </div>

      <AgentDrawer
        open={agentOpen}
        prefillPrompt={agentPrefill}
        journey={activeJourney}
        onClose={() => setAgentOpen(false)}
        onClearPrefill={() => setAgentPrefill(null)}
        onAppendMessages={(msgs: AgentMessage[]) =>
          updateActiveJourney((prev) => ({
            ...prev,
            agentMessages: [...prev.agentMessages, ...msgs],
          }))
        }
        onAcceptAction={handleAcceptAgentAction}
      />

      <CreateProfileModal
        open={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        onCreate={handleCreateProfile}
      />
    </div>
  );
}
