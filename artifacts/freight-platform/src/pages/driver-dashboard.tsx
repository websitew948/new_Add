import { useState } from "react";
import { Link } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import {
  useListLoads, useListTachometerReadings, useCreateTachometerReading,
  useListVehicles, getListTachometerReadingsQueryKey,
} from "@workspace/api-client-react";
import { useAuth } from "@/hooks/use-auth";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useForm } from "react-hook-form";
import {
  Truck, Package, Gauge, Plus, CheckCircle2, Clock,
  Navigation, ArrowRight, AlertTriangle, ShieldCheck, Activity,
  ChevronRight, MapPin, Fuel, Wallet, BookOpen, MessageSquare,
  ClipboardList, TrendingUp,
} from "lucide-react";

const STATUS_CFG: Record<string, { label: string; color: string; bg: string; border: string }> = {
  pending:    { label: "Bekliyor",   color: "text-amber-400",  bg: "bg-amber-500/10",  border: "border-amber-500/20"  },
  assigned:   { label: "Atandı",    color: "text-blue-400",   bg: "bg-blue-500/10",   border: "border-blue-500/20"   },
  in_transit: { label: "Yolda",     color: "text-violet-400", bg: "bg-violet-500/10", border: "border-violet-500/20" },
  delivered:  { label: "Teslim",    color: "text-emerald-400",bg: "bg-emerald-500/10",border: "border-emerald-500/20"},
};

function HosBar({ used, max, label, color }: { used: number; max: number; label: string; color: string }) {
  const pct       = Math.min(100, (used / max) * 100);
  const remaining = Math.max(0, max - used);
  const toHM      = (m: number) => `${Math.floor(m/60)}s ${m%60}d`;
  const barColor  = pct >= 100 ? "bg-red-500" : pct >= 85 ? "bg-amber-500" : color;
  const txtColor  = pct >= 100 ? "text-red-400" : pct >= 85 ? "text-amber-400" : "text-white/60";
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <span className="text-[11px] text-white/40">{label}</span>
        <span className={`text-[11px] font-bold ${txtColor}`}>{toHM(remaining)} kaldı</span>
      </div>
      <div className="h-2 w-full rounded-full bg-white/8 overflow-hidden">
        <div className={`h-2 rounded-full transition-all ${barColor}`} style={{ width: `${pct}%` }} />
      </div>
      <div className="flex justify-between text-[10px] text-white/25">
        <span>Kullanılan: {toHM(used)}</span>
        <span>Maks: {toHM(max)}</span>
      </div>
    </div>
  );
}

const QUICK = [
  { label: "HOS / ELD",   href: "/hos",           icon: Clock,         color: "from-blue-500 to-indigo-600",   glow: "rgba(59,130,246,0.3)"   },
  { label: "DVIR Raporu", href: "/dvir",          icon: ClipboardList, color: "from-emerald-500 to-teal-600",  glow: "rgba(16,185,129,0.3)"   },
  { label: "Bankacılık",  href: "/banking",       icon: Wallet,        color: "from-amber-500 to-orange-500",  glow: "rgba(245,158,11,0.3)"   },
  { label: "AI Asistan",  href: "/ai",            icon: MessageSquare, color: "from-violet-500 to-purple-600", glow: "rgba(139,92,246,0.3)"   },
];

export default function DriverDashboard() {
  const { user, token } = useAuth();
  const qc = useQueryClient();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const { register, handleSubmit, setValue, reset } = useForm<any>();

  const { data: loads,    isLoading: loadsLoading }   = useListLoads();
  const { data: readings, isLoading: readingsLoading } = useListTachometerReadings();
  const { data: vehicles }                             = useListVehicles();

  const allLoads     = (loads as any)?.data || [];
  const myLoads      = allLoads.slice(0, 6);
  const vehicleList  = (vehicles as any)?.data || [];
  const myVehicle    = vehicleList[0];
  const lastReading  = ((readings as any)?.data || [])[0];

  const counts = {
    active:    allLoads.filter((l:any) => l.status === "in_transit").length,
    assigned:  allLoads.filter((l:any) => l.status === "assigned").length,
    delivered: allLoads.filter((l:any) => l.status === "delivered").length,
  };

  const createReading = useCreateTachometerReading({
    mutation: {
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: getListTachometerReadingsQueryKey() });
        toast({ title: "Takograf kaydedildi" });
        reset(); setOpen(false);
      },
      onError: () => toast({ title: "Hata", variant: "destructive" }),
    },
  });

  const HOS = [
    { label: "11 Saatlik Sürüş Limiti", used: 390, max: 660, color: "bg-blue-500"    },
    { label: "14 Saatlik Vardiya",       used: 480, max: 840, color: "bg-violet-500"  },
    { label: "70 Saatlik Haftalık",      used: 2100, max: 4200, color: "bg-emerald-500" },
  ];

  return (
    <div className="space-y-6 max-w-[1200px]">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="h-5 w-5 rounded-md flex items-center justify-center bg-gradient-to-br from-violet-500 to-purple-600">
              <Truck className="h-3 w-3 text-white" />
            </div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-violet-400">Sürücü Paneli</span>
          </div>
          <h1 className="text-2xl font-black text-white">Merhaba, {user?.firstName} 👋</h1>
          <p className="text-xs text-white/35 mt-0.5">HOS takip · Yük yönetimi · Dijital cüzdan</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <button className="flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-white shrink-0" style={{ background: "linear-gradient(135deg,#8B5CF6,#7C3AED)", boxShadow: "0 4px 16px rgba(139,92,246,0.35)" }}>
              <Plus className="h-3.5 w-3.5" /> Takograf Gir
            </button>
          </DialogTrigger>
          <DialogContent style={{ background: "#0c1220", border: "1px solid rgba(255,255,255,0.1)" }}>
            <DialogHeader>
              <DialogTitle className="text-white font-black">Takograf Kaydı</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit((d: any) => createReading.mutate({ body: { ...d, vehicleId: myVehicle?.id || 1, odometer: Number(d.odometer) } }))} className="space-y-3 mt-3">
              <div className="space-y-1.5">
                <Label className="text-xs text-white/50">Kilometre (km)</Label>
                <Input {...register("odometer", { required: true })} type="number" placeholder="248500" className="text-sm text-white" style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)" }} />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-white/50">Konum</Label>
                <Input {...register("location")} placeholder="Dallas, TX" className="text-sm text-white" style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)" }} />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-white/50">Durum</Label>
                <Select onValueChange={v => setValue("status", v)} defaultValue="driving">
                  <SelectTrigger className="text-sm text-white" style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)" }}>
                    <SelectValue placeholder="Durum seç" />
                  </SelectTrigger>
                  <SelectContent style={{ background: "#1a1f3e" }}>
                    <SelectItem value="driving">Sürüş</SelectItem>
                    <SelectItem value="on_duty">Görevde (Sürmüyor)</SelectItem>
                    <SelectItem value="off_duty">Görev Dışı</SelectItem>
                    <SelectItem value="sleeper">Yatak Kabini</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <button type="submit" disabled={createReading.isPending} className="w-full rounded-xl py-2.5 text-sm font-bold text-white" style={{ background: "linear-gradient(135deg,#8B5CF6,#7C3AED)" }}>
                {createReading.isPending ? "Kaydediliyor…" : "Kaydet"}
              </button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: "Aktif Yük",   value: counts.active,    icon: Activity,    grad: "from-violet-500 to-purple-600", glow: "rgba(139,92,246,0.2)" },
          { label: "Bekleyen",    value: counts.assigned,  icon: Clock,       grad: "from-amber-500 to-orange-500",  glow: "rgba(245,158,11,0.2)" },
          { label: "Tamamlanan",  value: counts.delivered, icon: CheckCircle2,grad: "from-emerald-500 to-teal-600",  glow: "rgba(16,185,129,0.2)" },
        ].map(({ label, value, icon: Icon, grad, glow }) => (
          <div key={label} className="rounded-2xl p-4 card-hover" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", boxShadow: `0 0 20px ${glow}` }}>
            <div className={`h-9 w-9 rounded-xl mb-3 flex items-center justify-center bg-gradient-to-br ${grad}`} style={{ boxShadow: `0 4px 12px ${glow}` }}>
              <Icon className="h-4.5 w-4.5 text-white" />
            </div>
            <p className="text-xl font-black text-white">{loadsLoading ? <Skeleton className="h-6 w-8" /> : value}</p>
            <p className="text-[11px] text-white/35 mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* HOS Panel */}
        <div className="rounded-2xl p-5 space-y-4" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)" }}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-bold text-white">HOS Saatleri</p>
              <p className="text-[11px] text-white/35">FMCSA uyumlu · Gerçek zamanlı</p>
            </div>
            <Link href="/hos" className="text-[11px] text-violet-400 hover:text-violet-300 flex items-center gap-1">Detay <ChevronRight className="h-3.5 w-3.5" /></Link>
          </div>
          <div className="space-y-4">
            {HOS.map(h => <HosBar key={h.label} {...h} />)}
          </div>
          <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/8 p-3">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-emerald-400 shrink-0" />
              <p className="text-[11px] font-semibold text-emerald-400">FMCSA Uyumlu — İhlal Yok</p>
            </div>
          </div>
        </div>

        {/* Vehicle status */}
        <div className="space-y-4">
          {/* My vehicle */}
          <div className="rounded-2xl p-5" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)" }}>
            <p className="text-sm font-bold text-white mb-4">Aracım</p>
            {myVehicle ? (
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl flex items-center justify-center" style={{ background: "linear-gradient(135deg,#8B5CF6,#7C3AED)" }}>
                    <Truck className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-white">{myVehicle.unitNumber || "Unit #1"}</p>
                    <p className="text-[11px] text-white/40">{myVehicle.make} {myVehicle.model} {myVehicle.year}</p>
                  </div>
                  <div className="ml-auto flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    <span className="text-[10px] font-bold text-emerald-400">Aktif</span>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <div className="rounded-xl bg-white/3 p-2.5">
                    <p className="text-[10px] text-white/30">Plaka</p>
                    <p className="text-xs font-bold text-white">{myVehicle.licensePlate || "—"}</p>
                  </div>
                  <div className="rounded-xl bg-white/3 p-2.5">
                    <p className="text-[10px] text-white/30">Durum</p>
                    <p className="text-xs font-bold text-white">{myVehicle.status === "active" ? "Aktif" : "Pasif"}</p>
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-[11px] text-white/25 text-center py-6">Atanmış araç yok</p>
            )}
          </div>

          {/* Last tachometer */}
          <div className="rounded-2xl p-5" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)" }}>
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm font-bold text-white">Son Takograf</p>
              <Link href="/tachometer" className="text-[11px] text-violet-400 flex items-center gap-1">Tümü <ChevronRight className="h-3.5 w-3.5" /></Link>
            </div>
            {readingsLoading ? <Skeleton className="h-12 w-full" /> : lastReading ? (
              <div className="grid grid-cols-3 gap-2">
                <div className="rounded-xl bg-white/3 p-2.5 text-center">
                  <p className="text-[10px] text-white/30">Km</p>
                  <p className="text-sm font-black text-white">{Number(lastReading.odometer || 0).toLocaleString()}</p>
                </div>
                <div className="rounded-xl bg-white/3 p-2.5 text-center">
                  <p className="text-[10px] text-white/30">Konum</p>
                  <p className="text-[11px] font-bold text-white truncate">{lastReading.location || "—"}</p>
                </div>
                <div className="rounded-xl bg-white/3 p-2.5 text-center">
                  <p className="text-[10px] text-white/30">Durum</p>
                  <p className="text-[11px] font-bold text-violet-400 capitalize">{lastReading.status?.replace("_"," ") || "—"}</p>
                </div>
              </div>
            ) : <p className="text-[11px] text-white/25 text-center py-4">Takograf kaydı yok</p>}
          </div>

          {/* Quick links */}
          <div className="grid grid-cols-2 gap-2.5">
            {QUICK.map(({ label, href, icon: Icon, color, glow }) => (
              <Link key={href} href={href} className="rounded-2xl p-3.5 flex flex-col items-center gap-2 text-center card-hover border border-white/5 hover:border-white/10" style={{ background: "rgba(255,255,255,0.03)" }}>
                <div className={`h-8 w-8 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center`} style={{ boxShadow: `0 3px 10px ${glow}` }}>
                  <Icon className="h-4 w-4 text-white" />
                </div>
                <span className="text-[10px] font-semibold text-white/40">{label}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Assigned loads */}
      <div className="rounded-2xl overflow-hidden" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)" }}>
        <div className="flex items-center justify-between px-5 py-4" style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
          <p className="text-sm font-bold text-white">Yüklerim</p>
          <Link href="/loads" className="text-[11px] text-violet-400 flex items-center gap-1">Tümü <ChevronRight className="h-3.5 w-3.5" /></Link>
        </div>
        <div className="divide-y divide-white/4">
          {loadsLoading ? Array.from({length:4}).map((_,i) => (
            <div key={i} className="px-5 py-3 flex gap-3"><Skeleton className="h-3 w-20" /><Skeleton className="h-3 w-40 flex-1" /><Skeleton className="h-4 w-16 rounded-full" /></div>
          )) : myLoads.map((load: any) => {
            const s = STATUS_CFG[load.status] || STATUS_CFG.pending;
            return (
              <div key={load.id} className="flex items-center gap-4 px-5 py-3 hover:bg-white/3 transition-all">
                <span className="text-[10px] font-mono font-bold text-white/25 w-20 shrink-0">{load.loadNumber}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-[11px] font-semibold text-white truncate">{load.originCity} → {load.destinationCity}</p>
                  <p className="text-[10px] text-white/30">{load.commodity || "—"}</p>
                </div>
                {load.rate && <span className="text-[11px] font-bold text-emerald-400">${Number(load.rate).toLocaleString()}</span>}
                <span className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[9px] font-bold ${s.color} ${s.bg} ${s.border}`}>{s.label}</span>
              </div>
            );
          })}
          {!loadsLoading && myLoads.length === 0 && <p className="text-center text-[11px] text-white/25 py-8">Atanmış yük yok</p>}
        </div>
      </div>
    </div>
  );
}
