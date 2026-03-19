"use client";

import { ReviewIssue } from "@/lib/review-rules";

const severityConfig = {
  error: {
    bg: "bg-red-50 border-red-200",
    badge: "bg-red-100 text-red-800",
    icon: "!",
  },
  warning: {
    bg: "bg-yellow-50 border-yellow-200",
    badge: "bg-yellow-100 text-yellow-800",
    icon: "!",
  },
  info: {
    bg: "bg-blue-50 border-blue-200",
    badge: "bg-blue-100 text-blue-800",
    icon: "i",
  },
};

export default function ReviewResults({ issues }: { issues: ReviewIssue[] }) {
  if (issues.length === 0) {
    return (
      <div className="text-center py-12 text-gray-500">
        <p className="text-5xl mb-4">&#10003;</p>
        <p className="text-lg font-medium">No issues found</p>
        <p className="text-sm">The content passes all checks.</p>
      </div>
    );
  }

  const errors = issues.filter((i) => i.severity === "error").length;
  const warnings = issues.filter((i) => i.severity === "warning").length;
  const infos = issues.filter((i) => i.severity === "info").length;

  return (
    <div>
      <div className="flex gap-4 mb-6 text-sm font-medium">
        {errors > 0 && (
          <span className="px-3 py-1 rounded-full bg-red-100 text-red-800">
            {errors} error{errors !== 1 ? "s" : ""}
          </span>
        )}
        {warnings > 0 && (
          <span className="px-3 py-1 rounded-full bg-yellow-100 text-yellow-800">
            {warnings} warning{warnings !== 1 ? "s" : ""}
          </span>
        )}
        {infos > 0 && (
          <span className="px-3 py-1 rounded-full bg-blue-100 text-blue-800">
            {infos} info{infos !== 1 ? "s" : ""}
          </span>
        )}
      </div>

      <div className="space-y-3">
        {issues.map((issue, idx) => {
          const config = severityConfig[issue.severity];
          return (
            <div
              key={idx}
              className={`border rounded-lg p-4 ${config.bg}`}
            >
              <div className="flex items-start gap-3">
                <span
                  className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold ${config.badge} flex-shrink-0 mt-0.5`}
                >
                  {config.icon}
                </span>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-semibold">{issue.message}</span>
                    <span className="text-xs px-2 py-0.5 rounded bg-gray-100 text-gray-600">
                      {issue.category}
                    </span>
                  </div>
                  {issue.detail && (
                    <p className="text-sm text-gray-600">{issue.detail}</p>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
