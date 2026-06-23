import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Flame, ArrowUpRight } from "lucide-react";
import { PRODUCTS } from "../lib/data";

const ProductCard = ({ p, index }) => (
  <motion.article
    initial={{ opacity: 0, y: 40 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: "-80px" }}
    transition={{ duration: 0.7, delay: index * 0.08, ease: [0.22, 1, 0.36, 1] }}
    whileHover={{ y: -8 }}
    data-testid={`product-card-${p.id}`}
    className="group relative bg-[#161311] border border-[#322A25] overflow-hidden transition-colors duration-500 hover:border-[#F59E0B]/40"
  >
    <div className="absolute top-4 right-4 z-10 px-3 py-1 bg-[#0A0908]/70 backdrop-blur border border-[#322A25] text-[10px] uppercase tracking-[0.2em] text-[#F59E0B]">
      {p.subtitle}
    </div>

    <div className="relative h-72 overflow-hidden bg-gradient-to-br from-[#211C19] to-[#0A0908]">
      <div
        className="absolute inset-0 opacity-40 group-hover:opacity-60 transition-opacity"
        style={{ background: `radial-gradient(circle at 30% 30%, ${p.accent}55, transparent 60%)` }}
      />
      <motion.img
        src={p.image}
        alt={p.name}
        className="absolute inset-0 w-full h-full object-contain p-6 transition-transform duration-700 group-hover:scale-110"
        draggable={false}
      />
      {/* Reveal layer with ingredients */}
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0A0908] via-[#0A0908]/95 to-transparent p-6 translate-y-full group-hover:translate-y-0 transition-transform duration-500">
        <div className="text-[10px] uppercase tracking-[0.25em] text-[#F59E0B] mb-2 flex items-center gap-2">
          <Flame className="w-3 h-3" /> Flavor Notes
        </div>
        <ul className="text-sm text-[#D6CFC7] space-y-1">
          {p.flavorNotes.map((n) => (
            <li key={n}>· {n}</li>
          ))}
        </ul>
      </div>
    </div>

    <div className="p-6">
      <div className="flex items-start justify-between gap-4">
        <h3 className="font-serif text-2xl text-[#FDFBF7] leading-tight">{p.name}</h3>
        <ArrowUpRight className="w-5 h-5 text-[#A19991] group-hover:text-[#F59E0B] group-hover:rotate-45 transition-all" />
      </div>
      <p className="mt-3 text-sm text-[#A19991] leading-relaxed line-clamp-3">{p.description}</p>

      <div className="mt-6 grid grid-cols-2 gap-3 border-t border-[#322A25] pt-5">
        <div>
          <div className="text-[10px] uppercase tracking-[0.25em] text-[#A19991]">Retail</div>
          <div className="font-serif text-xl text-[#FDFBF7] mt-1">
            ₹{p.retail}
            <span className="text-xs text-[#A19991] font-sans ml-1">/ {p.unit}</span>
          </div>
        </div>
        <div>
          <div className="text-[10px] uppercase tracking-[0.25em] text-[#F59E0B]">Wholesale</div>
          <div className="font-serif text-xl text-[#F59E0B] mt-1">
            ₹{p.wholesale}
            <span className="text-xs text-[#A19991] font-sans ml-1">/ {p.unit}</span>
          </div>
        </div>
      </div>
    </div>
  </motion.article>
);

export const ProductCatalog = ({ compact = false }) => {
  return (
    <section id="products" data-testid="products-section" className="relative py-24 md:py-32 bg-[#0A0908]">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-14">
          <div>
            <div className="flex items-center gap-3 mb-5">
              <div className="spice-divider" />
              <span className="text-xs uppercase tracking-[0.3em] text-[#F59E0B]">The Catalog</span>
            </div>
            <h2 className="font-serif text-4xl md:text-5xl lg:text-6xl text-[#FDFBF7] leading-tight max-w-2xl text-balance">
              Five recipes. <span className="italic text-[#F59E0B]">One soul.</span>
            </h2>
          </div>
          <p className="md:max-w-md text-[#A19991] leading-relaxed">
            Hover any pack to reveal the spice blend. Wholesale rates are reserved for verified
            distributors — request access via the bulk inquiry form.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          {PRODUCTS.map((p, i) => (
            <ProductCard key={p.id} p={p} index={i} />
          ))}
        </div>

        {compact && (
          <div className="mt-14 text-center">
            <Link to="/bill-generator" data-testid="catalog-cta-bill" className="btn-primary inline-flex items-center gap-2">
              Build a wholesale invoice
            </Link>
          </div>
        )}
      </div>
    </section>
  );
};
