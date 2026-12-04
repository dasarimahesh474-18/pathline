import "dotenv/config";
import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, Type } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const MODEL = "gemini-4-hydrogen";

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured in environment secrets.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

function parseSafeJson<T>(raw: string | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw.trim()) as T;
  } catch {
    const start = raw.indexOf("{");
    const arrStart = raw.indexOf("[");
    const first =
      start === -1 ? arrStart : arrStart === -1 ? start : Math.min(start, arrStart);
    if (first !== -1) {
      const sliced = raw.slice(first).replace(/```json|```/g, "").trim();
      try {
        return JSON.parse(sliced) as T;
      } catch {
        return fallback;
      }
    }
    return fallback;
  }
}

async function createServer() {
  const app = express();
  app.use(express.json({ limit: "2mb" }));

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true, hasKey: Boolean(process.env.GEMINI_API_KEY) });
  });

  // 1. Career Discovery & Stream Guidance
  app.post("/api/career/discover", async (req, res) => {
    try {
      const { profile, assessment } = req.body as {
        profile: Record<string, unknown>;
        assessment: {
          stage: string;
          subjects: string[];
          workStyle: string;
          problemInterest: string;
          confusionNote: string;
        };
      };

      const ai = getGeminiClient();
      const response = await ai.models.generateContent({
        model: MODEL,
        contents: `Analyze this student and recommend 3 clear, personalized career paths.
Student Profile: ${JSON.stringify(profile)}
Discovery Inputs: ${JSON.stringify(assessment)}

Requirements:
- If the student is in Class 10 or Class 12, explicitly explain which academic stream (e.g., MPC / Science with CS, Commerce with Math, Design/Humanities), entrance exams, and undergraduate degrees lead to each career.
- If the student is in college or graduating, focus on concrete specialization tracks, emerging roles, and practical differentiation.
- Keep guidance warm, encouraging, realistic, and tailored to their specific interests and confusion note.`,
        config: {
          systemInstruction:
            "You are Pathline, an empathetic senior career counselor and industry mentor. Never give generic fluff. Provide crisp, realistic, actionable guidance tailored to the student's exact academic stage.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              claritySummary: { type: Type.STRING },
              recommendedStreamOrTrack: { type: Type.STRING },
              paths: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    title: { type: Type.STRING },
                    tagline: { type: Type.STRING },
                    fitReason: { type: Type.STRING },
                    streamAndDegree: { type: Type.STRING },
                    dayInLife: { type: Type.STRING },
                    emergingOutlook: { type: Type.STRING },
                    starterSkills: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                    },
                    firstProjectIdea: { type: Type.STRING },
                    firstMilestone: { type: Type.STRING },
                  },
                },
              },
            },
          },
        },
      });

      const parsed = parseSafeJson(response.text, null);
      if (!parsed) {
        res.status(502).json({ error: "Unable to parse career discovery output." });
        return;
      }
      res.json(parsed);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to generate career discovery.";
      res.status(500).json({ error: message });
    }
  });

  // 2. Personalized Career Roadmap Generator
  app.post("/api/career/roadmap", async (req, res) => {
    try {
      const { profile, targetCareer, focusHorizon } = req.body as {
        profile: Record<string, unknown>;
        targetCareer: string;
        focusHorizon?: string;
      };

      const ai = getGeminiClient();
      const response = await ai.models.generateContent({
        model: MODEL,
        contents: `Build a step-by-step personalized career roadmap for this student.
Student Profile: ${JSON.stringify(profile)}
Target Career: ${targetCareer}
Focus Horizon: ${focusHorizon || "Next 12-24 months from current stage"}

Include:
- 6 structured milestones ordered chronologically from their exact current stage (Class 10, Class 12, College, or Grad) all the way to internships/first job.
- 6 concrete skills to learn with priority (Core vs Differentiator) and a realistic weekly study hour estimate.
- 2 alternative adjacent career pathways in case they pivot.`,
        config: {
          systemInstruction:
            "You are a precision career architect. Return structured, realistic milestones and skills calibrated to the student's current academic stage.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              roadmapTitle: { type: Type.STRING },
              summary: { type: Type.STRING },
              milestones: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    phase: { type: Type.STRING },
                    timeframe: { type: Type.STRING },
                    title: { type: Type.STRING },
                    description: { type: Type.STRING },
                    category: { type: Type.STRING },
                    deliverable: { type: Type.STRING },
                  },
                },
              },
              recommendedSkills: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    name: { type: Type.STRING },
                    category: { type: Type.STRING },
                    priority: { type: Type.STRING },
                    estimatedHours: { type: Type.NUMBER },
                    nextResource: { type: Type.STRING },
                  },
                },
              },
              alternativePaths: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    bridgeNote: { type: Type.STRING },
                  },
                },
              },
            },
          },
        },
      });

      const parsed = parseSafeJson(response.text, null);
      if (!parsed) {
        res.status(502).json({ error: "Unable to parse roadmap output." });
        return;
      }
      res.json(parsed);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to generate roadmap.";
      res.status(500).json({ error: message });
    }
  });

  // 3. Weekly Action Plan & Agent Proactive Briefing
  app.post("/api/career/daily-plan", async (req, res) => {
    try {
      const { profile, milestones, skills, projects, opportunities } = req.body;
      const ai = getGeminiClient();

      const response = await ai.models.generateContent({
        model: MODEL,
        contents: `Create a focused 5-task weekly career action plan and 3 proactive agent alerts for this student.
Profile: ${JSON.stringify(profile)}
Milestones: ${JSON.stringify(milestones)}
Skills: ${JSON.stringify(skills)}
Projects: ${JSON.stringify(projects)}
Tracked Opportunities: ${JSON.stringify(opportunities)}`,
        config: {
          systemInstruction:
            "You are the student's Personal AI Career Agent. Connect learning, building projects, and applying to opportunities into a calm, realistic weekly execution plan without overwhelming the student.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              weeklyTheme: { type: Type.STRING },
              coachNote: { type: Type.STRING },
              tasks: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    dayLabel: { type: Type.STRING },
                    title: { type: Type.STRING },
                    pillar: { type: Type.STRING },
                    durationMinutes: { type: Type.NUMBER },
                    whyItMatters: { type: Type.STRING },
                  },
                },
              },
              proactiveAlerts: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    detail: { type: Type.STRING },
                    targetTab: { type: Type.STRING },
                  },
                },
              },
            },
          },
        },
      });

      const parsed = parseSafeJson(response.text, null);
      if (!parsed) {
        res.status(502).json({ error: "Unable to parse weekly plan." });
        return;
      }
      res.json(parsed);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to generate weekly plan.";
      res.status(500).json({ error: message });
    }
  });

  // 4. Interactive Skill Assessment & Practice Challenge
  app.post("/api/career/skill-challenge", async (req, res) => {
    try {
      const { mode, skillName, stage, targetCareer, question, userAnswer } = req.body as {
        mode: "generate" | "evaluate";
        skillName: string;
        stage: string;
        targetCareer: string;
        question?: string;
        userAnswer?: string;
      };

      const ai = getGeminiClient();

      if (mode === "generate") {
        const response = await ai.models.generateContent({
          model: MODEL,
          contents: `Create a practical, beginner-friendly yet meaningful skill check for "${skillName}".
Student Stage: ${stage}
Target Career: ${targetCareer}
Provide 1 real-world scenario challenge prompt (short, 2-3 sentences) and 3 concrete concepts the student should touch on, plus a concise 20-minute micro-lesson summary.`,
          config: {
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                microLesson: { type: Type.STRING },
                challengePrompt: { type: Type.STRING },
                keyHints: { type: Type.ARRAY, items: { type: Type.STRING } },
              },
            },
          },
        });
        res.json(parseSafeJson(response.text, {}));
        return;
      }

      const evalResponse = await ai.models.generateContent({
        model: MODEL,
        contents: `Evaluate the student's answer for skill "${skillName}" (${stage}, aiming for ${targetCareer}).
Challenge: ${question}
Student's Answer: ${userAnswer}`,
        config: {
          systemInstruction:
            "Give encouraging, specific, honest feedback. Tell the student what they got right, what is missing, and whether they are ready to mark this skill as Mastered or should keep practicing.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              verdict: { type: Type.STRING },
              readyToMaster: { type: Type.BOOLEAN },
              strengths: { type: Type.STRING },
              improvementTip: { type: Type.STRING },
              modelExplanation: { type: Type.STRING },
            },
          },
        },
      });
      res.json(parseSafeJson(evalResponse.text, {}));
    } catch (error) {
      const message = error instanceof Error ? error.message : "Skill challenge request failed.";
      res.status(500).json({ error: message });
    }
  });

  // 5. AI Project Architect (Build & Showcase)
  app.post("/api/career/project-architect", async (req, res) => {
    try {
      const { profile, projectTitle, customPrompt } = req.body as {
        profile: Record<string, unknown>;
        projectTitle?: string;
        customPrompt?: string;
      };

      const ai = getGeminiClient();
      const response = await ai.models.generateContent({
        model: MODEL,
        contents: `Design a portfolio-worthy project build plan tailored to this student.
Profile: ${JSON.stringify(profile)}
Project Focus: ${projectTitle || customPrompt || "Suggest a standout starter project for their career goal"}`,
        config: {
          systemInstruction:
            "Design realistic, high-impact student projects that prove practical capability to mentors, hackathon judges, and recruiters.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              problemStatement: { type: Type.STRING },
              techStack: { type: Type.ARRAY, items: { type: Type.STRING } },
              buildSteps: { type: Type.ARRAY, items: { type: Type.STRING } },
              architectureSummary: { type: Type.STRING },
              readmePitch: { type: Type.STRING },
              openSourceIdea: { type: Type.STRING },
            },
          },
        },
      });

      const parsed = parseSafeJson(response.text, null);
      if (!parsed) {
        res.status(502).json({ error: "Unable to parse project blueprint." });
        return;
      }
      res.json(parsed);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to architect project.";
      res.status(500).json({ error: message });
    }
  });

  // 6. AI Opportunity Eligibility & Pitch Coach
  app.post("/api/career/opportunity-coach", async (req, res) => {
    try {
      const { profile, skills, projects, opportunity } = req.body;
      const ai = getGeminiClient();

      const response = await ai.models.generateContent({
        model: MODEL,
        contents: `Analyze how this student should approach this opportunity.
Student Profile: ${JSON.stringify(profile)}
Skills: ${JSON.stringify(skills)}
Projects: ${JSON.stringify(projects)}
Opportunity: ${JSON.stringify(opportunity)}`,
        config: {
          systemInstruction:
            "Give candid eligibility analysis, exact preparation steps before the deadline, and a short tailored application pitch or hackathon project angle.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              eligibilityVerdict: { type: Type.STRING },
              readinessMatch: { type: Type.STRING },
              prepChecklist: { type: Type.ARRAY, items: { type: Type.STRING } },
              suggestedPitchOrIdea: { type: Type.STRING },
            },
          },
        },
      });
      res.json(parseSafeJson(response.text, {}));
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to analyze opportunity.";
      res.status(500).json({ error: message });
    }
  });

  // 7. Resume & LinkedIn Tailor
  app.post("/api/career/resume-tailor", async (req, res) => {
    try {
      const { profile, skills, projects, targetRole } = req.body;
      const ai = getGeminiClient();

      const response = await ai.models.generateContent({
        model: MODEL,
        contents: `Generate a tailored, honest, high-clarity professional identity kit for this student targeting: "${targetRole}".
Student Profile: ${JSON.stringify(profile)}
Skills: ${JSON.stringify(skills)}
Projects: ${JSON.stringify(projects)}

Note: Never invent fake experience or metrics the student does not have. For Class 10/12 students, frame academic initiatives, self-built projects, and curiosity authentically.`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              linkedinHeadline: { type: Type.STRING },
              professionalSummary: { type: Type.STRING },
              projectBullets: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    projectTitle: { type: Type.STRING },
                    bullets: { type: Type.ARRAY, items: { type: Type.STRING } },
                  },
                },
              },
              readinessFeedback: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
          },
        },
      });
      res.json(parseSafeJson(response.text, {}));
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to tailor resume.";
      res.status(500).json({ error: message });
    }
  });

  // 8. Mock Interview Coach
  app.post("/api/career/mock-interview", async (req, res) => {
    try {
      const { mode, profile, targetRole, question, answer } = req.body as {
        mode: "question" | "feedback";
        profile: Record<string, unknown>;
        targetRole: string;
        question?: string;
        answer?: string;
      };

      const ai = getGeminiClient();

      if (mode === "question") {
        const response = await ai.models.generateContent({
          model: MODEL,
          contents: `Generate 1 realistic interview or scholarship/admission panel question for this student.
Profile: ${JSON.stringify(profile)}
Target Role or Program: ${targetRole}`,
          config: {
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                question: { type: Type.STRING },
                focusArea: { type: Type.STRING },
                tipBeforeAnswering: { type: Type.STRING },
              },
            },
          },
        });
        res.json(parseSafeJson(response.text, {}));
        return;
      }

      const evalResponse = await ai.models.generateContent({
        model: MODEL,
        contents: `Evaluate the student's interview response.
Profile: ${JSON.stringify(profile)}
Target Role: ${targetRole}
Question: ${question}
Student Answer: ${answer}`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              clarityAssessment: { type: Type.STRING },
              whatWorked: { type: Type.STRING },
              howToStrengthen: { type: Type.STRING },
              sampleStrongResponse: { type: Type.STRING },
            },
          },
        },
      });
      res.json(parseSafeJson(evalResponse.text, {}));
    } catch (error) {
      const message = error instanceof Error ? error.message : "Mock interview error.";
      res.status(500).json({ error: message });
    }
  });

  // 9. Personal AI Career Agent (Context-Aware Companion with Action Suggestions)
  app.post("/api/career/agent-chat", async (req, res) => {
    try {
      const { messages, contextSnapshot } = req.body as {
        messages: Array<{ role: "user" | "assistant"; content: string }>;
        contextSnapshot: Record<string, unknown>;
      };

      const ai = getGeminiClient();
      const conversationText = messages
        .map((m) => `${m.role === "user" ? "Student" : "Pathline Agent"}: ${m.content}`)
        .join("\n\n");

      const response = await ai.models.generateContent({
        model: MODEL,
        contents: `Current Student OS State:
${JSON.stringify(contextSnapshot)}

Conversation History:
${conversationText}

Respond to the student's latest message as their personal AI Career Agent. Give clear, specific, stage-appropriate advice referencing their actual skills, projects, milestones, and goals. Optionally propose 0-2 concrete OS actions (adding a skill, milestone, or project) that the student can approve with one click.`,
        config: {
          systemInstruction:
            "You are Pathline's Personal AI Career Agent. You remember the student's academic stage, confusion, goals, skills, projects, and saved opportunities. Keep the user in control: propose optional actions they can accept rather than taking over silently.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              reply: { type: Type.STRING },
              suggestedActions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    type: { type: Type.STRING },
                    label: { type: Type.STRING },
                    payloadTitle: { type: Type.STRING },
                    payloadDetail: { type: Type.STRING },
                  },
                },
              },
            },
          },
        },
      });

      const parsed = parseSafeJson(response.text, {
        reply: response.text || "I am here to help map your next step.",
        suggestedActions: [],
      });
      res.json(parsed);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Career Agent error.";
      res.status(500).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    app.use(express.static(distDir));
    app.get("*", (_req, res) => {
      const indexFile = path.join(distDir, "index.html");
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send("Build output not found.");
      }
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Pathline Career OS running on http://localhost:${PORT}`);
  });
}

createServer();
