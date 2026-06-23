import { BRAND } from "../lib/data";

const items = [
  "Crispy. Bold. Bengali.",
  "Since 1999",
  "Manufacturer · Wholesaler · Retailer",
  "Authentic Taste",
  `FSSAI ${BRAND.fssai}`,
  "Made in Raniganj",
];

export const Marquee = () => {
  const doubled = [...items, ...items, ...items];
  return (
    <div data-testid="brand-marquee" className="relative bg-[#DC2626] border-y border-[#7F1D1D] overflow-hidden">
      <div className="flex marquee-track whitespace-nowrap py-4">
        {doubled.map((s, i) => (
          <span key={i} className="font-serif italic text-xl md:text-2xl px-8 text-[#FDFBF7] flex items-center gap-8">
            {s}
            <span className="w-1.5 h-1.5 rounded-full bg-[#F59E0B]" />
          </span>
        ))}
      </div>
    </div>
  );
};
