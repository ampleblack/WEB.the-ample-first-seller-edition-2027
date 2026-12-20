import React from "react";

interface AmpleWordmarkProps {
  showThe?: boolean;
  className?: string;
  idPrefix?: string;
}

/**
 * Reusable inline 3-bar glossy black E with the signature rainbow gradient
 * inside the two horizontal slots. Scales cleanly to match surrounding text.
 */
export function InlineGradientE({
  id = "inline-e",
  className = "inline-block h-[0.76em] w-[0.94em] align-[-0.03em] mx-[0.04em]",
}: {
  id?: string;
  className?: string;
}) {
  const gradId = `${id}-spectrum`;
  const glowId = `${id}-glow`;

  return (
    <svg
      viewBox="0 0 100 84"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="E"
      role="img"
    >
      <defs>
        <linearGradient
          id={gradId}
          x1="0"
          y1="42"
          x2="100"
          y2="42"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#ff2244" />
          <stop offset="20%" stopColor="#ff6a26" />
          <stop offset="44%" stopColor="#ffd92e" />
          <stop offset="68%" stopColor="#14e89a" />
          <stop offset="100%" stopColor="#00d8ff" />
        </linearGradient>
        <filter
          id={glowId}
          x="-24"
          y="-24"
          width="148"
          height="132"
          filterUnits="userSpaceOnUse"
          colorInterpolationFilters="sRGB"
        >
          <feGaussianBlur stdDeviation="5.5" />
        </filter>
      </defs>

      {/* Soft vivid rainbow halo */}
      <rect
        x="2"
        y="4"
        width="96"
        height="76"
        rx="4"
        fill={`url(#${gradId})`}
        filter={`url(#${glowId})`}
        opacity="0.72"
      />

      {/* Glowing rainbow slots */}
      <rect x="0" y="23" width="100" height="8" fill={`url(#${gradId})`} />
      <rect x="0" y="53" width="100" height="8" fill={`url(#${gradId})`} />

      {/* Three crisp solid bars inheriting text color */}
      <rect x="0" y="0" width="100" height="24" fill="currentColor" />
      <rect x="0" y="30" width="100" height="24" fill="currentColor" />
      <rect x="0" y="60" width="100" height="24" fill="currentColor" />
    </svg>
  );
}

/**
 * Renders any uppercase text string replacing every 'E' / 'e' with the
 * signature glossy 3-bar rainbow-gradient E.
 */
export function TextWithGradientE({
  text,
  idPrefix = "txt-e",
  eClassName,
}: {
  text: string;
  idPrefix?: string;
  eClassName?: string;
}) {
  const parts = text.split(/([eE])/);
  return (
    <>
      {parts.map((part, idx) =>
        part === "E" || part === "e" ? (
          <InlineGradientE
            key={`${idPrefix}-${idx}`}
            id={`${idPrefix}-${idx}`}
            className={eClassName}
          />
        ) : (
          <React.Fragment key={`${idPrefix}-${idx}`}>{part}</React.Fragment>
        )
      )}
    </>
  );
}

export function AmpleWordmark({
  showThe = false,
  className = "",
  idPrefix = "ample",
}: AmpleWordmarkProps) {
  const gapSpectrumId = `${idPrefix}-gap-spectrum`;
  const rimGlowId = `${idPrefix}-rim-glow`;
  const haloFilterId = `${idPrefix}-halo-filter`;
  const tightGlowFilterId = `${idPrefix}-tight-glow`;
  const slotGlowFilterId = `${idPrefix}-slot-glow`;
  const lBounceId = `${idPrefix}-l-bounce`;
  const theSpectrumId = `${idPrefix}-the-spectrum`;
  const theHaloId = `${idPrefix}-the-halo`;
  const letterGlossId = `${idPrefix}-letter-gloss`;

  if (!showThe) {
    // Compact navbar AMPLE wordmark (black text + signature rainbow-gradient E)
    return (
      <svg
        viewBox="0 0 924 132"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        role="img"
        aria-label="AMPLE"
      >
        <defs>
          <linearGradient
            id={gapSpectrumId}
            x1="752"
            y1="66"
            x2="924"
            y2="66"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#ff2e4c" />
            <stop offset="22%" stopColor="#ff7b24" />
            <stop offset="46%" stopColor="#ffe119" />
            <stop offset="72%" stopColor="#00e676" />
            <stop offset="100%" stopColor="#00e5ff" />
          </linearGradient>

          <filter
            id={tightGlowFilterId}
            x="718"
            y="-20"
            width="240"
            height="172"
            filterUnits="userSpaceOnUse"
            colorInterpolationFilters="sRGB"
          >
            <feGaussianBlur stdDeviation="8" />
          </filter>

          <filter
            id={slotGlowFilterId}
            x="732"
            y="10"
            width="212"
            height="112"
            filterUnits="userSpaceOnUse"
            colorInterpolationFilters="sRGB"
          >
            <feGaussianBlur stdDeviation="2.5" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Vivid rainbow aura behind E */}
        <g filter={`url(#${tightGlowFilterId})`} opacity="0.7">
          <rect
            x="752"
            y="14"
            width="172"
            height="104"
            rx="4"
            fill={`url(#${gapSpectrumId})`}
          />
        </g>

        {/* Vivid rainbow strips inside the 2 horizontal slots */}
        <g filter={`url(#${slotGlowFilterId})`}>
          <rect x="752" y="38" width="172" height="13" fill={`url(#${gapSpectrumId})`} />
          <rect x="752" y="81" width="172" height="13" fill={`url(#${gapSpectrumId})`} />
        </g>

        {/* Crisp solid black letters: A M P L E */}
        {/* A */}
        <path
          d="M0 124 L60 8 H124 L184 124 H132 L120 99 H64 L52 124 H0 Z M76 72 H108 L92 37 L76 72 Z"
          fill="#000000"
        />
        {/* M */}
        <path
          d="M196 8 H258 L296 76 L334 8 H396 V124 H348 V60 L312 124 H280 L244 60 V124 H196 V8 Z"
          fill="#000000"
        />
        {/* P */}
        <path
          d="M410 8 H522 C554 8 572 24 572 50 C572 76 554 92 522 92 H460 V124 H410 V8 Z M460 63 H510 C521 63 526 58 526 50 C526 42 521 37 510 37 H460 V63 Z"
          fill="#000000"
        />
        {/* L */}
        <path d="M586 8 H638 V92 H738 V124 H586 V8 Z" fill="#000000" />
        {/* E — three crisp solid black bars */}
        <rect x="752" y="8" width="172" height="31" fill="#000000" />
        <rect x="752" y="50.5" width="172" height="31" fill="#000000" />
        <rect x="752" y="93" width="172" height="31" fill="#000000" />
      </svg>
    );
  }

  // Hero centerpiece: THE AMPLE (signature rainbow gradient on BOTH E's!)
  return (
    <svg
      viewBox="0 0 1160 308"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label="THE AMPLE"
    >
      <defs>
        {/* High-saturation glossy rainbow spectrum for AMPLE's giant E */}
        <linearGradient
          id={gapSpectrumId}
          x1="912"
          y1="190"
          x2="1120"
          y2="190"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#ff2244" />
          <stop offset="18%" stopColor="#ff5d28" />
          <stop offset="38%" stopColor="#ffc812" />
          <stop offset="56%" stopColor="#6be85a" />
          <stop offset="76%" stopColor="#00e6a8" />
          <stop offset="100%" stopColor="#00d8ff" />
        </linearGradient>

        {/* Rim light wrapping directly behind the outer boundary of AMPLE's E */}
        <linearGradient
          id={rimGlowId}
          x1="900"
          y1="190"
          x2="1132"
          y2="190"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#ff2947" />
          <stop offset="28%" stopColor="#ff7b24" />
          <stop offset="52%" stopColor="#ffe130" />
          <stop offset="74%" stopColor="#00e68a" />
          <stop offset="100%" stopColor="#00d5ff" />
        </linearGradient>

        {/* Spectrum gradient for THE's E (x=618 to x=686) */}
        <linearGradient
          id={theSpectrumId}
          x1="618"
          y1="52"
          x2="686"
          y2="52"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#ff2244" />
          <stop offset="22%" stopColor="#ff7426" />
          <stop offset="46%" stopColor="#ffd92e" />
          <stop offset="72%" stopColor="#14e89a" />
          <stop offset="100%" stopColor="#00d8ff" />
        </linearGradient>

        <filter
          id={theHaloId}
          x="592"
          y="-4"
          width="120"
          height="112"
          filterUnits="userSpaceOnUse"
          colorInterpolationFilters="sRGB"
        >
          <feGaussianBlur stdDeviation="8" />
        </filter>

        {/* Subtle glossy obsidian sheen on black letters */}
        <linearGradient
          id={letterGlossId}
          x1="0"
          y1="102"
          x2="0"
          y2="274"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#000000" />
          <stop offset="68%" stopColor="#0a0a0a" />
          <stop offset="100%" stopColor="#141414" />
        </linearGradient>

        {/* Red light bounce onto the right edge of L */}
        <linearGradient
          id={lBounceId}
          x1="900"
          y1="250"
          x2="830"
          y2="250"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#ff3b52" stopOpacity="0.46" />
          <stop offset="45%" stopColor="#ff5964" stopOpacity="0.16" />
          <stop offset="100%" stopColor="#ff5964" stopOpacity="0" />
        </linearGradient>

        {/* Wide atmospheric rainbow halo behind AMPLE's E */}
        <filter
          id={haloFilterId}
          x="790"
          y="-10"
          width="420"
          height="340"
          filterUnits="userSpaceOnUse"
          colorInterpolationFilters="sRGB"
        >
          <feGaussianBlur stdDeviation="24" />
        </filter>

        {/* Crisp intense inner neon edge glow */}
        <filter
          id={tightGlowFilterId}
          x="870"
          y="58"
          width="290"
          height="264"
          filterUnits="userSpaceOnUse"
          colorInterpolationFilters="sRGB"
        >
          <feGaussianBlur stdDeviation="7" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>

        {/* Razor-sharp luminous glow inside the two horizontal slots */}
        <filter
          id={slotGlowFilterId}
          x="890"
          y="130"
          width="254"
          height="118"
          filterUnits="userSpaceOnUse"
          colorInterpolationFilters="sRGB"
        >
          <feGaussianBlur stdDeviation="3.5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* ===================== "THE" (overhead viewfinder stamp, scaled larger on mobile) ===================== */}
      <g className="origin-[580px_82px] scale-[1.32] sm:scale-100">
      <g className="anim-the-stamp">
        {/* Halo behind THE's E */}
        <rect
          x="618"
          y="20"
          width="68"
          height="62"
          rx="3"
          fill={`url(#${theSpectrumId})`}
          filter={`url(#${theHaloId})`}
          opacity="0.72"
        />
        {/* Rainbow slots inside THE's E */}
        <rect x="618" y="36" width="68" height="6.5" fill={`url(#${theSpectrumId})`} />
        <rect x="618" y="59" width="68" height="6.5" fill={`url(#${theSpectrumId})`} />

        {/* T */}
        <path d="M474 20 H540 V36 H518 V82 H496 V36 H474 V20 Z" fill="#000000" />
        {/* H */}
        <path d="M546 20 H567 V43 H590 V20 H611 V82 H590 V59 H567 V82 H546 V20 Z" fill="#000000" />
        {/* E — three crisp solid glossy black bars */}
        <rect x="618" y="20" width="68" height="17" fill="#000000" />
        <rect x="618" y="42.5" width="68" height="17" fill="#000000" />
        <rect x="618" y="65" width="68" height="17" fill="#000000" />
      </g>
      </g>

      {/* ===================== "AMPLE" (Prism Ignition & Aperture Assembly) ===================== */}
      {/* Wide ambient rainbow halo behind E (ignites + breathes) */}
      <g className="anim-prism-halo" filter={`url(#${haloFilterId})`}>
        <rect x="912" y="102" width="208" height="172" rx="10" fill={`url(#${rimGlowId})`} />
      </g>

      {/* Crisp neon rim glow right around E bars */}
      <g className="anim-prism-slots" filter={`url(#${tightGlowFilterId})`} opacity="0.88">
        <rect x="912" y="102" width="208" height="49" fill={`url(#${rimGlowId})`} />
        <rect x="912" y="163.5" width="208" height="49" fill={`url(#${rimGlowId})`} />
        <rect x="912" y="225" width="208" height="49" fill={`url(#${rimGlowId})`} />
      </g>

      {/* Luminous rainbow bands inside the 2 horizontal slots */}
      <g className="anim-prism-slots" filter={`url(#${slotGlowFilterId})`}>
        <rect x="912" y="151" width="208" height="12.5" fill={`url(#${gapSpectrumId})`} />
        <rect x="912" y="212.5" width="208" height="12.5" fill={`url(#${gapSpectrumId})`} />
      </g>

      {/* A — skewed architectural shear snap */}
      <path
        className="anim-letter-a"
        d="M36 274 L114 102 H198 L276 274 H210 L195 237 H117 L102 274 H36 Z M134 196 H178 L156 142 L134 196 Z"
        fill={`url(#${letterGlossId})`}
      />

      {/* M — spring rise from baseline */}
      <path
        className="anim-letter-m"
        d="M286 102 H360 L408 196 L456 102 H530 V274 H472 V182 L428 274 H388 L344 182 V274 H286 V102 Z"
        fill={`url(#${letterGlossId})`}
      />

      {/* P — mechanical guillotine drop */}
      <path
        className="anim-letter-p"
        d="M546 102 H672 C714 102 736 123 736 157 C736 191 714 212 672 212 H604 V274 H546 V102 Z M604 172 H659 C673 172 680 166 680 157 C680 148 673 142 659 142 H604 V172 Z"
        fill={`url(#${letterGlossId})`}
      />

      {/* L — emerges straight out of the glowing E seam */}
      <g className="anim-letter-l">
        <path
          d="M748 102 H808 V227 H898 V274 H748 V102 Z"
          fill={`url(#${letterGlossId})`}
        />
        {/* Warm crimson rim bounce on right edge of L */}
        <path
          d="M748 102 H808 V227 H898 V274 H748 V102 Z"
          fill={`url(#${lBounceId})`}
        />
      </g>

      {/* E — three precision shutter blades locking from opposite sides */}
      <g>
        <rect className="anim-e-bar-1" x="912" y="102" width="208" height="49" fill="#000000" />
        <rect className="anim-e-bar-2" x="912" y="163.5" width="208" height="49" fill="#000000" />
        <rect className="anim-e-bar-3" x="912" y="225" width="208" height="49" fill="#000000" />
      </g>
    </svg>
  );
}
