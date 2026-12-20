import React from "react";
import Image from "next/image";

const PILLARS = [
  {
    index: "01",
    title: "Establish your presence",
    caption: "Before public launch.",
    image: "/images/iso-presence.png",
    alt: "Isometric black and glass flagship storefront cube",
  },
  {
    index: "02",
    title: "Showcase your products",
    caption: "Curated for early buyers.",
    image: "/images/iso-showcase.png",
    alt: "Isometric minimalist black and white product display podiums",
  },
  {
    index: "03",
    title: "Prepare for launch",
    caption: "Ready for day one.",
    image: "/images/iso-launch.png",
    alt: "Isometric stepped platform with rising glass prism cube",
  },
];

export function AboutSection() {
  return (
    <section
      id="about"
      className="w-full bg-white text-black"
    >
      <div className="mx-auto w-full max-w-[1320px] px-5 py-16 sm:px-8 sm:py-24 lg:px-10 lg:py-32">
        {/* Focused, centered keynote statement */}
        <div className="mx-auto max-w-[980px] text-center">
          <h2
            className="text-[clamp(2.25rem,6.6vw,5.4rem)] font-bold leading-[0.98] tracking-[-0.04em] text-black"
            style={{
              fontFamily:
                "system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif",
            }}
          >
            Be part of our beginning.
          </h2>
          <p
            className="mx-auto mt-6 max-w-[600px] text-[18px] font-normal leading-[1.5] tracking-[-0.015em] text-black/55 sm:text-[21px] lg:text-[23px]"
            style={{
              fontFamily:
                "system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif",
            }}
          >
            Selected businesses ahead of the Ample Store launch.
          </p>
        </div>

        {/* 3 Large Isometric Illustration Pillars — aligned text baselines */}
        <div className="mt-16 grid grid-cols-1 border-t border-black/10 sm:mt-20 md:grid-cols-3">
          {PILLARS.map((pillar, idx) => (
            <article
              key={pillar.index}
              className={`group flex h-full flex-col pt-10 pb-10 sm:pt-12 sm:pb-12 ${idx !== PILLARS.length - 1
                  ? "border-b border-black/10 md:border-b-0 md:border-r md:pr-8 lg:pr-12"
                  : ""
                } ${idx !== 0 ? "md:pl-8 lg:pl-12" : ""}`}
            >
              {/* Seamless pure-white isometric PNG illustration (uniform box) */}
              <div className="relative h-[240px] w-full overflow-hidden bg-white sm:h-[290px] lg:h-[340px]">
                <Image
                  src={pillar.image}
                  alt={pillar.alt}
                  fill
                  sizes="(max-width: 768px) 92vw, 31vw"
                  className="object-contain object-center transition-transform duration-500 ease-out group-hover:-translate-y-1.5 group-hover:scale-[1.03]"
                />
              </div>

              {/* Uniformly aligned text block */}
              <div className="mt-6 flex flex-1 flex-col text-left">
                <span className="font-mono text-[11px] font-semibold leading-none tracking-[0.16em] text-black/40">
                  {pillar.index}
                </span>
                <h3
                  className="mt-3 text-[24px] font-bold leading-[1.15] tracking-[-0.025em] text-black lg:text-[26px]"
                  style={{
                    fontFamily:
                      "system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif",
                  }}
                >
                  {pillar.title}
                </h3>
                <p
                  className="mt-auto pt-2 text-[15px] font-normal leading-[1.45] text-black/55 sm:text-[16px]"
                  style={{
                    fontFamily:
                      "system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif",
                  }}
                >
                  {pillar.caption}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
