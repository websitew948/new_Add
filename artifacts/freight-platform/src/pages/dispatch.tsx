import { useState } from "react";
import { Link } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { useListLoads, useListDrivers, useListVehicles, getListLoadsQueryKey } from "@workspace/api-client-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MapPin, Truck, Package, Users, ArrowRight, Clock, CheckCircle2, Radio, Search, Plus, AlertTriangle } from "lucide-react";

const STATUS_CFG: Record<string, { label: string; cls: string; dot: string }> = {
  pending:    { label: "Pending",    cls: "bg-amber-500/15 text-amber-400 border-amber-500/25",    dot: "bg-amber-400"   },
  assigned:   { label: "Assigned",   cls: "bg-blue-500/15 text-blue-400 border-blue-500/25",      dot: "bg-blue-400"    },
  in_transit: { label: "In Transit", cls: "bg-violet-500/15 text-violet-400 border-violet-500/25", dot: "bg-violet-400" },
  delivered:  { label: "Delivered",  cls: "bg-emerald-500/15 text-emerald-400 border-emerald-500/25", dot: "bg-emerald-400" },
  cancelled:  { label: "Cancelled",  cls: "bg-white/5 text-white/30 border-white/10",             dot: "bg-white/20"    },
};

function apiCall(url: string, method: string, body?: object) {
  return fetch(url, {
    method,
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${localStorage.getItem("freightlink_token")}` },
    body: body ? JSON.stringify(body) : undefined,
  }).then(r => r.json());
}

export default function Dispatch() {
  const qc = useQueryClient();
  const [search, setSearch]           = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedLoad, setSelectedLoad] = useState<any>(null);
  const [assignDriverId, setAssignDriverId] = useState("");
  const [assignVehicleId, setAssignVehicleId] = useState("");
  const [assigning, setAssigning]     = useState(false);

  const { data: loads, isLoading } = useListLoads({ status: statusFilter !== "all" ? statusFilter : undefined });
  const { data: drivers }  = useListDrivers({ status: "active" });
  const { data: vehicles } = useListVehicles();

  const loadList   = (loads   as any)?.data || [];
  const driverList = (drivers as any)?.data || [];
  const vehicleList = (vehicles as any)?.data || [];

  const filtered = loadList.filter((l: any) =>
    !search ||
    l.loadNumber?.toLowerCase().includes(search.toLowerCase()) ||
    l.originCity?.toLowerCase().includes(search.toLowerCase()) ||
    l.destinationCity?.toLowerCase().includes(search.toLowerCase()) ||
    l.commodity?.toLowerCase().includes(search.toLowerCase())
  );

  const counts = {
    pending:    filtered.filter((l: any) => l.status === "pending").length,
    assigned:   filtered.filter((l: any) => l.status === "assigned").length,
    in_transit: filtered.filter((l: any) => l.status === "in_transit").length,
    delivered:  filtered.filter((l: any) => l.status === "delivered").length,
  };

  const KPI_DATA = [
    { label: "Pending",    value: counts.pending,    icon: Clock,        col: "text-amber-400",   grad: "from-amber-500/10",   border: "border-amber-500/15",   filter: "pending"    },
    { label: "Assigned",   value: counts.assigned,   icon: CheckCircle2, col: "text-blue-400",    grad: "from-blue-500/10",    border: "border-blue-500/15",    filter: "assigned"   },
    { label: "In Transit", value: counts.in_transit, icon: Radio,        col: "text-violet-400",  grad: "from-violet-500/10",  border: "border-violet-500/15",  filter: "in_transit" },
    { label: "Delivered",  value: counts.delivered,  icon: Package,      col: "text-emerald-400", grad: "from-emerald-500/10", border: "border-emerald-500/15", filter: "delivered"  },
  ];

  async function handleAssign() {
    if (!selectedLoad || !assignDriverId || !assignVehicleId) return;
    setAssigning(true);
    try {
      await apiCall(`/api/loads/${selectedLoad.id}/assign`, "POST", {
        driverId: parseInt(assignDriverId),
        vehicleId: parseInt(assignVehicleId),
      });
      qc.invalidateQueries({ queryKey: getListLoadsQueryKey() });
      setSelectedLoad(null);
      setAssignDriverId("");
      setAssignVehicleId("");
    } finally { setAssigning(false); }
  }

  async function handleStatusChange(id: number, status: string) {
    await apiCall(`/api/loads/${id}`, "PATCH", { status });
    qc.invalidateQueries({ queryKey: getListLoadsQueryKey() });
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-base font-bold text-foreground">Dispatch Board</h1>
          <p className="text-xs text-muted-foreground mt-0.5">Assign drivers & vehicles — real-time operations center</p>
        </div>
        <Button asChild size="sm" className="bg-blue-500 hover:bg-blue-600 text-white gap-1.5 text-xs h-8 px-4 shadow-lg shadow-blue-500/25">
          <Link href="/loads/new"><Plus className="h-3.5 w-3.5" /> New Load</Link>
        </Button>
      </div>

      {/* KPI strip */}
      <div className="grid gap-3 grid-cols-2 lg:grid-cols-4">
        {KPI_DATA.map(k => (
          <button
            key={k.label}
            onClick={() => setStatusFilter(statusFilter === k.filter ? "all" : k.filter)}
            className={`rounded-xl border bg-gradient-to-br ${k.grad} to-transparent p-3.5 text-left transition-all ${
              statusFilter === k.filter ? k.border + " ring-1 ring-inset ring-white/10" : "border-border hover:border-white/15"
            }`}
          >
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/5 mb-2.5">
              <k.icon className={`h-3.5 w-3.5 ${k.col}`} />
            </div>
            <p className="text-[10px] text-muted-foreground">{k.label}</p>
            <p className="text-xl font-black text-foreground mt-0.5">{k.value}</p>
          </button>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {/* Load Board */}
        <div className="lg:col-span-2 space-y-3">
          <div className="flex gap-2">
            <div className="relative flex-1 max-w-xs">
              <Search className="absolute left-2.5 top-2 h-3.5 w-3.5 text-muted-foreground" />
              <Input placeholder="Search loads…" className="pl-8 h-8 text-xs" value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="h-8 text-xs w-36"><SelectValue placeholder="All Status" /></SelectTrigger>
              <SelectContent>
                {["all","pending","assigned","in_transit","delivered","cancelled"].map(s => (
                  <SelectItem key={s} value={s} className="text-xs capitalize">{s === "all" ? "All Status" : s.replace(/_/g, " ")}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="rounded-xl border border-border bg-card overflow-hidden">
            {isLoading ? (
              <div className="p-4 space-y-2">{[1,2,3,4,5].map(i => <Skeleton key={i} className="h-16 w-full bg-white/5" />)}</div>
            ) : filtered.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-14">
                <Package className="h-8 w-8 text-white/10 mb-2" />
                <p className="text-xs text-muted-foreground">No loads found</p>
              </div>
            ) : (
              <div className="divide-y divide-border">
                {filtered.map((load: any) => {
                  const cfg = STATUS_CFG[load.status] || STATUS_CFG.cancelled;
                  const isSelected = selectedLoad?.id === load.id;
                  return (
                    <div
                      key={load.id}
                      className={`flex items-start gap-3 px-4 py-3.5 cursor-pointer transition-colors ${isSelected ? "bg-blue-500/8 border-l-2 border-blue-500" : "hover:bg-white/3"}`}
                      onClick={() => setSelectedLoad(isSelected ? null : load)}
                    >
                      <div className={`mt-0.5 h-2 w-2 rounded-full shrink-0 ${cfg.dot}`} />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-mono font-bold text-blue-400">{load.loadNumber}</span>
                          {load.hazmat && <Badge className="text-[9px] bg-orange-500/15 text-orange-400 border-orange-500/25">HazMat</Badge>}
                          {load.tempControlled && <Badge className="text-[9px] bg-cyan-500/15 text-cyan-400 border-cyan-500/25">Temp</Badge>}
                          {load.loadType && <Badge className="text-[9px] bg-white/5 text-white/40 border-white/10">{load.loadType}</Badge>}
                        </div>
                        <div className="flex items-center gap-1 mt-0.5 text-xs text-foreground/70">
                          <MapPin className="h-3 w-3 text-muted-foreground/50 shrink-0" />
                          <span className="font-medium">{load.originCity}, {load.originState}</span>
                          <ArrowRight className="h-3 w-3 text-muted-foreground/40" />
                          <span className="font-medium">{load.destinationCity}, {load.destinationState}</span>
                          {load.miles && <span className="text-muted-foreground/50">· {Number(load.miles).toLocaleString()} mi</span>}
                        </div>
                        <div className="flex items-center gap-3 mt-1">
                          <span className="text-[11px] text-muted-foreground/60">{load.commodity || "General Freight"}</span>
                          {load.weight && <span className="text-[11px] text-muted-foreground/60">{Number(load.weight).toLocaleString()} lbs</span>}
                          {load.rate && <span className="text-[11px] font-bold text-emerald-400">${Number(load.rate).toLocaleString()}</span>}
                          {load.pickupDate && <span className="text-[11px] text-muted-foreground/50">Pickup: {new Date(load.pickupDate).toLocaleDateString()}</span>}
                        </div>
                        {load.driverId && (
                          <div className="flex items-center gap-1 mt-0.5 text-[11px] text-muted-foreground/50">
                            <Users className="h-3 w-3" /> Driver #{load.driverId} · Vehicle #{load.vehicleId}
                          </div>
                        )}
                      </div>
                      <div className="flex flex-col items-end gap-1.5 shrink-0">
                        <Badge className={`text-[10px] border ${cfg.cls}`}>{cfg.label}</Badge>
                        <div className="flex gap-1">
                          {load.status === "assigned" && (
                            <Button size="sm" variant="outline" className="h-5 px-1.5 text-[10px] text-violet-400 border-violet-500/30 hover:bg-violet-500/10"
                              onClick={e => { e.stopPropagation(); handleStatusChange(load.id, "in_transit"); }}>
                              → Dispatch
                            </Button>
                          )}
                          {load.status === "in_transit" && (
                            <Button size="sm" variant="outline" className="h-5 px-1.5 text-[10px] text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/10"
                              onClick={e => { e.stopPropagation(); handleStatusChange(load.id, "delivered"); }}>
                              ✓ POD
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Assignment Panel */}
        <div className="space-y-3">
          <div className="rounded-xl border border-border bg-card p-5">
            <p className="text-sm font-semibold text-foreground mb-4">
              {selectedLoad ? `Assign — ${selectedLoad.loadNumber}` : "Assignment Panel"}
            </p>
            {!selectedLoad ? (
              <div className="flex flex-col items-center justify-center py-10 text-center">
                <Radio className="h-8 w-8 text-white/10 mb-2" />
                <p className="text-xs text-muted-foreground">Click a load to assign a driver and vehicle</p>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="rounded-xl bg-blue-500/8 border border-blue-500/20 p-3">
                  <p className="text-[11px] font-bold text-blue-400">{selectedLoad.loadNumber}</p>
                  <p className="text-[11px] text-foreground/70 mt-0.5">{selectedLoad.originCity}, {selectedLoad.originState} → {selectedLoad.destinationCity}, {selectedLoad.destinationState}</p>
                  {selectedLoad.rate && <p className="text-xs font-black text-emerald-400 mt-1">${Number(selectedLoad.rate).toLocaleString()}</p>}
                </div>

                <div>
                  <label className="text-[11px] text-muted-foreground mb-1 block">Driver</label>
                  <select
                    className="w-full rounded-lg border border-border bg-background px-2.5 py-2 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-blue-500"
                    value={assignDriverId}
                    onChange={e => setAssignDriverId(e.target.value)}
                  >
                    <option value="">Select driver…</option>
                    {driverList.map((d: any) => (
                      <option key={d.id} value={d.id}>
                        {d.firstName} {d.lastName} · CDL-{d.licenseClass}
                      </option>
                    ))}
                  </select>
                </div>

                {assignDriverId && (() => {
                  const d = driverList.find((x: any) => String(x.id) === assignDriverId);
                  if (!d) return null;
                  const today = new Date().toISOString().split("T")[0];
                  const expired = (d.medicalCardExpiry && d.medicalCardExpiry < today) || d.drugTestStatus === "failed";
                  return (
                    <div className={`rounded-xl border p-3 ${expired ? "border-red-500/30 bg-red-500/8" : "border-border bg-muted/30"}`}>
                      <p className="text-[11px] font-semibold text-foreground">{d.firstName} {d.lastName}</p>
                      <p className="text-[11px] text-muted-foreground">CDL-{d.licenseClass} · {d.licenseState}</p>
                      {d.medicalCardExpiry && d.medicalCardExpiry < today && (
                        <p className="text-[11px] text-red-400 flex items-center gap-1 mt-1">
                          <AlertTriangle className="h-3 w-3" /> Medical card EXPIRED
                        </p>
                      )}
                      {d.drugTestStatus === "failed" && (
                        <p className="text-[11px] text-red-400 flex items-center gap-1 mt-1">
                          <AlertTriangle className="h-3 w-3" /> Failed drug test
                        </p>
                      )}
                      <div className="flex flex-wrap gap-1 mt-2">
                        {d.hazmatCertified && <Badge className="text-[9px] bg-orange-500/15 text-orange-400 border-orange-500/25">HazMat</Badge>}
                        {d.twicCard && <Badge className="text-[9px] bg-teal-500/15 text-teal-400 border-teal-500/25">TWIC</Badge>}
                        {d.tankerEndorsement && <Badge className="text-[9px] bg-blue-500/15 text-blue-400 border-blue-500/25">Tanker</Badge>}
                      </div>
                    </div>
                  );
                })()}

                <div>
                  <label className="text-[11px] text-muted-foreground mb-1 block">Vehicle</label>
                  <select
                    className="w-full rounded-lg border border-border bg-background px-2.5 py-2 text-xs text-foreground focus:outline-none focus:ring-1 focus:ring-blue-500"
                    value={assignVehicleId}
                    onChange={e => setAssignVehicleId(e.target.value)}
                  >
                    <option value="">Select vehicle…</option>
                    {vehicleList.filter((v: any) => v.status === "active").map((v: any) => (
                      <option key={v.id} value={v.id}>
                        {v.year} {v.make} {v.model} · {v.licensePlate}
                      </option>
                    ))}
                  </select>
                </div>

                {assignVehicleId && (() => {
                  const v = vehicleList.find((x: any) => String(x.id) === assignVehicleId);
                  if (!v) return null;
                  const today = new Date().toISOString().split("T")[0];
                  const expired = (v.annualInspectionDue && v.annualInspectionDue < today) || (v.insuranceExpiry && v.insuranceExpiry < today);
                  return (
                    <div className={`rounded-xl border p-3 ${expired ? "border-red-500/30 bg-red-500/8" : "border-border bg-muted/30"}`}>
                      <p className="text-[11px] font-semibold text-foreground">{v.year} {v.make} {v.model}</p>
                      <p className="text-[11px] text-muted-foreground">{v.licensePlate} · {v.truckType || "Truck"}</p>
                      {v.annualInspectionDue && v.annualInspectionDue < today && (
                        <p className="text-[11px] text-red-400 flex items-center gap-1 mt-1">
                          <AlertTriangle className="h-3 w-3" /> Inspection OVERDUE
                        </p>
                      )}
                      {v.currentMileage && <p className="text-[11px] text-muted-foreground mt-1">{v.currentMileage.toLocaleString()} mi</p>}
                    </div>
                  );
                })()}

                <Button className="w-full bg-blue-500 hover:bg-blue-600 text-white text-xs shadow-lg shadow-blue-500/25" size="sm"
                  onClick={handleAssign} disabled={!assignDriverId || !assignVehicleId || assigning}>
                  {assigning ? "Assigning…" : "Assign & Dispatch"}
                </Button>
                <Button variant="outline" className="w-full text-xs border-border" size="sm" onClick={() => setSelectedLoad(null)}>Cancel</Button>
              </div>
            )}
          </div>

          {/* Drivers */}
          <div className="rounded-xl border border-border bg-card overflow-hidden">
            <div className="flex items-center gap-2 px-5 py-4 border-b border-border">
              <Users className="h-4 w-4 text-blue-400" />
              <p className="text-sm font-semibold text-foreground">Available Drivers ({driverList.filter((d: any) => d.status === "active").length})</p>
            </div>
            <div className="divide-y divide-border">
              {driverList.slice(0, 5).map((d: any) => (
                <div key={d.id} className="flex items-center gap-3 px-5 py-2.5">
                  <div className="flex h-7 w-7 items-center justify-center rounded-full bg-blue-500/15 text-[10px] font-black text-blue-400 shrink-0">
                    {d.firstName?.[0]}{d.lastName?.[0]}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[11px] font-semibold text-foreground truncate">{d.firstName} {d.lastName}</p>
                    <p className="text-[10px] text-muted-foreground">CDL-{d.licenseClass} · {d.licenseState}</p>
                  </div>
                  <div className={`h-2 w-2 rounded-full shrink-0 ${d.status === "active" ? "bg-emerald-500" : "bg-muted-foreground/30"}`} />
                </div>
              ))}
              {driverList.length === 0 && (
                <p className="py-6 text-center text-xs text-muted-foreground">No drivers registered</p>
              )}
            </div>
          </div>

          {/* Vehicles */}
          <div className="rounded-xl border border-border bg-card overflow-hidden">
            <div className="flex items-center gap-2 px-5 py-4 border-b border-border">
              <Truck className="h-4 w-4 text-orange-400" />
              <p className="text-sm font-semibold text-foreground">Available Units ({vehicleList.filter((v: any) => v.status === "active").length})</p>
            </div>
            <div className="divide-y divide-border">
              {vehicleList.filter((v: any) => v.status === "active").slice(0, 5).map((v: any) => (
                <div key={v.id} className="flex items-center gap-3 px-5 py-2.5">
                  <Truck className="h-3.5 w-3.5 text-muted-foreground/50 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-[11px] font-semibold text-foreground truncate">{v.year} {v.make} {v.model}</p>
                    <p className="text-[10px] text-muted-foreground">{v.licensePlate} · {v.truckType || "Truck"}</p>
                  </div>
                  <div className="h-2 w-2 rounded-full bg-emerald-500 shrink-0" />
                </div>
              ))}
              {vehicleList.filter((v: any) => v.status === "active").length === 0 && (
                <p className="py-6 text-center text-xs text-muted-foreground">No active vehicles</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
