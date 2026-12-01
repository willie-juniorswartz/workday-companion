export interface ResearchBrief {
  title: string;
  mode: "topic" | "article";
  summary: string;
  keyFindings: string[];
  practicalInsights: string[];
  recommendations: string[];
  templateLabel: string;
}

const STOP_WORDS = new Set([
  "the", "and", "for", "that", "with", "this", "from", "have", "were", "their", "about",
  "which", "when", "what", "will", "into", "more", "than", "also", "been", "they", "your",
  "over", "such", "how", "can", "are", "was", "not", "but", "our", "out", "use", "using",
]);

function extractKeywords(text: string): string[] {
  const counts = new Map<string, number>();
  const words = text.toLowerCase().match(/[a-z]{4,}/g) ?? [];
  for (const word of words) {
    if (STOP_WORDS.has(word)) continue;
    counts.set(word, (counts.get(word) ?? 0) + 1);
  }
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([word]) => word);
}

function splitSentences(text: string): string[] {
  return text
    .replace(/\s+/g, " ")
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 24);
}

function detectDomain(lower: string): string {
  if (/(ai|automation|llm|machine learning|copilot|workflow|digital)/.test(lower))
    return "AI & Digital Workflows";
  if (/(remote|hybrid|burnout|culture|employee|hiring|retention|team|leadership)/.test(lower))
    return "People & Workplace Operations";
  if (/(budget|revenue|cost|roi|finance|pricing|market|growth|customer|sales)/.test(lower))
    return "Strategy & Commercial Impact";
  if (/(security|compliance|privacy|governance|policy|risk|audit)/.test(lower))
    return "Governance & Risk";
  return "Workplace Strategy & Execution";
}

export function generateResearchBrief(rawInput: string): ResearchBrief {
  const trimmed = rawInput.trim();
  const sentences = splitSentences(trimmed);
  const isArticle = trimmed.length > 220 || sentences.length >= 3;
  const keywords = extractKeywords(trimmed);
  const primaryTheme = keywords[0] ?? "workplace operations";
  const secondaryTheme = keywords[1] ?? "team alignment";
  const domain = detectDomain(trimmed.toLowerCase());

  if (isArticle) {
    const leadSentence = sentences[0] ?? trimmed.slice(0, 180);
    const middleSentence = sentences[Math.floor(sentences.length / 2)] ?? leadSentence;
    const closingSentence = sentences[sentences.length - 1] ?? middleSentence;
    const metrics = trimmed.match(/\b\d+(?:\.\d+)?%|\$\d[\d,.]*|\b\d+\s+(?:hours|days|weeks|months|teams|percent)\b/gi);
    const metricNote =
      metrics && metrics.length > 0
        ? `Notable figures cited in the source include ${metrics.slice(0, 3).join(", ")}, underscoring measurable operational impact.`
        : `The source emphasizes qualitative shifts around ${primaryTheme} and ${secondaryTheme} rather than isolated metrics.`;

    return {
      title: `Article Brief: ${primaryTheme.charAt(0).toUpperCase() + primaryTheme.slice(1)} & ${secondaryTheme.charAt(0).toUpperCase() + secondaryTheme.slice(1)}`,
      mode: "article",
      summary: `This brief synthesizes the provided text within the context of ${domain}. ${leadSentence} Across ${sentences.length} analyzed statements, the core argument centers on how ${primaryTheme} interacts with ${secondaryTheme} to shape day-to-day execution.`,
      keyFindings: [
        `Primary thesis: ${leadSentence}`,
        `Supporting point: ${middleSentence}`,
        metricNote,
        `Concluding signal: ${closingSentence}`,
      ],
      practicalInsights: [
        `Teams working on ${primaryTheme} should translate these observations into concrete operating norms rather than one-off announcements.`,
        `Cross-functional alignment around ${secondaryTheme} is where most execution friction typically emerges—clarify owners early.`,
        `Use the source's framing to brief stakeholders in under two minutes by leading with the business trade-off rather than background detail.`,
      ],
      recommendations: [
        `Share a 3-bullet executive takeaway on ${primaryTheme} with decision-makers and ask for one concrete commitment.`,
        `Run a 2-week pilot applying the core practice around ${secondaryTheme} with a small team before scaling broadly.`,
        `Define one baseline metric before making changes so you can validate whether the approach delivers real time savings.`,
      ],
      templateLabel: `Article Synthesis · ${domain}`,
    };
  }

  const cleanTopic = trimmed.replace(/[?]+$/, "");
  const shortTitle =
    cleanTopic.length > 68
      ? `${cleanTopic.slice(0, 68).replace(/\s+\S*$/, "")}...`
      : cleanTopic;
  return {
    title: `Research Brief: ${shortTitle}`,
    mode: "topic",
    summary: `An executive research synthesis on "${cleanTopic}" (${domain}). High-performing organizations approach this area by pairing clear operating principles with lightweight measurement, ensuring teams adopt sustainable habits around ${primaryTheme} without adding administrative overhead.`,
    keyFindings: [
      `Clarity beats complexity: teams addressing "${cleanTopic}" see faster adoption when guidelines fit on a single page with clear examples.`,
      `Workflow integration matters: initiatives tied to existing weekly rituals around ${primaryTheme} outperform standalone programs.`,
      `Feedback loops drive quality: reviewing outcomes at 30-day intervals surfaces edge cases early and keeps stakeholders engaged.`,
      `Governance and psychological safety: setting clear boundaries on ${secondaryTheme} reduces hesitation and speeds up decision-making.`,
    ],
    practicalInsights: [
      `Start by auditing where time is currently lost on "${cleanTopic}"—two or three recurring bottlenecks usually account for most friction.`,
      `Document a repeatable template or checklist so new team members can follow the same standard from day one.`,
      `Pair qualitative team feedback with one quantitative signal (cycle time, response speed, or completion rate) to track progress.`,
    ],
    recommendations: [
      `Draft a concise one-page charter for "${cleanTopic}" naming the owner, scope, and success criteria.`,
      `Pilot the updated workflow with one team for 14 days, then collect 5 minutes of structured feedback.`,
      `Review results with leadership, refine the playbook, and publish it in your shared team workspace.`,
    ],
    templateLabel: `Topic Analysis · ${domain}`,
  };
}