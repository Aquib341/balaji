import { motion } from "framer-motion";
import { ShieldCheck, Factory, Truck, Award } from "lucide-react";
import { BRAND } from "../lib/data";

const Stat = ({ value, label }) => (
  <div className="border-t border-[#322A25] pt-4">
    <div className="font-serif text-3xl md:text-4xl text-[#F59E0B]">{value}</div>
    <div className="text-[10px] uppercase tracking-[0.25em] text-[#A19991] mt-1">{label}</div>
  </div>
);

const Pillar = ({ icon: Icon, title, body }) => (
  <motion.div
    initial={{ opacity: 0, y: 30 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: "-80px" }}
    transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
    className="bg-[#161311] border border-[#322A25] p-6 md:p-8 hover:border-[#F59E0B]/40 transition-all duration-500 group"
  >
    <Icon className="w-7 h-7 text-[#F59E0B] mb-5" />
    <h3 className="font-serif text-xl md:text-2xl text-[#FDFBF7] mb-3">{title}</h3>
    <p className="text-sm text-[#A19991] leading-relaxed">{body}</p>
  </motion.div>
);

export const About = () => {
  return (
    <section id="about" data-testid="about-section" className="relative py-24 md:py-32 mandala-bg">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
          <div className="lg:col-span-5">
            <div className="flex items-center gap-3 mb-6">
              <div className="spice-divider" />
              <span className="text-xs uppercase tracking-[0.3em] text-[#F59E0B]">Our Story</span>
            </div>
            <motion.h2
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="font-serif text-4xl md:text-5xl lg:text-6xl text-[#FDFBF7] leading-tight text-balance"
            >
              A proprietor's promise, kept since
              <span className="text-[#F59E0B] italic"> 1999</span>.
            </motion.h2>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="mt-6 text-[#D6CFC7] leading-relaxed"
            >
              Founded as a single proprietor firm in Raniganj, West Bengal, BALAJI FOOD PRODUCTS
              has spent over two decades perfecting the crunch, the spice and the soul of Bengali
              namkeen. What began as a small kitchen recipe is today a respected manufacturing,
              wholesale and retail operation supplying distributors across the region.
            </motion.p>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.3 }}
              className="mt-4 text-[#A19991] leading-relaxed"
            >
              Every batch is held to the same uncompromising standards: pure ingredients,
              hygienic facilities, and the watchful eye of a family that still tastes every
              recipe before it ships.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.4 }}
              data-testid="fssai-badge"
              className="mt-10 inline-flex items-center gap-5 px-6 py-5 bg-[#161311] border border-[#F59E0B]/40 gold-glow"
            >
              <div className="w-12 h-12 rounded-full bg-[#F59E0B]/10 grid place-items-center border border-[#F59E0B]/30">
                <ShieldCheck className="w-6 h-6 text-[#F59E0B]" />
              </div>
              <div>
                <div className="text-[10px] uppercase tracking-[0.3em] text-[#A19991]">FSSAI Licensed</div>
                <div className="font-mono text-lg text-[#FDFBF7] tracking-wider mt-1">{BRAND.fssai}</div>
              </div>
            </motion.div>

            <div className="mt-12 grid grid-cols-3 gap-6">
              <Stat value="1999" label="Established" />
              <Stat value="5+" label="Product Lines" />
              <Stat value="100%" label="Veg & Hygienic" />
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
            <Pillar
              icon={Factory}
              title="Manufacturer"
              body="An in-house production unit in Raniganj where every kilo is fried, seasoned and packed under strict hygiene protocols."
            />
            <Pillar
              icon={Truck}
              title="Wholesaler"
              body="Trusted by distributors across West Bengal — bulk pricing, reliable supply and dedicated logistics support."
            />
            <Pillar
              icon={Award}
              title="Retailer"
              body="From the small ₹5 pack to family bags, our shelf presence has been a household memory for two generations."
            />
            <Pillar
              icon={ShieldCheck}
              title="Certified Quality"
              body="FSSAI compliant, vegetarian, and proudly transparent about every ingredient that goes into the mix."
            />
          </div>
        </div>
      </div>
    </section>
  );
};
