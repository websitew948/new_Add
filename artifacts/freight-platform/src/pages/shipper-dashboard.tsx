import { useState } from "react";
import { Link } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import {
  useListLoads, useCreateLoad, useListVehicleLocations, getListLoadsQueryKey,
} from "@workspace/api-client-react";
import { useAuth } from "@/hooks/use-auth";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { useForm } from "react-hook-form";
import {
  Package, MapPin, TrendingUp, Clock, CheckCircle2, Plus, ArrowRight,
  Navigation, Truck, Globe, FileText, DollarSign, Wallet, ChevronRight,
  BarChart3, Users, Star, Activity,
} from "lucide-react";

const STATUS_CFG: Record<string, { label: string; color: string; bg: string; border: string }> = {
  pending:    { label: "Bekliyor",   color: "text-amber-400",  bg: "bg-amber-500/10",  border: "border-amber-500/20"  },
  assigned:   { label: "Atandı",    color: "text-blue-400",   bg: "bg-blue-500/10",   border: "border-blue-500/20"   },
  in_transit: { label: "Yolda",     color: "text-violet-400", bg: "bg-violet-500/10", border: "border-violet-500/20" },
  delivered:  { label: "Teslim",    color: "text-emerald-400",bg: "bg-emerald-500/10",border: "border-emerald-500/20"},
  cancelled:  { label: "İptal",     color: "text-white/30",   bg: "bg-white/5",       border: "border-white/8"       },
};

const QUICK = [
  { label: "Yük Oluştur",     href: "/loads/new",         icon: Plus,      color: "from-emerald-500 to-teal-600",   glow: "rgba(16,185,129,0.3)" },
  { label: "Kargo Takip",     href: "/shipment-tracking", icon: Navigation,color: "from-blue-500 to-indigo-600",   glow: "rgba(59,130,246,0.3)"  },
  { label: "Belgeler",        href: "/documents",         icon: FileText,  color: "from-violet-500 to-purple-600", glow: "rgba(139,92,246,0.3)"  },
  { label: "Bankacılık",      href: "/banking",           icon: Wallet,    color: "from-amber-500 to-orange-500",  glow: "rgba(245,158,11,0.3)"  },
  { label: "Müşteri CRM",     href: "/customers",         icon: Users,     color: "from-pink-500 to-rose-600",     glow: "rgba(236,72,153,0.3)"  },
  { label: "Döviz Kurları",   href: "/currency",          icon: Globe,     color: "from-cyan-500 to-blue-600",     glow: "rgba(6,182,212,0.3)"   },
];

export default function ShipperDashboard() {
  const { user, token } = useAuth();
  const qc = useQueryClient();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const { register, handleSubmit, reset } = useForm<any>();

  const { data: loads, isLoading } = useListLoads();
  const { data: locations }        = useListVehicleLocations();

  const allLoads    = (loads as any)?.data || [];
  const vehicles    = (locations as any) || [];

  const counts = {
    total:     allLoads.length,
    pending:   allLoads.filter((l:any) => l.status === "pending").length,
    transit:   allLoads.filter((l:any) => l.status === "in_transit").length,
    delivered: allLoads.filter((l:any) => l.status === "delivered").length,
  };

  const createLoad = useCreateLoad({
    mutation: {
      onSuccess: () => {
        qc.invalidateQueries({ queryKey: getListLoadsQueryKey() });
        toast({ title: "Yük oluşturuldu" });
        reset(); setOpen(false);
      },
      onError: () => toast({ title: "Hata", variant: "destructive" }),
    },
  });

  return (
    <div className="space-y-6 max-w-[1400px]">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="h-5 w-5 rounded-md flex items-center justify-center bg-gradient-to-br from-emerald-500 to-teal-600">
              <Package className="h-3 w-3 text-white" />
            </div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-400">Gönderici Paneli</span>
          </div>
          <h1 className="text-2xl font-black text-white">Merhaba, {user?.firstName} 👋</h1>
          <p className="text-xs text-white/35 mt-0.5">Sevkiyat takibi · Belge yönetimi · Ödeme</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <button className="flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-white shrink-0" style={{ background: "linear-gradient(135deg,#10B981,#0D9488)", boxShadow: "0 4px 16px rgba(16,185,129,0.35)" }}>
              <Plus className="h-3.5 w-3.5" /> Yük Oluştur
            </button>
          </DialogTrigger>
          <DialogContent style={{ background: "#0c1220", border: "1px solid rgba(255,255,255,0.1)" }}>
            <DialogHeader>
              <DialogTitle className="text-white font-black">Yeni Yük Oluştur</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit((d: any) => createLoad.mutate({ body: { ...d, status: "pending" } }))} className="space-y-3 mt-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-xs text-white/50">Çıkış Şehri</Label>
                  <Input {...register("originCity", { required: true })} placeholder="Chicago" className="text-sm text-white" style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)" }} />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs text-white/50">Varış Şehri</Label>
                  <Input {...register("destinationCity", { required: true })} placeholder="Dallas" className="text-sm text-white" style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)" }} />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs text-white/50">Yük Türü</Label>
                  <Input {...register("commodity")} placeholder="Dry Goods" className="text-sm text-white" style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)" }} />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs text-white/50">Ücret ($)</Label>
                  <Input {...register("rate")} type="number" placeholder="4500" className="text-sm text-white" style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)" }} />
                </div>
                <div className="col-span-2 space-y-1.5">
                  <Label className="text-xs text-white/50">Ağırlık (lbs)</Label>
                  <Input {...register("weight")} type="number" placeholder="42000" className="text-sm text-white" style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)" }} />
                </div>
              </div>
              <button type="submit" disabled={createLoad.isPending} className="w-full rounded-xl py-2.5 text-sm font-bold text-white" style={{ background: "linear-gradient(135deg,#10B981,#0D9488)" }}>
                {createLoad.isPending ? "Oluşturuluyor…" : "Yük Oluştur"}
              </button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
        {[
          { label: "Toplam Yük",  value: counts.total,     icon: Package,    grad: "from-emerald-500 to-teal-600",  glow: "rgba(16,185,129,0.2)" },
          { label: "Bekleyen",    value: counts.pending,   icon: Clock,      grad: "from-amber-500 to-orange-500",  glow: "rgba(245,158,11,0.2)" },
          { label: "Yolda",       value: counts.transit,   icon: TrendingUp, grad: "from-blue-500 to-indigo-600",   glow: "rgba(59,130,246,0.2)" },
          { label: "Teslim",      value: counts.delivered, icon: CheckCircle2,grad:"from-violet-500 to-purple-600",glow: "rgba(139,92,246,0.2)" },
        ].map(({ label, value, icon: Icon, grad, glow }) => (
          <div key={label} className="rounded-2xl p-4 card-hover" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", boxShadow: `0 0 20px ${glow}` }}>
            <div className={`h-9 w-9 rounded-xl mb-3 flex items-center justify-center bg-gradient-to-br ${grad}`} style={{ boxShadow: `0 4px 12px ${glow}` }}>
              <Icon className="h-4.5 w-4.5 text-white" />
            </div>
            <p className="text-xl font-black text-white">{isLoading ? <Skeleton className="h-6 w-10" /> : value}</p>
            <p className="text-[11px] text-white/35 mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      {/* Map placeholder + Quick actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 rounded-2xl overflow-hidden" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)" }}>
          <div className="flex items-center justify-between px-5 py-4" style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
            <p className="text-sm font-bold text-white">Canlı Kargo Haritası</p>
            <Link href="/tracking" className="text-[11px] text-emerald-400 hover:text-emerald-300 flex items-center gap-1">Haritayı Aç <ChevronRight className="h-3.5 w-3.5" /></Link>
          </div>
          <div className="p-5">
            <svg viewBox="0 0 600 220" className="w-full rounded-xl">
              <rect width="600" height="220" rx="12" fill="rgba(255,255,255,0.02)" />
              {[0,1,2,3,4].map(i => <line key={`h${i}`} x1="0" y1={40 + i * 36} x2="600" y2={40 + i * 36} stroke="rgba(255,255,255,0.04)" strokeWidth="1" />)}
              {[0,1,2,3,4,5,6,7].map(i => <line key={`v${i}`} x1={70 + i * 68} y1="0" x2={70 + i * 68} y2="220" stroke="rgba(255,255,255,0.04)" strokeWidth="1" />)}
              <text x="300" y="118" textAnchor="middle" fontSize="10" fill="rgba(255,255,255,0.05)" fontWeight="700" letterSpacing="6">KÜRESEL İZLEME</text>
              {vehicles.slice(0,6).map((v: any, i: number) => {
                const x = 80 + (i * 89) % 440; const y = 50 + (i * 53) % 130;
                return (
                  <g key={i}>
                    <circle cx={x} cy={y} r="7" fill="#10B981" opacity="0.85" />
                    <circle cx={x} cy={y} r="14" fill="#10B981" opacity="0.1" />
                    <text x={x} y={y - 14} textAnchor="middle" fontSize="8" fill="rgba(255,255,255,0.45)" fontWeight="600">V{i+1}</text>
                  </g>
                );
              })}
              {vehicles.length === 0 && <text x="300" y="115" textAnchor="middle" fontSize="11" fill="rgba(255,255,255,0.15)">Aktif araç yok</text>}
            </svg>
          </div>
        </div>

        {/* Quick actions */}
        <div className="rounded-2xl p-5" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)" }}>
          <p className="text-sm font-bold text-white mb-4">Hızlı Erişim</p>
          <div className="grid grid-cols-2 gap-2.5">
            {QUICK.map(({ label, href, icon: Icon, color, glow }) => (
              <Link key={href} href={href} className="rounded-xl p-3.5 flex flex-col items-center gap-2 text-center card-hover border border-white/5 hover:border-white/10" style={{ background: "rgba(255,255,255,0.03)" }}>
                <div className={`h-8 w-8 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center`} style={{ boxShadow: `0 3px 10px ${glow}` }}>
                  <Icon className="h-4 w-4 text-white" />
                </div>
                <span className="text-[10px] font-semibold text-white/45">{label}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Recent shipments */}
      <div className="rounded-2xl overflow-hidden" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)" }}>
        <div className="flex items-center justify-between px-5 py-4" style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
          <p className="text-sm font-bold text-white">Sevkiyatlarım</p>
          <Link href="/loads" className="text-[11px] text-emerald-400 flex items-center gap-1">Tümü <ChevronRight className="h-3.5 w-3.5" /></Link>
        </div>
        <div className="divide-y divide-white/4">
          {isLoading ? Array.from({length:5}).map((_,i) => (
            <div key={i} className="px-5 py-3 flex gap-3"><Skeleton className="h-3 w-20" /><Skeleton className="h-3 w-40 flex-1" /><Skeleton className="h-4 w-16 rounded-full" /></div>
          )) : allLoads.slice(0, 8).map((load: any) => {
            const s = STATUS_CFG[load.status] || STATUS_CFG.pending;
            return (
              <div key={load.id} className="flex items-center gap-4 px-5 py-3 hover:bg-white/3 transition-all">
                <span className="text-[10px] font-mono font-bold text-white/25 w-20 shrink-0">{load.loadNumber}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-[11px] font-semibold text-white truncate">{load.originCity} → {load.destinationCity}</p>
                  <p className="text-[10px] text-white/30">{load.commodity || "—"} · {load.weight ? `${load.weight} lbs` : ""}</p>
                </div>
                {load.rate && <span className="text-[11px] font-bold text-emerald-400">${Number(load.rate).toLocaleString()}</span>}
                <span className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[9px] font-bold ${s.color} ${s.bg} ${s.border}`}>{s.label}</span>
              </div>
            );
          })}
          {!isLoading && allLoads.length === 0 && <p className="text-center text-[11px] text-white/25 py-8">Henüz sevkiyat yok</p>}
        </div>
      </div>
    </div>
  );
}
