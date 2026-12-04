import type {
  AgentMessage,
  CareerPathOption,
  OpportunityItem,
  ProjectItem,
  SkillItem,
  StudentProfile,
  SuggestedAction,
  WeeklyPlan,
} from "../types/career";

async function postJson<T>(url: string, payload: unknown): Promise<T> {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = (await response.json()) as T & { error?: string };
  if (!response.ok) {
    throw new Error(data.error || `Request failed with status ${response.status}`);
  }
  return data;
}

export interface DiscoverResponse {
  claritySummary: string;
  recommendedStreamOrTrack: string;
  paths: CareerPathOption[];
}

export function discoverCareers(
  profile: StudentProfile,
  assessment: {
    stage: string;
    subjects: string[];
    workStyle: string;
    problemInterest: string;
    confusionNote: string;
  }
) {
  return postJson<DiscoverResponse>("/api/career/discover", {
    profile,
    assessment,
  });
}

export interface RoadmapApiResponse {
  roadmapTitle: string;
  summary: string;
  milestones: Array<{
    id: string;
    phase: string;
    timeframe: string;
    title: string;
    description: string;
    category: string;
    deliverable: string;
  }>;
  recommendedSkills: Array<{
    id: string;
    name: string;
    category: string;
    priority: string;
    estimatedHours: number;
    nextResource: string;
  }>;
  alternativePaths: Array<{ title: string; bridgeNote: string }>;
}

export function generateRoadmap(
  profile: StudentProfile,
  targetCareer: string,
  focusHorizon?: string
) {
  return postJson<RoadmapApiResponse>("/api/career/roadmap", {
    profile,
    targetCareer,
    focusHorizon,
  });
}

export function generateWeeklyPlan(payload: {
  profile: StudentProfile;
  milestones: unknown[];
  skills: SkillItem[];
  projects: ProjectItem[];
  opportunities: OpportunityItem[];
}) {
  return postJson<Omit<WeeklyPlan, "completedTaskIds">>(
    "/api/career/daily-plan",
    payload
  );
}

export function generateSkillChallenge(payload: {
  skillName: string;
  stage: string;
  targetCareer: string;
}) {
  return postJson<{
    microLesson: string;
    challengePrompt: string;
    keyHints: string[];
  }>("/api/career/skill-challenge", { mode: "generate", ...payload });
}

export function evaluateSkillChallenge(payload: {
  skillName: string;
  stage: string;
  targetCareer: string;
  question: string;
  userAnswer: string;
}) {
  return postJson<{
    verdict: string;
    readyToMaster: boolean;
    strengths: string;
    improvementTip: string;
    modelExplanation: string;
  }>("/api/career/skill-challenge", { mode: "evaluate", ...payload });
}

export function architectProject(payload: {
  profile: StudentProfile;
  projectTitle?: string;
  customPrompt?: string;
}) {
  return postJson<{
    title: string;
    problemStatement: string;
    techStack: string[];
    buildSteps: string[];
    architectureSummary: string;
    readmePitch: string;
    openSourceIdea: string;
  }>("/api/career/project-architect", payload);
}

export function coachOpportunity(payload: {
  profile: StudentProfile;
  skills: SkillItem[];
  projects: ProjectItem[];
  opportunity: OpportunityItem;
}) {
  return postJson<{
    eligibilityVerdict: string;
    readinessMatch: string;
    prepChecklist: string[];
    suggestedPitchOrIdea: string;
  }>("/api/career/opportunity-coach", payload);
}

export function tailorResume(payload: {
  profile: StudentProfile;
  skills: SkillItem[];
  projects: ProjectItem[];
  targetRole: string;
}) {
  return postJson<{
    linkedinHeadline: string;
    professionalSummary: string;
    projectBullets: Array<{ projectTitle: string; bullets: string[] }>;
    readinessFeedback: string[];
  }>("/api/career/resume-tailor", payload);
}

export function getMockInterviewQuestion(payload: {
  profile: StudentProfile;
  targetRole: string;
}) {
  return postJson<{
    question: string;
    focusArea: string;
    tipBeforeAnswering: string;
  }>("/api/career/mock-interview", { mode: "question", ...payload });
}

export function evaluateMockInterview(payload: {
  profile: StudentProfile;
  targetRole: string;
  question: string;
  answer: string;
}) {
  return postJson<{
    clarityAssessment: string;
    whatWorked: string;
    howToStrengthen: string;
    sampleStrongResponse: string;
  }>("/api/career/mock-interview", { mode: "feedback", ...payload });
}

export function sendAgentChat(
  messages: Array<Pick<AgentMessage, "role" | "content">>,
  contextSnapshot: Record<string, unknown>
) {
  return postJson<{
    reply: string;
    suggestedActions?: SuggestedAction[];
  }>("/api/career/agent-chat", { messages, contextSnapshot });
}
