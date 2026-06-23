import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import { LogOut, Plus, Trash2, Pencil, Save, X, Package, ShoppingCart, Receipt, FileText } from "lucide-react";
import { toast } from "sonner";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "../components/ui/tabs";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Textarea } from "../components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { useAuth } from "../lib/auth";
import BillGenerator from "./BillGenerator";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;
const STATUSES = ["new", "confirmed", "shipped", "delivered", "cancelled"];
const STATUS_COLOR = {
  new: "#F59E0B", confirmed: "#3b82f6", shipped: "#8b5cf6", delivered: "#16a34a", cancelled: "#71717a",
};

const empty = { name: "", subtitle: "", description: "", image: "", accent: "#DC2626", retail: 0, wholesale: 0, unit: "kg", flavorNotes: [] };

export default function AdminDashboard() {
  const { admin, logout } = useAuth();
  const [tab, setTab] = useState("orders");
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [editing, setEditing] = useState(null); // product object or null
  const [form, setForm] = useState(empty);

  const refresh = async () => {
    try {
      const [p, o] = await Promise.all([axios.get(`${API}/products`), axios.get(`${API}/orders`)]);
      setProducts(p.data);
      setOrders(o.data);
    } catch (e) {
      toast.error("Failed to load data");
    }
  };
  useEffect(() => { refresh(); }, []);

  const startCreate = () => { setEditing("new"); setForm(empty); };
  const startEdit = (p) => { setEditing(p.id); setForm({ ...p, flavorNotes: p.flavorNotes || [] }); };
  const cancel = () => { setEditing(null); setForm(empty); };

  const save = async () => {
    if (!form.name || form.retail <= 0 || form.wholesale <= 0) {
      toast.error("Name and prices are required.");
      return;
    }
    const payload = {
      ...form,
      retail: Number(form.retail),
      wholesale: Number(form.wholesale),
      flavorNotes: typeof form.flavorNotes === "string" ? form.flavorNotes.split(",").map(s=>s.trim()).filter(Boolean) : form.flavorNotes,
    };
    try {
      if (editing === "new") {
        await axios.post(`${API}/products`, payload);
        toast.success("Product created");
      } else {
        await axios.put(`${API}/products/${editing}`, payload);
        toast.success("Product updated");
      }
      cancel();
      refresh();
    } catch (e) {
      toast.error(e.response?.data?.detail || "Save failed");
    }
  };

  const remove = async (id) => {
    if (!window.confirm("Delete this product?")) return;
    try {
      await axios.delete(`${API}/products/${id}`);
      toast.success("Deleted");
      refresh();
    } catch (e) {
      toast.error("Delete failed");
    }
  };

  const updateStatus = async (id, status) => {
    try {
      await axios.patch(`${API}/orders/${id}`, { status });
      toast.success(`Marked as ${status}`);
      refresh();
    } catch {
      toast.error("Status update failed");
    }
  };

  const stats = useMemo(() => ({
    orders: orders.length,
    revenue: orders.filter(o => o.status !== "cancelled").reduce((s, o) => s + (o.total || 0), 0),
    pending: orders.filter(o => o.status === "new").length,
    products: products.length,
  }), [orders, products]);

  return (
    <div className="min-h-screen pt-28 pb-24 bg-[#0A0908] grain">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-10">
          <div>
            <div className="text-xs uppercase tracking-[0.3em] text-[#F59E0B] mb-2">Admin Console</div>
            <h1 className="font-serif text-4xl md:text-5xl text-[#FDFBF7]">Welcome, <span className="italic text-[#F59E0B]">{admin?.name || "Admin"}</span></h1>
            <p className="text-[#A19991] mt-2 text-sm">{admin?.email}</p>
          </div>
          <button onClick={logout} data-testid="admin-logout" className="btn-ghost inline-flex items-center gap-2 self-start">
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
          <Stat icon={ShoppingCart} label="Orders" value={stats.orders} />
          <Stat icon={Receipt} label="Revenue" value={`₹${stats.revenue.toFixed(0)}`} accent />
          <Stat icon={FileText} label="Pending" value={stats.pending} />
          <Stat icon={Package} label="Products" value={stats.products} />
        </div>

        <Tabs value={tab} onValueChange={setTab}>
          <TabsList className="bg-[#161311] border border-[#322A25] rounded-none mb-8">
            {[
              { v: "orders", l: "Orders" },
              { v: "products", l: "Products" },
              { v: "billing", l: "Bill Generator" },
            ].map(t => (
              <TabsTrigger key={t.v} value={t.v} data-testid={`admin-tab-${t.v}`}
                className="data-[state=active]:bg-[#DC2626] data-[state=active]:text-white rounded-none px-6 uppercase text-xs tracking-[0.2em]">
                {t.l}
              </TabsTrigger>
            ))}
          </TabsList>

          {/* Orders */}
          <TabsContent value="orders">
            <div className="bg-[#161311] border border-[#322A25]">
              <div className="px-6 py-4 border-b border-[#322A25] flex items-center justify-between">
                <h2 className="font-serif text-xl text-[#FDFBF7]">Customer Orders</h2>
                <span className="text-xs text-[#A19991]">{orders.length} total</span>
              </div>
              {orders.length === 0 ? (
                <div className="p-12 text-center text-[#A19991]">No orders yet.</div>
              ) : (
                <div className="divide-y divide-[#322A25]">
                  {orders.map((o) => (
                    <div key={o.id} data-testid={`order-row-${o.id.slice(0,8)}`} className="p-6 grid grid-cols-1 md:grid-cols-12 gap-4">
                      <div className="md:col-span-4">
                        <div className="text-[10px] uppercase tracking-[0.2em] text-[#A19991]">#{o.id.slice(0,8)}</div>
                        <div className="font-serif text-lg text-[#FDFBF7] mt-1">{o.customer_name}</div>
                        {o.business && <div className="text-xs text-[#A19991]">{o.business}</div>}
                        <div className="text-xs text-[#D6CFC7] mt-2">{o.phone}{o.email && ` · ${o.email}`}</div>
                        <div className="text-xs text-[#A19991] mt-1">{o.address}{o.city && `, ${o.city}`} {o.pincode}</div>
                      </div>
                      <div className="md:col-span-5">
                        <ul className="text-sm text-[#D6CFC7] space-y-1">
                          {o.items.map((it, i) => (
                            <li key={i} className="flex justify-between gap-3 border-b border-[#322A25]/50 py-1">
                              <span>{it.name} <span className="text-[#A19991]">× {it.qty} kg</span></span>
                              <span className="font-mono text-[#FDFBF7]">₹{it.amount.toFixed(0)}</span>
                            </li>
                          ))}
                        </ul>
                        {o.notes && <p className="text-xs text-[#A19991] mt-2 italic">"{o.notes}"</p>}
                      </div>
                      <div className="md:col-span-3 flex flex-col items-start md:items-end gap-3">
                        <div className="font-serif text-2xl text-[#F59E0B]">₹{o.total.toFixed(0)}</div>
                        <Select value={o.status} onValueChange={(v) => updateStatus(o.id, v)}>
                          <SelectTrigger data-testid={`order-status-${o.id.slice(0,8)}`} className="w-40 bg-[#0A0908] border-[#322A25] rounded-none h-9 text-xs uppercase tracking-wider"
                            style={{ color: STATUS_COLOR[o.status] }}>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent className="bg-[#161311] border-[#322A25] text-[#FDFBF7]">
                            {STATUSES.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                          </SelectContent>
                        </Select>
                        <div className="text-[10px] text-[#A19991]">{new Date(o.created_at).toLocaleString("en-IN")}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </TabsContent>

          {/* Products */}
          <TabsContent value="products">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-serif text-xl text-[#FDFBF7]">Catalog Management</h2>
              {!editing && (
                <button onClick={startCreate} data-testid="product-add" className="btn-primary inline-flex items-center gap-2">
                  <Plus className="w-4 h-4" /> Add Product
                </button>
              )}
            </div>

            {editing && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                className="bg-[#161311] border border-[#F59E0B]/30 p-6 mb-6 gold-glow">
                <h3 className="font-serif text-lg text-[#FDFBF7] mb-5">{editing === "new" ? "New Product" : "Edit Product"}</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField label="Name" v={form.name} on={(v) => setForm({...form, name: v})} testid="pf-name" />
                  <FormField label="Subtitle" v={form.subtitle} on={(v) => setForm({...form, subtitle: v})} testid="pf-subtitle" />
                  <FormField label="Image URL" v={form.image} on={(v) => setForm({...form, image: v})} testid="pf-image" />
                  <FormField label="Accent (hex)" v={form.accent} on={(v) => setForm({...form, accent: v})} testid="pf-accent" />
                  <FormField label="Retail (₹/kg)" type="number" v={form.retail} on={(v) => setForm({...form, retail: v})} testid="pf-retail" />
                  <FormField label="Wholesale (₹/kg)" type="number" v={form.wholesale} on={(v) => setForm({...form, wholesale: v})} testid="pf-wholesale" />
                  <FormField label="Flavor Notes (comma-separated)" v={Array.isArray(form.flavorNotes) ? form.flavorNotes.join(", ") : form.flavorNotes}
                    on={(v) => setForm({...form, flavorNotes: v})} testid="pf-flavor" />
                  <div className="md:col-span-2">
                    <Label className="text-[10px] uppercase tracking-[0.2em] text-[#A19991] mb-2 block">Description</Label>
                    <Textarea data-testid="pf-description" rows={3} value={form.description} onChange={(e) => setForm({...form, description: e.target.value})}
                      className="bg-[#0A0908] border-[#322A25] text-[#FDFBF7] rounded-none resize-none" />
                  </div>
                </div>
                <div className="mt-6 flex gap-3">
                  <button onClick={save} data-testid="product-save" className="btn-primary inline-flex items-center gap-2">
                    <Save className="w-4 h-4" /> Save
                  </button>
                  <button onClick={cancel} data-testid="product-cancel" className="btn-ghost inline-flex items-center gap-2">
                    <X className="w-4 h-4" /> Cancel
                  </button>
                </div>
              </motion.div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {products.map((p) => (
                <div key={p.id} data-testid={`admin-product-${p.id}`} className="bg-[#161311] border border-[#322A25] p-5 flex gap-4">
                  <div className="w-20 h-20 bg-[#0A0908] flex-shrink-0 grid place-items-center overflow-hidden">
                    {p.image ? <img src={p.image} alt={p.name} className="w-full h-full object-contain p-1" /> : <Package className="w-6 h-6 text-[#A19991]" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-serif text-lg text-[#FDFBF7] truncate">{p.name}</h4>
                    <p className="text-[10px] uppercase tracking-[0.2em] text-[#F59E0B]">{p.subtitle}</p>
                    <div className="text-xs text-[#D6CFC7] mt-2">
                      <span>R: ₹{p.retail}</span>
                      <span className="mx-2 text-[#322A25]">|</span>
                      <span className="text-[#F59E0B]">W: ₹{p.wholesale}</span>
                    </div>
                    <div className="mt-3 flex gap-2">
                      <button onClick={() => startEdit(p)} data-testid={`product-edit-${p.id}`} className="text-xs uppercase tracking-wider text-[#D6CFC7] hover:text-[#F59E0B] inline-flex items-center gap-1">
                        <Pencil className="w-3 h-3" /> Edit
                      </button>
                      <button onClick={() => remove(p.id)} data-testid={`product-delete-${p.id}`} className="text-xs uppercase tracking-wider text-[#A19991] hover:text-[#DC2626] inline-flex items-center gap-1">
                        <Trash2 className="w-3 h-3" /> Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </TabsContent>

          {/* Billing - reuse existing Bill Generator */}
          <TabsContent value="billing">
            <div className="bg-[#161311] border border-[#322A25] -mt-2">
              <BillGenerator embedded />
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

const Stat = ({ icon: Icon, label, value, accent }) => (
  <div className="bg-[#161311] border border-[#322A25] p-5">
    <Icon className={`w-5 h-5 mb-3 ${accent ? "text-[#F59E0B]" : "text-[#A19991]"}`} />
    <div className="text-[10px] uppercase tracking-[0.25em] text-[#A19991]">{label}</div>
    <div className={`font-serif text-2xl mt-1 ${accent ? "text-[#F59E0B]" : "text-[#FDFBF7]"}`}>{value}</div>
  </div>
);

const FormField = ({ label, v, on, type = "text", testid }) => (
  <div>
    <Label className="text-[10px] uppercase tracking-[0.2em] text-[#A19991] mb-2 block">{label}</Label>
    <Input data-testid={testid} type={type} value={v} onChange={(e) => on(e.target.value)}
      className="bg-[#0A0908] border-[#322A25] text-[#FDFBF7] h-12 rounded-none focus:ring-[#DC2626] focus:border-[#DC2626]" />
  </div>
);
