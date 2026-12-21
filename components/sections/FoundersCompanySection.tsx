import React from "react";
import Image from "next/image";

const FOUNDERS = [
  {
    name: "Ripun Basumatary",
    role: "Founder, Managing Director & CEO",
    company: "Intellaris Private Limited",
    image: "/founders/passport.png",
    bio: "Leads product vision, business strategy, and day-to-day operations at Intellaris Private Limited. Founded Ample to give genuine local shops and everyday customers a simple, trusted digital platform.",
    contactLabel: "founder@ample.black",
    contactHref: "mailto:founder@ample.black",
  },
  {
    name: "Bhabesh Kakoti",
    role: "Founding Member",
    company: "Intellaris Private Limited",
    image: "/founders/profile.png",
    bio: "Founding member at Intellaris Private Limited, helping build and grow the Ample platform and onboard early seller partners.",
  },
];

const COMPANY_DETAILS = [
  {
    label: "Legal Name",
    value: "Intellaris Private Limited",
  },
  {
    label: "Corporate Identification Number (CIN)",
    value: "U62011AS2025PTC027817",
    mono: true,
  },
  {
    label: "Date of Incorporation",
    value: "March 18, 2025",
  },
  {
    label: "Registrar of Companies",
    value: "ROC Guwahati, Assam, India",
  },
  {
    label: "Registered Office Address",
    value:
      "C/O Subala Chaudhury, Khaniram Boro Pathghy, Garchuk, Kamrup, GMC, Assam — 781035, India",
  },
  {
    label: "Official Website",
    value: "intellaris.in",
    href: "https://intellaris.in",
  },
  {
    label: "Contact Number",
    value: "+91 9101765870",
    href: "tel:+919101765870",
  },
  {
    label: "Founder Email",
    value: "founder@ample.black",
    href: "mailto:founder@ample.black",
  },
];

export function FoundersCompanySection() {
  return (
    <section
      id="company"
      className="w-full overflow-x-clip border-t border-black/10 bg-white text-black"
    >
      <div className="mx-auto w-full max-w-[1320px] px-5 py-16 sm:px-8 sm:py-24 lg:px-10 lg:py-28">
        {/* Focused section header */}
        <div className="max-w-[760px]">
          <div className="inline-flex flex-col items-start">
            <p className="font-mono text-[12px] font-bold uppercase tracking-[0.2em] text-black sm:text-[13px]">
              Company &amp; Founders
            </p>
            <div
              aria-hidden="true"
              className="mt-2 h-[3px] w-full"
              style={{
                background:
                  "linear-gradient(90deg, #ff2244 0%, #ff7426 24%, #ffd92e 48%, #00e6a8 74%, #00d8ff 100%)",
              }}
            />
          </div>

          <h2
            className="mt-5 text-[clamp(2rem,5vw,3.6rem)] font-bold leading-[1.06] tracking-[-0.03em] text-black"
            style={{
              fontFamily:
                "system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif",
            }}
          >
            Built by Intellaris Private Limited.
          </h2>

          <p
            className="mt-5 max-w-[660px] text-[16px] leading-[1.7] text-black/65 sm:text-[18px]"
            style={{
              fontFamily:
                "system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif",
            }}
          >
            Ample is operated by{" "}
            <strong className="font-semibold text-black">
              Intellaris Private Limited
            </strong>
            , a registered Indian technology company incorporated in Guwahati,
            Assam. We build software systems, digital infrastructure, fintech
            platforms, and consumer products — including{" "}
            <strong className="font-semibold text-black">Ample</strong>,{" "}
            <strong className="font-semibold text-black">Cockpit.run</strong>,
            and <strong className="font-semibold text-black">becon.sh</strong>.
          </p>
        </div>

        {/* Founders — large crisp portraits */}
        <div className="mt-12 grid grid-cols-1 gap-8 sm:mt-16 md:grid-cols-2 md:gap-10">
          {FOUNDERS.map((founder) => (
            <article
              key={founder.name}
              className="flex h-full flex-col border border-black/15 bg-white"
            >
              {/* Clean white-framed portrait */}
              <div className="relative aspect-[4/4] w-full overflow-hidden border-b border-black/10 bg-neutral-50 sm:aspect-[4/3.6]">
                <Image
                  src={founder.image}
                  alt={founder.name}
                  fill
                  sizes="(max-width: 768px) 92vw, 580px"
                  className="object-cover object-top"
                />
              </div>

              {/* Founder details */}
              <div className="flex flex-1 flex-col p-6 sm:p-8">
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-black/50">
                  {founder.role}
                </p>
                <h3
                  className="mt-2.5 text-[24px] font-bold leading-[1.15] tracking-[-0.025em] text-black sm:text-[28px]"
                  style={{
                    fontFamily:
                      "system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif",
                  }}
                >
                  {founder.name}
                </h3>
                <p
                  className="mt-1 text-[13.5px] font-medium text-black/55"
                  style={{
                    fontFamily:
                      "system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif",
                  }}
                >
                  {founder.company}
                </p>

                <p
                  className="mt-4 text-[15px] leading-[1.65] text-black/70 sm:text-[15.5px]"
                  style={{
                    fontFamily:
                      "system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif",
                  }}
                >
                  {founder.bio}
                </p>

                {founder.contactHref && founder.contactLabel && (
                  <div className="mt-auto pt-6">
                    <a
                      href={founder.contactHref}
                      target={
                        founder.contactHref.startsWith("http")
                          ? "_blank"
                          : undefined
                      }
                      rel={
                        founder.contactHref.startsWith("http")
                          ? "noopener noreferrer"
                          : undefined
                      }
                      className="inline-block border-t border-black/10 pt-4 font-mono text-[12px] font-semibold text-black underline underline-offset-4 transition-opacity hover:opacity-70"
                    >
                      {founder.contactLabel}
                    </a>
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>

        {/* Official Registered Company Details */}
        <div className="mt-14 sm:mt-16">
          <p className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-black/50 sm:text-[12px]">
            Official Company Details
          </p>

          <dl className="mt-5 grid grid-cols-1 border-t border-l border-black/12 sm:grid-cols-2 lg:grid-cols-4">
            {COMPANY_DETAILS.map((item) => (
              <div
                key={item.label}
                className="flex flex-col border-r border-b border-black/12 bg-white p-5 sm:p-6"
              >
                <dt className="font-mono text-[10.5px] font-semibold uppercase tracking-[0.12em] text-black/45">
                  {item.label}
                </dt>
                <dd
                  className={`mt-2.5 text-[14.5px] font-semibold leading-[1.5] text-black sm:text-[15px] ${
                    item.mono ? "font-mono text-[13px] sm:text-[13.5px]" : ""
                  }`}
                  style={
                    item.mono
                      ? undefined
                      : {
                          fontFamily:
                            "system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif",
                        }
                  }
                >
                  {item.href ? (
                    <a
                      href={item.href}
                      target={
                        item.href.startsWith("http") ? "_blank" : undefined
                      }
                      rel={
                        item.href.startsWith("http")
                          ? "noopener noreferrer"
                          : undefined
                      }
                      className="break-all underline underline-offset-4 transition-opacity hover:opacity-70"
                    >
                      {item.value}
                    </a>
                  ) : (
                    <span className="break-words">{item.value}</span>
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
