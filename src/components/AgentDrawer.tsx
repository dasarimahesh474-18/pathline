import { useEffect, useRef, useState } from "react";
import { Loader2, Plus, Send, X } from "lucide-react";
import type { AgentMessage, CareerJourneyData, SuggestedAction } from "../types/career";
import { sendAgentChat } from "../services/careerApi";

interface AgentDrawerProps {
  open: boolean;
  prefillPrompt: string | null;
  journey: CareerJourneyData;
  onClose: () => void;
  onClearPrefill: () => void;
  onAppendMessages: (msgs: AgentMessage[]) => void;
  onAcceptAction: (action: SuggestedAction) => void;
}

export function AgentDrawer({
  open,
  prefillPrompt,
  journey,
  onClose,
  onClearPrefill,
  onAppendMessages,
  onAcceptAction,
}: AgentDrawerProps) {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [appliedActions, setAppliedActions] = useState<Record<string, boolean>>({});
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (open && prefillPrompt) {
      setInput(prefillPrompt);
      onClearPrefill();
    }
  }, [open, prefillPrompt, onClearPrefill]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [journey.agentMessages, loading, open]);

  if (!open) return null;

  async function handleSend(textToSend?: string) {
    const content = (textToSend ?? input).trim();
    if (!content || loading) return;

    const userMsg: AgentMessage = {
      id: `msg-${Date.now()}-u`,
      role: "user",
      content,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    const nextHistory = [...journey.agentMessages, userMsg];
    onAppendMessages([userMsg]);
    setInput("");
    setLoading(true);
    setError(null);

    try {
      const response = await sendAgentChat(
        nextHistory.map((m) => ({ role: m.role, content: m.content })),
        {
          profile: journey.profile,
          milestones: journey.milestones.map((m) => ({
            title: m.title,
            completed: m.completed,
            timeframe: m.timeframe,
          })),
          skills: journey.skills.map((s) => ({ name: s.name, status: s.status })),
          projects: journey.projects.map((p) => ({ title: p.title, status: p.status })),
          savedOpportunities: journey.opportunities
            .filter((o) => o.applicationStatus !== "Discovered")
            .map((o) => ({
              title: o.title,
              deadline: o.deadline,
              status: o.applicationStatus,
            })),
        }
      );

      const assistantMsg: AgentMessage = {
        id: `msg-${Date.now()}-a`,
        role: "assistant",
        content: response.reply,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        suggestedActions: response.suggestedActions,
      };
      onAppendMessages([assistantMsg]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to reach Career Agent.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/30"
      role="dialog"
      aria-modal="true"
      aria-label="Personal AI Career Agent"
    >
      <div className="w-full max-w-lg bg-white h-full border-l border-slate-200 flex flex-col">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-blue-600">Personal Career Companion</p>
            <h2 className="text-base font-semibold text-slate-900">
              Pathline Agent for {journey.profile.name}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Career Agent"
            className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Context strip */}
        <div className="px-6 py-2.5 bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
          <span>{journey.profile.stage}</span>
          <span aria-hidden="true"> · </span>
          <span className="font-medium text-slate-800">{journey.profile.targetCareer}</span>
        </div>

        {/* Conversation */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
          {journey.agentMessages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col ${
                msg.role === "user" ? "items-end" : "items-start"
              }`}
            >
              <div
                className={`max-w-[90%] rounded-xl px-4 py-3 text-sm leading-relaxed ${
                  msg.role === "user"
                    ? "bg-slate-900 text-white"
                    : "bg-slate-50 border border-slate-200 text-slate-800"
                }`}
              >
                <p className="whitespace-pre-line">{msg.content}</p>
              </div>
              <span className="text-[11px] text-slate-400 mt-1 font-mono">{msg.timestamp}</span>

              {msg.role === "assistant" &&
                msg.suggestedActions &&
                msg.suggestedActions.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-2 max-w-[90%]">
                    {msg.suggestedActions.map((act, idx) => {
                      const key = `${msg.id}-${idx}`;
                      const done = appliedActions[key];
                      return (
                        <button
                          key={key}
                          type="button"
                          disabled={done}
                          onClick={() => {
                            onAcceptAction(act);
                            setAppliedActions((prev) => ({ ...prev, [key]: true }));
                          }}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                            done
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                              : "bg-white text-blue-600 border-blue-200 hover:bg-blue-50"
                          }`}
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>{done ? `Added: ${act.payloadTitle}` : act.label}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
            </div>
          ))}

          {loading && (
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
              <span>Reviewing your roadmap, skills, and deadlines...</span>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="p-3 rounded-lg border border-red-200 bg-red-50 text-xs text-red-700"
            >
              {error}
            </div>
          )}
        </div>

        {/* Starter Prompts + Input */}
        <div className="p-4 border-t border-slate-200 space-y-3 bg-white">
          <div className="flex flex-wrap gap-1.5">
            {[
              "What should I study this week?",
              "Which hackathon fits me best?",
              "Am I ready for internships?",
            ].map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => handleSend(prompt)}
                className="px-2.5 py-1 text-xs text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors cursor-pointer"
              >
                {prompt}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask anything about streams, skills, projects, or jobs..."
              className="flex-1 px-3 py-2.5 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Send message"
              className="p-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 cursor-pointer shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
