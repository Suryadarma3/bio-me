import { useEffect, useRef, useState, ReactNode, CSSProperties } from "react";

type Animation =
  | "fade-up"
  | "fade-down"
  | "fade-left"
  | "fade-right"
  | "fade-in"
  | "zoom-in"
  | "zoom-out";

interface ScrollRevealProps {
  children: ReactNode;
  animation?: Animation;
  delay?: number; // ms
  duration?: number; // ms
  distance?: number; // px (translate distance)
  threshold?: number; // 0..1
  once?: boolean; // animate only once
  className?: string;
  style?: CSSProperties;
}

const ScrollReveal: React.FC<ScrollRevealProps> = ({
  children,
  animation = "fade-up",
  delay = 0,
  duration = 700,
  distance = 24,
  threshold = 0.15,
  once = true,
  className = "",
  style,
}) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    // Respect users who prefer reduced motion
    if (typeof window !== "undefined") {
      const prefersReduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;
      if (prefersReduced) {
        setVisible(true);
        return;
      }
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setVisible(true);
            if (once) observer.unobserve(entry.target);
          } else if (!once) {
            setVisible(false);
          }
        });
      },
      { threshold, rootMargin: "0px 0px -40px 0px" }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [threshold, once]);

  const initialTransform = (() => {
    switch (animation) {
      case "fade-up":
        return `translate3d(0, ${distance}px, 0)`;
      case "fade-down":
        return `translate3d(0, -${distance}px, 0)`;
      case "fade-left":
        return `translate3d(${distance}px, 0, 0)`;
      case "fade-right":
        return `translate3d(-${distance}px, 0, 0)`;
      case "zoom-in":
        return "scale(0.92)";
      case "zoom-out":
        return "scale(1.08)";
      case "fade-in":
      default:
        return "none";
    }
  })();

  const baseStyle: CSSProperties = {
    opacity: visible ? 1 : 0,
    transform: visible ? "translate3d(0,0,0) scale(1)" : initialTransform,
    transition: `opacity ${duration}ms cubic-bezier(0.22, 1, 0.36, 1) ${delay}ms, transform ${duration}ms cubic-bezier(0.22, 1, 0.36, 1) ${delay}ms`,
    willChange: "opacity, transform",
    ...style,
  };

  return (
    <div ref={ref} className={className} style={baseStyle}>
      {children}
    </div>
  );
};

export default ScrollReveal;
