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
      <header className="flex min-h-[66px] items-center justify-between border-b border-line sm:min-h-[84px]">
        <Logo />
        <Link href="/login" className="font-medium no-underline hover:text-calm">
          Log in
        </Link>
      </header>
      <main className="mx-auto max-w-(--reading-width) pb-24">
        <div className="pt-12 sm:pt-20">
          <h1 className="text-[clamp(2.5rem,5vw,3.6rem)] leading-[1.06] font-bold tracking-[-.045em] text-balance">
            Read the report while your agent writes it.
          </h1>
          <p className="mt-6 font-serif text-xl leading-relaxed sm:text-[1.4rem]">
            Follow the work at one link. Inspect the numbers, compare changes and leave a comment on any section. Save a PDF
            when it’s done.
          </p>
          <Link href="/register" className="btn btn-primary mt-7 min-h-11 px-5 text-base">
            Create an account <span aria-hidden="true">→</span>
          </Link>
        </div>
        <article className="mt-14 border-t border-line pt-9 sm:mt-20">
          <p className="font-medium text-calm">Sample benchmark</p>
          <h2 className="mt-2 text-3xl sm:text-4xl">A faster checkout in Mumbai</h2>
          <p className="mt-4 font-serif text-lg leading-relaxed sm:text-xl">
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
