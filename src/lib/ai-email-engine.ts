export type EmailTone = "Formal" | "Friendly" | "Persuasive";

export interface EmailRequest {
  purpose: string;
  recipient: string;
  keyDetails: string;
  tone: EmailTone;
  variation?: number;
}

export interface GeneratedEmail {
  subject: string;
  body: string;
  templateLabel: string;
}

type EmailScenario =
  | "meeting"
  | "followup"
  | "proposal"
  | "update"
  | "request"
  | "apology"
  | "thankyou"
  | "general";

function detectScenario(text: string): EmailScenario {
  const lower = text.toLowerCase();
  if (/(meeting|schedule|calendar|call|sync|agenda|demo|interview)/.test(lower)) return "meeting";
  if (/(follow[\s-]?up|checking in|circle back|reminder|status)/.test(lower)) return "followup";
  if (/(proposal|pitch|recommend|partnership|budget|upgrade|adopt|invest)/.test(lower))
    return "proposal";
  if (/(update|progress|milestone|launch|report|summary|recap)/.test(lower)) return "update";
  if (/(request|approve|approval|access|permission|sign[\s-]?off|support|help)/.test(lower))
    return "request";
  if (/(delay|apolog|sorry|reschedule|issue|incident|mistake)/.test(lower)) return "apology";
  if (/(thank|appreciat|grateful|kudos|congrat)/.test(lower)) return "thankyou";
  return "general";
}

function extractPoints(keyDetails: string): string[] {
  const cleaned = keyDetails
    .split(/\n|;|(?:\s+-\s+)/)
    .map((line) => line.replace(/^[-*•\d.)\s]+/, "").trim())
    .filter((line) => line.length > 2);
  return cleaned.length > 0 ? cleaned : [keyDetails.trim()];
}

function formatRecipientName(recipient: string): string {
  const trimmed = recipient.trim();
  return trimmed.length > 0 ? trimmed : "Team";
}

function buildGreeting(recipient: string, tone: EmailTone, v: number): string {
  const name = formatRecipientName(recipient);
  if (tone === "Formal") {
    return v % 2 === 0 ? `Dear ${name},` : `Good day ${name},`;
  }
  if (tone === "Friendly") {
    return v % 2 === 0 ? `Hi ${name},` : `Hello ${name},`;
  }
  return v % 2 === 0 ? `Dear ${name},` : `Hi ${name},`;
}

function buildSignOff(tone: EmailTone, v: number): string {
  if (tone === "Formal") {
    return v % 2 === 0 ? "Kind regards,\n[Your Name]\n[Your Title]" : "Sincerely,\n[Your Name]\n[Your Title]";
  }
  if (tone === "Friendly") {
    return v % 2 === 0 ? "Warm regards,\n[Your Name]" : "Best,\n[Your Name]";
  }
  return v % 2 === 0 ? "Best regards,\n[Your Name]\n[Your Title]" : "Looking forward to your thoughts,\n[Your Name]";
}

function buildSubject(purpose: string, scenario: EmailScenario, tone: EmailTone, v: number): string {
  const cleanPurpose = purpose.trim().replace(/[.?!]+$/, "");
  const prefixes: Record<EmailTone, string[]> = {
    Formal: [
      scenario === "request" ? "Action Required: " : scenario === "update" ? "Status Update: " : "Regarding: ",
      scenario === "meeting" ? "Meeting Request — " : "Formal Notice: ",
    ],
    Friendly: [
      scenario === "followup" ? "Quick follow-up: " : scenario === "meeting" ? "Let's connect: " : "",
      "Checking in on ",
    ],
    Persuasive: [
      scenario === "proposal" ? "Proposal to accelerate " : "Opportunity: ",
      "Next steps for ",
    ],
  };
  const prefix = prefixes[tone][v % 2] ?? "";
  const combined = `${prefix}${cleanPurpose}`;
  return combined.charAt(0).toUpperCase() + combined.slice(1);
}

function buildOpening(purpose: string, scenario: EmailScenario, tone: EmailTone, v: number): string {
  const p = purpose.trim().replace(/[.]+$/, "");
  if (tone === "Formal") {
    if (scenario === "apology") {
      return `I am writing to address ${p} and to share the steps we are taking to keep everything on track.`;
    }
    return v % 2 === 0
      ? `I hope this message finds you well. I am writing regarding ${p}.`
      : `Thank you for your time. I would like to share the key information concerning ${p}.`;
  }
  if (tone === "Friendly") {
    if (scenario === "thankyou") {
      return `I wanted to send a quick note about ${p}—your support really made a difference.`;
    }
    return v % 2 === 0
      ? `Hope your week is going smoothly! I'm reaching out regarding ${p}.`
      : `I hope you're having a productive week. Wanted to touch base with you about ${p}.`;
  }
  return v % 2 === 0
    ? `We have a timely opportunity around ${p}, and I wanted to share how we can capture measurable value quickly.`
    : `Aligning early on ${p} will help us save time and deliver stronger outcomes—here is why it matters right now.`;
}

function buildClosing(scenario: EmailScenario, tone: EmailTone, v: number): string {
  if (scenario === "meeting") {
    return tone === "Formal"
      ? "Please let me know which times work best for your schedule so I can circulate a calendar invitation."
      : "Let me know a couple of slots that suit you and I'll send over the invite.";
  }
  if (scenario === "request" || scenario === "proposal") {
    return tone === "Persuasive"
      ? "If this direction looks right, a quick confirmation by the end of the week will let us move straight into execution."
      : "Could you please confirm your feedback or approval at your earliest convenience?";
  }
  if (tone === "Formal") {
    return v % 2 === 0
      ? "Please let me know if you require any additional context or supporting documentation."
      : "I remain at your disposal should you have any questions or wish to discuss next steps.";
  }
  if (tone === "Friendly") {
    return v % 2 === 0
      ? "Happy to jump on a quick call if that's easier—just let me know what you think!"
      : "Thanks so much for taking a look, and feel free to reply with any thoughts or tweaks.";
  }
  return "I would welcome 10 minutes to walk through these points and align on the fastest path forward.";
}

export function generateSmartEmail(request: EmailRequest): GeneratedEmail {
  const variation = request.variation ?? 0;
  const scenario = detectScenario(`${request.purpose} ${request.keyDetails}`);
  const points = extractPoints(request.keyDetails);

  const greeting = buildGreeting(request.recipient, request.tone, variation);
  const opening = buildOpening(request.purpose, scenario, request.tone, variation);
  const closing = buildClosing(scenario, request.tone, variation);
  const signOff = buildSignOff(request.tone, variation);

  const detailBlock =
    points.length > 1
      ? `Here are the key points to note:\n${points.map((pt) => `• ${pt}`).join("\n")}`
      : `Specifically, ${points[0] ?? request.keyDetails.trim()}.`;

  const persuasiveBridge =
    request.tone === "Persuasive"
      ? "\n\nTaking action on these items now will reduce friction for the team and create clear momentum ahead of our upcoming milestones."
      : "";

  const body = `${greeting}\n\n${opening}\n\n${detailBlock}${persuasiveBridge}\n\n${closing}\n\n${signOff}`;
  const subject = buildSubject(request.purpose, scenario, request.tone, variation);

  return {
    subject,
    body,
    templateLabel: `${request.tone} · ${scenario.charAt(0).toUpperCase() + scenario.slice(1)} Template`,
  };
}