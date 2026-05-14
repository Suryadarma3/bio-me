import { useRef, useState, MouseEvent } from "react";

type ProjectCard3DProps = {
  href: string;
  emoji: string;
  title: string;
  description: string;
  tag?: string; // small label e.g. "Web", "Bot", "Photography"
  external?: boolean;
};

const ProjectCard3D: React.FC<ProjectCard3DProps> = ({
  href,
  emoji,
  title,
  description,
  tag,
  external = false,
}) => {
  const ref = useRef<HTMLAnchorElement | null>(null);
  const [style, setStyle] = useState<{
    rx: number;
    ry: number;
    mx: number;
    my: number;
    active: boolean;
  }>({ rx: 0, ry: 0, mx: 50, my: 50, active: false });

  const handleMove = (e: MouseEvent<HTMLAnchorElement>) => {
    const node = ref.current;
    if (!node) return;
    const rect = node.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const px = x / rect.width; // 0..1
    const py = y / rect.height; // 0..1

    // Max tilt in degrees
    const max = 10;
    const ry = (px - 0.5) * 2 * max; // rotateY
    const rx = -(py - 0.5) * 2 * max; // rotateX (invert so up = tilt back)

    setStyle({
      rx,
      ry,
      mx: px * 100,
      my: py * 100,
      active: true,
    });
  };

  const handleLeave = () => {
    setStyle({ rx: 0, ry: 0, mx: 50, my: 50, active: false });
  };

  const cardTransform = style.active
    ? `perspective(900px) rotateX(${style.rx}deg) rotateY(${style.ry}deg) translateZ(0)`
    : "perspective(900px) rotateX(0deg) rotateY(0deg) translateZ(0)";

  // Layered translateZ so emoji "floats" toward viewer
  const emojiTransform = style.active
    ? "translateZ(40px) scale(1.08)"
    : "translateZ(0) scale(1)";
  const textTransform = style.active ? "translateZ(20px)" : "translateZ(0)";
  const arrowTransform = style.active
    ? "translateZ(30px) translateX(2px)"
    : "translateZ(0) translateX(0)";

  // Glare: radial gradient that follows cursor; uses banner color subtly
  const glareStyle = {
    background: `radial-gradient(circle at ${style.mx}% ${style.my}%, rgba(197,167,139,0.18), rgba(197,167,139,0) 55%)`,
    opacity: style.active ? 1 : 0,
    transition: "opacity 300ms ease",
    pointerEvents: "none" as const,
  };

  return (
    <a
      ref={ref}
      href={href}
      target={external ? "_blank" : undefined}
      rel={external ? "noopener noreferrer nofollow" : undefined}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      className="group relative block w-full select-none rounded-lg outline-none"
      style={{
        transform: cardTransform,
        transformStyle: "preserve-3d",
        transition: style.active
          ? "transform 80ms linear"
          : "transform 500ms cubic-bezier(0.22, 1, 0.36, 1)",
        willChange: "transform",
      }}
    >
      {/* Animated gradient border using existing palette (zinc + banner) */}
      <div
        className="bg-animate rounded-lg p-[1px]"
        style={{
          backgroundImage:
            "linear-gradient(120deg, #27272a 0%, #c5a78b 35%, #3f3f46 65%, #27272a 100%)",
        }}
      >
        {/* Inner card */}
        <div
          className="relative overflow-hidden rounded-lg bg-primary"
          style={{
            boxShadow: style.active
              ? "0 25px 50px -12px rgba(0,0,0,0.65), 0 0 0 1px rgba(197,167,139,0.08)"
              : "0 10px 25px -10px rgba(0,0,0,0.55)",
            transition: "box-shadow 300ms ease",
          }}
        >
          {/* Glare layer */}
          <div className="absolute inset-0 rounded-lg" style={glareStyle} />

          {/* Card body */}
          <div className="relative flex items-center justify-between p-3">
            <div className="flex items-center">
              {/* Emoji tile with depth */}
              <div
                className="relative flex h-16 w-16 items-center justify-center rounded-md bg-zinc-800/70"
                style={{
                  transform: emojiTransform,
                  transformStyle: "preserve-3d",
                  transition: style.active
                    ? "transform 80ms linear"
                    : "transform 500ms cubic-bezier(0.22, 1, 0.36, 1)",
                  boxShadow: style.active
                    ? "0 12px 24px -8px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.04)"
                    : "inset 0 1px 0 rgba(255,255,255,0.03)",
                }}
              >
                <span className="text-2xl">{emoji}</span>
              </div>

              {/* Text block */}
              <div
                className="mx-4 flex flex-col"
                style={{
                  transform: textTransform,
                  transition: style.active
                    ? "transform 80ms linear"
                    : "transform 500ms cubic-bezier(0.22, 1, 0.36, 1)",
                  transformStyle: "preserve-3d",
                }}
              >
                <div className="flex items-center gap-2">
                  <span className="text-[16px] font-medium text-zinc-300">
                    {title}
                  </span>
                  {tag ? (
                    <span className="rounded border border-banner/30 bg-banner/10 px-1.5 py-[1px] text-[10px] uppercase tracking-wide text-banner">
                      {tag}
                    </span>
                  ) : null}
                </div>
                <span className="xs:w-[220px] mt-1 w-[175px] truncate text-ellipsis whitespace-nowrap text-[13px] text-zinc-500 sm:w-[275px] md:w-[340px] lg:w-[400px]">
                  {description}
                </span>
              </div>
            </div>

            {/* Arrow */}
            <div
              className="pr-2 text-zinc-600 transition-colors duration-300 group-hover:text-banner"
              style={{
                transform: arrowTransform,
                transition: style.active
                  ? "transform 80ms linear, color 300ms ease"
                  : "transform 500ms cubic-bezier(0.22, 1, 0.36, 1), color 300ms ease",
              }}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 20 20"
                fill="currentColor"
                aria-hidden="true"
                className="h-4 w-8"
              >
                <path d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" />
              </svg>
            </div>
          </div>

          {/* Bottom shine line on hover */}
          <div
            className="absolute bottom-0 left-0 h-[2px] bg-gradient-to-r from-transparent via-banner to-transparent"
            style={{
              width: style.active ? "100%" : "0%",
              opacity: style.active ? 0.6 : 0,
              transition: "width 600ms cubic-bezier(0.22,1,0.36,1), opacity 300ms ease",
            }}
          />
        </div>
      </div>
    </a>
  );
};

export default ProjectCard3D;
