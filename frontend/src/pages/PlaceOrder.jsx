import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import { Plus, Minus, Trash2, ShoppingBag, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Textarea } from "../components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { BRAND } from "../lib/data";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const newLine = () => ({ id: crypto.randomUUID(), product_id: "", qty: 1 });

export default function PlaceOrder() {
  const [products, setProducts] = useState([]);
  const [lines, setLines] = useState([newLine()]);
  const [info, setInfo] = useState({ customer_name: "", business: "", phone: "", email: "", address: "", city: "", pincode: "", notes: "" });
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(null);

  useEffect(() => {
    axios.get(`${API}/products`).then(r => setProducts(r.data)).catch(() => toast.error("Could not load products"));
  }, []);

  const computed = useMemo(() => {
    const items = lines.map(l => {
      const p = products.find(x => x.id === l.product_id);
      const rate = p?.retail || 0;
      const qty = Number(l.qty) || 0;
      return { product_id: l.product_id, name: p?.name || "", rate, qty, amount: rate * qty };
    });
    const total = items.reduce((s, i) => s + i.amount, 0);
    return { items, total };
  }, [lines, products]);

  const addLine = () => setLines([...lines, newLine()]);
  const removeLine = (id) => setLines(lines.length === 1 ? lines : lines.filter(l => l.id !== id));
  const update = (id, k, v) => setLines(lines.map(l => l.id === id ? { ...l, [k]: v } : l));

  const submit = async (e) => {
    e.preventDefault();
    const validItems = computed.items.filter(i => i.product_id && i.qty > 0);
    if (validItems.length === 0) { toast.error("Add at least one product."); return; }
    if (!info.customer_name || !info.phone || !info.address) { toast.error("Name, phone & delivery address required."); return; }
    setBusy(true);
    try {
      const { data } = await axios.post(`${API}/orders`, { ...info, items: validItems });
      setDone(data);
      toast.success("Order placed! We'll call you shortly.");
    } catch (err) {
      toast.error(err.response?.data?.detail || "Failed to place order");
    } finally {
      setBusy(false);
    }
  };

  if (done) {
    return (
      <div className="min-h-screen pt-32 pb-24 bg-[#0A0908] grain grid place-items-center px-6">
        <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
          className="max-w-lg w-full bg-[#161311] border border-[#F59E0B]/40 p-10 text-center gold-glow">
          <CheckCircle2 className="w-16 h-16 text-[#F59E0B] mx-auto mb-6" />
          <h2 className="font-serif text-3xl text-[#FDFBF7] mb-3">Order Confirmed</h2>
          <p className="text-[#A19991]">Order ID</p>
          <p className="font-mono text-lg text-[#F59E0B] mb-5">#{done.id.slice(0,8).toUpperCase()}</p>
          <p className="text-sm text-[#D6CFC7] leading-relaxed">
            Thank you, <b>{done.customer_name}</b>. Our team will call <b>{done.phone}</b> within 24 hours
            to confirm dispatch. Total: <b className="text-[#F59E0B]">₹{done.total.toFixed(2)}</b>
          </p>
          <button onClick={() => { setDone(null); setLines([newLine()]); setInfo({ customer_name: "", business: "", phone: "", email: "", address: "", city: "", pincode: "", notes: "" }); }}
            data-testid="order-new" className="btn-ghost mt-8">Place Another Order</button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-28 pb-24 bg-[#0A0908] grain">
      <div className="max-w-6xl mx-auto px-6 md:px-12">
        <div className="mb-10">
          <div className="flex items-center gap-3 mb-5">
            <div className="spice-divider" />
            <span className="text-xs uppercase tracking-[0.3em] text-[#F59E0B]">Place Your Order</span>
          </div>
          <h1 className="font-serif text-4xl md:text-5xl lg:text-6xl text-[#FDFBF7] leading-tight">
            Crunch, <span className="italic text-[#F59E0B]">delivered.</span>
          </h1>
          <p className="mt-4 text-[#A19991] max-w-2xl">
            Pick your packs, share where to deliver, and our wholesale desk will confirm by phone.
            FSSAI-certified packs from Raniganj, straight to your door.
          </p>
        </div>

        <form onSubmit={submit} data-testid="order-form" className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 space-y-6">
            {/* Items */}
            <div className="bg-[#161311] border border-[#322A25] p-6 md:p-8">
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-3">
                  <ShoppingBag className="w-5 h-5 text-[#F59E0B]" />
                  <h2 className="font-serif text-xl text-[#FDFBF7]">Your Cart</h2>
                </div>
                <button type="button" onClick={addLine} data-testid="order-add-line" className="text-xs uppercase tracking-[0.2em] text-[#F59E0B] hover:text-[#FDFBF7] inline-flex items-center gap-2">
                  <Plus className="w-3.5 h-3.5" /> Add Item
                </button>
              </div>
              <div className="space-y-3">
                {lines.map((l, idx) => {
                  const p = products.find(x => x.id === l.product_id);
                  const rate = p?.retail || 0;
                  const amt = rate * (Number(l.qty) || 0);
                  return (
                    <div key={l.id} className="grid grid-cols-12 gap-3 items-end">
                      <div className="col-span-12 md:col-span-7">
                        <Label className="text-[10px] uppercase tracking-[0.2em] text-[#A19991] mb-2 block">Product</Label>
                        <Select value={l.product_id} onValueChange={(v) => update(l.id, "product_id", v)}>
                          <SelectTrigger data-testid={`order-product-${idx}`} className="bg-[#0A0908] border-[#322A25] text-[#FDFBF7] h-12 rounded-none">
                            <SelectValue placeholder="Choose a product" />
                          </SelectTrigger>
                          <SelectContent className="bg-[#161311] border-[#322A25] text-[#FDFBF7]">
                            {products.map(pr => (
                              <SelectItem key={pr.id} value={pr.id}>{pr.name} — ₹{pr.retail}/kg</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="col-span-5 md:col-span-2">
                        <Label className="text-[10px] uppercase tracking-[0.2em] text-[#A19991] mb-2 block">Qty (kg)</Label>
                        <Input data-testid={`order-qty-${idx}`} type="number" min="0.5" step="0.5" value={l.qty} onChange={(e) => update(l.id, "qty", e.target.value)}
                          className="bg-[#0A0908] border-[#322A25] text-[#FDFBF7] h-12 rounded-none" />
                      </div>
                      <div className="col-span-4 md:col-span-2">
                        <Label className="text-[10px] uppercase tracking-[0.2em] text-[#F59E0B] mb-2 block">Amount</Label>
                        <div className="h-12 px-3 bg-[#0A0908] border border-[#F59E0B]/30 flex items-center text-[#F59E0B] font-mono">₹{amt.toFixed(0)}</div>
                      </div>
                      <div className="col-span-3 md:col-span-1">
                        <button type="button" onClick={() => removeLine(l.id)} data-testid={`order-remove-${idx}`}
                          className="h-12 w-full grid place-items-center border border-[#322A25] text-[#A19991] hover:border-[#DC2626] hover:text-[#DC2626]">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Customer info */}
            <div className="bg-[#161311] border border-[#322A25] p-6 md:p-8">
              <h2 className="font-serif text-xl text-[#FDFBF7] mb-5">Delivery Details</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Field label="Full Name *" v={info.customer_name} on={(v) => setInfo({...info, customer_name: v})} testid="order-name" />
                <Field label="Business / Shop" v={info.business} on={(v) => setInfo({...info, business: v})} testid="order-business" />
                <Field label="Phone *" v={info.phone} on={(v) => setInfo({...info, phone: v})} testid="order-phone" />
                <Field label="Email" type="email" v={info.email} on={(v) => setInfo({...info, email: v})} testid="order-email" />
                <div className="md:col-span-2">
                  <Label className="text-[10px] uppercase tracking-[0.2em] text-[#A19991] mb-2 block">Delivery Address *</Label>
                  <Textarea data-testid="order-address" rows={2} value={info.address} onChange={(e) => setInfo({...info, address: e.target.value})}
                    className="bg-[#0A0908] border-[#322A25] text-[#FDFBF7] rounded-none resize-none" />
                </div>
                <Field label="City" v={info.city} on={(v) => setInfo({...info, city: v})} testid="order-city" />
                <Field label="Pincode" v={info.pincode} on={(v) => setInfo({...info, pincode: v})} testid="order-pincode" />
                <div className="md:col-span-2">
                  <Label className="text-[10px] uppercase tracking-[0.2em] text-[#A19991] mb-2 block">Order Notes</Label>
                  <Textarea data-testid="order-notes" rows={2} value={info.notes} onChange={(e) => setInfo({...info, notes: e.target.value})}
                    className="bg-[#0A0908] border-[#322A25] text-[#FDFBF7] rounded-none resize-none" />
                </div>
              </div>
            </div>
          </div>

          {/* Summary sidebar */}
          <aside className="lg:col-span-4 lg:sticky lg:top-28 self-start">
            <div className="bg-gradient-to-br from-[#161311] to-[#0A0908] border border-[#F59E0B]/30 p-6 md:p-8 gold-glow">
              <div className="text-[10px] uppercase tracking-[0.3em] text-[#F59E0B] mb-2">Order Summary</div>
              <div className="text-xs text-[#A19991]">Retail rates · GST included on invoice</div>
              <div className="mt-5 space-y-2">
                {computed.items.filter(i => i.name).map((i, idx) => (
                  <div key={idx} className="flex justify-between text-sm border-b border-[#322A25] py-2">
                    <span className="text-[#D6CFC7]">{i.name} <span className="text-[#A19991]">× {i.qty}</span></span>
                    <span className="font-mono text-[#FDFBF7]">₹{i.amount.toFixed(0)}</span>
                  </div>
                ))}
                {computed.items.filter(i => i.name).length === 0 && (
                  <div className="text-sm text-[#A19991] py-4 text-center">No items yet</div>
                )}
              </div>
              <div className="mt-5 pt-5 border-t border-[#322A25] flex items-end justify-between">
                <span className="text-xs uppercase tracking-[0.25em] text-[#A19991]">Estimated Total</span>
                <span data-testid="order-total" className="font-serif text-3xl text-[#DC2626]">₹{computed.total.toFixed(0)}</span>
              </div>
              <button type="submit" disabled={busy} data-testid="order-submit"
                className="btn-primary mt-7 w-full inline-flex items-center justify-center gap-2 disabled:opacity-60">
                {busy ? "Placing…" : "Place Order"}
              </button>
              <p className="mt-4 text-[11px] text-[#A19991] leading-relaxed">
                We'll call <b className="text-[#D6CFC7]">{info.phone || BRAND.phones[0]}</b> to
                confirm dispatch. Cash / UPI on delivery available across West Bengal.
              </p>
            </div>
          </aside>
        </form>
      </div>
    </div>
  );
}

const Field = ({ label, v, on, type = "text", testid }) => (
  <div>
    <Label className="text-[10px] uppercase tracking-[0.2em] text-[#A19991] mb-2 block">{label}</Label>
    <Input data-testid={testid} type={type} value={v} onChange={(e) => on(e.target.value)}
      className="bg-[#0A0908] border-[#322A25] text-[#FDFBF7] h-12 rounded-none focus:ring-[#DC2626] focus:border-[#DC2626]" />
  </div>
);
