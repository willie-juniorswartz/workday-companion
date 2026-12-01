import { ShieldAlert } from "lucide-react";

interface ResponsibleAiBannerProps {
  compact?: boolean;
}

export function ResponsibleAiBanner({ compact = false }: ResponsibleAiBannerProps) {
  if (compact) {
    return (
      <div
        role="note"
        aria-label="Responsible AI notice"
        className="flex items-start gap-2.5 rounded-xl border border-border bg-secondary/70 px-3.5 py-2.5 text-xs text-muted-foreground"
      >
        <ShieldAlert className="mt-0.5 size-4 shrink-0 text-watermelon" aria-hidden="true" />
        <p className="leading-relaxed">
          <span className="font-medium text-foreground">Responsible AI:</span> Generated drafts may
          contain errors. Review before workplace use and never enter confidential or sensitive
          company data.
        </p>
      </div>
    );
  }

  return (
    <section
      role="note"
      aria-label="Responsible AI disclaimer"
      className="flex flex-col gap-2 rounded-2xl border border-border bg-card/80 px-5 py-4 text-sm text-muted-foreground sm:flex-row sm:items-center sm:gap-4"
    >
      <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-watermelon-soft text-watermelon-foreground">
        <ShieldAlert className="size-4" aria-hidden="true" />
      </div>
      <div className="space-y-0.5">
        <p className="font-medium text-foreground">Responsible AI Notice</p>
        <p className="text-xs leading-relaxed sm:text-sm">
          AI-generated content may contain inaccuracies or omissions. Always review and verify
          outputs before workplace use, and do not paste confidential, personal, or sensitive
          company information.
        </p>
      </div>
    </section>
  );
}