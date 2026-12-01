import type { ChatMessage } from "./workspace-store";

export interface SuggestedPrompt {
  category: string;
  label: string;
  prompt: string;
}

export const SUGGESTED_PROMPTS: SuggestedPrompt[] = [
  {
    category: "Productivity",
    label: "Prioritize an overloaded week",
    prompt: "I have too many competing priorities this week. How can I structure my day to focus on high-impact work?",
  },
  {
    category: "Communication",
    label: "Push back on a tight deadline",
    prompt: "How should I diplomatically push back on an unrealistic deadline from a stakeholder?",
  },
  {
    category: "Administration",
    label: "Create a crisp meeting agenda",
    prompt: "Give me a reusable 30-minute weekly team sync agenda that keeps everyone focused.",
  },
  {
    category: "Problem-Solving",
    label: "Unblock a stalled project",
    prompt: "A cross-functional project is stalled because two teams disagree on scope. How do I resolve it?",
  },
  {
    category: "Development",
    label: "Prepare for a performance review",
    prompt: "How should I prepare my accomplishments and growth goals for my upcoming performance review?",
  },
];

interface ChatReply {
  content: string;
  category: string;
}

function extractFocusPhrase(input: string): string {
  const cleaned = input.trim().replace(/[?!.]+$/, "");
  return cleaned.length > 72 ? `${cleaned.slice(0, 72)}...` : cleaned;
}

export function generateWorkplaceReply(input: string, history: ChatMessage[]): ChatReply {
  const lower = input.toLowerCase();
  const lastAssistant = [...history].reverse().find((m) => m.role === "assistant");

  if (/(template|script|example|draft|wording)/.test(lower) && lastAssistant) {
    return {
      category: lastAssistant.category ?? "Communication",
      content: [
        "Here is a concise template you can adapt directly from our discussion:",
        "",
        "**Opening:** \"Thanks for flagging this. To make sure we deliver quality results on time, here is where things stand.\"",
        "**Core Structure:**",
        "• Current priority & impact: [1 sentence]",
        "• Proposed option A (recommended): [scope + realistic date]",
        "• Option B (trade-off): [what shifts if deadline stays fixed]",
        "**Closing:** \"Let me know which option aligns best with your goals so I can lock in next steps.\"",
      ].join("\n"),
    };
  }

  if (/(shorter|concise|brief|tldr|summarize)/.test(lower) && lastAssistant) {
    return {
      category: lastAssistant.category ?? "Productivity",
      content: [
        "Here is the 3-step summary version:",
        "",
        "1. **Clarify the single top outcome** before committing time or resources.",
        "2. **Make trade-offs visible** in writing so stakeholders choose consciously.",
        "3. **Time-box the next action** with one clear owner and check-in date.",
      ].join("\n"),
    };
  }

  if (/(priorit|overwhelm|focus|time|deep work|procrastin|schedule|burnout|delegat)/.test(lower)) {
    return {
      category: "Productivity",
      content: [
        `For "${extractFocusPhrase(input)}", use a lightweight daily triage so high-leverage work stays protected:`,
        "",
        "1. **Pick your Top 3 (1-2-3 rule):** 1 deep-focus deliverable, 2 important operational tasks, and 3 quick wins under 15 minutes.",
        "2. **Protect one 90-minute focus block:** Silence notifications and work on your #1 item before opening your inbox.",
        "3. **Batch reactive work:** Group email, Slack, and admin into two 25-minute windows (late morning and late afternoon).",
        "4. **Renegotiate early:** For anything that won't fit, send a brief note naming the new target date before it slips.",
        "",
        "Would you like a short script to defer lower-priority requests?",
      ].join("\n"),
    };
  }

  if (/(deadline|push back|stakeholder|difficult|feedback|present|communicate|manager|conflict|say no)/.test(lower)) {
    return {
      category: "Communication",
      content: [
        "When handling sensitive workplace communication, frame the conversation around **shared outcomes and clear trade-offs** rather than a flat refusal:",
        "",
        "1. **Acknowledge the goal:** Show you understand why the request or timeline matters.",
        "2. **State the constraint objectively:** Share current commitments or quality risks without apologizing excessively.",
        "3. **Offer two concrete paths:** e.g., deliver a smaller Phase 1 by the original date, or deliver the full scope three days later.",
        "4. **Confirm in writing:** Follow up with a 3-line summary of the agreed scope and date.",
        "",
        "Ask me for a **template** if you'd like exact wording you can send right away.",
      ].join("\n"),
    };
  }

  if (/(agenda|meeting|minute|sop|process|onboard|checklist|admin|document|budget|vendor|tracker)/.test(lower)) {
    return {
      category: "Administration",
      content: [
        "Here is a clean, repeatable 30-minute operating structure you can reuse across administrative and team workflows:",
        "",
        "• **0–5 min — Metrics & Status:** Share wins and red/amber/green updates (written beforehand if possible).",
        "• **5–20 min — Decisions & Blockers:** Focus discussion strictly on items needing input or trade-offs.",
        "• **20–27 min — Action Owners:** Confirm who owns each next step and the exact due date.",
        "• **27–30 min — Recap:** Read back decisions so nothing is ambiguous.",
        "",
        "Tip: Keep a running single-doc log with the newest date at the top so anyone can catch up in two minutes.",
      ].join("\n"),
    };
  }

  if (/(stall|block|problem|disagree|root cause|risk|decision|scope|stuck|issue|solve)/.test(lower)) {
    return {
      category: "Problem-Solving",
      content: [
        "To unblock a complex or stalled workplace issue, separate the **facts**, the **decision criteria**, and the **smallest next experiment**:",
        "",
        "1. **Align on the problem statement:** Have each party write what success looks like in two sentences—hidden scope mismatches surface immediately.",
        "2. **Isolate the bottleneck:** Ask *what is the single dependency preventing movement this week?*",
        "3. **Use a 1-page decision memo:** List Context, Options (with pros/cons), and a Recommended Option with a single decision owner (DRI).",
        "4. **Time-box a reversible pilot:** If teams disagree, run a 1-week trial with a clear metric instead of debating in the abstract.",
      ].join("\n"),
    };
  }

  if (/(career|review|promotion|salary|growth|skill|mentor|leader|interview|goal|develop)/.test(lower)) {
    return {
      category: "Professional Development",
      content: [
        "Prepare for career and performance conversations with concrete evidence of impact rather than a list of tasks:",
        "",
        "1. **Build a 5-bullet Impact Brief:** Frame wins as *Action -> Measurable Result -> Business Context* (time saved, revenue protected, quality improved).",
        "2. **Highlight collaboration:** Include 1–2 examples where you unblocked another team or improved a shared process.",
        "3. **Propose 2 focused growth goals:** Tie one skill you want to build directly to an upcoming team priority.",
        "4. **Ask a forward-looking question:** *\"What would make the biggest difference for the team over the next two quarters?\"*",
      ].join("\n"),
    };
  }

  return {
    category: "Workplace Strategy",
    content: [
      `Here is a practical way to approach "${extractFocusPhrase(input)}":`,
      "",
      "1. **Define the exact outcome:** Write down what 'done' looks like in one sentence before taking action.",
      "2. **Map the key stakeholders:** Identify who needs to approve, who needs to contribute, and who only needs an update.",
      "3. **Break it into the next 48-hour step:** Momentum comes from one small, visible deliverable rather than a perfect plan.",
      "4. **Close the loop:** Share a brief status summary once the first step is complete.",
      "",
      "Tell me if you'd like a **template**, a **shorter** checklist, or help drafting an email for this.",
    ].join("\n"),
  };
}