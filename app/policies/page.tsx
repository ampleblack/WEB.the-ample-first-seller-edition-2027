import type { Metadata } from "next";
import Link from "next/link";
import { AmpleWordmark } from "@/components/AmpleWordmark";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = {
  title: "Terms & Policies — THE AMPLE",
  description:
    "Central hub for all Ample Black legal terms, privacy documentation, and platform policies.",
};

const POLICY_INDEX = [
  {
    index: "01",
    title: "Website Terms",
    href: "/terms",
    description:
      "Rules governing access to and use of the First Seller Edition site.",
  },
  {
    index: "02",
    title: "Privacy Policy",
    href: "/privacy",
    description: "How we collect, use, protect, and respect your data.",
  },
  {
    index: "03",
    title: "Cookies Policy",
    href: "/cookies",
    description: "Overview of cookies and browser storage used on this site.",
  },
  {
    index: "04",
    title: "Member Pass T&Cs",
    href: "/pass-terms",
    description:
      "Terms for the Ample Black ACI Card private membership pass.",
  },
];

export default function PoliciesPage() {
  return (
    <div className="flex min-h-screen w-full flex-col bg-white text-black">
      <header className="sticky top-0 z-50 w-full border-b border-black/10 bg-white/90 px-5 py-4 backdrop-blur-md sm:px-8 lg:px-10">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 transition-opacity hover:opacity-80 sm:gap-3"
            aria-label="AMPLE 1st Seller Edition Home"
          >
            <AmpleWordmark
              showThe={false}
              idPrefix="policies-ample"
              className="h-[15px] w-auto sm:h-[17px]"
            />
            <span className="font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-black/80 sm:text-[12px] sm:tracking-[0.14em]">
              1st
              <span className="hidden sm:inline"> Seller Edition</span>
            </span>
          </Link>

          <Link
            href="/"
            className="font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-black/60 transition-colors hover:text-black"
          >
            &larr; Back to Home
          </Link>
        </div>
      </header>

      <main className="font-inter flex-1 px-5 py-16 sm:px-10 sm:py-24">
        <div className="mx-auto w-full max-w-3xl">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-black/45">
            Ample Black · Intellaris Private Limited
          </p>
          <h1
            className="mt-4 text-[clamp(2.2rem,5vw,3.5rem)] font-bold leading-[1.05] tracking-[-0.03em] text-black"
            style={{
              fontFamily:
                "system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif",
            }}
          >
            Terms &amp; Policies
          </h1>
          <p className="mt-5 text-[16px] leading-[1.65] text-black/65 sm:text-[18px]">
            A central overview of the legal documents, platform disclosures, and
            operational policies for Ample Black, Intellaris Private Limited.
          </p>

          <div className="mt-12 grid grid-cols-1 border-t border-l border-black/12 sm:grid-cols-2">
            {POLICY_INDEX.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="group flex flex-col justify-between rounded-none border-r border-b border-black/12 bg-white p-7 transition-colors hover:bg-neutral-50"
              >
                <div>
                  <span className="font-mono text-[11px] font-semibold tracking-[0.16em] text-black/40">
                    {item.index}
                  </span>
                  <h2 className="mt-3 text-[20px] font-semibold tracking-[-0.02em] text-black">
                    {item.title}
                  </h2>
                  <p className="mt-2 text-[14px] leading-[1.6] text-black/60">
                    {item.description}
                  </p>
                </div>
                <span className="mt-6 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-black/60 transition-colors group-hover:text-black">
                  Read document &rarr;
                </span>
              </Link>
            ))}
          </div>

          <div className="mt-10 rounded-none border border-black/12 bg-neutral-50 p-6 text-[13.5px] leading-[1.6] text-black/65">
            Questions about our policies? Contact{" "}
            <a
              href="mailto:founder@ample.black"
              className="font-medium text-black underline underline-offset-4 transition-opacity hover:opacity-70"
            >
              founder@ample.black
            </a>
            .
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
