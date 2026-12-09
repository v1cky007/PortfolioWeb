import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { motion, animate, useMotionValue, useScroll, useSpring, useTransform } from "motion/react";
import { ArrowUp, Mail } from "lucide-react";
import { useLenis } from "@/Component/LenisContext";
import { GithubIcon, LinkedinIcon } from "@/components/ui/brand-icons";
// Self-hosted footer font (Latin subset). Google Fonts was blocked by the CSP.
import "@fontsource/plus-jakarta-sans/latin-400.css";
import "@fontsource/plus-jakarta-sans/latin-500.css";
import "@fontsource/plus-jakarta-sans/latin-600.css";
import "@fontsource/plus-jakarta-sans/latin-700.css";
import "@fontsource/plus-jakarta-sans/latin-800.css";
import { cn } from "@/lib/utils";

const STYLES = `
/* The footer is a fixed layer behind the whole page. While it's off-screen,
   hide it and freeze its animations so it costs nothing during scrolling. */
.cinematic-footer-wrapper[data-active="false"] {
  visibility: hidden;
}
.cinematic-footer-wrapper[data-active="false"] *,
.cinematic-footer-wrapper[data-active="false"] *::before,
.cinematic-footer-wrapper[data-active="false"] *::after {
  animation-play-state: paused !important;
}

.cinematic-footer-wrapper {
  font-family: 'Plus Jakarta Sans', sans-serif;
  -webkit-font-smoothing: antialiased;
  --pill-bg-1: color-mix(in oklch, var(--foreground) 3%, transparent);
  --pill-bg-2: color-mix(in oklch, var(--foreground) 1%, transparent);
  --pill-shadow: color-mix(in oklch, var(--foreground) 20%, transparent);
  --pill-highlight: color-mix(in oklch, var(--foreground) 10%, transparent);
  --pill-inset-shadow: color-mix(in oklch, var(--background) 80%, transparent);
  --pill-border: color-mix(in oklch, var(--foreground) 8%, transparent);
  --pill-bg-1-hover: color-mix(in oklch, var(--foreground) 8%, transparent);
  --pill-bg-2-hover: color-mix(in oklch, var(--foreground) 2%, transparent);
  --pill-border-hover: color-mix(in oklch, var(--foreground) 20%, transparent);
  --pill-shadow-hover: color-mix(in oklch, var(--foreground) 30%, transparent);
  --pill-highlight-hover: color-mix(in oklch, var(--foreground) 20%, transparent);
}

@keyframes footer-breathe {
  0% { transform: translate(-50%, -50%) scale(1); opacity: 0.6; }
  100% { transform: translate(-50%, -50%) scale(1.1); opacity: 1; }
}

@keyframes footer-scroll-marquee {
  from { transform: translateX(0); }
  to { transform: translateX(-50%); }
}

/* transform-only: animating filter repaints every frame */
@keyframes footer-heartbeat {
  0%, 100% { transform: scale(1); }
  15%, 45% { transform: scale(1.2); }
  30% { transform: scale(1); }
}

.animate-footer-breathe {
  animation: footer-breathe 8s ease-in-out infinite alternate;
  will-change: transform, opacity;
}

.animate-footer-scroll-marquee {
  animation: footer-scroll-marquee 40s linear infinite;
  will-change: transform;
}

.animate-footer-heartbeat {
  display: inline-block;
  animation: footer-heartbeat 2s cubic-bezier(0.25, 1, 0.5, 1) infinite;
  text-shadow: 0 0 8px color-mix(in oklch, #BF00FF 60%, transparent);
  will-change: transform;
}

.footer-bg-grid {
  background-size: 60px 60px;
  background-image:
    linear-gradient(to right, color-mix(in oklch, var(--foreground) 3%, transparent) 1px, transparent 1px),
    linear-gradient(to bottom, color-mix(in oklch, var(--foreground) 3%, transparent) 1px, transparent 1px);
  mask-image: linear-gradient(to bottom, transparent, black 30%, black 70%, transparent);
  -webkit-mask-image: linear-gradient(to bottom, transparent, black 30%, black 70%, transparent);
}

.footer-aurora {
  background: radial-gradient(
    circle at 50% 50%,
    color-mix(in oklch, var(--primary) 15%, transparent) 0%,
    color-mix(in oklch, var(--secondary) 15%, transparent) 40%,
    transparent 70%
  );
}

.footer-glass-pill {
  background: linear-gradient(145deg, var(--pill-bg-1) 0%, var(--pill-bg-2) 100%);
  box-shadow:
    0 10px 30px -10px var(--pill-shadow),
    inset 0 1px 1px var(--pill-highlight),
    inset 0 -1px 2px var(--pill-inset-shadow);
  border: 1px solid var(--pill-border);
  /* No backdrop-filter: it re-blurs the animated background every frame.
     Only transition paint properties: "transition: all" also animated
     transform and fought GSAP's magnetic movement, making it laggy. */
  transition:
    background 0.4s cubic-bezier(0.16, 1, 0.3, 1),
    border-color 0.4s cubic-bezier(0.16, 1, 0.3, 1),
    box-shadow 0.4s cubic-bezier(0.16, 1, 0.3, 1),
    color 0.4s cubic-bezier(0.16, 1, 0.3, 1);
}

.footer-glass-pill:hover {
  background: linear-gradient(145deg, var(--pill-bg-1-hover) 0%, var(--pill-bg-2-hover) 100%);
  border-color: var(--pill-border-hover);
  box-shadow:
    0 20px 40px -10px var(--pill-shadow-hover),
    inset 0 1px 1px var(--pill-highlight-hover);
  color: var(--foreground);
}

.footer-giant-bg-text {
  font-size: 26vw;
  line-height: 0.75;
  font-weight: 900;
  letter-spacing: -0.05em;
  color: transparent;
  -webkit-text-stroke: 1px color-mix(in oklch, var(--foreground) 5%, transparent);
  background: linear-gradient(180deg, color-mix(in oklch, var(--foreground) 10%, transparent) 0%, transparent 60%);
  -webkit-background-clip: text;
  background-clip: text;
  will-change: transform, opacity;
}

.footer-text-glow {
  will-change: transform, opacity;
  background: linear-gradient(180deg, var(--foreground) 0%, color-mix(in oklch, var(--foreground) 40%, transparent) 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  filter: drop-shadow(0px 0px 20px color-mix(in oklch, var(--foreground) 15%, transparent));
}
`;

// Magnetic button: follows the cursor slightly, springs back on leave.
// Built with Motion springs (previously GSAP).
const HOVER_SPRING = { stiffness: 260, damping: 20, mass: 0.6 };
const RELEASE_SPRING = { stiffness: 180, damping: 9, mass: 0.8 }; // a little bounce, like the old elastic ease

function MagneticButton({ as = "button", className, children, ...props }) {
  const Tag = as === "a" ? motion.a : motion.button;
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateX = useMotionValue(0);
  const rotateY = useMotionValue(0);
  const scale = useMotionValue(1);

  const go = (values, transition) => {
    animate(x, values.x, transition);
    animate(y, values.y, transition);
    animate(rotateX, values.rotateX, transition);
    animate(rotateY, values.rotateY, transition);
    animate(scale, values.scale, transition);
  };

  const canHover = () => window.matchMedia("(hover: hover)").matches;

  const onMouseMove = (e) => {
    if (!canHover()) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const dx = e.clientX - rect.left - rect.width / 2;
    const dy = e.clientY - rect.top - rect.height / 2;
    go({ x: dx * 0.4, y: dy * 0.4, rotateX: -dy * 0.15, rotateY: dx * 0.15, scale: 1.05 }, { type: "spring", ...HOVER_SPRING });
  };

  const onMouseLeave = () => {
    go({ x: 0, y: 0, rotateX: 0, rotateY: 0, scale: 1 }, { type: "spring", ...RELEASE_SPRING });
  };

  return (
    <Tag
      className={cn("cursor-pointer", className)}
      style={{ x, y, rotateX, rotateY, scale }}
      onMouseMove={onMouseMove}
      onMouseLeave={onMouseLeave}
      {...props}
    >
      {children}
    </Tag>
  );
}

// Marquee items
const MarqueeItem = () => (
  <div className="flex items-center space-x-12 px-6">
    <span>Cybersecurity</span> <span className="text-primary/60">✦</span>
    <span>Full-Stack Development</span> <span className="text-secondary/60">✦</span>
    <span>Penetration Testing</span> <span className="text-primary/60">✦</span>
    <span>React & Spring Boot</span> <span className="text-secondary/60">✦</span>
    <span>Ethical Hacking</span> <span className="text-primary/60">✦</span>
    <span>Secure Architecture</span> <span className="text-secondary/60">✦</span>
  </div>
);

export function CinematicFooter() {
  const wrapperRef = useRef(null);
  const footerRef = useRef(null);
  const lenis = useLenis();

  // Only paint and animate the fixed footer while its reveal area is near the viewport
  useEffect(() => {
    const wrapper = wrapperRef.current;
    const footer = footerRef.current;
    if (!wrapper || !footer) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        footer.dataset.active = entry.isIntersecting ? "true" : "false";
      },
      { rootMargin: "200px 0px" }
    );
    observer.observe(wrapper);
    return () => observer.disconnect();
  }, []);

  // Scroll-linked reveal (previously GSAP ScrollTrigger with scrub: 1).
  // progress 0 = reveal area's top reaches the bottom of the screen,
  // progress 1 = it fills the screen.
  const { scrollYProgress } = useScroll({
    target: wrapperRef,
    offset: ["start end", "end end"],
  });
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30, restDelta: 0.001 });

  // Giant "VIGNEASH": was start "top 80%" -> progress 0.2
  const giantY = useTransform(progress, [0.2, 1], ["10vh", "0vh"]);
  const giantScale = useTransform(progress, [0.2, 1], [0.8, 1]);
  const giantOpacity = useTransform(progress, [0.2, 1], [0, 1]);
  // Heading and links: was start "top 40%" -> progress 0.6, links slightly later
  const headingY = useTransform(progress, [0.6, 1], [50, 0]);
  const headingOpacity = useTransform(progress, [0.6, 1], [0, 1]);
  const linksY = useTransform(progress, [0.66, 1], [50, 0]);
  const linksOpacity = useTransform(progress, [0.66, 1], [0, 1]);

  const scrollToTop = () => {
    // Native smooth scroll fights Lenis; go through Lenis when it's running
    if (lenis) lenis.scrollTo(0);
    else window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: STYLES }} />

      <div
        ref={wrapperRef}
        className="relative w-full"
        style={{
          height: "100vh",
          clipPath: "polygon(0% 0, 100% 0%, 100% 100%, 0 100%)",
        }}
      >
        <footer
          ref={footerRef}
          data-active="false"
          className="fixed bottom-0 left-0 z-0 flex h-screen w-full flex-col justify-between overflow-hidden section-dark text-foreground cinematic-footer-wrapper"
        >
          {/* Ambient (the radial gradient is already soft; a blur filter here was very costly) */}
          <div className="footer-aurora absolute left-1/2 top-1/2 h-[70vh] w-[90vw] -translate-x-1/2 -translate-y-1/2 animate-footer-breathe rounded-[50%] pointer-events-none z-0" />
          <div className="footer-bg-grid absolute inset-0 z-0 pointer-events-none" />

          {/* Giant text */}
          <motion.div
            style={{ y: giantY, scale: giantScale, opacity: giantOpacity }}
            className="footer-giant-bg-text absolute -bottom-[5vh] left-1/2 -translate-x-1/2 whitespace-nowrap z-0 pointer-events-none select-none"
            aria-hidden="true"
          >
            VIGNEASH
          </motion.div>

          {/* Marquee */}
          <div className="absolute top-12 left-0 w-full overflow-hidden border-y border-[#BF00FF]/10 bg-[var(--theme-bg)]/90 py-4 z-10 -rotate-2 scale-110 shadow-2xl" aria-hidden="true">
            <div className="flex w-max animate-footer-scroll-marquee text-xs md:text-sm font-bold tracking-[0.3em] text-muted-foreground uppercase">
              <MarqueeItem />
              <MarqueeItem />
            </div>
          </div>

          {/* Center content */}
          <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-6 mt-20 w-full max-w-5xl mx-auto">
            <motion.h2
              style={{ y: headingY, opacity: headingOpacity }}
              className="text-5xl md:text-8xl font-black footer-text-glow tracking-tighter mb-12 text-center"
            >
              Let&apos;s Connect
            </motion.h2>

            <motion.div style={{ y: linksY, opacity: linksOpacity }} className="flex flex-col items-center gap-6 w-full">
              {/* Social links */}
              <div className="flex flex-wrap justify-center gap-4 w-full">
                <MagneticButton
                  as="a"
                  href="https://github.com/v1cky007"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="footer-glass-pill px-8 py-4 rounded-full text-foreground font-bold text-sm md:text-base flex items-center gap-3 group"
                >
                  <GithubIcon className="w-5 h-5 text-muted-foreground group-hover:text-foreground transition-colors" />
                  GitHub
                </MagneticButton>

                <MagneticButton
                  as="a"
                  href="https://www.linkedin.com/in/m-vigneash-5aa770299"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="footer-glass-pill px-8 py-4 rounded-full text-foreground font-bold text-sm md:text-base flex items-center gap-3 group"
                >
                  <LinkedinIcon className="w-5 h-5 text-muted-foreground group-hover:text-foreground transition-colors" />
                  LinkedIn
                </MagneticButton>

                <MagneticButton
                  as="a"
                  href="mailto:v1gneashm007@gmail.com"
                  className="footer-glass-pill px-8 py-4 rounded-full text-foreground font-bold text-sm md:text-base flex items-center gap-3 group"
                >
                  <Mail className="w-5 h-5 text-muted-foreground group-hover:text-foreground transition-colors" />
                  Email
                </MagneticButton>
              </div>

              {/* Secondary links */}
              <div className="flex flex-wrap justify-center gap-3 md:gap-6 w-full mt-2">
                <MagneticButton
                  as="a"
                  href="/resume.pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="footer-glass-pill px-6 py-3 rounded-full text-muted-foreground font-medium text-xs md:text-sm hover:text-foreground"
                >
                  Resume
                </MagneticButton>
                <Link
                  to="/blog"
                  className="footer-glass-pill px-6 py-3 rounded-full text-muted-foreground font-medium text-xs md:text-sm hover:text-foreground inline-block"
                >
                  Blog
                </Link>
                <MagneticButton
                  as="a"
                  href="https://github.com/v1cky007"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="footer-glass-pill px-6 py-3 rounded-full text-muted-foreground font-medium text-xs md:text-sm hover:text-foreground"
                >
                  Projects
                </MagneticButton>
              </div>
            </motion.div>
          </div>

          {/* Bottom bar */}
          <div className="relative z-20 w-full pb-8 px-6 md:px-12 flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="text-muted-foreground text-[10px] md:text-xs font-semibold tracking-widest uppercase order-2 md:order-1">
              © {new Date().getFullYear()} M. Vigneash. All rights reserved.
            </div>

            <div className="footer-glass-pill px-6 py-3 rounded-full flex items-center gap-2 order-1 md:order-2 cursor-default border-[#BF00FF]/10">
              <span className="text-muted-foreground text-[10px] md:text-xs font-bold uppercase tracking-widest">Crafted with</span>
              <span className="animate-footer-heartbeat text-sm md:text-base text-[#BF00FF]" aria-label="love">♥</span>
              <span className="text-muted-foreground text-[10px] md:text-xs font-bold uppercase tracking-widest">by</span>
              <span className="text-foreground font-black text-xs md:text-sm tracking-normal ml-1">M. Vigneash</span>
            </div>

            <MagneticButton
              as="button"
              type="button"
              onClick={scrollToTop}
              aria-label="Back to top"
              className="w-12 h-12 rounded-full footer-glass-pill flex items-center justify-center text-muted-foreground hover:text-foreground group order-3"
            >
              <ArrowUp className="w-5 h-5 group-hover:-translate-y-1.5 transition-transform duration-300" />
            </MagneticButton>
          </div>
        </footer>
      </div>
    </>
  );
}
