import { useEffect, useRef } from "react";

interface ParallaxBannerProps {
  className?: string;
  intensity?: number; // 0..1, how much the banner moves on scroll
}

const ParallaxBanner: React.FC<ParallaxBannerProps> = ({
  className = "",
  intensity = 0.35,
}) => {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    if (typeof window !== "undefined") {
      const prefersReduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;
      if (prefersReduced) return;
    }

    let ticking = false;

    const update = () => {
      const scrollY = window.scrollY || window.pageYOffset;
      const offset = scrollY * intensity;
      // Slight zoom on scroll for a richer parallax feel
      const scale = 1 + Math.min(scrollY / 2000, 0.08);
      node.style.transform = `translate3d(0, ${offset}px, 0) scale(${scale})`;
      ticking = false;
    };

    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(update);
        ticking = true;
      }
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [intensity]);

  return (
    <div className={`relative h-60 w-full overflow-hidden ${className}`}>
      <div
        ref={ref}
        style={{
          backgroundSize: "cover",
          backgroundPosition: "center",
          willChange: "transform",
        }}
        className="absolute inset-0 bg-banner"
      />
      {/* subtle gradient overlay for depth */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-primary/80" />
    </div>
  );
};

export default ParallaxBanner;
