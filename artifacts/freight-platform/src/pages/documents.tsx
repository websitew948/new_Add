import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FileText, Plus, CheckCircle2, Clock, XCircle, Package, MapPin, ArrowRight } from "lucide-react";

const AUTH = () => ({ Authorization: `Bearer ${localStorage.getItem("freightlink_token")}` });
const fetchDocuments = (p?: Record<string, string>) =>
  fetch(`/api/documents${p ? "?" + new URLSearchParams(p) : ""}`, { headers: AUTH() }).then(r => r.json());
const postDocument = (b: Record<string, unknown>) =>
  fetch("/api/documents", { method: "POST", headers: { "Content-Type": "application/json", ...AUTH() }, body: JSON.stringify(b) }).then(r => r.json());
const patchDocument = ({ id, data }: { id: number; data: Record<string, unknown> }) =>
  fetch(`/api/documents/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json", ...AUTH() }, body: JSON.stringify(data) }).then(r => r.json());

const TYPE_CFG: Record<string, { label: string; cls: string }> = {
  bol:               { label: "Bill of Lading",      cls: "bg-blue-500/15 text-blue-400 border-blue-500/25"       },
  invoice:           { label: "Invoice",             cls: "bg-emerald-500/15 text-emerald-400 border-emerald-500/25" },
  pod:               { label: "Proof of Delivery",   cls: "bg-violet-500/15 text-violet-400 border-violet-500/25"  },
  rate_confirmation: { label: "Rate Confirmation",   cls: "bg-orange-500/15 text-orange-400 border-orange-500/25"  },
  carrier_agreement: { label: "Carrier Agreement",   cls: "bg-teal-500/15 text-teal-400 border-teal-500/25"        },
};

const STATUS_CFG: Record<string, { label: string; cls: string }> = {
  draft:  { label: "Draft",  cls: "bg-white/5 text-white/40 border-white/10"               },
  sent:   { label: "Sent",   cls: "bg-blue-500/15 text-blue-400 border-blue-500/25"        },
  signed: { label: "Signed", cls: "bg-emerald-500/15 text-emerald-400 border-emerald-500/25" },
  void:   { label: "Void",   cls: "bg-red-500/15 text-red-400 border-red-500/25"           },
};

const FREIGHT_CLASSES = ["50","55","60","65","70","77.5","85","92.5","100","110","125","150","175","200","250","300","400","500"];

const EMPTY_FORM = {
  type: "bol", shipperName: "", shipperAddress: "", consigneeName: "", consigneeAddress: "",
  carrierName: "", carrierMcNumber: "", commodity: "", weight: "", pieces: "",
  freightClass: "", originCity: "", originState: "", destinationCity: "", destinationState: "",
  pickupDate: "", deliveryDate: "", amount: "", specialInstructions: "", poNumber: "",
  shipperRefNumber: "", proNumber: "", hazmat: false, notes: "",
};

export default function Documents() {
  const qc = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [typeFilter, setTypeFilter] = useState("_all");
  const [statusFilter, setStatusFilter] = useState("_all");
  const [form, setForm] = useState({ ...EMPTY_FORM });
  const F = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm(f => ({ ...f, [k]: e.target.value }));

  const queryParams: Record<string, string> = {};
  if (typeFilter !== "_all") queryParams.type = typeFilter;
  if (statusFilter !== "_all") queryParams.status = statusFilter;

  const { data: documents, isLoading } = useQuery({ queryKey: ["documents", typeFilter, statusFilter], queryFn: () => fetchDocuments(Object.keys(queryParams).length ? queryParams : undefined) });
  const createMutation = useMutation({ mutationFn: postDocument, onSuccess: () => { qc.invalidateQueries({ queryKey: ["documents"] }); setShowForm(false); setForm({ ...EMPTY_FORM }); } });
  const updateMutation = useMutation({ mutationFn: patchDocument, onSuccess: () => qc.invalidateQueries({ queryKey: ["documents"] }) });

  const list = (documents as any)?.data || [];
  const bolCount     = list.filter((d: any) => d.type === "bol").length;
  const invoiceCount = list.filter((d: any) => d.type === "invoice").length;
  const podCount     = list.filter((d: any) => d.type === "pod").length;
  const pendingCount = list.filter((d: any) => d.status === "draft" || d.status === "sent").length;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-base font-bold text-foreground">Document Management</h1>
          <p className="text-xs text-muted-foreground mt-0.5">BOL, Invoices, Proof of Delivery, Rate Confirmations</p>
        </div>
        <Button onClick={() => setShowForm(v => !v)} size="sm" className="bg-blue-500 hover:bg-blue-600 text-white gap-1.5 text-xs h-8 px-4 shadow-lg shadow-blue-500/25">
          <Plus className="h-3.5 w-3.5" /> New Document
        </Button>
      </div>

      {/* KPIs */}
      <div className="grid gap-3 grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Bills of Lading",    value: bolCount,     icon: FileText,     col: "text-blue-400",    grad: "from-blue-500/10",    border: "border-blue-500/15"    },
          { label: "Invoices",           value: invoiceCount, icon: CheckCircle2, col: "text-emerald-400", grad: "from-emerald-500/10", border: "border-emerald-500/15" },
          { label: "Proof of Delivery",  value: podCount,     icon: Package,      col: "text-violet-400",  grad: "from-violet-500/10",  border: "border-violet-500/15"  },
          { label: "Pending / Draft",    value: pendingCount, icon: Clock,        col: "text-amber-400",   grad: "from-amber-500/10",   border: "border-amber-500/15"   },
        ].map(k => (
          <div key={k.label} className={`rounded-xl border ${k.border} bg-gradient-to-br ${k.grad} to-transparent p-3.5`}>
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/5 mb-2.5">
              <k.icon className={`h-3.5 w-3.5 ${k.col}`} />
            </div>
            <p className="text-[10px] text-muted-foreground">{k.label}</p>
            <p className="text-xl font-black text-foreground mt-0.5">{isLoading ? "…" : k.value}</p>
          </div>
        ))}
      </div>

      {/* Form */}
      {showForm && (
        <div className="rounded-xl border border-border bg-card p-5 space-y-4">
          <p className="text-sm font-semibold text-foreground">Create New Document</p>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: "Document Type", el: <select className="w-full rounded-lg border border-border bg-background px-2.5 py-2 text-xs text-foreground" value={form.type} onChange={F("type")}>
                  <option value="bol">Bill of Lading (BOL)</option>
                  <option value="invoice">Invoice</option>
                  <option value="pod">Proof of Delivery (POD)</option>
                  <option value="rate_confirmation">Rate Confirmation</option>
                  <option value="carrier_agreement">Carrier Agreement</option>
                </select> },
              { label: "Shipper Name",      el: <input type="text" placeholder="ABC Shipping Co." className="w-full rounded-lg border border-border bg-background px-2.5 py-2 text-xs text-foreground" value={form.shipperName} onChange={F("shipperName")} /> },
              { label: "Consignee Name",    el: <input type="text" placeholder="XYZ Warehouse" className="w-full rounded-lg border border-border bg-background px-2.5 py-2 text-xs text-foreground" value={form.consigneeName} onChange={F("consigneeName")} /> },
              { label: "Carrier MC#",       el: <input type="text" placeholder="MC-123456" className="w-full rounded-lg border border-border bg-background px-2.5 py-2 text-xs text-foreground" value={form.carrierMcNumber} onChange={F("carrierMcNumber")} /> },
              { label: "Origin City",       el: <input type="text" placeholder="Houston" className="w-full rounded-lg border border-border bg-background px-2.5 py-2 text-xs text-foreground" value={form.originCity} onChange={F("originCity")} /> },
              { label: "Origin State",      el: <input type="text" placeholder="TX" maxLength={2} className="w-full rounded-lg border border-border bg-background px-2.5 py-2 text-xs text-foreground" value={form.originState} onChange={F("originState")} /> },
              { label: "Destination City",  el: <input type="text" placeholder="Los Angeles" className="w-full rounded-lg border border-border bg-background px-2.5 py-2 text-xs text-foreground" value={form.destinationCity} onChange={F("destinationCity")} /> },
              { label: "Destination State", el: <input type="text" placeholder="CA" maxLength={2} className="w-full rounded-lg border border-border bg-background px-2.5 py-2 text-xs text-foreground" value={form.destinationState} onChange={F("destinationState")} /> },
              { label: "Commodity",         el: <input type="text" placeholder="Electronics, Food..." className="w-full rounded-lg border border-border bg-background px-2.5 py-2 text-xs text-foreground" value={form.commodity} onChange={F("commodity")} /> },
              { label: "Weight (lbs)",      el: <input type="number" placeholder="40000" className="w-full rounded-lg border border-border bg-background px-2.5 py-2 text-xs text-foreground" value={form.weight} onChange={F("weight")} /> },
              { label: "Freight Class",     el: <select className="w-full rounded-lg border border-border bg-background px-2.5 py-2 text-xs text-foreground" value={form.freightClass} onChange={F("freightClass")}>
                  <option value="">Select class…</option>
                  {FREIGHT_CLASSES.map(c => <option key={c} value={c}>Class {c}</option>)}
                </select> },
              { label: "Amount ($)",        el: <input type="number" step="0.01" placeholder="2500" className="w-full rounded-lg border border-border bg-background px-2.5 py-2 text-xs text-foreground" value={form.amount} onChange={F("amount")} /> },
              { label: "Pickup Date",       el: <input type="date" className="w-full rounded-lg border border-border bg-background px-2.5 py-2 text-xs text-foreground" value={form.pickupDate} onChange={F("pickupDate")} /> },
              { label: "Delivery Date",     el: <input type="date" className="w-full rounded-lg border border-border bg-background px-2.5 py-2 text-xs text-foreground" value={form.deliveryDate} onChange={F("deliveryDate")} /> },
              { label: "PO Number",         el: <input type="text" placeholder="PO-2025-001" className="w-full rounded-lg border border-border bg-background px-2.5 py-2 text-xs text-foreground" value={form.poNumber} onChange={F("poNumber")} /> },
              { label: "PRO Number",        el: <input type="text" placeholder="PRO-001" className="w-full rounded-lg border border-border bg-background px-2.5 py-2 text-xs text-foreground" value={form.proNumber} onChange={F("proNumber")} /> },
            ].map(({ label, el }) => (
              <div key={label}>
                <label className="text-[11px] text-muted-foreground block mb-1">{label}</label>
                {el}
              </div>
            ))}
          </div>
          <div>
            <label className="text-[11px] text-muted-foreground block mb-1">Special Instructions</label>
            <textarea className="w-full rounded-lg border border-border bg-background px-2.5 py-2 text-xs text-foreground resize-none" rows={2} placeholder="Handling, temperature, special delivery requirements…" value={form.specialInstructions} onChange={F("specialInstructions")} />
          </div>
          <label className="flex items-center gap-2 cursor-pointer text-xs text-foreground/80">
            <input type="checkbox" checked={form.hazmat} onChange={e => setForm(f => ({ ...f, hazmat: e.target.checked }))} className="rounded accent-orange-500" />
            <span className="text-orange-400 font-semibold">HazMat Shipment</span>
          </label>
          <div className="flex gap-2">
            <Button size="sm" className="bg-blue-500 hover:bg-blue-600 text-white text-xs shadow-lg shadow-blue-500/25"
              onClick={() => createMutation.mutate({ ...form, weight: Number(form.weight) || null, pieces: Number(form.pieces) || null, amount: Number(form.amount) || null, status: "draft" })}
              disabled={createMutation.isPending}>
              {createMutation.isPending ? "Creating…" : "Create Document"}
            </Button>
            <Button size="sm" variant="outline" onClick={() => setShowForm(false)} className="text-xs border-border">Cancel</Button>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="flex items-center gap-2 flex-wrap">
        <Select value={typeFilter} onValueChange={setTypeFilter}>
          <SelectTrigger className="h-8 text-xs w-44"><SelectValue placeholder="All Types" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="_all" className="text-xs">All Types</SelectItem>
            <SelectItem value="bol" className="text-xs">Bill of Lading</SelectItem>
            <SelectItem value="invoice" className="text-xs">Invoice</SelectItem>
            <SelectItem value="pod" className="text-xs">Proof of Delivery</SelectItem>
            <SelectItem value="rate_confirmation" className="text-xs">Rate Confirmation</SelectItem>
            <SelectItem value="carrier_agreement" className="text-xs">Carrier Agreement</SelectItem>
          </SelectContent>
        </Select>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="h-8 text-xs w-36"><SelectValue placeholder="All Status" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="_all" className="text-xs">All Status</SelectItem>
            <SelectItem value="draft" className="text-xs">Draft</SelectItem>
            <SelectItem value="sent" className="text-xs">Sent</SelectItem>
            <SelectItem value="signed" className="text-xs">Signed</SelectItem>
            <SelectItem value="void" className="text-xs">Void</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Table */}
      <div className="rounded-xl border border-border bg-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border bg-muted/30">
                {["Document #","Type","Shipper","Route","Commodity","Weight","Amount","Status","Actions"].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-[10px] font-bold text-muted-foreground uppercase tracking-wider whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                [1,2,3,4].map(i => <tr key={i}><td colSpan={9} className="px-4 py-3"><Skeleton className="h-8 w-full bg-white/5" /></td></tr>)
              ) : list.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-14 text-center">
                    <FileText className="h-8 w-8 text-white/10 mx-auto mb-2" />
                    <p className="text-xs text-muted-foreground">No documents found. Click "New Document" to create one.</p>
                  </td>
                </tr>
              ) : (
                list.map((d: any) => {
                  const tCfg = TYPE_CFG[d.type] || { label: d.type, cls: "bg-white/5 text-white/40 border-white/10" };
                  const sCfg = STATUS_CFG[d.status] || { label: d.status, cls: "bg-white/5 text-white/40 border-white/10" };
                  return (
                    <tr key={d.id} className="border-b border-border/50 hover:bg-white/3 transition-colors">
                      <td className="px-4 py-2.5 text-xs font-mono font-bold text-blue-400">{d.documentNumber}</td>
                      <td className="px-4 py-2.5"><Badge className={`text-[10px] border ${tCfg.cls}`}>{tCfg.label}</Badge></td>
                      <td className="px-4 py-2.5 text-xs text-foreground/70">{d.shipperName || "—"}</td>
                      <td className="px-4 py-2.5">
                        {d.originCity && d.destinationCity ? (
                          <div className="flex items-center gap-1 text-xs text-foreground/60 whitespace-nowrap">
                            <MapPin className="h-3 w-3 text-muted-foreground/40 shrink-0" />
                            {d.originCity}, {d.originState}
                            <ArrowRight className="h-3 w-3 text-muted-foreground/40" />
                            {d.destinationCity}, {d.destinationState}
                          </div>
                        ) : <span className="text-xs text-muted-foreground">—</span>}
                      </td>
                      <td className="px-4 py-2.5 text-xs text-foreground/60">{d.commodity || "—"}</td>
                      <td className="px-4 py-2.5 text-xs text-foreground/60">{d.weight ? `${Number(d.weight).toLocaleString()} lbs` : "—"}</td>
                      <td className="px-4 py-2.5 text-xs font-bold text-emerald-400">{d.amount ? `$${Number(d.amount).toLocaleString()}` : "—"}</td>
                      <td className="px-4 py-2.5"><Badge className={`text-[10px] border ${sCfg.cls}`}>{sCfg.label}</Badge></td>
                      <td className="px-4 py-2.5">
                        <div className="flex gap-1">
                          {d.status === "draft" && (
                            <Button size="sm" variant="outline" className="h-6 px-2 text-[10px] border-blue-500/30 text-blue-400 hover:bg-blue-500/10"
                              onClick={() => updateMutation.mutate({ id: d.id, data: { status: "sent" } })}>
                              Send
                            </Button>
                          )}
                          {d.status === "sent" && (
                            <Button size="sm" variant="outline" className="h-6 px-2 text-[10px] border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10"
                              onClick={() => updateMutation.mutate({ id: d.id, data: { status: "signed", signedAt: new Date().toISOString() } })}>
                              Signed
                            </Button>
                          )}
                          {d.status !== "void" && (
                            <Button size="sm" variant="ghost" className="h-6 px-2 text-[10px] text-red-400/60 hover:text-red-400 hover:bg-red-500/10"
                              onClick={() => updateMutation.mutate({ id: d.id, data: { status: "void" } })}>
                              Void
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
