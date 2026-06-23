import { useEffect, useRef } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowRight, Sparkles } from "lucide-react";
import { BRAND, HERO_VIDEO, PACK_IMAGES } from "../lib/data";

const FloatingPack = ({ src, x, y, depth = 1, rotate = 0, mx, my, className = "" }) => {
  const tx = useTransform(mx, (v) => v * 30 * depth);
  const ty = useTransform(my, (v) => v * 30 * depth);
  const tr = useTransform(mx, (v) => rotate + v * 8 * depth);
  return (
    <motion.div
      className={`absolute pointer-events-none select-none ${className}`}
      style={{ left: x, top: y, x: tx, y: ty, rotate: tr }}
      initial={{ opacity: 0, scale: 0.6 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 1.4, delay: depth * 0.2, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="float-slow" style={{ animationDelay: `${depth * 0.4}s` }}>
        <img
          src={src}
          alt=""
          className="w-32 sm:w-40 md:w-52 lg:w-64 drop-shadow-[0_30px_60px_rgba(220,38,38,0.45)]"
          draggable={false}
        />
      </div>
    </motion.div>
  );
};

export const Hero = () => {
  const ref = useRef(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 50, damping: 20 });
  const sy = useSpring(my, { stiffness: 50, damping: 20 });

  useEffect(() => {
    const handleMove = (e) => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      mx.set((e.clientX / w - 0.5) * 2);
      my.set((e.clientY / h - 0.5) * 2);
    };
    window.addEventListener("mousemove", handleMove);
    return () => window.removeEventListener("mousemove", handleMove);
  }, [mx, my]);

  return (
    <section ref={ref} data-testid="hero-section" className="relative min-h-screen w-full overflow-hidden grain">
      {/* Background video */}
      <video
        autoPlay
        loop
        muted
        playsInline
        className="absolute inset-0 w-full h-full object-cover"
        src={HERO_VIDEO}
      />
      <div className="absolute inset-0 hero-overlay" />
      <div className="absolute inset-0 bg-gradient-to-b from-[#0A0908]/90 via-transparent to-[#0A0908]" />

      {/* Floating packs */}
      <div className="absolute inset-0 hidden md:block">
        <FloatingPack src={PACK_IMAGES.khattaMeethaGreen} x="6%" y="22%" depth={1.4} rotate={-12} mx={sx} my={sy} />
        <FloatingPack src={PACK_IMAGES.specialJhal} x="78%" y="14%" depth={1.8} rotate={9} mx={sx} my={sy} />
        <FloatingPack src={PACK_IMAGES.khattaMeethaBlue} x="82%" y="62%" depth={1.1} rotate={-6} mx={sx} my={sy} />
        <FloatingPack src={PACK_IMAGES.khattaMeethaSmall} x="3%" y="68%" depth={0.9} rotate={14} mx={sx} my={sy} className="hidden lg:block" />
      </div>

      {/* Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-6 md:px-12 min-h-screen flex flex-col justify-center pt-28 pb-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="inline-flex items-center gap-3 mb-8"
        >
          <Sparkles className="w-4 h-4 text-[#F59E0B]" />
          <span className="text-[10px] sm:text-xs uppercase tracking-[0.4em] text-[#F59E0B]">
            BALAJI FOOD PRODUCTS · RANIGANJ · WEST BENGAL
          </span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.2 }}
          className="font-serif text-5xl sm:text-6xl md:text-7xl lg:text-8xl leading-[0.95] tracking-tight max-w-5xl text-balance"
        >
          <span className="text-[#FDFBF7]">Delivering</span>
          <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#F59E0B] via-[#DC2626] to-[#F59E0B]">
            Authentic Taste
          </span>
          <br />
          <span className="text-[#FDFBF7]">Since 1999</span>
          <span className="font-serif italic text-[#F59E0B] ml-2">.</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.5 }}
          className="mt-8 max-w-xl text-base md:text-lg text-[#D6CFC7] leading-relaxed"
        >
          Hand-perfected recipes of <span className="text-[#FDFBF7]">Chanachur, Mix Namkeen,
          Lite Chira, Sev</span> and our legendary <span className="text-[#F59E0B]">Special Jhal Mixture</span> —
          manufactured, wholesaled and retailed from the heart of Raniganj.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.7 }}
          className="mt-10 flex flex-wrap items-center gap-4"
        >
          <Link to="/products" data-testid="hero-cta-products" className="btn-primary inline-flex items-center gap-2">
            Explore Catalog <ArrowRight className="w-4 h-4" />
          </Link>
          <Link to="/bill-generator" data-testid="hero-cta-bill" className="btn-ghost inline-flex items-center gap-2">
            Open Bill Generator
          </Link>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 1.2 }}
          className="absolute bottom-8 left-6 md:left-12 right-6 md:right-12 flex flex-wrap items-end justify-between gap-6"
        >
          <div className="flex items-center gap-6">
            <div>
              <div className="font-serif text-3xl md:text-4xl text-[#F59E0B]">26<span className="text-[#FDFBF7]">+</span></div>
              <div className="text-[10px] uppercase tracking-[0.25em] text-[#A19991] mt-1">Years of Crunch</div>
            </div>
            <div className="w-px h-10 bg-[#322A25]" />
            <div>
              <div className="font-serif text-3xl md:text-4xl text-[#F59E0B]">5</div>
              <div className="text-[10px] uppercase tracking-[0.25em] text-[#A19991] mt-1">Signature Lines</div>
            </div>
          </div>
          <div className="text-[10px] uppercase tracking-[0.4em] text-[#A19991]">
            FSSAI · {BRAND.fssai}
          </div>
        </motion.div>
      </div>
    </section>
  );
};
