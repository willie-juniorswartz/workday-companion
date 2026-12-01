import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Clock,
  Mail,
  MessageSquareText,
  Sparkles,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { ResponsibleAiBanner } from "@/components/responsible-ai-banner";
import {
  loadRecentActivity,
  type ActivityItem,
  type ActivityTool,
} from "@/lib/workspace-store";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Overview — AI Workplace Productivity Assistant" },
      {
        name: "description",
        content:
          "Draft workplace emails, structure research briefs, and get instant workplace guidance from one calm dashboard.",
      },
      { property: "og:title", content: "Overview — AI Workplace Productivity Assistant" },
      {
        property: "og:description",
        content:
          "Draft workplace emails, structure research briefs, and get instant workplace guidance from one calm dashboard.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: OverviewPage,
});

const FEATURE_CARDS = [
  {
    to: "/email" as const,
    title: "Smart Email Generator",
    description:
      "Turn brief bullet points into polished Formal, Friendly, or Persuasive emails with ready-to-edit subject lines and sign-offs.",
    action: "Draft an email",
    icon: Mail,
  },
  {
    to: "/research" as const,
    title: "AI Research Assistant",
    description:
      "Enter any topic, question, or pasted article to produce structured summaries, key findings, insights, and next steps.",
    action: "Create a brief",
    icon: BookOpen,
  },
  {
    to: "/chat" as const,
    title: "AI Workplace Chatbot",
    description:
      "Ask practical questions about prioritization, stakeholder communication, administration, problem-solving, and career growth.",
    action: "Start chatting",
    icon: MessageSquareText,
  },
];

const TOOL_META: Record<ActivityTool, { label: string; to: "/email" | "/research" | "/chat"; icon: typeof Mail }> = {
  email: { label: "Email", to: "/email", icon: Mail },
  research: { label: "Research", to: "/research", icon: BookOpen },
  chat: { label: "Chat", to: "/chat", icon: MessageSquareText },
};

function OverviewPage() {
  const [activity, setActivity] = useState<ActivityItem[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setActivity(loadRecentActivity());
    setHydrated(true);
  }, []);

  return (
    <div className="space-y-8">
      <section className="surface-card relative overflow-hidden p-6 sm:p-8">
        <div className="max-w-2xl space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full bg-primary-soft px-3 py-1 text-xs font-medium text-primary">
            <Sparkles className="size-3.5 text-watermelon" aria-hidden="true" />
            <span>AI Workplace Productivity Assistant</span>
          </div>
          <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
            Work clearer, write faster, and decide with confidence.
          </h1>
          <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
            Your calm workspace for drafting context-aware emails, distilling research into
            actionable briefs, and resolving everyday workplace challenges.
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <Button asChild size="lg" className="rounded-xl">
              <Link to="/email">
                <Mail className="size-4" aria-hidden="true" />
                Draft Email
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg" className="rounded-xl bg-card">
              <Link to="/research">
                <BookOpen className="size-4" aria-hidden="true" />
                Run Research Brief
              </Link>
            </Button>
            <Button asChild variant="secondary" size="lg" className="rounded-xl">
              <Link to="/chat">
                <MessageSquareText className="size-4" aria-hidden="true" />
                Open Workplace Chat
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold text-foreground">Productivity Tools</h2>
            <p className="text-sm text-muted-foreground">
              Select a tool below to generate editable, workplace-ready output.
            </p>
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {FEATURE_CARDS.map((card) => (
            <Link
              key={card.to}
              to={card.to}
              className="surface-card-interactive group flex flex-col justify-between p-6"
            >
              <div className="space-y-4">
                <div className="flex size-11 items-center justify-center rounded-xl bg-primary-soft text-primary">
                  <card.icon className="size-5" aria-hidden="true" />
                </div>
                <div className="space-y-1.5">
                  <h3 className="text-lg font-semibold text-foreground">{card.title}</h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {card.description}
                  </p>
                </div>
              </div>
              <div className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-primary">
                <span>{card.action}</span>
                <ArrowRight
                  className="size-4 transition-transform group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold text-foreground">Recent Activity</h2>
            <p className="text-sm text-muted-foreground">
              Your latest drafts, briefs, and chat sessions saved in this browser.
            </p>
          </div>
        </div>

        <div className="surface-card divide-y divide-border overflow-hidden">
          {!hydrated ? (
            <div className="p-6 text-sm text-muted-foreground">Loading recent activity...</div>
          ) : activity.length === 0 ? (
            <div className="p-8 text-center text-sm text-muted-foreground">
              No recent activity yet. Generate an email, research brief, or chat reply to see it
              appear here.
            </div>
          ) : (
            activity.map((item) => {
              const meta = TOOL_META[item.tool];
              const Icon = meta.icon;
              return (
                <Link
                  key={item.id}
                  to={meta.to}
                  className="flex flex-col gap-2 px-5 py-4 transition-colors hover:bg-secondary/50 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex min-w-0 items-start gap-3.5">
                    <div className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
                      <Icon className="size-4" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="truncate text-sm font-medium text-foreground">{item.title}</p>
                        <span className="rounded-full bg-watermelon-soft px-2 py-0.5 text-[11px] font-medium text-watermelon-foreground">
                          {meta.label}
                        </span>
                      </div>
                      <p className="mt-0.5 truncate text-xs text-muted-foreground">
                        {item.summary}
                      </p>
                    </div>
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1 text-xs text-muted-foreground">
                    <Clock className="size-3.5" aria-hidden="true" />
                    {item.timestamp}
                  </span>
                </Link>
              );
            })
          )}
        </div>
      </section>

      <ResponsibleAiBanner />
    </div>
  );
}
