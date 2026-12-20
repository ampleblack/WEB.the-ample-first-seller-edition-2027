import Image from "next/image";
import Link from "next/link";

const LEGAL_LINKS = [
  { label: "Website Terms", href: "/terms" },
  { label: "Privacy", href: "/privacy" },
  { label: "Cookies Policy", href: "/cookies" },
  { label: "Member Pass T&Cs", href: "/pass-terms" },
  { label: "Terms & Policies", href: "/policies" },
] as const;

export function Footer() {
  return (
    <footer className="font-inter w-full overflow-hidden bg-white px-5 pt-16 pb-0 text-[12.5px] text-zinc-500 sm:px-10 sm:pt-20">
      <div className="mx-auto w-full max-w-6xl">
        {/* Brand Wordmark + Social Icons */}
        <div className="flex items-center justify-between border-b border-black/[0.08] pb-6">
          <Link href="/" className="inline-flex items-center">
            <Image
              src="/logo/wordmark-new.png"
              alt="ample"
              width={456}
              height={248}
              className="h-6 w-auto invert"
            />
          </Link>

          <div className="flex items-center gap-4 text-zinc-500">
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram"
              className="transition-colors hover:text-black"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className="h-4 w-4">
                <rect x="2.5" y="2.5" width="19" height="19" rx="5" />
                <circle cx="12" cy="12" r="4" />
                <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" />
              </svg>
            </a>
            <a
              href="https://x.com"
              target="_blank"
              rel="noreferrer"
              aria-label="X"
              className="transition-colors hover:text-black"
            >
              <svg viewBox="0 0 24 24" fill="currentColor" className="h-3.5 w-3.5">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
              </svg>
            </a>
            <a
              href="https://linkedin.com"
              target="_blank"
              rel="noreferrer"
              aria-label="LinkedIn"
              className="transition-colors hover:text-black"
            >
              <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4">
                <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z" />
              </svg>
            </a>
          </div>
        </div>

        {/* Region + Legal Links Row */}
        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3 text-[12px]">
          <span className="inline-flex items-center gap-2 font-medium text-black">
            <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 rounded-full" aria-hidden="true">
              <clipPath id="footer-flag-in">
                <circle cx="12" cy="12" r="12" />
              </clipPath>
              <g clipPath="url(#footer-flag-in)">
                <rect width="24" height="8" y="0" fill="#FF9933" />
                <rect width="24" height="8" y="8" fill="#FFFFFF" />
                <rect width="24" height="8" y="16" fill="#138808" />
                <circle cx="12" cy="12" r="2.6" fill="none" stroke="#000080" strokeWidth="0.9" />
              </g>
            </svg>
            <span>India</span>
          </span>

          {LEGAL_LINKS.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className="text-zinc-500 transition-colors hover:text-black"
            >
              {item.label}
            </Link>
          ))}
        </div>

        {/* Copyright & Regulatory / Membership Disclosures */}
        <div className="mt-8 flex flex-col gap-4 text-[11.5px] leading-[1.65] text-zinc-500">
          <p className="font-medium text-zinc-800">
            &copy; 2026 Ample Black, Intellaris Private Limited
          </p>

          <p>
            Ample Black is an integrated consumer technology platform operated
            by Intellaris Private Limited, bringing curated commerce, personal
            credit facilitation, and everyday payment services together through
            a unified digital experience.
          </p>

          <p>
            The platform is designed to simplify how individuals shop, borrow,
            and pay, while providing access to exclusive membership experiences,
            partner privileges, and curated benefits.
          </p>

          <p>
            The Ample Black ACI Card is a private membership pass issued by Ample.
            It is not a credit card, debit card, prepaid payment instrument
            (PPI), or banking instrument.
          </p>

          <p>
            Ample operates as a technology and service facilitation platform and
            does not independently undertake banking or lending activities.
            Financial services are facilitated through respective regulated
            service partners, where applicable.
          </p>

          <p>
            Curated store experiences, personal cash credit facilitation, and
            utility bill settlement services are provided subject to applicable
            eligibility, partner terms, and verification requirements.
          </p>

          <p>
            Access to products, services, membership privileges, and benefits
            may vary based on availability, geographical location, individual
            eligibility, and applicable regulatory requirements.
          </p>

          <p>
            You can read more about our{" "}
            <Link
              href="/policies"
              className="underline decoration-zinc-400 underline-offset-2 transition-colors hover:text-black"
            >
              terms and policies here
            </Link>
            .
          </p>
        </div>

        {/* Big Half-Cut Text Watermark */}
        <div
          aria-hidden="true"
          className="pointer-events-none mt-12 h-[105px] w-full overflow-hidden select-none sm:mt-16 sm:h-[175px] lg:h-[240px]"
        >
          <p
            className="w-full text-center text-[clamp(5.5rem,26vw,21rem)] leading-[0.82] font-bold tracking-[-0.04em] text-black/[0.06]"
            style={{
              fontFamily:
                "system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif",
            }}
          >
            ample
          </p>
        </div>
      </div>
    </footer>
  );
}
