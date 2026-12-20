import React from "react";
import Image from "next/image";

const PRIVILEGES = [
  {
    index: "01",
    title: "Founding seller recognition",
    image: "/images/dark-crest.png",
    alt: "Matte black geometric founding seller crest with glass prism",
  },
  {
    index: "02",
    title: "Early store setup",
    image: "/images/dark-store-setup.png",
    alt: "Isometric dark glass storefront frame assembling on obsidian plinth",
  },
  {
    index: "03",
    title: "Assisted onboarding",
    image: "/images/dark-onboarding.png",
    alt: "Three matte black stepping plates forming a bridge with spectrum seam",
  },
  {
    index: "04",
    title: "Product catalogue preparation",
    image: "/images/dark-catalogue.png",
    alt: "Dark grid tray holding geometric matte black boxes and glass sphere",
  },
  {
    index: "05",
    title: "Consideration for launch collections",
    image: "/images/dark-collections.png",
    alt: "Obsidian pedestal with floating glass prism diamond under beam",
  },
  {
    index: "06",
    title: "Dedicated seller assistance",
    image: "/images/dark-assistance.png",
    alt: "Interlocking matte black and smoked glass acoustic rings",
  },
];

export function PrivilegeSection() {
  return (
    <section
      id="special"
      className="w-full bg-white px-0 py-0 text-white sm:px-6 sm:py-10 lg:px-10 lg:py-14"
    >
      {/* Sharp, non-rounded solid black box container */}
      <div className="mx-auto w-full max-w-[1320px] rounded-none bg-black px-5 py-16 sm:px-10 sm:py-24 lg:px-14 lg:py-28">
        {/* Focused Header */}
        <div className="max-w-[820px]">
          <h2
            className="text-[clamp(2rem,5.2vw,4.5rem)] font-bold leading-[1.03] tracking-[-0.035em] text-white"
            style={{
              fontFamily:
                "system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif",
            }}
          >
            The privilege of being first.
          </h2>
        </div>

        {/* 6 Sharp Non-Rounded Black Feature Boxes */}
        <div className="mt-14 grid grid-cols-1 rounded-none border-t border-l border-white/[0.12] sm:mt-16 md:grid-cols-2 lg:grid-cols-3">
          {PRIVILEGES.map((item) => (
            <article
              key={item.index}
              className="group flex h-full flex-col rounded-none border-r border-b border-white/[0.12] bg-black p-6 transition-colors duration-300 hover:bg-white/[0.025] sm:p-8 lg:p-9"
            >
              {/* Seamless pure-black isometric PNG illustration */}
              <div className="relative h-[195px] w-full overflow-hidden bg-black sm:h-[235px] lg:h-[260px]">
                <Image
                  src={item.image}
                  alt={item.alt}
                  fill
                  sizes="(max-width: 768px) 90vw, (max-width: 1024px) 45vw, 30vw"
                  className="object-contain object-center transition-transform duration-500 ease-out group-hover:-translate-y-1.5 group-hover:scale-[1.04]"
                />
              </div>

              {/* Uniformly aligned crisp white typography */}
              <div className="mt-7 flex flex-1 flex-col justify-start text-left">
                <span className="font-mono text-[11px] font-semibold leading-none tracking-[0.16em] text-white/40">
                  {item.index}
                </span>
                <h3
                  className="mt-3 text-[20px] font-bold leading-[1.2] tracking-[-0.02em] text-white sm:text-[22px]"
                  style={{
                    fontFamily:
                      "system-ui, -apple-system, 'Helvetica Neue', Arial, sans-serif",
                  }}
                >
                  {item.title}
                </h3>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
