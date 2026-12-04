export type AcademicStage =
  | "Class 10"
  | "Class 12 / Intermediate"
  | "Undergraduate"
  | "Final Year / Grad";

export type NavTab =
  | "overview"
  | "discover"
  | "roadmap"
  | "learn"
  | "projects"
  | "opportunities"
  | "launchpad";

export interface StudentProfile {
  id: string;
  name: string;
  avatar: string;
  stage: AcademicStage;
  location: string;
  interests: string[];
  targetCareer: string;
  streamOrDegree: string;
  confusionNote: string;
  hoursPerWeek: number;
  githubHandle: string;
}

export interface CareerPathOption {
  id: string;
  title: string;
  tagline: string;
  fitReason: string;
  streamAndDegree: string;
  dayInLife: string;
  emergingOutlook: string;
  starterSkills: string[];
  firstProjectIdea: string;
  firstMilestone: string;
}

export interface Milestone {
  id: string;
  phase: string;
  timeframe: string;
  title: string;
  description: string;
  category: string;
  deliverable: string;
  completed: boolean;
}

export type SkillStatus = "Gap" | "Learning" | "Mastered";

export interface SkillItem {
  id: string;
  name: string;
  category: string;
  priority: "Core" | "Differentiator" | string;
  status: SkillStatus;
  estimatedHours: number;
  nextResource: string;
}

export type ProjectStatus = "Planned" | "Building" | "Shipped";

export interface ProjectItem {
  id: string;
  title: string;
  problemStatement: string;
  techStack: string[];
  status: ProjectStatus;
  githubUrl: string;
  buildSteps: string[];
  architectureSummary: string;
  readmePitch: string;
  openSourceIdea?: string;
}

export type OpportunityType =
  | "Hackathon"
  | "Buildathon"
  | "Internship"
  | "Scholarship"
  | "Fellowship"
  | "Workshop";

export type ApplicationStatus =
  | "Discovered"
  | "Saved"
  | "Applied"
  | "Interviewing"
  | "Selected";

export interface OpportunityItem {
  id: string;
  title: string;
  organizer: string;
  type: OpportunityType;
  mode: "Remote" | "Hybrid" | "In-Person";
  location: string;
  deadline: string;
  stageEligibility: AcademicStage[];
  requiredSkills: string[];
  summary: string;
  applicationStatus: ApplicationStatus;
}

export interface WeeklyTask {
  id: string;
  dayLabel: string;
  title: string;
  pillar: string;
  durationMinutes: number;
  whyItMatters: string;
}

export interface ProactiveAlert {
  title: string;
  detail: string;
  targetTab: NavTab | string;
}

export interface WeeklyPlan {
  weeklyTheme: string;
  coachNote: string;
  tasks: WeeklyTask[];
  proactiveAlerts: ProactiveAlert[];
  completedTaskIds: string[];
}

export interface SuggestedAction {
  type: "add_skill" | "add_milestone" | "add_project" | string;
  label: string;
  payloadTitle: string;
  payloadDetail: string;
}

export interface AgentMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  suggestedActions?: SuggestedAction[];
}

export interface CareerJourneyData {
  profile: StudentProfile;
  discoverySummary?: string;
  recommendedStreamOrTrack?: string;
  discoveredPaths: CareerPathOption[];
  milestones: Milestone[];
  alternativePaths: Array<{ title: string; bridgeNote: string }>;
  skills: SkillItem[];
  projects: ProjectItem[];
  opportunities: OpportunityItem[];
  weeklyPlan: WeeklyPlan;
  agentMessages: AgentMessage[];
}
