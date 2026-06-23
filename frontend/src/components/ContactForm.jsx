import { useState } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import { Phone, Mail, MapPin, Send, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import { Label } from "./ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { BRAND, PRODUCTS } from "../lib/data";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export const ContactForm = () => {
  const [form, setForm] = useState({
    name: "",
    business: "",
    phone: "",
    email: "",
    product: "",
    quantity: "",
    message: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const onChange = (k, v) => setForm({ ...form, [k]: v });

  const submit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.phone) {
      toast.error("Name and phone are required.");
      return;
    }
    setSubmitting(true);
    try {
      await axios.post(`${API}/inquiries`, form);
      setDone(true);
      toast.success("Inquiry received. Our team will reach out shortly.");
      setForm({ name: "", business: "", phone: "", email: "", product: "", quantity: "", message: "" });
    } catch (err) {
      console.error(err);
      toast.error("Something went wrong. Please try calling us directly.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="contact" data-testid="contact-section" className="relative py-24 md:py-32 bg-[#0A0908]">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16">
          <div className="lg:col-span-5">
            <div className="flex items-center gap-3 mb-5">
              <div className="spice-divider" />
              <span className="text-xs uppercase tracking-[0.3em] text-[#F59E0B]">Bulk Orders & Inquiries</span>
            </div>
            <h2 className="font-serif text-4xl md:text-5xl lg:text-6xl text-[#FDFBF7] leading-tight text-balance">
              Stock the <span className="italic text-[#F59E0B]">classic.</span>
            </h2>
            <p className="mt-6 text-[#D6CFC7] leading-relaxed max-w-md">
              Distributors, retailers and HoReCa partners — share your requirement and our
              wholesale desk will respond within 24 hours.
            </p>

            <div className="mt-10 space-y-5">
              <a href={`tel:${BRAND.phones[0].replace(/\s/g, "")}`} data-testid="contact-phone-1" className="flex items-center gap-4 text-[#D6CFC7] hover:text-[#FDFBF7] group">
                <div className="w-11 h-11 rounded-full border border-[#322A25] grid place-items-center group-hover:border-[#F59E0B]">
                  <Phone className="w-4 h-4 text-[#F59E0B]" />
                </div>
                <div>
                  <div className="text-[10px] uppercase tracking-[0.25em] text-[#A19991]">Wholesale Desk</div>
                  <div className="font-serif text-lg">{BRAND.phones[0]}</div>
                </div>
              </a>
              <a href={`tel:${BRAND.phones[1].replace(/\s/g, "")}`} data-testid="contact-phone-2" className="flex items-center gap-4 text-[#D6CFC7] hover:text-[#FDFBF7] group">
                <div className="w-11 h-11 rounded-full border border-[#322A25] grid place-items-center group-hover:border-[#F59E0B]">
                  <Phone className="w-4 h-4 text-[#F59E0B]" />
                </div>
                <div>
                  <div className="text-[10px] uppercase tracking-[0.25em] text-[#A19991]">Retail / General</div>
                  <div className="font-serif text-lg">{BRAND.phones[1]}</div>
                </div>
              </a>
              <a href={`mailto:${BRAND.email}`} data-testid="contact-email-link" className="flex items-center gap-4 text-[#D6CFC7] hover:text-[#FDFBF7] group">
                <div className="w-11 h-11 rounded-full border border-[#322A25] grid place-items-center group-hover:border-[#F59E0B]">
                  <Mail className="w-4 h-4 text-[#F59E0B]" />
                </div>
                <div>
                  <div className="text-[10px] uppercase tracking-[0.25em] text-[#A19991]">Email</div>
                  <div className="font-serif text-lg break-all">{BRAND.email}</div>
                </div>
              </a>
              <div className="flex items-start gap-4 text-[#D6CFC7]">
                <div className="w-11 h-11 rounded-full border border-[#322A25] grid place-items-center">
                  <MapPin className="w-4 h-4 text-[#F59E0B]" />
                </div>
                <div>
                  <div className="text-[10px] uppercase tracking-[0.25em] text-[#A19991]">Production Unit</div>
                  <div className="font-serif text-lg leading-snug max-w-xs">{BRAND.address}</div>
                </div>
              </div>
            </div>
          </div>

          <motion.form
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            onSubmit={submit}
            data-testid="contact-form"
            className="lg:col-span-7 bg-[#161311] border border-[#322A25] p-6 md:p-10 relative overflow-hidden"
          >
            {done && (
              <div className="absolute inset-0 bg-[#0A0908]/95 backdrop-blur grid place-items-center z-10 p-6">
                <div className="text-center max-w-sm">
                  <CheckCircle2 className="w-14 h-14 text-[#F59E0B] mx-auto mb-5" />
                  <h3 className="font-serif text-2xl text-[#FDFBF7] mb-3">Inquiry received</h3>
                  <p className="text-[#A19991] text-sm leading-relaxed">
                    Thank you for reaching out. The Balaji wholesale desk will revert within
                    24 working hours on the contact you've shared.
                  </p>
                  <button
                    type="button"
                    onClick={() => setDone(false)}
                    data-testid="contact-new-inquiry"
                    className="mt-6 btn-ghost"
                  >
                    Send another
                  </button>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <Label className="text-xs uppercase tracking-[0.2em] text-[#A19991] mb-2 block">Your Name *</Label>
                <Input data-testid="contact-name" value={form.name} onChange={(e) => onChange("name", e.target.value)}
                  className="bg-[#0A0908] border-[#322A25] text-[#FDFBF7] h-12 rounded-none focus:ring-[#DC2626] focus:border-[#DC2626]" />
              </div>
              <div>
                <Label className="text-xs uppercase tracking-[0.2em] text-[#A19991] mb-2 block">Business Name</Label>
                <Input data-testid="contact-business" value={form.business} onChange={(e) => onChange("business", e.target.value)}
                  className="bg-[#0A0908] border-[#322A25] text-[#FDFBF7] h-12 rounded-none focus:ring-[#DC2626] focus:border-[#DC2626]" />
              </div>
              <div>
                <Label className="text-xs uppercase tracking-[0.2em] text-[#A19991] mb-2 block">Phone *</Label>
                <Input data-testid="contact-phone" value={form.phone} onChange={(e) => onChange("phone", e.target.value)}
                  className="bg-[#0A0908] border-[#322A25] text-[#FDFBF7] h-12 rounded-none focus:ring-[#DC2626] focus:border-[#DC2626]" />
              </div>
              <div>
                <Label className="text-xs uppercase tracking-[0.2em] text-[#A19991] mb-2 block">Email</Label>
                <Input data-testid="contact-email" type="email" value={form.email} onChange={(e) => onChange("email", e.target.value)}
                  className="bg-[#0A0908] border-[#322A25] text-[#FDFBF7] h-12 rounded-none focus:ring-[#DC2626] focus:border-[#DC2626]" />
              </div>
              <div>
                <Label className="text-xs uppercase tracking-[0.2em] text-[#A19991] mb-2 block">Interested Product</Label>
                <Select value={form.product} onValueChange={(v) => onChange("product", v)}>
                  <SelectTrigger data-testid="contact-product" className="bg-[#0A0908] border-[#322A25] text-[#FDFBF7] h-12 rounded-none">
                    <SelectValue placeholder="Select a product" />
                  </SelectTrigger>
                  <SelectContent className="bg-[#161311] border-[#322A25] text-[#FDFBF7]">
                    {PRODUCTS.map((p) => (
                      <SelectItem key={p.id} value={p.name}>{p.name}</SelectItem>
                    ))}
                    <SelectItem value="Multiple / Mixed">Multiple / Mixed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-xs uppercase tracking-[0.2em] text-[#A19991] mb-2 block">Quantity (kg / packets)</Label>
                <Input data-testid="contact-quantity" value={form.quantity} onChange={(e) => onChange("quantity", e.target.value)}
                  placeholder="e.g. 50 kg, 200 packets"
                  className="bg-[#0A0908] border-[#322A25] text-[#FDFBF7] h-12 rounded-none focus:ring-[#DC2626] focus:border-[#DC2626]" />
              </div>
              <div className="md:col-span-2">
                <Label className="text-xs uppercase tracking-[0.2em] text-[#A19991] mb-2 block">Message</Label>
                <Textarea data-testid="contact-message" value={form.message} onChange={(e) => onChange("message", e.target.value)} rows={4}
                  className="bg-[#0A0908] border-[#322A25] text-[#FDFBF7] rounded-none focus:ring-[#DC2626] focus:border-[#DC2626] resize-none" />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              data-testid="contact-submit"
              className="btn-primary mt-8 inline-flex items-center gap-2 disabled:opacity-60"
            >
              <Send className="w-4 h-4" />
              {submitting ? "Sending..." : "Send Bulk Inquiry"}
            </button>
            <p className="mt-4 text-[11px] text-[#A19991]">
              By submitting, you agree to be contacted via the details provided. We never share
              your information with third parties.
            </p>
          </motion.form>
        </div>
      </div>
    </section>
  );
};
