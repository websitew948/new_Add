import { useState } from "react";
import { useListVehicleLocations, useTrackByPhone, getTrackByPhoneQueryKey } from "@workspace/api-client-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { MapPin, Phone, Truck, Gauge, Navigation, Search, X } from "lucide-react";

function MapDot({ lat, lng, label, status }: { lat: number; lng: number; label: string; status?: string }) {
  const minLat = 29.45, maxLat = 30.15, minLng = -95.9, maxLng = -94.9;
  const x = ((lng - minLng) / (maxLng - minLng)) * 560 + 20;
  const y = ((maxLat - lat) / (maxLat - minLat)) * 280 + 10;
  const isMoving = status === "in_transit";
  return (
    <g>
      <circle cx={x} cy={y} r={isMoving ? 10 : 8} fill={isMoving ? "#3b82f6" : "#6b7280"} opacity={0.9} />
      <circle cx={x} cy={y} r={isMoving ? 18 : 14} fill={isMoving ? "#3b82f6" : "#6b7280"} opacity={0.15} />
      <text x={x} y={y - 16} textAnchor="middle" fontSize="9" fill="rgba(255,255,255,0.7)" fontWeight="600">{label}</text>
    </g>
  );
}

const DEMO_PHONES = [
  { label: "Carlos Martinez", phone: "+1-713-555-0301" },
  { label: "Test Driver",      phone: "+1-713-555-0100" },
];

export default function Tracking() {
  const [phone, setPhone]             = useState("");
  const [searchPhone, setSearchPhone] = useState("");

  const { data: locations, isLoading } = useListVehicleLocations();
  const { data: phoneResult, isLoading: phoneLoading, error: phoneError } = useTrackByPhone(
    searchPhone || "_",
    { query: { queryKey: getTrackByPhoneQueryKey(searchPhone || "_"), enabled: !!searchPhone } }
  );

  const locationList = Array.isArray(locations) ? locations : [];
  const handleSearch = () => { const c = phone.trim(); if (!c) return; setSearchPhone(c); };
  const handleClear  = () => { setPhone(""); setSearchPhone(""); };

  const hasResult = phoneResult && typeof phoneResult === "object" && !Array.isArray(phoneResult) && Object.keys(phoneResult as object).length > 0;
  const pr = phoneResult as any;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-base font-bold text-foreground">Live Vehicle Tracking</h1>
        <p className="text-xs text-muted-foreground mt-0.5">Real-time vehicle locations — Houston, TX metro area</p>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {/* Map + Phone search */}
        <div className="lg:col-span-2 space-y-3">
          <div className="rounded-xl border border-border bg-card overflow-hidden">
            <div className="px-5 py-4 border-b border-border flex items-center gap-2">
              <Navigation className="h-4 w-4 text-blue-400" />
              <p className="text-sm font-semibold text-foreground">Houston Metro Area</p>
              <span className="ml-auto text-[11px] text-muted-foreground">{locationList.length} vehicles tracked</span>
            </div>
            <div className="p-4">
              <div className="rounded-xl border border-border overflow-hidden bg-[#0d1117]">
                <svg viewBox="0 0 600 300" className="w-full" style={{ minHeight: 220 }}>
                  <rect width="600" height="300" fill="#0d1117" />
                  {[0,1,2,3].map(i => <line key={i} x1={20 + i * 140} y1="10" x2={20 + i * 140} y2="290" stroke="rgba(255,255,255,0.04)" strokeWidth="1" />)}
                  {[0,1,2].map(i => <line key={i} x1="20" y1={10 + i * 140} x2="580" y2={10 + i * 140} stroke="rgba(255,255,255,0.04)" strokeWidth="1" />)}
                  <text x="200" y="150" fontSize="14" fill="rgba(59,130,246,0.15)" fontWeight="700">HOUSTON</text>
                  <line x1="0" y1="155" x2="600" y2="155" stroke="rgba(59,130,246,0.25)" strokeWidth="3" strokeDasharray="8,4" />
                  <text x="10" y="170" fontSize="8" fill="rgba(59,130,246,0.5)">I-10</text>
                  <line x1="280" y1="0" x2="300" y2="300" stroke="rgba(59,130,246,0.2)" strokeWidth="2" strokeDasharray="6,4" />
                  <text x="285" y="15" fontSize="8" fill="rgba(59,130,246,0.5)">I-45</text>
                  <line x1="20" y1="200" x2="580" y2="170" stroke="rgba(59,130,246,0.15)" strokeWidth="1.5" strokeDasharray="5,5" />
                  <text x="10" y="215" fontSize="7" fill="rgba(59,130,246,0.3)">Beltway 8</text>
                  {locationList.map((loc: any, i: number) =>
                    loc.latitude && loc.longitude ? (
                      <MapDot key={loc.vehicleId || i} lat={Number(loc.latitude)} lng={Number(loc.longitude)} label={loc.vehicleId ? `V${loc.vehicleId}` : `T${i + 1}`} status={loc.status} />
                    ) : null
                  )}
                  {locationList.length === 0 && (
                    <text x="300" y="160" textAnchor="middle" fontSize="11" fill="rgba(255,255,255,0.2)">No active vehicles</text>
                  )}
                  <text x="560" y="25" fontSize="10" fill="rgba(255,255,255,0.3)">N</text>
                  <line x1="565" y1="28" x2="565" y2="40" stroke="rgba(255,255,255,0.2)" strokeWidth="1.5" />
                </svg>
              </div>
              <div className="mt-2 flex items-center gap-4 text-[11px] text-muted-foreground">
                <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-blue-500 inline-block" /> In Transit</span>
                <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-white/30 inline-block" /> Idle</span>
              </div>
            </div>
          </div>

          {/* Phone search */}
          <div className="rounded-xl border border-border bg-card p-5">
            <div className="flex items-center gap-2 mb-4">
              <Phone className="h-4 w-4 text-blue-400" />
              <p className="text-sm font-semibold text-foreground">Track Driver by Phone Number</p>
            </div>
            <div className="space-y-3">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Input placeholder="+1-713-555-0301" value={phone} onChange={e => setPhone(e.target.value)} onKeyDown={e => e.key === "Enter" && handleSearch()} className="h-8 text-xs pr-7" />
                  {phone && (
                    <button type="button" onClick={handleClear} className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground/50 hover:text-foreground">
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
                <Button size="sm" onClick={handleSearch} className="bg-blue-500 hover:bg-blue-600 text-white text-xs h-8 gap-1" disabled={phoneLoading}>
                  <Search className="h-3.5 w-3.5" /> Search
                </Button>
              </div>
              <p className="text-[11px] text-muted-foreground">Phone format: <span className="font-mono text-foreground/60">+1-713-555-0301</span></p>

              <div>
                <p className="text-[11px] text-muted-foreground mb-1.5">Demo numbers:</p>
                <div className="flex flex-wrap gap-1.5">
                  {DEMO_PHONES.map(d => (
                    <button key={d.phone} type="button" onClick={() => { setPhone(d.phone); setSearchPhone(d.phone); }}
                      className="inline-flex items-center gap-1.5 rounded-full border border-border bg-white/3 px-2.5 py-1 text-[11px] text-foreground/70 hover:border-blue-500/30 hover:bg-blue-500/8 transition-colors">
                      <Phone className="h-2.5 w-2.5 text-muted-foreground" />
                      {d.label} — <span className="font-mono">{d.phone}</span>
                    </button>
                  ))}
                </div>
              </div>

              {phoneLoading && (
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <span className="h-3 w-3 rounded-full border-2 border-blue-500 border-t-transparent animate-spin" />
                  Searching…
                </div>
              )}
              {searchPhone && !phoneLoading && !hasResult && !phoneError && (
                <div className="rounded-xl border border-amber-500/25 bg-amber-500/8 px-3 py-2">
                  <p className="text-xs text-amber-400">No driver found for: <span className="font-mono font-medium">{searchPhone}</span></p>
                </div>
              )}
              {searchPhone && phoneError && (
                <div className="rounded-xl border border-red-500/25 bg-red-500/8 px-3 py-2">
                  <p className="text-xs text-red-400">Search failed. Check the phone number format.</p>
                </div>
              )}
              {hasResult && (
                <div className="rounded-xl border border-blue-500/25 bg-blue-500/8 p-4 space-y-2">
                  <p className="text-xs font-semibold text-blue-400 flex items-center gap-2">
                    <MapPin className="h-3.5 w-3.5" /> Driver / Vehicle Found
                  </p>
                  {pr.driver && (
                    <div className="text-[11px] text-blue-300/80 space-y-0.5">
                      <p><span className="font-semibold">Driver:</span> {pr.driver.firstName} {pr.driver.lastName}</p>
                      {pr.driver.licenseNumber && <p><span className="font-semibold">CDL:</span> {pr.driver.licenseNumber}</p>}
                    </div>
                  )}
                  {pr.vehicle && (
                    <div className="text-[11px] text-blue-300/80 space-y-0.5">
                      <p><span className="font-semibold">Vehicle:</span> {pr.vehicle.year} {pr.vehicle.make} {pr.vehicle.model}</p>
                      <p><span className="font-semibold">Plate:</span> {pr.vehicle.licensePlate}</p>
                    </div>
                  )}
                  {pr.location && (
                    <div className="text-[11px] text-blue-300/80 space-y-0.5">
                      <p><span className="font-semibold">Location:</span> {Number(pr.location.latitude).toFixed(4)}, {Number(pr.location.longitude).toFixed(4)}</p>
                      {pr.location.speed && <p><span className="font-semibold">Speed:</span> {pr.location.speed} mph</p>}
                      {pr.location.status && (
                        <Badge className={`text-[10px] border mt-1 ${pr.location.status === "in_transit" ? "bg-blue-500/15 text-blue-400 border-blue-500/25" : "bg-white/5 text-white/40 border-white/10"}`}>
                          {pr.location.status === "in_transit" ? "In Transit" : pr.location.status}
                        </Badge>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Vehicle list */}
        <div className="rounded-xl border border-border bg-card overflow-hidden">
          <div className="px-5 py-4 border-b border-border">
            <p className="text-sm font-semibold text-foreground">Active Vehicles</p>
          </div>
          <div className="p-3">
            {isLoading ? (
              <div className="space-y-2">{[1,2,3].map(i => <Skeleton key={i} className="h-16 w-full bg-white/5" />)}</div>
            ) : locationList.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10">
                <Truck className="h-6 w-6 text-white/10 mb-2" />
                <p className="text-xs text-muted-foreground">No active vehicles</p>
              </div>
            ) : (
              <div className="space-y-2">
                {locationList.map((loc: any, i: number) => (
                  <div key={loc.vehicleId || i} className="rounded-xl border border-border bg-white/2 p-3 hover:bg-white/4 transition-colors">
                    <div className="flex items-start justify-between mb-1.5">
                      <div className="flex items-center gap-1.5">
                        <Truck className="h-3.5 w-3.5 text-blue-400 shrink-0" />
                        <span className="text-xs font-semibold text-foreground">Vehicle #{loc.vehicleId || i + 1}</span>
                      </div>
                      <Badge className={`text-[9px] border shrink-0 ${loc.status === "in_transit" ? "bg-blue-500/15 text-blue-400 border-blue-500/25" : "bg-white/5 text-white/40 border-white/10"}`}>
                        {loc.status === "in_transit" ? "In Transit" : "Idle"}
                      </Badge>
                    </div>
                    {loc.latitude && (
                      <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
                        <MapPin className="h-3 w-3 shrink-0" />{Number(loc.latitude).toFixed(4)}, {Number(loc.longitude).toFixed(4)}
                      </div>
                    )}
                    {loc.speed > 0 && (
                      <div className="flex items-center gap-1 text-[10px] text-muted-foreground mt-0.5">
                        <Gauge className="h-3 w-3 shrink-0" />{loc.speed} mph
                      </div>
                    )}
                    {loc.updatedAt && (
                      <div className="text-[9px] text-muted-foreground/50 mt-0.5">
                        Updated: {new Date(loc.updatedAt).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" })}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
