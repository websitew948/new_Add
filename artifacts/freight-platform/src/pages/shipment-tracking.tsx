import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Package, Search, MapPin, Truck, Clock, CheckCircle2, ArrowRight,
  DollarSign, Navigation,
} from "lucide-react";
import { useListLoads, useListDrivers, useListVehicles } from "@workspace/api-client-react";

const STATUS_TIMELINE = [
  { key: "pending",    label: "Pending",    icon: Clock,        desc: "Awaiting driver assignment" },
  { key: "assigned",   label: "Assigned",   icon: CheckCircle2, desc: "Driver assigned & confirmed" },
  { key: "in_transit", label: "In Transit", icon: Truck,        desc: "Load picked up — en route" },
  { key: "delivered",  label: "Delivered",  icon: CheckCircle2, desc: "Proof of delivery confirmed" },
];
const STATUS_ORDER: Record<string, number> = { pending: 0, assigned: 1, in_transit: 2, delivered: 3 };
const STATUS_CFG: Record<string, { label: string; cls: string }> = {
  pending:    { label: "Pending",    cls: "bg-amber-500/15 text-amber-400 border-amber-500/25"      },
  assigned:   { label: "Assigned",  cls: "bg-blue-500/15 text-blue-400 border-blue-500/25"          },
  in_transit: { label: "In Transit",cls: "bg-violet-500/15 text-violet-400 border-violet-500/25"   },
  delivered:  { label: "Delivered", cls: "bg-emerald-500/15 text-emerald-400 border-emerald-500/25" },
  cancelled:  { label: "Cancelled", cls: "bg-white/5 text-white/40 border-white/10"                 },
};

export default function ShipmentTracking() {
  const [query, setQuery]       = useState("");
  const [selected, setSelected] = useState<any>(null);

  const { data: loadsData,   isLoading } = useListLoads();
  const { data: driversData }             = useListDrivers();
  const { data: vehiclesData }            = useListVehicles();

  const loadList: any[]   = (loadsData as any)?.data || [];
  const driverList: any[] = (driversData as any)?.data || [];
  const vehicleList: any[]= (vehiclesData as any)?.data || [];

  const filtered = query.length >= 2
    ? loadList.filter(l =>
        l.loadNumber?.toLowerCase().includes(query.toLowerCase()) ||
        l.originCity?.toLowerCase().includes(query.toLowerCase()) ||
        l.destinationCity?.toLowerCase().includes(query.toLowerCase()) ||
        l.commodity?.toLowerCase().includes(query.toLowerCase()) ||
        String(l.id).includes(query))
    : loadList.slice(0, 20);

  const driver  = selected ? driverList.find((d: any) => d.id === selected.driverId)  : null;
  const vehicle = selected ? vehicleList.find((v: any) => v.id === selected.vehicleId) : null;
  const step    = selected ? (STATUS_ORDER[selected.status] ?? 0) : 0;

  const inTransitCount = loadList.filter(l => l.status === "in_transit").length;
  const pendingCount   = loadList.filter(l => l.status === "pending").length;
  const deliveredCount = loadList.filter(l => l.status === "delivered").length;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-base font-bold text-foreground">Shipment Tracking</h1>
          <p className="text-xs text-muted-foreground mt-0.5">Real-time visibility for every load — origin to delivery</p>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid gap-3 grid-cols-3">
        {[
          { label: "In Transit", value: inTransitCount, icon: Truck,        col: "text-violet-400", grad: "from-violet-500/10", border: "border-violet-500/15" },
          { label: "Pending",    value: pendingCount,   icon: Clock,        col: "text-amber-400",  grad: "from-amber-500/10",  border: "border-amber-500/15"  },
          { label: "Delivered",  value: deliveredCount, icon: CheckCircle2, col: "text-emerald-400",grad: "from-emerald-500/10",border: "border-emerald-500/15" },
        ].map(k => (
          <div key={k.label} className={`rounded-xl border ${k.border} bg-gradient-to-br ${k.grad} to-transparent p-3.5`}>
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-white/5 mb-2">
              <k.icon className={`h-3.5 w-3.5 ${k.col}`} />
            </div>
            <p className="text-[10px] text-muted-foreground">{k.label}</p>
            {isLoading ? <Skeleton className="h-6 w-10 mt-1 bg-white/5" /> : <p className="text-xl font-black text-foreground mt-0.5">{k.value}</p>}
          </div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-5">
        {/* Search / List */}
        <div className="lg:col-span-2 space-y-3">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
            <input className="w-full rounded-xl border border-border bg-background pl-9 pr-4 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/30" placeholder="Search by load #, city, commodity…" value={query} onChange={e => setQuery(e.target.value)} />
          </div>

          <div className="rounded-xl border border-border bg-card overflow-hidden">
            {isLoading ? (
              <div className="p-4 space-y-2">{[1,2,3,4,5].map(i => <Skeleton key={i} className="h-14 w-full bg-white/5" />)}</div>
            ) : filtered.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 gap-2">
                <Package className="h-8 w-8 text-white/10" />
                <p className="text-xs text-muted-foreground">No loads found</p>
              </div>
            ) : (
              <div className="divide-y divide-border max-h-[560px] overflow-y-auto">
                {filtered.map((l: any) => {
                  const cfg = STATUS_CFG[l.status] || STATUS_CFG.cancelled;
                  const isSel = selected?.id === l.id;
                  return (
                    <div key={l.id}
                      className={`px-4 py-3 cursor-pointer transition-colors ${isSel ? "bg-blue-500/10 border-l-2 border-blue-500" : "hover:bg-white/3"}`}
                      onClick={() => setSelected(isSel ? null : l)}>
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-xs font-mono font-bold text-blue-400">{l.loadNumber}</p>
                          <div className="flex items-center gap-1 mt-0.5 text-[11px] text-muted-foreground">
                            <MapPin className="h-3 w-3 shrink-0" />
                            <span>{l.originCity}, {l.originState}</span>
                            <ArrowRight className="h-3 w-3 shrink-0" />
                            <span>{l.destinationCity}, {l.destinationState}</span>
                          </div>
                          {l.commodity && <p className="text-[10px] text-muted-foreground/60 mt-0.5">{l.commodity}</p>}
                        </div>
                        <Badge className={`text-[10px] border shrink-0 ${cfg.cls}`}>{cfg.label}</Badge>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Detail Panel */}
        <div className="lg:col-span-3">
          {!selected ? (
            <div className="rounded-xl border border-border bg-card flex flex-col items-center justify-center py-20 gap-3">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-500/10">
                <Navigation className="h-8 w-8 text-blue-400" />
              </div>
              <p className="text-sm font-semibold text-foreground">Select a load to track</p>
              <p className="text-xs text-muted-foreground text-center max-w-xs">Click any load from the list to see full tracking details, driver info, and shipment timeline.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Header */}
              <div className="rounded-xl border border-border bg-card p-5">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <p className="text-lg font-black font-mono text-foreground">{selected.loadNumber}</p>
                    <div className="flex items-center gap-2 mt-1 flex-wrap">
                      <Badge className={`text-[10px] border ${STATUS_CFG[selected.status]?.cls || ""}`}>{STATUS_CFG[selected.status]?.label || selected.status}</Badge>
                      {selected.loadType && <Badge className="text-[10px] bg-white/5 text-white/40 border-white/10">{selected.loadType}</Badge>}
                      {selected.hazmat && <Badge className="text-[10px] bg-orange-500/15 text-orange-400 border-orange-500/25">HazMat</Badge>}
                      {selected.tempControlled && <Badge className="text-[10px] bg-cyan-500/15 text-cyan-400 border-cyan-500/25">Temp Controlled</Badge>}
                    </div>
                  </div>
                  {selected.rate && (
                    <div className="text-right">
                      <p className="text-[11px] text-muted-foreground">Rate</p>
                      <p className="text-xl font-black text-emerald-400">${Number(selected.rate).toLocaleString()}</p>
                      {selected.ratePerMile && <p className="text-[11px] text-muted-foreground">${Number(selected.ratePerMile).toFixed(2)}/mi</p>}
                    </div>
                  )}
                </div>
                {/* Route */}
                <div className="flex items-center gap-3 rounded-xl bg-muted/30 px-4 py-3">
                  <div className="text-center min-w-0">
                    <div className="flex items-center gap-1 mb-0.5">
                      <div className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                      <p className="text-xs font-bold text-foreground">{selected.originCity}, {selected.originState}</p>
                    </div>
                    {selected.pickupDate && <p className="text-[11px] text-muted-foreground">Pickup: {new Date(selected.pickupDate).toLocaleDateString()}</p>}
                  </div>
                  <div className="flex-1 flex flex-col items-center">
                    <div className="flex items-center gap-1 w-full">
                      <div className="flex-1 h-px bg-border" />
                      {selected.miles && <span className="text-[10px] text-muted-foreground shrink-0">{Number(selected.miles).toLocaleString()} mi</span>}
                      <div className="flex-1 h-px bg-border" />
                    </div>
                    <ArrowRight className="h-3.5 w-3.5 text-muted-foreground mt-0.5" />
                  </div>
                  <div className="text-center min-w-0">
                    <div className="flex items-center gap-1 mb-0.5">
                      <div className="h-2.5 w-2.5 rounded-full bg-red-500" />
                      <p className="text-xs font-bold text-foreground">{selected.destinationCity}, {selected.destinationState}</p>
                    </div>
                    {selected.deliveryDate && <p className="text-[11px] text-muted-foreground">Delivery: {new Date(selected.deliveryDate).toLocaleDateString()}</p>}
                  </div>
                </div>
              </div>

              {/* Status Timeline */}
              <div className="rounded-xl border border-border bg-card p-5">
                <p className="text-sm font-semibold text-foreground mb-5">Shipment Timeline</p>
                <div className="relative">
                  <div className="absolute left-4 top-5 bottom-5 w-px bg-border" />
                  <div className="space-y-0">
                    {STATUS_TIMELINE.map((s, i) => {
                      const done   = i <= step;
                      const active = i === step;
                      return (
                        <div key={s.key} className="relative flex items-start gap-4 pb-5">
                          <div className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 transition-all ${done ? active ? "border-blue-500 bg-blue-500 text-white" : "border-emerald-500 bg-emerald-500 text-white" : "border-border bg-background text-muted-foreground"}`}>
                            <s.icon className="h-3.5 w-3.5" />
                          </div>
                          <div className={`flex-1 pt-1 ${!done ? "opacity-40" : ""}`}>
                            <p className={`text-xs font-semibold ${active ? "text-blue-400" : done ? "text-foreground" : "text-muted-foreground"}`}>
                              {s.label} {active && <span className="text-blue-400">← Current</span>}
                            </p>
                            <p className="text-[11px] text-muted-foreground mt-0.5">{s.desc}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Cargo Details */}
              <div className="rounded-xl border border-border bg-card p-5">
                <p className="text-sm font-semibold text-foreground flex items-center gap-2 mb-4">
                  <Package className="h-4 w-4 text-blue-400" /> Cargo Details
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { label: "Commodity",     value: selected.commodity || "General Freight" },
                    { label: "Weight",        value: selected.weight ? `${Number(selected.weight).toLocaleString()} lbs` : "—" },
                    { label: "Load Type",     value: selected.loadType || "—" },
                    { label: "PO Number",     value: selected.poNumber || "—" },
                    { label: "Pieces",        value: selected.pieces ? `${selected.pieces} pcs` : "—" },
                    { label: "Temp Control",  value: selected.tempControlled ? `${selected.tempMin || "—"}°F – ${selected.tempMax || "—"}°F` : "N/A" },
                  ].map(item => (
                    <div key={item.label} className="rounded-xl bg-muted/30 p-3">
                      <p className="text-[10px] text-muted-foreground">{item.label}</p>
                      <p className="text-xs font-semibold text-foreground mt-0.5">{item.value}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Driver / Vehicle */}
              {(driver || vehicle) && (
                <div className="grid gap-3 sm:grid-cols-2">
                  {driver && (
                    <div className="rounded-xl border border-border bg-card p-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-500/10 text-blue-400 font-bold text-sm shrink-0">
                          {driver.firstName?.[0]}{driver.lastName?.[0]}
                        </div>
                        <div>
                          <p className="text-[10px] text-muted-foreground">Assigned Driver</p>
                          <p className="text-xs font-bold text-foreground">{driver.firstName} {driver.lastName}</p>
                          <p className="text-[11px] text-muted-foreground">CDL-{driver.licenseClass} · {driver.licenseState}</p>
                        </div>
                      </div>
                    </div>
                  )}
                  {vehicle && (
                    <div className="rounded-xl border border-border bg-card p-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-500/10 shrink-0">
                          <Truck className="h-4 w-4 text-orange-400" />
                        </div>
                        <div>
                          <p className="text-[10px] text-muted-foreground">Vehicle</p>
                          <p className="text-xs font-bold text-foreground">{vehicle.year} {vehicle.make} {vehicle.model}</p>
                          <p className="text-[11px] text-muted-foreground">{vehicle.licensePlate} · {vehicle.truckType || "Truck"}</p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
