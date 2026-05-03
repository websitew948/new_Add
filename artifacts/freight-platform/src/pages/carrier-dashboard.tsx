import { Link } from "wouter";
import { useGetAdminStats, useGetRecentActivity, useListLoads, useListDrivers, useListVehicles } from "@workspace/api-client-react";
import { useAuth } from "@/hooks/use-auth";
import { Skeleton } from "@/components/ui/skeleton";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import {
  Truck, Users, Package, TrendingUp, MapPin, Radio, ShieldCheck,
  Wrench, DollarSign, ArrowRight, Clock, Activity, Zap, Route,
  ChevronRight, Plus, BarChart3, CheckCircle, AlertTriangle,
} from "lucide-react";

const STATUS_CFG: Record<string, { label: string; color: string; bg: string; border: string }> = {
  pending:    { label: "Bekliyor",   color: "text-amber-400",  bg: "bg-amber-500/10",  border: "border-amber-500/20"  },
  assigned:   { label: "Atandı",    color: "text-blue-400",   bg: "bg-blue-500/10",   border: "border-blue-500/20"   },
  in_transit: { label: "Yolda",     color: "text-violet-400", bg: "bg-violet-500/10", border: "border-violet-500/20" },
  delivered:  { label: "Teslim",    color: "text-emerald-400",bg: "bg-emerald-500/10",border: "border-emerald-500/20"},
  cancelled:  { label: "İptal",     color: "text-white/30",   bg: "bg-white/5",       border: "border-white/8"       },
};

const REVENUE_DATA = [
  { m: "Oca", r: 52000 }, { m: "Şub", r: 61000 }, { m: "Mar", r: 58000 },
  { m: "Nis", r: 74000 }, { m: "May", r: 82000  }, { m: "Haz", r: 91000 },
];

const QUICK = [
  { label: "Yük Oluştur",    href: "/loads/new",    icon: Plus,       color: "from-blue-500 to-indigo-600",   glow: "rgba(99,102,241,0.3)"  },
  { label: "Dispatch",       href: "/dispatch",     icon: Radio,      color: "from-violet-500 to-purple-600", glow: "rgba(139,92,246,0.3)"  },
  { label: "Uyumluluk",      href: "/compliance",   icon: ShieldCheck,color: "from-emerald-500 to-teal-600",  glow: "rgba(16,185,129,0.3)"  },
  { label: "Güzergah",       href: "/route-calculator", icon: Route,  color: "from-amber-500 to-orange-500",  glow: "rgba(245,158,11,0.3)"  },
  { label: "Ödemeler",       href: "/settlements",  icon: DollarSign, color: "from-pink-500 to-rose-600",     glow: "rgba(236,72,153,0.3)"  },
  { label: "IFTA",           href: "/ifta",         icon: BarChart3,  color: "from-cyan-500 to-blue-600",     glow: "rgba(6,182,212,0.3)"   },
];

export default function CarrierDashboard() {
  const { user } = useAuth();
  const { data: stats, isLoading: statsLoading } = useGetAdminStats();
  const { data: loads }    = useListLoads();
  const { data: drivers }  = useListDrivers();
  const { data: vehicles } = useListVehicles();

  const s            = stats as any;
  const recentLoads  = ((loads as any)?.data || []).slice(0, 8);
  const driverList   = (drivers as any)?.data || [];
  const vehicleList  = (vehicles as any)?.data || [];

  const kpis = [
    { label: "Toplam Yük",   value: s?.totalLoads ?? "—",          delta: "+12%", icon: Package,    grad: "from-blue-500 to-indigo-600",   glow: "rgba(99,102,241,0.2)" },
    { label: "Aktif Yük",    value: s?.activeLoads ?? "—",         delta: "+5",   icon: TrendingUp, grad: "from-violet-500 to-purple-600", glow: "rgba(139,92,246,0.2)" },
    { label: "Sürücüler",    value: s?.totalDrivers ?? driverList.length, delta: null, icon: Users, grad: "from-emerald-500 to-teal-600",  glow: "rgba(16,185,129,0.2)" },
    { label: "Araç Sayısı",  value: s?.totalVehicles ?? vehicleList.length, delta: null, icon: Truck, grad: "from-amber-500 to-orange-500", glow: "rgba(245,158,11,0.2)" },
  ];

  return (
    <div className="space-y-6 max-w-[1400px]">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="h-5 w-5 rounded-md flex items-center justify-center bg-gradient-to-br from-blue-500 to-indigo-600">
              <Truck className="h-3 w-3 text-white" />
            </div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-blue-400">Taşıyıcı Paneli</span>
          </div>
          <h1 className="text-2xl font-black text-white">Merhaba, {user?.firstName} 👋</h1>
          <p className="text-xs text-white/35 mt-0.5">Filo yönetimi · Dispatch · Uyumluluk</p>
        </div>
        <Link href="/loads/new" className="flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-white shrink-0" style={{ background: "linear-gradient(135deg,#3B82F6,#6366F1)", boxShadow: "0 4px 16px rgba(59,130,246,0.35)" }}>
          <Plus className="h-3.5 w-3.5" /> Yük Oluştur
        </Link>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
        {kpis.map(({ label, value, delta, icon: Icon, grad, glow }) => (
          <div key={label} className="rounded-2xl p-4 card-hover" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", boxShadow: `0 0 20px ${glow}` }}>
            <div className={`h-9 w-9 rounded-xl mb-3 flex items-center justify-center bg-gradient-to-br ${grad}`} style={{ boxShadow: `0 4px 12px ${glow}` }}>
              <Icon className="h-4.5 w-4.5 text-white" />
            </div>
            <p className="text-xl font-black text-white">{statsLoading ? <Skeleton className="h-6 w-10" /> : value}</p>
            <div className="flex items-center justify-between mt-0.5">
              <p className="text-[11px] text-white/35">{label}</p>
              {delta && <span className="text-[10px] text-emerald-400 font-semibold">{delta}</span>}
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Revenue chart */}
        <div className="lg:col-span-2 rounded-2xl p-5" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)" }}>
          <div className="flex items-center justify-between mb-5">
            <div>
              <p className="text-sm font-bold text-white">Filo Geliri</p>
              <p className="text-[11px] text-white/35">Son 6 ay</p>
            </div>
            <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 rounded-full px-3 py-1">+18% ↑</span>
          </div>
          <div className="h-44">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={REVENUE_DATA}>
                <defs>
                  <linearGradient id="cGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="m" tick={{ fontSize: 10, fill: "rgba(255,255,255,0.3)" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: "rgba(255,255,255,0.3)" }} axisLine={false} tickLine={false} tickFormatter={v => `$${(v/1000).toFixed(0)}K`} />
                <Tooltip contentStyle={{ background: "#1a1f3e", border: "1px solid rgba(59,130,246,0.3)", borderRadius: 12, fontSize: 11 }} formatter={(v: any) => [`$${Number(v).toLocaleString()}`, "Gelir"]} />
                <Area type="monotone" dataKey="r" stroke="#3B82F6" strokeWidth={2.5} fill="url(#cGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Fleet status */}
        <div className="rounded-2xl p-5 space-y-4" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)" }}>
          <p className="text-sm font-bold text-white">Filo Durumu</p>
          <div className="space-y-3">
            {vehicleList.slice(0, 5).map((v: any, i: number) => (
              <div key={v.id || i} className="flex items-center gap-2.5">
                <div className={`h-2 w-2 rounded-full ${v.status === "active" ? "bg-emerald-400" : "bg-white/20"} shrink-0`} />
                <div className="flex-1 min-w-0">
                  <p className="text-[11px] font-semibold text-white truncate">{v.unitNumber || `Unit #${i+1}`}</p>
                  <p className="text-[10px] text-white/30">{v.make} {v.model}</p>
                </div>
                <span className="text-[10px] text-white/30">{v.currentCity || "—"}</span>
              </div>
            ))}
            {vehicleList.length === 0 && <p className="text-[11px] text-white/25 text-center py-4">Araç kaydı yok</p>}
          </div>
          <Link href="/vehicles" className="flex items-center justify-center gap-1.5 rounded-xl border border-white/8 py-2 text-[11px] font-semibold text-white/50 hover:text-white hover:bg-white/5 transition-all">
            Tüm Araçlar <ChevronRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* Quick actions */}
      <div>
        <p className="text-xs font-bold text-white/40 uppercase tracking-widest mb-3">Hızlı Erişim</p>
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
          {QUICK.map(({ label, href, icon: Icon, color, glow }) => (
            <Link key={href} href={href} className="rounded-2xl p-4 flex flex-col items-center gap-2 text-center card-hover border border-white/5 hover:border-white/10" style={{ background: "rgba(255,255,255,0.03)" }}>
              <div className={`h-9 w-9 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center`} style={{ boxShadow: `0 4px 14px ${glow}` }}>
                <Icon className="h-4.5 w-4.5 text-white" />
              </div>
              <span className="text-[10px] font-semibold text-white/50">{label}</span>
            </Link>
          ))}
        </div>
      </div>

      {/* Recent loads */}
      <div className="rounded-2xl overflow-hidden" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)" }}>
        <div className="flex items-center justify-between px-5 py-4" style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
          <p className="text-sm font-bold text-white">Aktif Yükler</p>
          <Link href="/loads" className="text-[11px] font-semibold text-blue-400 hover:text-blue-300 flex items-center gap-1">Tümü <ChevronRight className="h-3.5 w-3.5" /></Link>
        </div>
        <div className="divide-y divide-white/4">
          {recentLoads.map((load: any) => {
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
          {recentLoads.length === 0 && <p className="text-center text-[11px] text-white/25 py-8">Henüz yük oluşturulmadı</p>}
        </div>
      </div>
    </div>
  );
}
