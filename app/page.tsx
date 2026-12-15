import Link from "next/link";
import { redirect } from "next/navigation";
import { CheckoutChart } from "@/components/checkout-chart";
import { Logo } from "@/components/logo";
import { ReportTypeGuide } from "@/components/report-type-guide";
import { getCurrentUser } from "@/lib/auth";

export default async function Home() {
  if (await getCurrentUser()) redirect("/docs");

  return (
    <div className="mx-auto max-w-[calc(var(--page-width)+44px)] px-[22px]">
      <header className="flex min-h-16 items-center justify-between">
        <Logo />
        <Link href="/login" className="font-medium text-ink no-underline hover:text-calm">
          Log in
        </Link>
      </header>
      <main className="mx-auto max-w-(--reading-width) pb-24">
        <div className="pt-12 sm:pt-20">
          <h1 className="text-[clamp(2.4rem,5vw,3.4rem)] leading-[1.08] tracking-[-.02em] text-balance">
            Read the report while your agent writes it.
          </h1>
          <p className="mt-6 text-lg leading-relaxed sm:text-xl">
            Follow the work at one link. Inspect the numbers, compare changes and highlight any passage to comment on it. Save a PDF
            when it’s done.
          </p>
          <Link href="/register" className="btn btn-primary mt-7 min-h-11 px-5 text-base">
            Create an account <span aria-hidden="true">→</span>
          </Link>
        </div>
        <article className="mt-14 border-t border-line pt-9 sm:mt-20">
          <p className="font-medium text-calm">Sample benchmark</p>
          <h2 className="mt-2 text-[1.75rem] sm:text-[2.1rem]">A faster checkout in Mumbai</h2>
          <p className="mt-4 text-lg leading-relaxed">
            We started caching delivery estimates on Thursday. By Sunday, checkout took 410 milliseconds at the 95th
            percentile, down a third from Monday.
          </p>
          <CheckoutChart />
        </article>
        <ReportTypeGuide />
      </main>
    </div>
  );
}
