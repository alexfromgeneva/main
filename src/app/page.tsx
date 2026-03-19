"use client";

import { useState } from "react";
import { reviewContent, ReviewIssue } from "@/lib/review-rules";
import ReviewResults from "@/components/ReviewResults";

type InputMode = "html" | "url";

export default function Home() {
  const [inputMode, setInputMode] = useState<InputMode>("html");
  const [htmlInput, setHtmlInput] = useState("");
  const [urlInput, setUrlInput] = useState("");
  const [issues, setIssues] = useState<ReviewIssue[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleReview() {
    setError(null);
    setIssues(null);

    if (inputMode === "html") {
      if (!htmlInput.trim()) {
        setError("Please paste some HTML content to review.");
        return;
      }
      setIssues(reviewContent(htmlInput));
    } else {
      if (!urlInput.trim()) {
        setError("Please enter a URL to review.");
        return;
      }
      setLoading(true);
      try {
        const res = await fetch(
          `/api/fetch-url?url=${encodeURIComponent(urlInput)}`
        );
        if (!res.ok) {
          const data = await res.json();
          throw new Error(data.error || "Failed to fetch URL");
        }
        const data = await res.json();
        setHtmlInput(data.html);
        setIssues(reviewContent(data.html));
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : "Failed to fetch URL");
      } finally {
        setLoading(false);
      }
    }
  }

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="bg-upu-blue text-white">
        <div className="max-w-5xl mx-auto px-6 py-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-upu-gold flex items-center justify-center text-upu-blue font-bold text-lg">
              U
            </div>
            <div>
              <h1 className="text-2xl font-bold">UPU Web Reviewer</h1>
              <p className="text-blue-200 text-sm">
                Check content against UPU/UN editorial standards, accessibility
                &amp; best practices
              </p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-8">
        {/* Input Section */}
        <div className="bg-white rounded-xl shadow-sm border p-6 mb-8">
          {/* Mode Tabs */}
          <div className="flex gap-1 mb-4 bg-gray-100 rounded-lg p-1 w-fit">
            <button
              onClick={() => setInputMode("html")}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                inputMode === "html"
                  ? "bg-white shadow text-gray-900"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              Paste HTML
            </button>
            <button
              onClick={() => setInputMode("url")}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                inputMode === "url"
                  ? "bg-white shadow text-gray-900"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              Fetch URL
            </button>
          </div>

          {inputMode === "html" ? (
            <textarea
              value={htmlInput}
              onChange={(e) => setHtmlInput(e.target.value)}
              placeholder="Paste your HTML content here..."
              className="w-full h-48 p-4 border rounded-lg font-mono text-sm resize-y focus:ring-2 focus:ring-upu-blue focus:border-transparent outline-none"
            />
          ) : (
            <input
              type="url"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="https://example.com"
              className="w-full p-4 border rounded-lg text-sm focus:ring-2 focus:ring-upu-blue focus:border-transparent outline-none"
            />
          )}

          {error && (
            <p className="mt-2 text-sm text-red-600">{error}</p>
          )}

          <button
            onClick={handleReview}
            disabled={loading}
            className="mt-4 px-6 py-3 bg-upu-blue text-white rounded-lg font-medium hover:bg-blue-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "Fetching..." : "Review Content"}
          </button>
        </div>

        {/* Results Section */}
        {issues !== null && (
          <div className="bg-white rounded-xl shadow-sm border p-6">
            <h2 className="text-lg font-semibold mb-4">Review Results</h2>
            <ReviewResults issues={issues} />
          </div>
        )}

        {/* Info Cards */}
        {issues === null && (
          <div className="grid md:grid-cols-3 gap-4">
            <div className="bg-white rounded-xl shadow-sm border p-5">
              <h3 className="font-semibold text-upu-blue mb-2">
                Editorial Standards
              </h3>
              <p className="text-sm text-gray-600">
                Checks for UN/UPU style compliance: inclusive language, date
                formats, acronym definitions, and more.
              </p>
            </div>
            <div className="bg-white rounded-xl shadow-sm border p-5">
              <h3 className="font-semibold text-upu-blue mb-2">
                Accessibility
              </h3>
              <p className="text-sm text-gray-600">
                WCAG-based checks for alt text, heading hierarchy, link text,
                lang attributes, and other a11y issues.
              </p>
            </div>
            <div className="bg-white rounded-xl shadow-sm border p-5">
              <h3 className="font-semibold text-upu-blue mb-2">
                Best Practices
              </h3>
              <p className="text-sm text-gray-600">
                Web standards checks for viewport meta, inline styles, and
                other common web development issues.
              </p>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t mt-16">
        <div className="max-w-5xl mx-auto px-6 py-6 text-center text-sm text-gray-500">
          UPU Web Reviewer &mdash; Beta &mdash; Built for UPU/UN web content
          compliance
        </div>
      </footer>
    </div>
  );
}
