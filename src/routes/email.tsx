import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Check, Copy, Mail, RefreshCw, Sparkles } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { generateSmartEmail, type EmailTone } from "@/lib/ai-email-engine";
import { recordActivity } from "@/lib/workspace-store";

export const Route = createFileRoute("/email")({
  head: () => ({
    meta: [
      { title: "Smart Email Generator — AI Workplace Productivity Assistant" },
      {
        name: "description",
        content:
          "Draft tailored Formal, Friendly, or Persuasive workplace emails with editable subject lines and instant copy.",
      },
      { property: "og:title", content: "Smart Email Generator — AI Workplace Productivity Assistant" },
      {
        property: "og:description",
        content:
          "Draft tailored Formal, Friendly, or Persuasive workplace emails with editable subject lines and instant copy.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SmartEmailPage,
});

const TONES: { value: EmailTone; hint: string }[] = [
  { value: "Formal", hint: "Structured & executive" },
  { value: "Friendly", hint: "Warm & collaborative" },
  { value: "Persuasive", hint: "Action & value focused" },
];

function SmartEmailPage() {
  const [purpose, setPurpose] = useState("");
  const [recipient, setRecipient] = useState("");
  const [keyDetails, setKeyDetails] = useState("");
  const [tone, setTone] = useState<EmailTone>("Formal");
  const [variation, setVariation] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [templateLabel, setTemplateLabel] = useState("");
  const [copied, setCopied] = useState(false);

  const runGeneration = (nextVariation: number) => {
    if (!purpose.trim() || !recipient.trim() || !keyDetails.trim()) {
      setError("Please fill in the email purpose, recipient, and key details.");
      return;
    }
    setError(null);
    setIsGenerating(true);
    setCopied(false);

    window.setTimeout(() => {
      const result = generateSmartEmail({
        purpose,
        recipient,
        keyDetails,
        tone,
        variation: nextVariation,
      });
      setSubject(result.subject);
      setBody(result.body);
      setTemplateLabel(result.templateLabel);
      setVariation(nextVariation);
      setIsGenerating(false);
      recordActivity("email", result.subject, `${tone} email drafted for ${recipient.trim()}.`);
    }, 450);
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    runGeneration(0);
  };

  const handleCopy = async () => {
    if (!subject && !body) return;
    const fullEmail = `Subject: ${subject}\n\n${body}`;
    try {
      await navigator.clipboard.writeText(fullEmail);
      setCopied(true);
      toast.success("Email copied to clipboard");
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Could not copy automatically. Select the text and copy manually.");
    }
  };

  const hasOutput = subject.length > 0 || body.length > 0;

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold text-foreground sm:text-3xl">
          Smart Email Generator
        </h1>
        <p className="text-sm text-muted-foreground">
          Provide your context and tone to generate a tailored, editable workplace email.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <form onSubmit={handleSubmit} className="surface-card space-y-5 p-6 lg:col-span-5">
          <div className="space-y-2">
            <Label htmlFor="email-purpose">Email Purpose</Label>
            <Input
              id="email-purpose"
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
              placeholder="e.g. Q3 product launch timeline update"
              className="rounded-xl bg-background"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="email-recipient">Recipient</Label>
            <Input
              id="email-recipient"
              value={recipient}
              onChange={(e) => setRecipient(e.target.value)}
              placeholder="e.g. Jordan Patel, Marketing Lead"
              className="rounded-xl bg-background"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="email-details">Key Details</Label>
            <Textarea
              id="email-details"
              rows={5}
              value={keyDetails}
              onChange={(e) => setKeyDetails(e.target.value)}
              placeholder="Enter bullet points or notes (e.g. Beta testing finished ahead of schedule; Launch date confirmed for Oct 14; Need final creative sign-off by Friday)"
              className="resize-y rounded-xl bg-background"
            />
          </div>

          <div className="space-y-2">
            <Label>Tone</Label>
            <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Email tone">
              {TONES.map((item) => {
                const selected = tone === item.value;
                return (
                  <button
                    key={item.value}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setTone(item.value)}
                    className={`rounded-xl border px-3 py-2.5 text-left transition-colors cursor-pointer ${
                      selected
                        ? "border-primary bg-primary-soft text-foreground"
                        : "border-border bg-background text-muted-foreground hover:border-primary/40"
                    }`}
                  >
                    <p className="text-sm font-medium text-foreground">{item.value}</p>
                    <p className="mt-0.5 text-[11px] leading-tight text-muted-foreground">
                      {item.hint}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {error && (
            <p role="alert" className="text-xs font-medium text-destructive">
              {error}
            </p>
          )}

          <Button type="submit" disabled={isGenerating} className="w-full rounded-xl" size="lg">
            <Sparkles className="size-4" aria-hidden="true" />
            {isGenerating ? "Drafting email..." : "Generate Email"}
          </Button>
        </form>

        <section className="surface-card flex flex-col p-6 lg:col-span-7">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
            <div>
              <h2 className="text-lg font-semibold text-foreground">Editable Draft</h2>
              {templateLabel && (
                <span className="mt-1 inline-block rounded-full bg-watermelon-soft px-2.5 py-0.5 text-[11px] font-medium text-watermelon-foreground">
                  {templateLabel}
                </span>
              )}
            </div>
            {hasOutput && !isGenerating && (
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => runGeneration(variation + 1)}
                  className="rounded-lg"
                >
                  <RefreshCw className="size-3.5" aria-hidden="true" />
                  Regenerate
                </Button>
                <Button type="button" size="sm" onClick={handleCopy} className="rounded-lg">
                  {copied ? (
                    <Check className="size-3.5" aria-hidden="true" />
                  ) : (
                    <Copy className="size-3.5" aria-hidden="true" />
                  )}
                  {copied ? "Copied" : "Copy"}
                </Button>
              </div>
            )}
          </div>

          {isGenerating ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-3 py-16 text-center">
              <div className="flex items-center gap-1.5">
                <span className="typing-dot size-2.5 rounded-full bg-primary" />
                <span className="typing-dot size-2.5 rounded-full bg-primary [animation-delay:160ms]" />
                <span className="typing-dot size-2.5 rounded-full bg-watermelon [animation-delay:320ms]" />
              </div>
              <p className="text-sm font-medium text-foreground">Crafting your {tone.toLowerCase()} email...</p>
              <p className="text-xs text-muted-foreground">
                Structuring subject line, key points, and professional sign-off.
              </p>
            </div>
          ) : !hasOutput ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-3 py-16 text-center">
              <div className="flex size-12 items-center justify-center rounded-2xl bg-primary-soft text-primary">
                <Mail className="size-5" aria-hidden="true" />
              </div>
              <div className="max-w-sm space-y-1">
                <p className="text-sm font-medium text-foreground">Your email draft will appear here</p>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  Enter the purpose, recipient, and key details on the left, then select Formal,
                  Friendly, or Persuasive tone.
                </p>
              </div>
            </div>
          ) : (
            <div className="flex flex-1 flex-col space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="generated-subject">Subject Line</Label>
                <Input
                  id="generated-subject"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="rounded-xl bg-background font-medium"
                />
              </div>
              <div className="flex flex-1 flex-col space-y-1.5">
                <Label htmlFor="generated-body">Email Body</Label>
                <Textarea
                  id="generated-body"
                  rows={13}
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  className="min-h-[280px] flex-1 resize-y rounded-xl bg-background leading-relaxed"
                />
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}