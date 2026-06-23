import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Plus, Trash2, FileDown, Receipt, Layers } from "lucide-react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { toast } from "sonner";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "../components/ui/tabs";
import { BRAND, PRODUCTS, calcDiscountTier, GST_PERCENT, DISCOUNT_TIERS } from "../lib/data";

const newLine = () => ({
  id: crypto.randomUUID(),
  productId: "",
  qty: 1,
});

export default function BillGenerator({ embedded = false }) {
  const [mode, setMode] = useState("wholesale"); // 'wholesale' | 'retail'
  const [client, setClient] = useState({ name: "", business: "", phone: "", invoiceNo: `BFP-${Date.now().toString().slice(-6)}` });
  const [lines, setLines] = useState([newLine()]);

  const computed = useMemo(() => {
    const items = lines.map((l) => {
      const p = PRODUCTS.find((x) => x.id === l.productId);
      const rate = p ? (mode === "wholesale" ? p.wholesale : p.retail) : 0;
      const qty = Number(l.qty) || 0;
      const amount = rate * qty;
      return { ...l, name: p?.name || "", rate, qty, amount, unit: p?.unit || "kg" };
    });
    const subtotal = items.reduce((s, i) => s + i.amount, 0);
    const totalKg = items.reduce((s, i) => s + i.qty, 0);
    const tier = mode === "wholesale" ? calcDiscountTier(totalKg) : DISCOUNT_TIERS[0];
    const discount = (subtotal * tier.percent) / 100;
    const taxable = subtotal - discount;
    const gst = (taxable * GST_PERCENT) / 100;
    const grand = taxable + gst;
    return { items, subtotal, totalKg, tier, discount, taxable, gst, grand };
  }, [lines, mode]);

  const updateLine = (id, k, v) => setLines(lines.map((l) => (l.id === id ? { ...l, [k]: v } : l)));
  const removeLine = (id) => setLines(lines.length === 1 ? lines : lines.filter((l) => l.id !== id));
  const addLine = () => setLines([...lines, newLine()]);

  const downloadPdf = () => {
    if (computed.items.every((i) => !i.name || !i.qty)) {
      toast.error("Add at least one item with quantity.");
      return;
    }
    const doc = new jsPDF({ unit: "pt", format: "a4" });
    const W = doc.internal.pageSize.getWidth();

    // Header band
    doc.setFillColor(220, 38, 38);
    doc.rect(0, 0, W, 80, "F");
    doc.setTextColor(253, 251, 247);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(22);
    doc.text(BRAND.name, 40, 38);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.text(BRAND.type, 40, 56);
    doc.text(`Estd. ${BRAND.established}`, 40, 70);

    // Right side - invoice meta
    doc.setFontSize(10);
    doc.text("TAX INVOICE", W - 40, 38, { align: "right" });
    doc.setFontSize(9);
    doc.text(`Invoice #: ${client.invoiceNo}`, W - 40, 54, { align: "right" });
    doc.text(`Date: ${new Date().toLocaleDateString("en-IN")}`, W - 40, 68, { align: "right" });

    // Address & FSSAI band
    doc.setFillColor(245, 158, 11);
    doc.rect(0, 80, W, 24, "F");
    doc.setTextColor(10, 9, 8);
    doc.setFontSize(9);
    doc.text(BRAND.address, 40, 96);
    doc.text(`FSSAI: ${BRAND.fssai}  |  ${BRAND.phones.join(" / ")}  |  ${BRAND.email}`, W - 40, 96, { align: "right" });

    // Bill to
    doc.setTextColor(60, 60, 60);
    doc.setFontSize(9);
    doc.text("BILL TO", 40, 138);
    doc.setTextColor(20, 20, 20);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.text(client.name || "—", 40, 154);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    if (client.business) doc.text(client.business, 40, 168);
    if (client.phone) doc.text(`Phone: ${client.phone}`, 40, 182);

    doc.setTextColor(60, 60, 60);
    doc.text("PRICING MODE", W - 40, 138, { align: "right" });
    doc.setTextColor(20, 20, 20);
    doc.setFont("helvetica", "bold");
    doc.text(mode === "wholesale" ? "Wholesale" : "Retail", W - 40, 154, { align: "right" });
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.text(`Tier: ${computed.tier.label}`, W - 40, 168, { align: "right" });

    // Table
    autoTable(doc, {
      startY: 210,
      head: [["#", "Product", "Qty", "Unit", "Rate (₹)", "Amount (₹)"]],
      body: computed.items
        .filter((i) => i.name && i.qty > 0)
        .map((i, idx) => [idx + 1, i.name, i.qty, i.unit, i.rate.toFixed(2), i.amount.toFixed(2)]),
      headStyles: { fillColor: [22, 19, 17], textColor: [245, 158, 11], fontStyle: "bold" },
      bodyStyles: { textColor: [30, 30, 30] },
      alternateRowStyles: { fillColor: [250, 248, 244] },
      margin: { left: 40, right: 40 },
      styles: { fontSize: 10, cellPadding: 8 },
    });

    let y = doc.lastAutoTable.finalY + 20;
    const labelX = W - 220;
    const valueX = W - 40;
    const row = (label, value, opts = {}) => {
      doc.setFont("helvetica", opts.bold ? "bold" : "normal");
      doc.setFontSize(opts.bold ? 12 : 10);
      doc.setTextColor(...(opts.color || [40, 40, 40]));
      doc.text(label, labelX, y);
      doc.text(value, valueX, y, { align: "right" });
      y += opts.bold ? 22 : 18;
    };
    row("Subtotal", `₹ ${computed.subtotal.toFixed(2)}`);
    if (computed.discount > 0) row(`Discount (${computed.tier.label} ${computed.tier.percent}%)`, `- ₹ ${computed.discount.toFixed(2)}`);
    row(`GST @ ${GST_PERCENT}%`, `+ ₹ ${computed.gst.toFixed(2)}`);
    doc.setDrawColor(220, 38, 38);
    doc.line(labelX, y - 10, valueX, y - 10);
    row("GRAND TOTAL", `₹ ${computed.grand.toFixed(2)}`, { bold: true, color: [220, 38, 38] });

    // Footer
    const fy = doc.internal.pageSize.getHeight() - 60;
    doc.setDrawColor(220, 38, 38);
    doc.line(40, fy, W - 40, fy);
    doc.setFontSize(8);
    doc.setTextColor(100, 100, 100);
    doc.text("This is a computer-generated invoice from Balaji Food Products. Goods once sold will not be taken back.", 40, fy + 18);
    doc.text(`Authorised Signatory — ${BRAND.name}`, W - 40, fy + 18, { align: "right" });

    doc.save(`Invoice-${client.invoiceNo}.pdf`);
    toast.success("Invoice downloaded");
  };

  return (
    <div className={embedded ? "p-6 md:p-8" : "min-h-screen pt-28 pb-24 bg-[#0A0908] grain"}>
      <div className={embedded ? "" : "max-w-7xl mx-auto px-6 md:px-12"}>
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-10">
          <div>
            <div className="flex items-center gap-3 mb-5">
              <div className="spice-divider" />
              <span className="text-xs uppercase tracking-[0.3em] text-[#F59E0B]">Bill Generator</span>
            </div>
            <h1 className="font-serif text-4xl md:text-5xl lg:text-6xl text-[#FDFBF7] leading-tight">
              The Wholesale <span className="italic text-[#F59E0B]">Control Room.</span>
            </h1>
            <p className="mt-4 text-[#A19991] max-w-xl">
              Build distributor-ready invoices in seconds. Tier-based discounts, GST and a
              branded PDF — all stamped with FSSAI {BRAND.fssai}.
            </p>
          </div>
          <Tabs value={mode} onValueChange={setMode}>
            <TabsList data-testid="mode-tabs" className="bg-[#161311] border border-[#322A25] rounded-none">
              <TabsTrigger value="wholesale" data-testid="mode-wholesale" className="data-[state=active]:bg-[#DC2626] data-[state=active]:text-white rounded-none px-6 uppercase text-xs tracking-[0.2em]">
                Wholesale
              </TabsTrigger>
              <TabsTrigger value="retail" data-testid="mode-retail" className="data-[state=active]:bg-[#F59E0B] data-[state=active]:text-[#0A0908] rounded-none px-6 uppercase text-xs tracking-[0.2em]">
                Retail
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Form column */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-8 space-y-6"
          >
            {/* Client card */}
            <div className="bg-[#161311] border border-[#322A25] p-6 md:p-8">
              <div className="flex items-center gap-3 mb-5">
                <Receipt className="w-5 h-5 text-[#F59E0B]" />
                <h2 className="font-serif text-xl text-[#FDFBF7]">Bill To</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Field label="Customer Name" testid="bill-client-name" value={client.name} onChange={(v) => setClient({ ...client, name: v })} />
                <Field label="Business / Shop" testid="bill-client-business" value={client.business} onChange={(v) => setClient({ ...client, business: v })} />
                <Field label="Phone" testid="bill-client-phone" value={client.phone} onChange={(v) => setClient({ ...client, phone: v })} />
                <Field label="Invoice Number" testid="bill-invoice-no" value={client.invoiceNo} onChange={(v) => setClient({ ...client, invoiceNo: v })} />
              </div>
            </div>

            {/* Items card */}
            <div className="bg-[#161311] border border-[#322A25] p-6 md:p-8">
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-3">
                  <Layers className="w-5 h-5 text-[#F59E0B]" />
                  <h2 className="font-serif text-xl text-[#FDFBF7]">Line Items</h2>
                </div>
                <button onClick={addLine} data-testid="bill-add-item" className="text-xs uppercase tracking-[0.2em] text-[#F59E0B] hover:text-[#FDFBF7] inline-flex items-center gap-2">
                  <Plus className="w-3.5 h-3.5" /> Add Item
                </button>
              </div>

              <div className="space-y-3">
                {lines.map((l, idx) => {
                  const p = PRODUCTS.find((x) => x.id === l.productId);
                  const rate = p ? (mode === "wholesale" ? p.wholesale : p.retail) : 0;
                  const amount = rate * (Number(l.qty) || 0);
                  return (
                    <div key={l.id} data-testid={`bill-line-${idx}`} className="grid grid-cols-12 gap-3 items-end">
                      <div className="col-span-12 md:col-span-6">
                        <Label className="text-[10px] uppercase tracking-[0.2em] text-[#A19991] mb-2 block">Product</Label>
                        <Select value={l.productId} onValueChange={(v) => updateLine(l.id, "productId", v)}>
                          <SelectTrigger data-testid={`bill-product-${idx}`} className="bg-[#0A0908] border-[#322A25] text-[#FDFBF7] h-12 rounded-none">
                            <SelectValue placeholder="Select product" />
                          </SelectTrigger>
                          <SelectContent className="bg-[#161311] border-[#322A25] text-[#FDFBF7]">
                            {PRODUCTS.map((pr) => (
                              <SelectItem key={pr.id} value={pr.id}>{pr.name}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="col-span-5 md:col-span-2">
                        <Label className="text-[10px] uppercase tracking-[0.2em] text-[#A19991] mb-2 block">Qty (kg)</Label>
                        <Input data-testid={`bill-qty-${idx}`} type="number" min="0" step="0.5" value={l.qty} onChange={(e) => updateLine(l.id, "qty", e.target.value)}
                          className="bg-[#0A0908] border-[#322A25] text-[#FDFBF7] h-12 rounded-none" />
                      </div>
                      <div className="col-span-4 md:col-span-2">
                        <Label className="text-[10px] uppercase tracking-[0.2em] text-[#A19991] mb-2 block">Rate</Label>
                        <div className="h-12 px-3 bg-[#0A0908] border border-[#322A25] flex items-center text-[#D6CFC7] font-mono">₹{rate}</div>
                      </div>
                      <div className="col-span-3 md:col-span-2 flex gap-2 items-end">
                        <div className="flex-1">
                          <Label className="text-[10px] uppercase tracking-[0.2em] text-[#F59E0B] mb-2 block">Amt</Label>
                          <div className="h-12 px-3 bg-[#0A0908] border border-[#F59E0B]/30 flex items-center text-[#F59E0B] font-mono">₹{amount.toFixed(0)}</div>
                        </div>
                        <button onClick={() => removeLine(l.id)} data-testid={`bill-remove-${idx}`} className="h-12 w-12 grid place-items-center border border-[#322A25] text-[#A19991] hover:border-[#DC2626] hover:text-[#DC2626]">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </motion.div>

          {/* Summary column */}
          <motion.aside
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="lg:col-span-4 lg:sticky lg:top-28 self-start"
          >
            <div className="bg-gradient-to-br from-[#161311] to-[#0A0908] border border-[#F59E0B]/30 p-6 md:p-8 gold-glow">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <div className="text-[10px] uppercase tracking-[0.3em] text-[#F59E0B]">Summary</div>
                  <div className="font-serif text-2xl text-[#FDFBF7] mt-1">{client.invoiceNo}</div>
                </div>
                <div className="text-right">
                  <div className="text-[10px] uppercase tracking-[0.3em] text-[#A19991]">Mode</div>
                  <div className="font-serif text-lg text-[#FDFBF7] mt-1 capitalize">{mode}</div>
                </div>
              </div>

              <SummaryRow label="Total Quantity" value={`${computed.totalKg.toFixed(2)} kg`} />
              <SummaryRow label="Subtotal" value={`₹ ${computed.subtotal.toFixed(2)}`} />
              <SummaryRow
                label={`Discount · ${computed.tier.label}`}
                value={`- ₹ ${computed.discount.toFixed(2)}`}
                accent={computed.discount > 0 ? "#F59E0B" : null}
              />
              <SummaryRow label={`GST @ ${GST_PERCENT}%`} value={`+ ₹ ${computed.gst.toFixed(2)}`} />

              <div className="border-t border-[#322A25] mt-5 pt-5">
                <div className="flex items-end justify-between">
                  <span className="text-xs uppercase tracking-[0.25em] text-[#A19991]">Grand Total</span>
                  <span data-testid="bill-grand-total" className="font-serif text-3xl text-[#DC2626]">₹{computed.grand.toFixed(2)}</span>
                </div>
              </div>

              <button onClick={downloadPdf} data-testid="bill-download-pdf" className="btn-primary mt-7 w-full inline-flex items-center justify-center gap-2">
                <FileDown className="w-4 h-4" />
                Download PDF Invoice
              </button>

              {mode === "wholesale" && (
                <div className="mt-6 text-[11px] text-[#A19991] leading-relaxed">
                  <div className="text-[10px] uppercase tracking-[0.25em] text-[#F59E0B] mb-2">Volume Tiers</div>
                  {DISCOUNT_TIERS.filter((t) => t.percent > 0).map((t) => (
                    <div key={t.minKg} className="flex justify-between border-b border-[#322A25] py-1.5">
                      <span>{t.label}</span>
                      <span className="text-[#FDFBF7]">{t.percent}% off</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.aside>
        </div>
      </div>
    </div>
  );
}

const Field = ({ label, value, onChange, testid }) => (
  <div>
    <Label className="text-[10px] uppercase tracking-[0.2em] text-[#A19991] mb-2 block">{label}</Label>
    <Input data-testid={testid} value={value} onChange={(e) => onChange(e.target.value)}
      className="bg-[#0A0908] border-[#322A25] text-[#FDFBF7] h-12 rounded-none focus:ring-[#DC2626] focus:border-[#DC2626]" />
  </div>
);

const SummaryRow = ({ label, value, accent }) => (
  <div className="flex items-center justify-between py-2.5 border-b border-[#322A25]">
    <span className="text-sm text-[#A19991]">{label}</span>
    <span className="font-mono text-sm" style={{ color: accent || "#FDFBF7" }}>{value}</span>
  </div>
);
