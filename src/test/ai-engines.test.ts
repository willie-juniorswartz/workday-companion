import { describe, expect, it } from "vitest";

import { generateSmartEmail } from "@/lib/ai-email-engine";
import { generateResearchBrief } from "@/lib/ai-research-engine";
import { generateWorkplaceReply } from "@/lib/ai-chat-engine";

describe("Simulated AI Workplace Engines", () => {
  it("generates distinct tone-specific emails and varies output on regenerate", () => {
    const formal = generateSmartEmail({
      purpose: "Q4 budget approval",
      recipient: "Elena Brooks",
      keyDetails: "Need sign-off by Friday; Allocation stays within 5% variance",
      tone: "Formal",
      variation: 0,
    });
    const regenerated = generateSmartEmail({
      purpose: "Q4 budget approval",
      recipient: "Elena Brooks",
      keyDetails: "Need sign-off by Friday; Allocation stays within 5% variance",
      tone: "Formal",
      variation: 1,
    });
    const persuasive = generateSmartEmail({
      purpose: "Q4 budget approval",
      recipient: "Elena Brooks",
      keyDetails: "Need sign-off by Friday; Allocation stays within 5% variance",
      tone: "Persuasive",
      variation: 0,
    });

    expect(formal.body).toContain("Elena Brooks");
    expect(formal.body).toContain("Allocation stays within 5% variance");
    expect(formal.subject).not.toBe(regenerated.subject);
    expect(persuasive.body).not.toBe(formal.body);
  });

  it("switches between topic analysis and article synthesis in Research Assistant", () => {
    const topicBrief = generateResearchBrief("How to reduce meeting fatigue in hybrid teams?");
    expect(topicBrief.mode).toBe("topic");
    expect(topicBrief.keyFindings.length).toBeGreaterThanOrEqual(3);
    expect(topicBrief.recommendations.length).toBeGreaterThanOrEqual(3);

    const articleBrief = generateResearchBrief(
      "Hybrid teams spend 35% of their week in recurring status meetings. When organizations move routine updates into shared written docs, engineers reclaim 6 hours per week for deep work. Leaders who model asynchronous updates report higher clarity and faster decisions.",
    );
    expect(articleBrief.mode).toBe("article");
    expect(articleBrief.keyFindings.join(" ")).toContain("35%");
  });

  it("returns contextual workplace replies and supports follow-up template requests", () => {
    const first = generateWorkplaceReply(
      "How do I push back on an unrealistic deadline from a stakeholder?",
      [],
    );
    expect(first.category).toBe("Communication");
    expect(first.content.toLowerCase()).toContain("trade-off");

    const followUp = generateWorkplaceReply("Can you give me a template for that?", [
      { id: "1", role: "assistant", content: first.content, category: first.category, timestamp: "10:00" },
    ]);
    expect(followUp.content).toContain("Opening:");
  });
});