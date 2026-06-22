"use client";

import { useState } from "react";
import { submitTaskAction } from "@/lib/actions";

export function SubmissionForm({
  enrollmentId,
  taskId,
  disabled,
}: {
  enrollmentId: string;
  taskId: string;
  disabled?: boolean;
}) {
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(formData: FormData) {
    setLoading(true);
    setMessage(null);
    const result = await submitTaskAction(formData);
    if (result?.error) {
      setMessage(result.error);
    } else if (result?.success) {
      setMessage("Submission sent for mentor review.");
    }
    setLoading(false);
  }

  return (
    <form action={handleSubmit} className="space-y-4">
      <input type="hidden" name="enrollmentId" value={enrollmentId} />
      <input type="hidden" name="taskId" value={taskId} />
      <div>
        <label className="block text-sm font-medium text-slate-700">Work summary / notes</label>
        <textarea
          name="notes"
          required
          minLength={10}
          rows={4}
          disabled={disabled || loading}
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
          placeholder="Describe what you built, decisions you made, and how to review your work."
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-sm font-medium text-slate-700">GitHub URL (optional)</label>
          <input
            name="githubUrl"
            type="url"
            disabled={disabled || loading}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
            placeholder="https://github.com/..."
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700">Live demo URL (optional)</label>
          <input
            name="liveUrl"
            type="url"
            disabled={disabled || loading}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
            placeholder="https://..."
          />
        </div>
      </div>
      <button
        type="submit"
        disabled={disabled || loading}
        className="rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
      >
        {loading ? "Submitting..." : "Submit for review"}
      </button>
      {message ? <p className="text-sm text-slate-600">{message}</p> : null}
    </form>
  );
}
