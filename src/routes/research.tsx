import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { BookOpen, Check, Copy, FileText, Sparkles } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { generateResearchBrief } from "@/lib/ai-research-engine";
import { recordActivity } from "@/lib/workspace-store";

export const Route = createFileRoute("/research")({
  head: () => ({
    meta: [
      { title: "AI Research Assistant — AI Workplace Productivity Assistant" },
      {
        name: "description",
        content:
          "Turn any workplace topic, question, or pasted article into editable summaries, key findings, insights, and recommendations.",
      },
      { property: "og:title", content: "AI Research Assistant — AI Workplace Productivity Assistant" },
      {
        property: "og:description",
        content:
          "Turn any workplace topic, question, or pasted article into editable summaries, key findings, insights, and recommendations.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ResearchAssistantPage,
});

interface EditableBrief {
  title: string;
  templateLabel: string;
  summary: string;
  keyFindings: string;
  practicalInsights: string;
  recommendations: string;
}

function ResearchAssistantPage() {
  const [query, setQuery] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [brief, setBrief] = useState<EditableBrief | null>(null);
  const [copied, setCopied] = useState(false);

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (query.trim().length < 5) {
      setError("Enter a topic, question, or paste an article (at least 5 characters).");
      return;
    }
    setError(null);
    setIsGenerating(true);
    setCopied(false);

    window.setTimeout(() => {
      const generated = generateResearchBrief(query);
      setBrief({
        title: generated.title,
        templateLabel: generated.templateLabel,
        summary: generated.summary,
        keyFindings: generated.keyFindings.map((item) => `• ${item}`).join("\n"),
        practicalInsights: generated.practicalInsights.map((item) => `• ${item}`).join("\n"),
        recommendations: generated.recommendations.map((item, i) => `${i + 1}. ${item}`).join("\n"),
      });
      setIsGenerating(false);
      recordActivity(
        "research",
        generated.title,
        `${generated.mode === "article" ? "Article synthesis" : "Topic brief"} generated.`,
      );
    }, 520);
  };

  const handleCopy = async () => {
    if (!brief) return;
    const formatted = [
      brief.title,
      "",
      "SUMMARY",
      brief.summary,
      "",
      "KEY FINDINGS",
      brief.keyFindings,
      "",
      "PRACTICAL INSIGHTS",
      brief.practicalInsights,
      "",
      "ACTIONABLE RECOMMENDATIONS",
      brief.recommendations,
    ].join("\n");

    try {
      await navigator.clipboard.writeText(formatted);
      setCopied(true);
      toast.success("Research brief copied to clipboard");
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Could not copy automatically. Select the text and copy manually.");
    }
  };

  const updateField = (field: keyof Omit<EditableBrief, "title" | "templateLabel">, value: string) => {
    setBrief((prev) => (prev ? { ...prev, [field]: value } : prev));
  };

  const isArticleInput = query.trim().length > 220;

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold text-foreground sm:text-3xl">
          AI Research Assistant
        </h1>
        <p className="text-sm text-muted-foreground">
          Enter a workplace topic, ask a research question, or paste an article for an editable
          structured brief.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="surface-card space-y-4 p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Label htmlFor="research-input">Topic, Question, or Pasted Article</Label>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-2.5 py-0.5 text-xs font-medium text-muted-foreground">
            <FileText className="size-3.5 text-primary" aria-hidden="true" />
            {isArticleInput ? "Article synthesis mode" : "Topic & question mode"}
          </span>
        </div>
        <Textarea
          id="research-input"
          rows={5}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="e.g. How can hybrid teams reduce meeting fatigue without losing alignment? Or paste a full article excerpt here..."
          className="resize-y rounded-xl bg-background leading-relaxed"
        />
        {error && (
          <p role="alert" className="text-xs font-medium text-destructive">
            {error}
          </p>
        )}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-muted-foreground">
            Tip: Paste 3+ sentences to trigger source-aware article synthesis.
          </p>
          <Button type="submit" disabled={isGenerating} size="lg" className="rounded-xl">
            <Sparkles className="size-4" aria-hidden="true" />
            {isGenerating ? "Structuring brief..." : "Generate Research Brief"}
          </Button>
        </div>
      </form>

      <section className="surface-card p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
          <div>
            <h2 className="text-lg font-semibold text-foreground">
              {brief ? brief.title : "Structured Brief"}
            </h2>
            {brief && (
              <span className="mt-1 inline-block rounded-full bg-watermelon-soft px-2.5 py-0.5 text-[11px] font-medium text-watermelon-foreground">
                {brief.templateLabel}
              </span>
            )}
          </div>
          {brief && !isGenerating && (
            <Button type="button" size="sm" onClick={handleCopy} className="rounded-lg">
              {copied ? (
                <Check className="size-3.5" aria-hidden="true" />
              ) : (
                <Copy className="size-3.5" aria-hidden="true" />
              )}
              {copied ? "Copied" : "Copy Brief"}
            </Button>
          )}
        </div>

        {isGenerating ? (
          <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
            <div className="flex items-center gap-1.5">
              <span className="typing-dot size-2.5 rounded-full bg-primary" />
              <span className="typing-dot size-2.5 rounded-full bg-primary [animation-delay:160ms]" />
              <span className="typing-dot size-2.5 rounded-full bg-watermelon [animation-delay:320ms]" />
            </div>
            <p className="text-sm font-medium text-foreground">Analyzing & structuring findings...</p>
            <p className="text-xs text-muted-foreground">
              Organizing summary, key findings, practical insights, and recommendations.
            </p>
          </div>
        ) : !brief ? (
          <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
            <div className="flex size-12 items-center justify-center rounded-2xl bg-primary-soft text-primary">
              <BookOpen className="size-5" aria-hidden="true" />
            </div>
            <div className="max-w-md space-y-1">
              <p className="text-sm font-medium text-foreground">No research brief generated yet</p>
              <p className="text-xs leading-relaxed text-muted-foreground">
                Submit a question, topic, or pasted article above to generate editable executive
                notes ready to share with your team.
              </p>
            </div>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="brief-summary">Executive Summary</Label>
              <Textarea
                id="brief-summary"
                rows={3}
                value={brief.summary}
                onChange={(e) => updateField("summary", e.target.value)}
                className="rounded-xl bg-background leading-relaxed"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="brief-findings">Key Findings</Label>
              <Textarea
                id="brief-findings"
                rows={6}
                value={brief.keyFindings}
                onChange={(e) => updateField("keyFindings", e.target.value)}
                className="rounded-xl bg-background leading-relaxed"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="brief-insights">Practical Insights</Label>
              <Textarea
                id="brief-insights"
                rows={6}
                value={brief.practicalInsights}
                onChange={(e) => updateField("practicalInsights", e.target.value)}
                className="rounded-xl bg-background leading-relaxed"
              />
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="brief-recommendations">Actionable Recommendations</Label>
              <Textarea
                id="brief-recommendations"
                rows={4}
                value={brief.recommendations}
                onChange={(e) => updateField("recommendations", e.target.value)}
                className="rounded-xl bg-background leading-relaxed"
              />
            </div>
          </div>
        )}
      </section>
    </div>
  );
}