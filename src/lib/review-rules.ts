export interface ReviewIssue {
  severity: "error" | "warning" | "info";
  category: string;
  message: string;
  detail?: string;
}

export function reviewContent(html: string): ReviewIssue[] {
  const issues: ReviewIssue[] = [];
  const text = stripHtml(html);

  // --- UPU/UN Editorial Standards ---

  // Check for non-inclusive language
  const nonInclusiveTerms: Record<string, string> = {
    "third world": '"developing countries" or specific region names',
    "first world": '"developed countries" or specific country names',
    blacklist: '"blocklist" or "deny list"',
    whitelist: '"allowlist" or "permit list"',
    manpower: '"workforce" or "staff"',
    chairman: '"chairperson" or "chair"',
    mankind: '"humankind" or "humanity"',
  };
  for (const [term, suggestion] of Object.entries(nonInclusiveTerms)) {
    if (text.toLowerCase().includes(term)) {
      issues.push({
        severity: "warning",
        category: "Inclusive Language",
        message: `Avoid "${term}"`,
        detail: `Consider using ${suggestion} per UN editorial guidelines.`,
      });
    }
  }

  // Acronyms should be defined on first use
  const acronymPattern = /\b[A-Z]{2,6}\b/g;
  const acronyms = text.match(acronymPattern) || [];
  const uniqueAcronyms = Array.from(new Set(acronyms)).filter(
    (a) => !["UN", "UPU", "HTML", "CSS", "URL", "PDF"].includes(a)
  );
  for (const acr of uniqueAcronyms) {
    const fullFormPattern = new RegExp(`\\(${acr}\\)`, "i");
    if (!fullFormPattern.test(text)) {
      issues.push({
        severity: "info",
        category: "Editorial",
        message: `Acronym "${acr}" may need definition`,
        detail:
          "Per UN style, acronyms should be spelled out on first use, followed by the abbreviation in parentheses.",
      });
    }
  }

  // Date format check (prefer DD Month YYYY per UN style)
  const usDatePattern = /\b\d{1,2}\/\d{1,2}\/\d{2,4}\b/;
  if (usDatePattern.test(text)) {
    issues.push({
      severity: "warning",
      category: "Editorial",
      message: "Non-standard date format detected",
      detail:
        'UN style uses "DD Month YYYY" format (e.g., "19 March 2026") instead of numeric dates.',
    });
  }

  // --- Accessibility Checks ---

  // Images without alt text
  const imgWithoutAlt = /<img(?![^>]*alt=)[^>]*>/gi;
  const missingAlt = html.match(imgWithoutAlt);
  if (missingAlt) {
    issues.push({
      severity: "error",
      category: "Accessibility",
      message: `${missingAlt.length} image(s) missing alt text`,
      detail: "All images must have alt attributes for screen reader users (WCAG 1.1.1).",
    });
  }

  // Empty alt on non-decorative images
  const emptyAlt = /<img[^>]*alt=["']\s*["'][^>]*>/gi;
  const emptyAlts = html.match(emptyAlt);
  if (emptyAlts) {
    issues.push({
      severity: "info",
      category: "Accessibility",
      message: `${emptyAlts.length} image(s) with empty alt text`,
      detail:
        "Empty alt is only appropriate for decorative images. Ensure these are truly decorative.",
    });
  }

  // Missing lang attribute
  if (html.includes("<html") && !/<html[^>]*lang=/i.test(html)) {
    issues.push({
      severity: "error",
      category: "Accessibility",
      message: "Missing lang attribute on <html>",
      detail: "The page language must be specified for assistive technologies (WCAG 3.1.1).",
    });
  }

  // Heading hierarchy
  const headings = html.match(/<h[1-6][^>]*>/gi) || [];
  const levels = headings.map((h) => parseInt(h.charAt(2)));
  for (let i = 1; i < levels.length; i++) {
    if (levels[i] - levels[i - 1] > 1) {
      issues.push({
        severity: "warning",
        category: "Accessibility",
        message: `Heading level skipped: h${levels[i - 1]} to h${levels[i]}`,
        detail: "Heading levels should not skip (e.g., h2 to h4). This harms navigation for screen reader users.",
      });
      break;
    }
  }

  // Links without discernible text
  const bareLinks = /<a[^>]*>(\s*<\/a>|click here|read more|here)<\/a>/gi;
  if (bareLinks.test(html)) {
    issues.push({
      severity: "warning",
      category: "Accessibility",
      message: 'Vague link text detected (e.g., "click here")',
      detail:
        "Link text should be descriptive of the destination (WCAG 2.4.4).",
    });
  }

  // --- Web Best Practices ---

  // Missing viewport meta
  if (html.includes("<head") && !html.includes("viewport")) {
    issues.push({
      severity: "warning",
      category: "Best Practices",
      message: "Missing viewport meta tag",
      detail:
        'Add <meta name="viewport" content="width=device-width, initial-scale=1"> for responsive design.',
    });
  }

  // Inline styles
  const inlineStyles = html.match(/style=["'][^"']+["']/gi);
  if (inlineStyles && inlineStyles.length > 3) {
    issues.push({
      severity: "info",
      category: "Best Practices",
      message: `${inlineStyles.length} inline styles detected`,
      detail:
        "Consider using external stylesheets or CSS classes for maintainability.",
    });
  }

  return issues;
}

function stripHtml(html: string): string {
  return html.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}
