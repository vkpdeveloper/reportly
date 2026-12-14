import { reportTypes, type ReportType } from "@/lib/types";

const uses: Record<ReportType, string> = {
  findings: "Review a change or document what an audit uncovered.",
  comparison: "Weigh alternatives and recommend one.",
  research: "Explain what you learned from interviews or an investigation.",
  plan: "Propose a rollout and outline the steps in order.",
  status: "Share progress, blockers, and what comes next.",
  benchmark: "Compare performance across runs or against a target.",
  design: "Show visual options or compare before and after.",
};

export function ReportTypeGuide() {
  return (
    <section id="report-types" className="mt-16 scroll-mt-8 border-t border-line pt-10">
      <h2 className="text-3xl">When to use each report type</h2>
      <dl className="mt-6 grid gap-y-5">
        {reportTypes.map((type) => (
          <div key={type} className="grid gap-1 sm:grid-cols-[8rem_1fr] sm:gap-4">
            <dt className="font-serif text-lg text-ink capitalize">{type}</dt>
            <dd className="leading-relaxed">{uses[type]}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
