import { useState } from "react";
import { X } from "lucide-react";
import type { AcademicStage } from "../types/career";

interface CreateProfileModalProps {
  open: boolean;
  onClose: () => void;
  onCreate: (payload: {
    name: string;
    stage: AcademicStage;
    location: string;
    interests: string[];
    confusionNote: string;
    hoursPerWeek: number;
  }) => void;
}

export function CreateProfileModal({ open, onClose, onCreate }: CreateProfileModalProps) {
  const [name, setName] = useState("");
  const [stage, setStage] = useState<AcademicStage>("Class 10");
  const [location, setLocation] = useState("Bengaluru, India");
  const [interestsText, setInterestsText] = useState("Problem Solving, Technology, Design");
  const [confusionNote, setConfusionNote] = useState(
    "I don't know what career to choose. I don't know what to study, which skills to learn, which projects to build, or where to find opportunities."
  );
  const [hoursPerWeek, setHoursPerWeek] = useState(8);

  if (!open) return null;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    onCreate({
      name: name.trim(),
      stage,
      location: location.trim() || "India",
      interests: interestsText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      confusionNote: confusionNote.trim(),
      hoursPerWeek: Number(hoursPerWeek) || 8,
    });
    setName("");
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/35 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Create Student Profile"
    >
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-lg bg-white border border-slate-200 rounded-xl p-6 space-y-4"
      >
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Start Your Own Journey</h2>
            <p className="text-xs text-slate-500">
              Create a fresh student workspace to experience Career Discovery from scratch.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 text-slate-500 hover:text-slate-900 rounded-lg cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1">
            <label htmlFor="new-name" className="block text-xs font-medium text-slate-700">
              Student Name
            </label>
            <input
              id="new-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Meera Patel"
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="new-stage" className="block text-xs font-medium text-slate-700">
              Current Stage
            </label>
            <select
              id="new-stage"
              value={stage}
              onChange={(e) => setStage(e.target.value as AcademicStage)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="Class 10">Class 10</option>
              <option value="Class 12 / Intermediate">Class 12 / Intermediate</option>
              <option value="Undergraduate">Undergraduate</option>
              <option value="Final Year / Grad">Final Year / Grad</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1">
            <label htmlFor="new-loc" className="block text-xs font-medium text-slate-700">
              City / Country
            </label>
            <input
              id="new-loc"
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="new-hours" className="block text-xs font-medium text-slate-700">
              Weekly Hours Available
            </label>
            <input
              id="new-hours"
              type="number"
              min={2}
              max={40}
              value={hoursPerWeek}
              onChange={(e) => setHoursPerWeek(Number(e.target.value))}
              className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <div className="space-y-1">
          <label htmlFor="new-interests" className="block text-xs font-medium text-slate-700">
            Interests (comma-separated)
          </label>
          <input
            id="new-interests"
            type="text"
            value={interestsText}
            onChange={(e) => setInterestsText(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="space-y-1">
          <label htmlFor="new-confusion" className="block text-xs font-medium text-slate-700">
            What do you want clarity on?
          </label>
          <textarea
            id="new-confusion"
            rows={3}
            value={confusionNote}
            onChange={(e) => setConfusionNote(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="flex items-center justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-4 py-2 text-xs font-medium bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors cursor-pointer"
          >
            Create Career Workspace
          </button>
        </div>
      </form>
    </div>
  );
}
