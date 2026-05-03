import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Truck, Users, Package, TrendingUp, MapPin, Plus, MessageSquare, Gauge,
  CreditCard, Building2, Container, ArrowRight, Activity, Clock,
  Radio, ShieldCheck, Wrench, DollarSign, BarChart3, FileText, UserCheck,
  Route, Shield, BookOpen, RefreshCw, Zap, Globe, Lock, Star,
  ChevronRight, AlertTriangle, CheckCircle, Server, Eye, Settings,
} from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";

function useAdminStats(token: string | null) {
  return useQuery({
    queryKey: ["admin-stats", token],
    enabled: !!token,
    queryFn: async () => {
      const [loads, drivers, vehicles, companies, subscriptions] = await Promise.all([
        fetch("/api/loads?limit=1", { headers: { Authorization: `Bearer ${token}` } }).then(r => r.json()),
        fetch("/api/drivers?limit=1", { headers: { Authorization: `Bearer ${token}` } }).then(r => r.json()),
        fetch("/api/vehicles?limit=1", { headers: { Authorization: `Bearer ${token}` } }).then(r => r.json()),
        fetch("/api/companies?limit=1", { headers: { Authorization: `Bearer ${token}` } }).then(r => r.json()),
        fetch("/api/subscriptions?limit=1", { headers: { Authorization: `Bearer ${token}` } }).then(r => r.json()),
      ]);
      return {
        totalLoads:          loads?.total        ?? (loads?.data?.length ?? 0),
        activeLoads:         (loads?.data ?? []).filter((l:any) => ["in_transit","assigned"].includes(l.status)).length,
        totalDrivers:        drivers?.total      ?? (drivers?.data?.length ?? 0),
        totalVehicles:       vehicles?.total     ?? (vehicles?.data?.length ?? 0),
        totalCompanies:      companies?.total    ?? (companies?.data?.length ?? 0),
        activeSubscriptions: subscriptions?.total ?? (subscriptions?.data?.length ?? 0),
      };
    },
  });
}

function useRecentLoads(token: string | null) {
  return useQuery({
    queryKey: ["recent-loads-admin", token],
    enabled: !!token,
    queryFn: async () => {
      const r = await fetch("/api/loads?limit=8&sort=createdAt&order=desc", { headers: { Authorization: `Bearer ${token}` } });
      const d = await r.json();
      return d?.data ?? [];
    },
  });
}

function useWallet(token: string | null) {
  return useQuery({
    queryKey: ["wallet-admin", token],
    enabled: !!token,
    queryFn: async () => {
      const r = await fetch("/api/wallet", { headers: { Authorization: `Bearer ${token}` } });
      return r.json();
    },
  });
}

const REVENUE_DATA = [
  { month: "Oca", revenue: 82000, loads: 41 },
  { month: "Şub", revenue: 94000, loads: 47 },
  { month: "Mar", revenue: 110000, loads: 55 },
  { month: "Nis", revenue: 103000, loads: 52 },
  { month: "May", revenue: 128000, loads: 64 },
  { month: "Haz", revenue: 145000, loads: 73 },
];

const STATUS_CFG: Record<string, { label: string; color: string; bg: string; border: string }> = {
  pending:    { label: "Bekliyor",   color: "text-amber-400",  bg: "bg-amber-500/10",  border: "border-amber-500/20"  },
  assigned:   { label: "Atandı",    color: "text-blue-400",   bg: "bg-blue-500/10",   border: "border-blue-500/20"   },
  in_transit: { label: "Yolda",     color: "text-violet-400", bg: "bg-violet-500/10", border: "border-violet-500/20" },
  delivered:  { label: "Teslim",    color: "text-emerald-400",bg: "bg-emerald-500/10",border: "border-emerald-500/20"},
  cancelled:  { label: "İptal",     color: "text-white/30",   bg: "bg-white/5",       border: "border-white/8"       },
};

const QUICK_ACTIONS = [
  { label: "Yük Oluştur",   href: "/loads/new",     icon: Package,    color: "from-blue-500 to-indigo-600",   glow: "rgba(99,102,241,0.25)"  },
  { label: "Dispatch",      href: "/dispatch",      icon: Radio,      color: "from-violet-500 to-purple-600", glow: "rgba(139,92,246,0.25)"  },
  { label: "Uyumluluk",     href: "/compliance",    icon: ShieldCheck,color: "from-emerald-500 to-teal-600",  glow: "rgba(16,185,129,0.25)"  },
  { label: "Bankacılık",    href: "/banking",       icon: DollarSign, color: "from-amber-500 to-orange-500",  glow: "rgba(245,158,11,0.25)"  },
  { label: "Şirketler",     href: "/companies",     icon: Building2,  color: "from-pink-500 to-rose-600",     glow: "rgba(236,72,153,0.25)"  },
  { label: "Admin Paneli",  href: "/admin",         icon: Settings,   color: "from-red-500 to-rose-600",      glow: "rgba(239,68,68,0.25)"   },
];

const SYSTEM_LINKS = [
  { label: "Güvenlik Tarayıcı", href: "/security",     icon: Shield,    badge: "Aktif" },
  { label: "Sistem Durumu",     href: "/system-status", icon: Server,    badge: "OK"    },
  { label: "Escrow Sistemi",    href: "/escrow",        icon: Lock,      badge: null    },
  { label: "AI Asistan",        href: "/ai",            icon: MessageSquare, badge: "Online" },
];

export default function Dashboard() {
  const { user, token } = useAuth();
  const { toast } = useToast();
  const { data: stats, isLoading: statsLoading, refetch } = useAdminStats(token);
  const { data: loads, isLoading: loadsLoading } = useRecentLoads(token);
  const { data: wallet } = useWallet(token);

  const kpis = [
    { label: "Toplam Yük",     value: statsLoading ? "—" : stats?.totalLoads    ?? "—", delta: "+12%", icon: Package,     grad: "from-blue-500 to-indigo-600",   glow: "rgba(99,102,241,0.2)"  },
    { label: "Aktif Yük",      value: statsLoading ? "—" : stats?.activeLoads   ?? "—", delta: "+5",   icon: TrendingUp,  grad: "from-violet-500 to-purple-600", glow: "rgba(139,92,246,0.2)"  },
    { label: "Sürücüler",      value: statsLoading ? "—" : stats?.totalDrivers  ?? "—", delta: null,   icon: Users,       grad: "from-emerald-500 to-teal-600",  glow: "rgba(16,185,129,0.2)"  },
    { label: "Araç Sayısı",    value: statsLoading ? "—" : stats?.totalVehicles ?? "—", delta: null,   icon: Truck,       grad: "from-amber-500 to-orange-500",  glow: "rgba(245,158,11,0.2)"  },
    { label: "Şirket",         value: statsLoading ? "—" : stats?.totalCompanies ?? "—", delta: null,  icon: Building2,   grad: "from-pink-500 to-rose-600",     glow: "rgba(236,72,153,0.2)"  },
    { label: "Abonelik",       value: statsLoading ? "—" : stats?.activeSubscriptions ?? "—", delta: null, icon: CreditCard, grad: "from-cyan-500 to-blue-600", glow: "rgba(6,182,212,0.2)"   },
  ];

  return (
    <div className="space-y-6 max-w-[1600px]">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <div className="h-5 w-5 rounded-md flex items-center justify-center" style={{ background: "linear-gradient(135deg,#6366F1,#8B5CF6)" }}>
              <Shield className="h-3 w-3 text-white" />
            </div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-red-400">Süper Admin Paneli</span>
          </div>
          <h1 className="text-2xl font-black text-white">Merhaba, {user?.firstName} 👋</h1>
          <p className="text-xs text-white/35 mt-0.5">Tüm sisteme sınırsız erişim · Tam yetki</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => refetch()} className="flex items-center gap-1.5 rounded-xl border border-white/8 px-3 py-1.5 text-xs text-white/40 hover:text-white/70 hover:bg-white/5 transition-all">
            <RefreshCw className="h-3.5 w-3.5" /> Yenile
          </button>
          <Link href="/admin" className="flex items-center gap-1.5 rounded-xl px-4 py-1.5 text-xs font-bold text-white transition-all" style={{ background: "linear-gradient(135deg,#6366F1,#8B5CF6)", boxShadow: "0 4px 16px rgba(99,102,241,0.35)" }}>
            <Settings className="h-3.5 w-3.5" /> Admin Paneli
          </Link>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3">
        {kpis.map(({ label, value, delta, icon: Icon, grad, glow }) => (
          <div key={label} className="rounded-2xl p-4 card-hover" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)", boxShadow: `0 0 20px ${glow}` }}>
            <div className={`h-9 w-9 rounded-xl mb-3 flex items-center justify-center bg-gradient-to-br ${grad}`} style={{ boxShadow: `0 4px 12px ${glow}` }}>
              <Icon className="h-4.5 w-4.5 text-white" />
            </div>
            <p className="text-xl font-black text-white">{statsLoading ? <Skeleton className="h-6 w-12" /> : value}</p>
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
              <p className="text-sm font-bold text-white">Gelir Analizi</p>
              <p className="text-[11px] text-white/35">Son 6 ay · $</p>
            </div>
            <div className="flex items-center gap-1.5 rounded-lg border border-emerald-500/20 bg-emerald-500/8 px-3 py-1">
              <TrendingUp className="h-3.5 w-3.5 text-emerald-400" />
              <span className="text-xs font-semibold text-emerald-400">+18.4%</span>
            </div>
          </div>
          <div className="h-44">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={REVENUE_DATA}>
                <defs>
                  <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366F1" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#6366F1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="month" tick={{ fontSize: 10, fill: "rgba(255,255,255,0.3)" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: "rgba(255,255,255,0.3)" }} axisLine={false} tickLine={false} tickFormatter={v => `$${(v/1000).toFixed(0)}K`} />
                <Tooltip
                  contentStyle={{ background: "#1a1f3e", border: "1px solid rgba(99,102,241,0.3)", borderRadius: 12, fontSize: 11 }}
                  formatter={(v: any) => [`$${Number(v).toLocaleString()}`, "Gelir"]}
                />
                <Area type="monotone" dataKey="revenue" stroke="#6366F1" strokeWidth={2.5} fill="url(#revGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Wallet + system */}
        <div className="space-y-4">
          {/* Wallet */}
          <div className="rounded-2xl p-5" style={{ background: "linear-gradient(135deg, rgba(99,102,241,0.12) 0%, rgba(139,92,246,0.08) 100%)", border: "1px solid rgba(99,102,241,0.2)" }}>
            <div className="flex items-center gap-2 mb-3">
              <DollarSign className="h-4 w-4 text-indigo-400" />
              <p className="text-xs font-bold text-white">Admin Cüzdan</p>
            </div>
            <p className="text-3xl font-black text-white mb-1">
              {wallet ? `$${Number(wallet.balance ?? 0).toLocaleString()}` : <Skeleton className="h-8 w-28" />}
            </p>
            <p className="text-[11px] text-white/35 mb-4">Kullanılabilir bakiye</p>
            <Link href="/banking" className="flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-bold text-white transition-all" style={{ background: "linear-gradient(135deg,#6366F1,#8B5CF6)" }}>
              Bankacılık <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {/* System status */}
          <div className="rounded-2xl p-4" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)" }}>
            <p className="text-xs font-bold text-white mb-3">Sistem Durumu</p>
            <div className="space-y-2">
              {SYSTEM_LINKS.map(({ label, href, icon: Icon, badge }) => (
                <Link key={href} href={href} className="flex items-center gap-2.5 rounded-xl px-3 py-2 hover:bg-white/5 transition-all group">
                  <Icon className="h-3.5 w-3.5 text-white/30 group-hover:text-indigo-400 transition-colors" />
                  <span className="text-[11px] text-white/50 group-hover:text-white/80 flex-1">{label}</span>
                  {badge && <span className="text-[9px] font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 rounded-full px-2 py-0.5">{badge}</span>}
                  <ChevronRight className="h-3 w-3 text-white/15 group-hover:text-white/40 transition-colors" />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div>
        <p className="text-xs font-bold text-white/40 uppercase tracking-widest mb-3">Hızlı İşlemler</p>
        <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3">
          {QUICK_ACTIONS.map(({ label, href, icon: Icon, color, glow }) => (
            <Link key={href} href={href}
              className={`rounded-2xl p-4 flex flex-col items-center gap-2.5 text-center card-hover border border-white/5 hover:border-white/10 transition-all group`}
              style={{ background: "rgba(255,255,255,0.03)" }}>
              <div className={`h-10 w-10 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center group-hover:scale-110 transition-transform`}
                style={{ boxShadow: `0 4px 16px ${glow}` }}>
                <Icon className="h-5 w-5 text-white" />
              </div>
              <span className="text-[11px] font-semibold text-white/60 group-hover:text-white/90 transition-colors">{label}</span>
            </Link>
          ))}
        </div>
      </div>

      {/* Recent loads */}
      <div className="rounded-2xl overflow-hidden" style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)" }}>
        <div className="flex items-center justify-between px-5 py-4" style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
          <p className="text-sm font-bold text-white">Son Yükler</p>
          <Link href="/loads" className="text-[11px] font-semibold text-indigo-400 hover:text-indigo-300 flex items-center gap-1">
            Tümü <ChevronRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="divide-y divide-white/4">
          {loadsLoading ? Array.from({length:5}).map((_,i) => (
            <div key={i} className="px-5 py-3 flex items-center gap-3">
              <Skeleton className="h-3 w-24" /><Skeleton className="h-3 w-40 flex-1" /><Skeleton className="h-5 w-16 rounded-full" />
            </div>
          )) : (loads as any[])?.slice(0,8).map((load: any) => {
            const s = STATUS_CFG[load.status] || STATUS_CFG.pending;
            return (
              <div key={load.id} className="flex items-center gap-4 px-5 py-3 hover:bg-white/3 transition-all">
                <span className="text-[10px] font-mono font-bold text-white/30 shrink-0 w-20">{load.loadNumber}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-[11px] font-semibold text-white truncate">{load.originCity} → {load.destinationCity}</p>
                  <p className="text-[10px] text-white/30">{load.commodity || "—"}</p>
                </div>
                {load.rate && <span className="text-[11px] font-bold text-emerald-400">${Number(load.rate).toLocaleString()}</span>}
                <span className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[9px] font-bold ${s.color} ${s.bg} ${s.border}`}>{s.label}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
