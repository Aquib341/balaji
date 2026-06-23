import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Play, X } from "lucide-react";
import { PACK_IMAGES } from "../lib/data";

const NEW_VIDEO = "https://customer-assets.emergentagent.com/job_balaji-namkeen/artifacts/mrqfi40q_add_some_senamatic_motion_and%20%281%29.mp4";

const TILES = [
  { type: "video", src: NEW_VIDEO, title: "Inside the Mill", caption: "Live production cinematic" },
  { type: "image", src: PACK_IMAGES.specialJhal, title: "Special Jhal", caption: "Signature heat blend" },
  { type: "image", src: PACK_IMAGES.khattaMeethaGreen, title: "Khatta Meetha", caption: "Family pack" },
  { type: "image", src: PACK_IMAGES.khattaMeethaBlue, title: "Premium Range", caption: "Distributor's choice" },
  { type: "image", src: PACK_IMAGES.khattaMeethaSmall, title: "₹5 Pack", caption: "Pocket-size crunch" },
];

export const ProductionGallery = () => {
  const [active, setActive] = useState(null);

  return (
    <section id="gallery" data-testid="gallery-section" className="relative py-24 md:py-32 bg-[#0A0908]">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-12">
          <div>
            <div className="flex items-center gap-3 mb-5">
              <div className="spice-divider" />
              <span className="text-xs uppercase tracking-[0.3em] text-[#F59E0B]">Inside The Factory</span>
            </div>
            <h2 className="font-serif text-4xl md:text-5xl lg:text-6xl text-[#FDFBF7] leading-tight max-w-2xl text-balance">
              Cinema of <span className="italic text-[#F59E0B]">crunch.</span>
            </h2>
          </div>
          <p className="md:max-w-md text-[#A19991] leading-relaxed">
            Glimpses from our Raniganj production unit — fryers running hot, masala
            being weighed by hand, and packs sealed at speed.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6 auto-rows-[180px] md:auto-rows-[260px]">
          {TILES.map((t, i) => {
            const span = i === 0 ? "row-span-2 col-span-2" : "";
            return (
              <motion.button
                key={i}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: i * 0.07 }}
                onClick={() => setActive(t)}
                data-testid={`gallery-tile-${i}`}
                className={`relative group overflow-hidden border border-[#322A25] bg-[#161311] ${span}`}
              >
                {t.type === "video" ? (
                  <video
                    src={t.src}
                    autoPlay
                    loop
                    muted
                    playsInline
                    className="absolute inset-0 w-full h-full object-cover opacity-80 group-hover:opacity-100 group-hover:scale-105 transition-all duration-700"
                  />
                ) : (
                  <img
                    src={t.src}
                    alt={t.title}
                    className="absolute inset-0 w-full h-full object-cover opacity-80 group-hover:opacity-100 group-hover:scale-105 transition-all duration-700"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-[#0A0908] via-[#0A0908]/40 to-transparent" />
                <div className="absolute bottom-4 left-4 right-4 text-left">
                  <div className="text-[10px] uppercase tracking-[0.25em] text-[#F59E0B] mb-1">{t.caption}</div>
                  <div className="font-serif text-lg md:text-xl text-[#FDFBF7]">{t.title}</div>
                </div>
                {t.type === "video" && (
                  <div className="absolute top-4 right-4 w-10 h-10 rounded-full bg-[#DC2626]/90 grid place-items-center group-hover:bg-[#F59E0B] transition-colors">
                    <Play className="w-4 h-4 text-white fill-current" />
                  </div>
                )}
              </motion.button>
            );
          })}
        </div>
      </div>

      <AnimatePresence>
        {active && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActive(null)}
            className="fixed inset-0 z-[100] bg-[#0A0908]/95 backdrop-blur-md grid place-items-center p-4 md:p-12"
          >
            <button
              onClick={() => setActive(null)}
              data-testid="gallery-close"
              className="absolute top-6 right-6 w-12 h-12 rounded-full border border-[#322A25] grid place-items-center text-[#FDFBF7] hover:border-[#F59E0B] hover:text-[#F59E0B]"
            >
              <X />
            </button>
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-5xl w-full"
            >
              {active.type === "video" ? (
                <video src={active.src} controls autoPlay className="w-full max-h-[80vh] object-contain bg-black" />
              ) : (
                <img src={active.src} alt={active.title} className="w-full max-h-[80vh] object-contain" />
              )}
              <div className="mt-4 text-center">
                <div className="text-xs uppercase tracking-[0.3em] text-[#F59E0B]">{active.caption}</div>
                <div className="font-serif text-2xl text-[#FDFBF7] mt-2">{active.title}</div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
