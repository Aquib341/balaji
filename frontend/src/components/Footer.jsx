import { Link } from "react-router-dom";
import { Phone, Mail, MapPin, ShieldCheck } from "lucide-react";
import { BRAND } from "../lib/data";

export const Footer = () => {
  return (
    <footer data-testid="site-footer" className="relative bg-[#0A0908] border-t border-[#322A25] mt-20">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 px-6 py-2 bg-[#0A0908] border border-[#F59E0B]/40">
        <span className="text-[10px] uppercase tracking-[0.4em] text-[#F59E0B] font-sans">
          Est. {BRAND.established}
        </span>
      </div>

      <div className="max-w-7xl mx-auto px-6 md:px-12 py-20 grid grid-cols-1 md:grid-cols-12 gap-10">
        <div className="md:col-span-5">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#DC2626] to-[#7F1D1D] grid place-items-center border border-[#F59E0B]/40">
              <span className="font-serif font-bold text-white text-lg">B</span>
            </div>
            <div>
              <h3 className="font-serif text-2xl text-[#FDFBF7] leading-none">{BRAND.shortName}</h3>
              <p className="text-[10px] uppercase tracking-[0.3em] text-[#F59E0B] mt-1">{BRAND.type}</p>
            </div>
          </div>
          <p className="text-[#A19991] text-sm leading-relaxed max-w-md">
            Crafting West Bengal's finest Chanachur, Mix Namkeen, Sev and Special Jhal since 1999.
            From a single recipe to a trusted regional brand.
          </p>
          <div className="mt-6 inline-flex items-center gap-3 px-4 py-2.5 border border-[#F59E0B]/40 rounded gold-glow">
            <ShieldCheck className="w-4 h-4 text-[#F59E0B]" />
            <div className="text-xs">
              <span className="text-[#A19991] mr-2">FSSAI</span>
              <span data-testid="footer-fssai" className="text-[#FDFBF7] font-mono">{BRAND.fssai}</span>
            </div>
          </div>
        </div>

        <div className="md:col-span-3">
          <h4 className="text-xs uppercase tracking-[0.25em] text-[#F59E0B] mb-5">Explore</h4>
          <ul className="space-y-3 text-sm">
            <li><Link to="/" className="text-[#D6CFC7] hover:text-[#FDFBF7]">Home</Link></li>
            <li><Link to="/about" className="text-[#D6CFC7] hover:text-[#FDFBF7]">About</Link></li>
            <li><Link to="/products" className="text-[#D6CFC7] hover:text-[#FDFBF7]">Products</Link></li>
            <li><Link to="/gallery" className="text-[#D6CFC7] hover:text-[#FDFBF7]">Production</Link></li>
            <li><Link to="/bill-generator" className="text-[#D6CFC7] hover:text-[#FDFBF7]">Bill Generator</Link></li>
            <li><Link to="/contact" className="text-[#D6CFC7] hover:text-[#FDFBF7]">Bulk Orders</Link></li>
          </ul>
        </div>

        <div className="md:col-span-4">
          <h4 className="text-xs uppercase tracking-[0.25em] text-[#F59E0B] mb-5">Reach the Mill</h4>
          <ul className="space-y-4 text-sm">
            <li className="flex gap-3 text-[#D6CFC7]">
              <MapPin className="w-4 h-4 text-[#F59E0B] flex-shrink-0 mt-0.5" />
              <span data-testid="footer-address">{BRAND.address}</span>
            </li>
            {BRAND.phones.map((p) => (
              <li key={p} className="flex gap-3">
                <Phone className="w-4 h-4 text-[#F59E0B] flex-shrink-0 mt-0.5" />
                <a href={`tel:${p.replace(/\s/g, "")}`} data-testid={`footer-phone-${p.replace(/\D/g, "")}`} className="text-[#D6CFC7] hover:text-[#FDFBF7]">
                  {p}
                </a>
              </li>
            ))}
            <li className="flex gap-3">
              <Mail className="w-4 h-4 text-[#F59E0B] flex-shrink-0 mt-0.5" />
              <a href={`mailto:${BRAND.email}`} data-testid="footer-email" className="text-[#D6CFC7] hover:text-[#FDFBF7] break-all">
                {BRAND.email}
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-[#322A25]">
        <div className="max-w-7xl mx-auto px-6 md:px-12 py-6 flex flex-col md:flex-row items-center justify-between gap-3 text-xs text-[#A19991]">
          <p>&copy; {new Date().getFullYear()} {BRAND.name}. All rights reserved.</p>
          <p className="font-serif italic">"Authentic taste, lovingly mass-produced."</p>
        </div>
      </div>
    </footer>
  );
};
