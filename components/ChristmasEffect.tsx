"use client";

import React, { useEffect, useRef, useState } from "react";

interface Snowflake {
  x: number;
  y: number;
  radius: number;
  speedY: number;
  speedX: number;
  driftOffset: number;
  driftSpeed: number;
  opacity: number;
  layer: 0 | 1 | 2;
  rotation: number;
  rotationSpeed: number;
  crystal: boolean;
}

function drawCrystal(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  rotation: number,
  opacity: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.strokeStyle = `rgba(148, 163, 184, ${opacity})`;
  ctx.lineWidth = Math.max(0.6, r * 0.13);
  ctx.lineCap = "round";

  for (let i = 0; i < 6; i++) {
    ctx.rotate(Math.PI / 3);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -r);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, -r * 0.6);
    ctx.lineTo(-r * 0.22, -r * 0.8);
    ctx.moveTo(0, -r * 0.6);
    ctx.lineTo(r * 0.22, -r * 0.8);
    ctx.stroke();
  }

  ctx.restore();
}

const GARLAND_BULBS = Array.from({ length: 18 }, (_, i) => {
  const colors = ["#ff9f43", "#ffd166", "#ff4d6d", "#06d6a0", "#4cc9f0"];
  const color = colors[i % colors.length];
  const drop = Math.sin((i / 17) * Math.PI) * 14 + (i % 2 === 0 ? 4 : 9);
  const delay = ((i * 0.37) % 3.2).toFixed(2);
  const duration = (2.6 + (i % 4) * 0.55).toFixed(2);
  return { id: i, color, drop, delay, duration };
});

export function ChristmasEffect() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [userEnabled, setUserEnabled] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);

  const isVisible = musicPlaying && userEnabled && !reducedMotion;

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setReducedMotion(mq.matches);
      if (mq.matches) setUserEnabled(false);
    };
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const win = window as Window & { __ampleMusicPlaying?: boolean };
    if (typeof win.__ampleMusicPlaying === "boolean") {
      setMusicPlaying(win.__ampleMusicPlaying);
    }
    const onMusicState = (e: Event) => {
      const detail = (e as CustomEvent<{ playing?: boolean }>).detail;
      setMusicPlaying(Boolean(detail?.playing));
    };
    window.addEventListener("ample-music-state", onMusicState);
    return () => window.removeEventListener("ample-music-state", onMusicState);
  }, []);

  useEffect(() => {
    if (!isVisible) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const flakeCount = width < 640 ? 38 : width < 1024 ? 58 : 78;

    const createFlake = (randomY = true): Snowflake => {
      const rand = Math.random();
      const layer: 0 | 1 | 2 = rand < 0.58 ? 0 : rand < 0.9 ? 1 : 2;
      const radius =
        layer === 0
          ? 1.1 + Math.random() * 1.2
          : layer === 1
          ? 2.2 + Math.random() * 1.8
          : 4.0 + Math.random() * 2.8;
      const speedY =
        layer === 0
          ? 0.35 + Math.random() * 0.35
          : layer === 1
          ? 0.7 + Math.random() * 0.55
          : 1.1 + Math.random() * 0.65;
      const opacity =
        layer === 0
          ? 0.2 + Math.random() * 0.16
          : layer === 1
          ? 0.28 + Math.random() * 0.18
          : 0.16 + Math.random() * 0.12;

      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : -radius * 3,
        radius,
        speedY,
        speedX: (Math.random() - 0.5) * 0.25,
        driftOffset: Math.random() * Math.PI * 2,
        driftSpeed: 0.007 + Math.random() * 0.01,
        opacity,
        layer,
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.01,
        crystal: layer === 1 && Math.random() < 0.45,
      };
    };

    const flakes: Snowflake[] = Array.from({ length: flakeCount }, () =>
      createFlake(true)
    );

    let pointerX = -9999;
    let pointerY = -9999;
    let windTarget = 0;
    let windCurrent = 0;

    const handlePointerMove = (e: PointerEvent) => {
      pointerX = e.clientX;
      pointerY = e.clientY;
      windTarget = (e.clientX / Math.max(width, 1) - 0.5) * 0.8;
    };

    const handlePointerLeave = () => {
      pointerX = -9999;
      pointerY = -9999;
      windTarget = 0;
    };

    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerleave", handlePointerLeave);

    let rafId = 0;
    let frame = 0;

    const render = () => {
      frame += 1;
      ctx.clearRect(0, 0, width, height);

      const ambientWind = Math.sin(frame * 0.0035) * 0.28;
      windCurrent += (windTarget + ambientWind - windCurrent) * 0.025;

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.driftOffset += f.driftSpeed;
        f.rotation += f.rotationSpeed;

        const sway =
          Math.sin(f.driftOffset) * (0.35 + f.layer * 0.28) +
          windCurrent * (0.35 + f.layer * 0.35);

        f.x += f.speedX + sway;
        f.y += f.speedY;

        const dx = f.x - pointerX;
        const dy = f.y - pointerY;
        const distSq = dx * dx + dy * dy;
        const influenceRadius = 110;
        if (distSq < influenceRadius * influenceRadius && distSq > 1) {
          const dist = Math.sqrt(distSq);
          const force = (1 - dist / influenceRadius) * (0.8 + f.layer * 0.4);
          f.x += (dx / dist) * force;
          f.y += (dy / dist) * force * 0.35;
        }

        if (f.x < -20) f.x = width + 20;
        if (f.x > width + 20) f.x = -20;
        if (f.y > height + f.radius * 3) {
          flakes[i] = createFlake(false);
          continue;
        }

        if (f.crystal) {
          drawCrystal(ctx, f.x, f.y, f.radius * 1.45, f.rotation, f.opacity);
        } else {
          const grad = ctx.createRadialGradient(
            f.x,
            f.y,
            0,
            f.x,
            f.y,
            f.radius * 1.4
          );
          grad.addColorStop(0, `rgba(148, 163, 184, ${f.opacity})`);
          grad.addColorStop(0.6, `rgba(190, 204, 220, ${f.opacity * 0.45})`);
          grad.addColorStop(1, "rgba(255, 255, 255, 0)");

          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.radius * 1.4, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerleave", handlePointerLeave);
    };
  }, [isVisible]);

  return (
    <>
      <div
        aria-hidden="true"
        style={{
          opacity: isVisible ? 1 : 0,
          transition: "opacity 900ms ease",
          pointerEvents: "none",
          visibility: isVisible ? "visible" : "hidden",
        }}
      >
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-[45]"
        />

          {/* Subtle twinkling fairy-light bulbs pinned cleanly at the top edge */}
          <div
            aria-hidden="true"
            style={{
              position: "fixed",
              top: 0,
              left: 0,
              right: 0,
              height: "34px",
              zIndex: 60,
              pointerEvents: "none",
              overflow: "hidden",
            }}
          >
            <svg
              viewBox="0 0 1200 34"
              preserveAspectRatio="none"
              style={{
                position: "absolute",
                inset: 0,
                width: "100%",
                height: "100%",
              }}
            >
              <path
                d="M0 4 Q300 24 600 6 T1200 4"
                fill="none"
                stroke="rgba(0,0,0,0.16)"
                strokeWidth="1"
              />
            </svg>

            <div
              style={{
                position: "relative",
                display: "flex",
                width: "100%",
                height: "100%",
                alignItems: "flex-start",
                justifyContent: "space-between",
                padding: "0 16px",
              }}
            >
              {GARLAND_BULBS.map((bulb) => (
                <div
                  key={bulb.id}
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    marginTop: `${Math.round(bulb.drop)}px`,
                  }}
                >
                  <span
                    style={{
                      width: "2px",
                      height: "4px",
                      backgroundColor: "rgba(0,0,0,0.3)",
                    }}
                  />
                  <span
                    style={{
                      width: "7px",
                      height: "7px",
                      borderRadius: "9999px",
                      backgroundColor: bulb.color,
                      boxShadow: `0 0 8px 2px ${bulb.color}99, 0 0 16px 4px ${bulb.color}44`,
                      animation: `xmas-twinkle ${bulb.duration}s ease-in-out ${bulb.delay}s infinite`,
                    }}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Santa's sleigh gliding smoothly from left to right and disappearing */}
          <div
            aria-hidden="true"
            style={{
              position: "fixed",
              top: "14vh",
              left: 0,
              zIndex: 46,
              pointerEvents: "none",
              animation: "santa-fly 22s linear infinite",
              willChange: "transform, opacity",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
              {/* Subtle golden stardust trail */}
              <div
                style={{
                  width: "80px",
                  height: "3px",
                  borderRadius: "9999px",
                  background:
                    "linear-gradient(90deg, rgba(255,214,102,0) 0%, rgba(255,214,102,0.55) 75%, rgba(255,159,67,0.85) 100%)",
                  marginRight: "-4px",
                  marginTop: "18px",
                }}
              />

              <svg
                viewBox="0 0 220 76"
                width="176"
                height="61"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                style={{
                  width: "clamp(115px, 14vw, 185px)",
                  height: "auto",
                  filter: "drop-shadow(0 6px 12px rgba(0,0,0,0.14))",
                }}
              >
                {/* Reins */}
                <path
                  d="M78 38 Q112 42 146 33"
                  stroke="#92400E"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />

                {/* Gift sack behind Santa */}
                <ellipse cx="32" cy="36" rx="13" ry="11" fill="#B45309" />
                <path d="M25 27 L32 23 L38 27" stroke="#FDE68A" strokeWidth="1.5" strokeLinecap="round" />

                {/* Santa silhouette in sleigh */}
                <circle cx="52" cy="24" r="6.5" fill="#FDE6C4" />
                <path d="M45 21 C46 13, 55 11, 61 18 Z" fill="#C81E2B" />
                <circle cx="43" cy="18" r="2.8" fill="#FFFFFF" />
                <rect x="44" y="19" width="16" height="4" rx="2" fill="#FFFFFF" />
                <path d="M44 30 C44 26, 60 26, 60 32 L62 43 H42 Z" fill="#C81E2B" />
                <path d="M49 28 Q53 33 57 28" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />

                {/* Sleigh body */}
                <path
                  d="M16 40 H78 L72 54 H26 C18 54, 14 48, 16 40 Z"
                  fill="#991B1B"
                />
                <path d="M16 41 H78" stroke="#F59E0B" strokeWidth="2.5" strokeLinecap="round" />
                {/* Curved sleigh runners */}
                <path
                  d="M12 60 H74 C82 60, 86 55, 84 49"
                  stroke="#334155"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  fill="none"
                />
                <line x1="28" y1="54" x2="28" y2="60" stroke="#334155" strokeWidth="2.2" />
                <line x1="60" y1="54" x2="60" y2="60" stroke="#334155" strokeWidth="2.2" />

                {/* Lead Reindeer */}
                <g transform="translate(138, 12)">
                  {/* Body */}
                  <ellipse cx="26" cy="28" rx="16" ry="8" fill="#78350F" />
                  {/* Neck & head */}
                  <path d="M36 24 L46 12 L56 14 L52 21 L41 28 Z" fill="#78350F" />
                  {/* Red nose */}
                  <circle cx="57" cy="14" r="2.6" fill="#EF4444" />
                  {/* Antlers */}
                  <path
                    d="M45 12 L42 3 M42 7 L38 5 M48 12 L49 2 M49 7 L53 4"
                    stroke="#451A03"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                  />
                  {/* Legs running */}
                  <path d="M16 34 L9 44 M22 35 L19 46 M32 34 L38 45 M36 33 L46 41" stroke="#451A03" strokeWidth="2.4" strokeLinecap="round" />
                  {/* Little tail */}
                  <circle cx="10" cy="26" r="2.5" fill="#F8FAFC" />
                </g>

                {/* Second Reindeer (slightly behind) */}
                <g transform="translate(96, 18)" opacity="0.88">
                  <ellipse cx="22" cy="24" rx="13" ry="6.5" fill="#92400E" />
                  <path d="M30 21 L39 11 L47 13 L43 18 L34 24 Z" fill="#92400E" />
                  <path d="M38 11 L36 4 M41 11 L42 3" stroke="#451A03" strokeWidth="1.4" strokeLinecap="round" />
                  <path d="M14 29 L8 38 M20 30 L17 39 M27 29 L33 38 M31 28 L39 34" stroke="#451A03" strokeWidth="2.1" strokeLinecap="round" />
                </g>
              </svg>
            </div>
          </div>

          <style jsx global>{`
            @keyframes xmas-twinkle {
              0%,
              100% {
                opacity: 0.45;
                transform: scale(0.88);
              }
              50% {
                opacity: 1;
                transform: scale(1.18);
              }
            }
            @keyframes santa-fly {
              0% {
                transform: translate3d(-320px, 12px, 0) rotate(-2deg);
                opacity: 0;
              }
              5% {
                opacity: 1;
              }
              25% {
                transform: translate3d(24vw, -8px, 0) rotate(1deg);
              }
              50% {
                transform: translate3d(54vw, 6px, 0) rotate(-1.5deg);
              }
              78% {
                transform: translate3d(92vw, -10px, 0) rotate(1deg);
                opacity: 1;
              }
              88% {
                transform: translate3d(118vw, -16px, 0) rotate(2deg);
                opacity: 0;
              }
              100% {
                transform: translate3d(118vw, -16px, 0) rotate(2deg);
                opacity: 0;
              }
            }
          `}</style>
      </div>

      {musicPlaying && !reducedMotion && (
        <button
          type="button"
          onClick={() => setUserEnabled((prev) => !prev)}
          aria-pressed={userEnabled}
          aria-label={
            userEnabled
              ? "Turn off Christmas snow effect"
              : "Turn on Christmas snow effect"
          }
          title={userEnabled ? "Pause Snow" : "Enable Snow"}
          className="fixed bottom-5 left-5 z-40 inline-flex h-10 cursor-pointer items-center gap-2 rounded-none border border-black/15 bg-white/85 px-3 font-mono text-[10.5px] font-semibold uppercase tracking-[0.12em] text-black backdrop-blur-md transition-colors hover:border-black hover:bg-white sm:bottom-7 sm:left-7"
        >
          <span aria-hidden="true" className="text-[14px] leading-none">
            ❄
          </span>
          <span className="hidden sm:inline">
            {userEnabled ? "Snow On" : "Snow Off"}
          </span>
        </button>
      )}
    </>
  );
}
