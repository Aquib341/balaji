import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { Menu, X, Phone, ShieldCheck, LogOut } from "lucide-react";
import { BRAND } from "../lib/data";
import { useAuth } from "../lib/auth";

const publicLinks = [
  { to: "/", label: "Home" },
  { to: "/about", label: "About" },
  { to: "/products", label: "Products" },
  { to: "/gallery", label: "Production" },
  { to: "/order", label: "Place Order" },
  { to: "/contact", label: "Contact" },
];

export const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const { admin, logout } = useAuth();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => { setOpen(false); }, [location.pathname]);

  const links = admin
    ? [...publicLinks, { to: "/admin", label: "Admin" }]
    : publicLinks;

  return (
    <header data-testid="site-navbar"
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled ? "backdrop-blur-xl bg-[#0A0908]/85 border-b border-[#322A25]" : "bg-transparent"
      }`}>
      <div className="max-w-7xl mx-auto px-6 md:px-10 h-20 flex items-center justify-between">
        <Link to="/" data-testid="brand-link" className="flex items-center gap-3">
          <div className="relative w-11 h-11 rounded-full bg-gradient-to-br from-[#DC2626] to-[#7F1D1D] grid place-items-center border border-[#F59E0B]/40 shadow-[0_0_20px_rgba(220,38,38,0.3)]">
            <span className="font-serif font-bold text-white text-lg leading-none">B</span>
            <span className="absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full bg-[#F59E0B] border-2 border-[#0A0908]" />
          </div>
          <div className="hidden sm:flex flex-col leading-tight">
            <span className="font-serif text-[#FDFBF7] text-base tracking-wide">{BRAND.shortName}</span>
            <span className="text-[10px] uppercase tracking-[0.25em] text-[#F59E0B]">Since 1999</span>
          </div>
        </Link>

        <nav className="hidden lg:flex items-center gap-1">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to}
              data-testid={`nav-${l.label.toLowerCase().replace(/\s+/g, "-")}`}
              className={({ isActive }) =>
                `px-4 py-2 text-sm font-medium tracking-wide transition-colors relative ${
                  isActive ? "text-[#F59E0B]" : "text-[#D6CFC7] hover:text-[#FDFBF7]"
                }`
              }>
              {({ isActive }) => (
                <>
                  {l.label}
                  {isActive && <span className="absolute left-4 right-4 -bottom-1 h-px bg-[#F59E0B]" />}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          {admin ? (
            <button onClick={logout} data-testid="navbar-logout"
              className="hidden md:inline-flex items-center gap-2 px-4 py-2 border border-[#322A25] text-xs uppercase tracking-[0.2em] text-[#D6CFC7] hover:text-[#F59E0B] hover:border-[#F59E0B]/40">
              <LogOut className="w-3.5 h-3.5" /> Logout
            </button>
          ) : (
            <Link to="/login" data-testid="navbar-admin-login"
              className="hidden md:inline-flex items-center gap-2 px-4 py-2 border border-[#322A25] text-xs uppercase tracking-[0.2em] text-[#F59E0B] hover:text-[#FDFBF7] hover:border-[#F59E0B]/40">
              <ShieldCheck className="w-3.5 h-3.5" /> Admin
            </Link>
          )}
          <a href={`tel:${BRAND.phones[0].replace(/\s/g, "")}`}
            data-testid="navbar-call-button"
            className="hidden xl:inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[#F59E0B] hover:text-[#FDFBF7]">
            <Phone className="w-3.5 h-3.5" />{BRAND.phones[0]}
          </a>
          <button onClick={() => setOpen(!open)} data-testid="navbar-menu-toggle" className="lg:hidden text-[#FDFBF7] p-2" aria-label="Toggle menu">
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {open && (
        <div className="lg:hidden bg-[#0A0908]/95 backdrop-blur-xl border-t border-[#322A25]">
          <div className="px-6 py-6 flex flex-col gap-1">
            {links.map((l) => (
              <NavLink key={l.to} to={l.to} data-testid={`mnav-${l.label.toLowerCase().replace(/\s+/g, "-")}`}
                className={({ isActive }) => `py-3 text-base border-b border-[#322A25] ${isActive ? "text-[#F59E0B]" : "text-[#D6CFC7]"}`}>
                {l.label}
              </NavLink>
            ))}
            {admin ? (
              <button onClick={logout} data-testid="mnav-logout" className="py-3 text-base text-left border-b border-[#322A25] text-[#F59E0B]">
                Logout
              </button>
            ) : (
              <NavLink to="/login" data-testid="mnav-admin-login" className="py-3 text-base border-b border-[#322A25] text-[#F59E0B]">
                Admin Login
              </NavLink>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
