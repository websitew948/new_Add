import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Users, Plus, Search, Phone, Mail, MapPin, Building2, DollarSign, TrendingUp, Star, Edit2, Trash2, ArrowRight } from "lucide-react";

const API = (path: string, opts?: RequestInit) =>
  fetch(`/api${path}`, {
    ...opts,
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${localStorage.getItem("freightlink_token")}`, ...(opts?.headers || {}) },
  }).then(r => r.json());

const STATUS_CFG: Record<string, { label: string; cls: string }> = {
  active:   { label: "Active",   cls: "bg-emerald-500/15 text-emerald-400 border-emerald-500/25" },
  inactive: { label: "Inactive", cls: "bg-white/5 text-white/35 border-white/10"                },
  prospect: { label: "Prospect", cls: "bg-blue-500/15 text-blue-400 border-blue-500/25"         },
  on_hold:  { label: "On Hold",  cls: "bg-amber-500/15 text-amber-400 border-amber-500/25"      },
};
const TYPE_CFG: Record<string, { label: string; col: string }> = {
  shipper:           { label: "Shipper",    col: "text-blue-400"    },
  consignee:         { label: "Consignee",  col: "text-violet-400"  },
  broker:            { label: "Broker",     col: "text-orange-400"  },
  carrier:           { label: "Carrier",    col: "text-teal-400"    },
  freight_forwarder: { label: "FF",         col: "text-pink-400"    },
};

const EMPTY = { companyName: "", contactFirstName: "", contactLastName: "", email: "", phone: "", type: "shipper", status: "active", creditLimit: "", paymentTerms: "net_30", address: "", city: "", state: "", zip: "", country: "US", dotNumber: "", mcNumber: "", notes: "", preferredLanes: "" };

export default function Customers() {
  const qc = useQueryClient();
  const [search, setSearch]         = useState("");
  const [typeFilter, setTypeFilter]   = useState("_all");
  const [statusFilter, setStatusFilter] = useState("_all");
  const [open, setOpen]             = useState(false);
  const [editId, setEditId]         = useState<number | null>(null);
  const [form, setForm]             = useState({ ...EMPTY });
  const F = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setForm(f => ({ ...f, [k]: e.target.value }));

  const { data, isLoading } = useQuery({
    queryKey: ["customers", typeFilter, statusFilter],
    queryFn: () => {
      const p: Record<string, string> = {};
      if (typeFilter !== "_all") p.type = typeFilter;
      if (statusFilter !== "_all") p.status = statusFilter;
      return API(`/customers${Object.keys(p).length ? "?" + new URLSearchParams(p) : ""}`);
    },
  });

  const createMutation = useMutation({ mutationFn: (b: any) => API("/customers", { method: "POST", body: JSON.stringify(b) }), onSuccess: () => { qc.invalidateQueries({ queryKey: ["customers"] }); setOpen(false); setForm({ ...EMPTY }); } });
  const updateMutation = useMutation({ mutationFn: ({ id, d }: { id: number; d: any }) => API(`/customers/${id}`, { method: "PATCH", body: JSON.stringify(d) }), onSuccess: () => { qc.invalidateQueries({ queryKey: ["customers"] }); setEditId(null); } });
  const deleteMutation = useMutation({ mutationFn: (id: number) => API(`/customers/${id}`, { method: "DELETE" }), onSuccess: () => qc.invalidateQueries({ queryKey: ["customers"] }) });

  const list = Array.isArray(data) ? data : (data?.data || []);
  const filtered = list.filter((c: any) =>
    !search ||
    c.companyName?.toLowerCase().includes(search.toLowerCase()) ||
    `${c.contactFirstName} ${c.contactLastName}`.toLowerCase().includes(search.toLowerCase()) ||
    c.email?.toLowerCase().includes(search.toLowerCase()) ||
    c.city?.toLowerCase().includes(search.toLowerCase())
  );

  const totalCredit = list.reduce((s: number, c: any) => s + (Number(c.creditLimit) || 0), 0);
  const activeCount = list.filter((c: any) => c.status === "active").length;

  const openCreate = () => { setEditId(null); setForm({ ...EMPTY }); setOpen(true); };
  const openEdit   = (c: any) => { setEditId(c.id); setForm({ companyName: c.companyName || "", contactFirstName: c.contactFirstName || "", contactLastName: c.contactLastName || "", email: c.email || "", phone: c.phone || "", type: c.type || "shipper", status: c.status || "active", creditLimit: c.creditLimit?.toString() || "", paymentTerms: c.paymentTerms || "net_30", address: c.address || "", city: c.city || "", state: c.state || "", zip: c.zip || "", country: c.country || "US", dotNumber: c.dotNumber || "", mcNumber: c.mcNumber || "", notes: c.notes || "", preferredLanes: c.preferredLanes || "" }); setOpen(true); };
  const handleSave = () => {
    const payload = { ...form, creditLimit: form.creditLimit ? Number(form.creditLimit) : undefined };
    if (editId) updateMutation.mutate({ id: editId, d: payload });
    else createMutation.mutate(payload);
  };

  const formFields = [
    { label: "Company Name *", el: <Input placeholder="Acme Logistics" className="h-8 text-xs" value={form.companyName} onChange={F("companyName")} /> },
    { label: "Type", el: <select className="w-full rounded-lg border border-border bg-background px-2.5 py-2 text-xs text-foreground" value={form.type} onChange={F("type")}>
        {["shipper","consignee","broker","carrier","freight_forwarder"].map(t => <option key={t} value={t}>{t.replace(/_/g, " ")}</option>)}
      </select> },
    { label: "Contact First Name", el: <Input placeholder="John" className="h-8 text-xs" value={form.contactFirstName} onChange={F("contactFirstName")} /> },
    { label: "Contact Last Name",  el: <Input placeholder="Smith" className="h-8 text-xs" value={form.contactLastName} onChange={F("contactLastName")} /> },
    { label: "Email",   el: <Input type="email" placeholder="contact@company.com" className="h-8 text-xs" value={form.email} onChange={F("email")} /> },
    { label: "Phone",   el: <Input placeholder="+1-555-000-0000" className="h-8 text-xs" value={form.phone} onChange={F("phone")} /> },
    { label: "Status",  el: <select className="w-full rounded-lg border border-border bg-background px-2.5 py-2 text-xs text-foreground" value={form.status} onChange={F("status")}>
        {["active","prospect","on_hold","inactive"].map(s => <option key={s}>{s.replace(/_/g, " ")}</option>)}
      </select> },
    { label: "Payment Terms", el: <select className="w-full rounded-lg border border-border bg-background px-2.5 py-2 text-xs text-foreground" value={form.paymentTerms} onChange={F("paymentTerms")}>
        {["net_15","net_30","net_45","net_60","cod","prepaid"].map(t => <option key={t} value={t}>{t.replace(/_/g, " ")}</option>)}
      </select> },
    { label: "Credit Limit ($)", el: <Input type="number" placeholder="50000" className="h-8 text-xs" value={form.creditLimit} onChange={F("creditLimit")} /> },
    { label: "City",    el: <Input placeholder="Chicago" className="h-8 text-xs" value={form.city} onChange={F("city")} /> },
    { label: "State",   el: <Input placeholder="IL" className="h-8 text-xs" value={form.state} onChange={F("state")} /> },
    { label: "DOT #",   el: <Input placeholder="1234567" className="h-8 text-xs" value={form.dotNumber} onChange={F("dotNumber")} /> },
  ];

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-base font-bold text-foreground">Customer CRM</h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            {list.length} customers · {activeCount} active
            {totalCredit > 0 && <span className="text-emerald-400 ml-2">· ${totalCredit.toLocaleString()} total credit</span>}
          </p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button onClick={openCreate} size="sm" className="bg-blue-500 hover:bg-blue-600 text-white gap-1.5 text-xs h-8 px-4 shadow-lg shadow-blue-500/25">
              <Plus className="h-3.5 w-3.5" /> Add Customer
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-sm font-bold">{editId ? "Edit Customer" : "Add New Customer"}</DialogTitle>
            </DialogHeader>
            <div className="grid gap-3 sm:grid-cols-2 mt-3">
              {formFields.map(({ label, el }) => (
                <div key={label}>
                  <Label className="text-xs mb-1 block">{label}</Label>
                  {el}
                </div>
              ))}
              <div className="sm:col-span-2">
                <Label className="text-xs mb-1 block">Preferred Lanes</Label>
                <Input placeholder="Chicago-Dallas, NY-Miami…" className="h-8 text-xs" value={form.preferredLanes} onChange={F("preferredLanes")} />
              </div>
              <div className="sm:col-span-2">
                <Label className="text-xs mb-1 block">Notes</Label>
                <textarea className="w-full rounded-lg border border-border bg-background px-2.5 py-2 text-xs text-foreground resize-none" rows={2} placeholder="Additional notes…" value={form.notes} onChange={F("notes")} />
              </div>
            </div>
            <div className="flex gap-2 mt-4">
              <Button size="sm" className="bg-blue-500 hover:bg-blue-600 text-white text-xs flex-1" onClick={handleSave}
                disabled={createMutation.isPending || updateMutation.isPending}>
                {createMutation.isPending || updateMutation.isPending ? "Saving…" : editId ? "Update Customer" : "Add Customer"}
              </Button>
              <Button size="sm" variant="outline" className="text-xs border-border" onClick={() => setOpen(false)}>Cancel</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Summary */}
      <div className="grid gap-3 grid-cols-2 sm:grid-cols-5">
        {[
          { label: "Total",     value: list.length,    col: "text-foreground"   },
          { label: "Active",    value: activeCount,    col: "text-emerald-400"  },
          { label: "Prospects", value: list.filter((c: any) => c.status === "prospect").length, col: "text-blue-400" },
          { label: "Brokers",   value: list.filter((c: any) => c.type === "broker").length, col: "text-orange-400" },
          { label: "Shippers",  value: list.filter((c: any) => c.type === "shipper").length, col: "text-violet-400" },
        ].map(s => (
          <div key={s.label} className="rounded-xl border border-border bg-card px-4 py-3">
            <p className="text-[10px] text-muted-foreground">{s.label}</p>
            <p className={`text-lg font-black mt-0.5 ${s.col}`}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        <div className="relative flex-1 max-w-xs">
          <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-muted-foreground" />
          <Input placeholder="Search customers…" className="pl-8 h-8 text-xs" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select className="rounded-lg border border-border bg-background px-3 py-1.5 text-xs text-foreground h-8" value={typeFilter} onChange={e => setTypeFilter(e.target.value)}>
          <option value="_all">All Types</option>
          {["shipper","consignee","broker","carrier","freight_forwarder"].map(t => <option key={t} value={t}>{t.replace(/_/g, " ")}</option>)}
        </select>
        <select className="rounded-lg border border-border bg-background px-3 py-1.5 text-xs text-foreground h-8" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
          <option value="_all">All Status</option>
          {["active","prospect","on_hold","inactive"].map(s => <option key={s} value={s}>{s.replace(/_/g, " ")}</option>)}
        </select>
      </div>

      {/* Cards grid */}
      {isLoading ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[1,2,3,4,5,6].map(i => <Skeleton key={i} className="h-44 w-full bg-white/5 rounded-xl" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border border-border bg-card py-16 text-center">
          <Users className="h-10 w-10 text-white/10 mx-auto mb-3" />
          <p className="text-xs text-muted-foreground mb-3">No customers found</p>
          <Button size="sm" className="bg-blue-500 hover:bg-blue-600 text-white text-xs" onClick={openCreate}>Add First Customer</Button>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((c: any) => {
            const sCfg = STATUS_CFG[c.status] || { label: c.status, cls: "bg-white/5 text-white/35 border-white/10" };
            const tCfg = TYPE_CFG[c.type] || { label: c.type, col: "text-muted-foreground" };
            return (
              <div key={c.id} className="group rounded-xl border border-border bg-card p-4 hover:border-white/15 transition-all">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-500/10 shrink-0">
                      <Building2 className="h-4.5 w-4.5 text-blue-400" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-foreground truncate">{c.companyName}</p>
                      <p className={`text-[10px] font-semibold ${tCfg.col}`}>{tCfg.label}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0 ml-2">
                    <Badge className={`text-[9px] border ${sCfg.cls}`}>{sCfg.label}</Badge>
                    <button className="p-1 rounded-md hover:bg-white/8 transition-colors text-muted-foreground/50 hover:text-foreground" onClick={() => openEdit(c)}>
                      <Edit2 className="h-3 w-3" />
                    </button>
                    <button className="p-1 rounded-md hover:bg-red-500/10 transition-colors text-muted-foreground/50 hover:text-red-400" onClick={() => deleteMutation.mutate(c.id)}>
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                </div>

                {(c.contactFirstName || c.contactLastName) && (
                  <p className="text-[11px] text-foreground/70 mb-2">{c.contactFirstName} {c.contactLastName}</p>
                )}

                <div className="space-y-1.5">
                  {c.email && (
                    <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                      <Mail className="h-3 w-3 shrink-0" /><span className="truncate">{c.email}</span>
                    </div>
                  )}
                  {c.phone && (
                    <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                      <Phone className="h-3 w-3 shrink-0" />{c.phone}
                    </div>
                  )}
                  {(c.city || c.state) && (
                    <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                      <MapPin className="h-3 w-3 shrink-0" />{[c.city, c.state, c.country].filter(Boolean).join(", ")}
                    </div>
                  )}
                </div>

                <div className="mt-3 pt-3 border-t border-border flex items-center justify-between">
                  <div className="flex items-center gap-3 text-[11px]">
                    {c.creditLimit && (
                      <span className="flex items-center gap-1 text-emerald-400 font-semibold">
                        <DollarSign className="h-3 w-3" />${Number(c.creditLimit).toLocaleString()}
                      </span>
                    )}
                    <span className="text-muted-foreground/60">{c.paymentTerms?.replace(/_/g, " ")}</span>
                  </div>
                  {c.preferredLanes && (
                    <span className="text-[10px] text-muted-foreground/50 truncate max-w-[80px]">{c.preferredLanes}</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
      {filtered.length > 0 && (
        <p className="text-[11px] text-muted-foreground text-center">{filtered.length} of {list.length} customers</p>
      )}
    </div>
  );
}
