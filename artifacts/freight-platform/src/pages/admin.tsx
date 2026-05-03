import { Link } from "wouter";
import { useGetAdminStats, useGetRevenueStats, useGetRecentActivity, useListUsers, useListSubscriptions, useListCompanies, useListDrivers, useListVehicles } from "@workspace/api-client-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { Users, Truck, Package, CreditCard, TrendingUp, Activity, DollarSign, Building2, MapPin, Plus } from "lucide-react";

const ROLE_CFG: Record<string, { label: string; cls: string }> = {
  admin:       { label: "Admin",       cls: "bg-red-500/15 text-red-400 border-red-500/25"         },
  dispatcher:  { label: "Dispatcher",  cls: "bg-blue-500/15 text-blue-400 border-blue-500/25"       },
  driver:      { label: "Driver",      cls: "bg-emerald-500/15 text-emerald-400 border-emerald-500/25" },
  shipper:     { label: "Shipper",     cls: "bg-violet-500/15 text-violet-400 border-violet-500/25" },
};

const PLAN_CFG: Record<string, { label: string; cls: string }> = {
  basic:        { label: "Basic",        cls: "bg-white/5 text-white/40 border-white/10"               },
  professional: { label: "Professional", cls: "bg-blue-500/15 text-blue-400 border-blue-500/25"        },
  enterprise:   { label: "Enterprise",   cls: "bg-violet-500/15 text-violet-400 border-violet-500/25"  },
};

export default function Admin() {
  const { data: stats, isLoading: statsLoading } = useGetAdminStats();
  const { data: revenue }       = useGetRevenueStats();
  const { data: activity }      = useGetRecentActivity();
  const { data: users }         = useListUsers();
  const { data: subscriptions } = useListSubscriptions();
  const { data: companies }     = useListCompanies();
  const { data: drivers }       = useListDrivers();
  const { data: vehicles }      = useListVehicles();

  const s           = stats as any;
  const revenueList = (revenue as any)?.monthly || [];
  const activityList= Array.isArray(activity) ? activity : [];
  const userList    = (users as any)?.data || [];
  const subList     = (subscriptions as any)?.data || [];
  const companyList = (companies as any)?.data || [];
  const driverList  = (drivers as any)?.data || [];
  const vehicleList = (vehicles as any)?.data || [];

  const monthlyRevenue = subList
    .filter((sub: any) => sub.status === "active")
    .reduce((acc: number, sub: any) => acc + Number(sub.monthlyRate || 0), 0);

  const platformStats = [
    { label: "Total Users",      value: s?.totalUsers       ?? userList.length,     icon: Users,      col: "text-blue-400",   grad: "from-blue-500/10",   border: "border-blue-500/15"   },
    { label: "Companies",        value: s?.totalCompanies   ?? companyList.length,  icon: Building2,  col: "text-teal-400",   grad: "from-teal-500/10",   border: "border-teal-500/15"   },
    { label: "Drivers",          value: s?.totalDrivers     ?? driverList.length,   icon: Users,      col: "text-violet-400", grad: "from-violet-500/10", border: "border-violet-500/15" },
    { label: "Vehicles",         value: s?.totalVehicles    ?? vehicleList.length,  icon: Truck,      col: "text-orange-400", grad: "from-orange-500/10", border: "border-orange-500/15" },
    { label: "Total Loads",      value: s?.totalLoads       ?? "—",                 icon: Package,    col: "text-indigo-400", grad: "from-indigo-500/10", border: "border-indigo-500/15" },
    { label: "Active Loads",     value: s?.activeLoads      ?? "—",                 icon: TrendingUp, col: "text-red-400",    grad: "from-red-500/10",    border: "border-red-500/15"    },
    { label: "Active Subs",      value: s?.activeSubscriptions ?? subList.filter((sub: any) => sub.status === "active").length, icon: CreditCard, col: "text-emerald-400", grad: "from-emerald-500/10", border: "border-emerald-500/15" },
    { label: "Monthly Revenue",  value: s?.totalRevenue ? `$${Number(s.totalRevenue).toLocaleString()}` : monthlyRevenue ? `$${monthlyRevenue.toLocaleString()}` : "—", icon: DollarSign, col: "text-emerald-400", grad: "from-emerald-500/10", border: "border-emerald-500/15" },
  ];

  const quickActions = [
    { label: "Add Load",    href: "/loads/new",     icon: Package   },
    { label: "Add Driver",  href: "/drivers/new",   icon: Users     },
    { label: "Add Vehicle", href: "/vehicles/new",  icon: Truck     },
    { label: "Add Company", href: "/companies/new", icon: Building2 },
    { label: "Live Tracking",href: "/tracking",     icon: MapPin    },
    { label: "Subscriptions",href: "/subscriptions",icon: CreditCard},
  ];

  const TH = ({ children }: { children: React.ReactNode }) => (
    <th className="px-4 py-3 text-left text-[10px] font-bold text-muted-foreground uppercase tracking-wider">{children}</th>
  );

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-base font-bold text-foreground">Admin Dashboard</h1>
          <p className="text-xs text-muted-foreground mt-0.5">Platform-wide statistics and management</p>
        </div>
      </div>

      {/* Stats grid */}
      <div className="grid gap-3 grid-cols-2 sm:grid-cols-4 lg:grid-cols-8">
        {platformStats.map(stat => (
          <div key={stat.label} className={`rounded-xl border ${stat.border} bg-gradient-to-br ${stat.grad} to-transparent p-3`}>
            <div className="flex h-6 w-6 items-center justify-center rounded-md bg-white/5 mb-2">
              <stat.icon className={`h-3.5 w-3.5 ${stat.col}`} />
            </div>
            {statsLoading ? <Skeleton className="h-5 w-10 bg-white/5" /> : <p className="text-base font-black text-foreground">{stat.value}</p>}
            <p className="text-[10px] text-muted-foreground mt-0.5 leading-tight">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Quick actions */}
      <div className="rounded-xl border border-border bg-card p-5">
        <p className="text-xs font-semibold text-foreground mb-3">Quick Actions</p>
        <div className="flex flex-wrap gap-2">
          {quickActions.map(action => (
            <Button key={action.label} asChild size="sm" className="bg-blue-500 hover:bg-blue-600 text-white text-xs gap-1.5 h-7 px-3 shadow-sm shadow-blue-500/20">
              <Link href={action.href}>
                <action.icon className="h-3 w-3" />{action.label}
              </Link>
            </Button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Revenue chart */}
        <div className="rounded-xl border border-border bg-card p-5">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="h-4 w-4 text-blue-400" />
            <p className="text-sm font-semibold text-foreground">Monthly Revenue</p>
          </div>
          {revenueList.length > 0 ? (
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={revenueList} margin={{ top: 0, right: 0, bottom: 0, left: -20 }}>
                <XAxis dataKey="month" tick={{ fontSize: 10, fill: "rgba(255,255,255,0.4)" }} />
                <YAxis tick={{ fontSize: 10, fill: "rgba(255,255,255,0.4)" }} />
                <Tooltip
                  contentStyle={{ background: "#1a1d23", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8, fontSize: 11, color: "#fff" }}
                  formatter={(v: any) => [`$${Number(v).toLocaleString()}`, "Revenue"]}
                />
                <Bar dataKey="revenue" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex h-44 items-center justify-center">
              <p className="text-xs text-muted-foreground">Loading revenue data…</p>
            </div>
          )}
        </div>

        {/* Recent Activity */}
        <div className="rounded-xl border border-border bg-card p-5">
          <div className="flex items-center gap-2 mb-4">
            <Activity className="h-4 w-4 text-blue-400" />
            <p className="text-sm font-semibold text-foreground">Recent Activity</p>
          </div>
          {activityList.length === 0 ? (
            <div className="flex h-44 items-center justify-center">
              <p className="text-xs text-muted-foreground">No recent activity</p>
            </div>
          ) : (
            <div className="space-y-1 max-h-44 overflow-y-auto">
              {activityList.slice(0, 10).map((a: any, i: number) => (
                <div key={i} className="flex items-start justify-between py-1.5 border-b border-border/40">
                  <div className="flex items-start gap-2">
                    <div className="mt-1.5 h-1.5 w-1.5 rounded-full bg-blue-400 shrink-0" />
                    <div>
                      <p className="text-[11px] text-foreground/70">{a.description || a.action}</p>
                      {a.entityType && <p className="text-[10px] text-muted-foreground/60">{a.entityType}</p>}
                    </div>
                  </div>
                  <span className="text-[10px] text-muted-foreground shrink-0 ml-2">
                    {a.createdAt ? new Date(a.createdAt).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }) : ""}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Users table */}
      <div className="rounded-xl border border-border bg-card overflow-hidden">
        <div className="px-5 py-4 border-b border-border flex items-center gap-2">
          <Users className="h-4 w-4 text-blue-400" />
          <p className="text-sm font-semibold text-foreground">Platform Users ({userList.length})</p>
        </div>
        {userList.length === 0 ? (
          <div className="py-8 text-center text-xs text-muted-foreground">No users found</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border bg-muted/30">
                  <TH>User</TH><TH>Email</TH><TH>Role</TH><TH>Status</TH><TH>Registered</TH>
                </tr>
              </thead>
              <tbody>
                {userList.map((u: any) => {
                  const rc = ROLE_CFG[u.role] || { label: u.role, cls: "bg-white/5 text-white/40 border-white/10" };
                  return (
                    <tr key={u.id} className="border-b border-border/50 hover:bg-white/3 transition-colors">
                      <td className="px-4 py-2.5">
                        <div className="flex items-center gap-2">
                          <div className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-500/10 text-blue-400 text-[10px] font-bold">
                            {u.firstName?.[0]}{u.lastName?.[0]}
                          </div>
                          <span className="text-xs text-foreground/80">{u.firstName} {u.lastName}</span>
                        </div>
                      </td>
                      <td className="px-4 py-2.5 text-xs text-muted-foreground">{u.email}</td>
                      <td className="px-4 py-2.5">
                        <Badge className={`text-[10px] border ${rc.cls}`}>{rc.label}</Badge>
                      </td>
                      <td className="px-4 py-2.5">
                        <Badge className={`text-[10px] border ${u.isActive ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/25" : "bg-white/5 text-white/40 border-white/10"}`}>
                          {u.isActive ? "Active" : "Inactive"}
                        </Badge>
                      </td>
                      <td className="px-4 py-2.5 text-[11px] text-muted-foreground">
                        {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : "—"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Subscriptions table */}
      <div className="rounded-xl border border-border bg-card overflow-hidden">
        <div className="px-5 py-4 border-b border-border flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CreditCard className="h-4 w-4 text-blue-400" />
            <p className="text-sm font-semibold text-foreground">Subscriptions ({subList.length})</p>
          </div>
          <Button asChild size="sm" variant="outline" className="h-6 text-[11px] gap-1 border-border">
            <Link href="/subscriptions"><Plus className="h-3 w-3" /> New Subscription</Link>
          </Button>
        </div>
        {subList.length === 0 ? (
          <div className="py-6 text-center text-xs text-muted-foreground">No subscriptions</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border bg-muted/30">
                  <TH>Company</TH><TH>Plan</TH><TH>Monthly Rate</TH><TH>Status</TH><TH>Next Billing</TH>
                </tr>
              </thead>
              <tbody>
                {subList.map((s: any) => {
                  const pc = PLAN_CFG[s.plan] || PLAN_CFG.basic;
                  return (
                    <tr key={s.id} className="border-b border-border/50 hover:bg-white/3 transition-colors">
                      <td className="px-4 py-2.5 text-xs text-foreground/80 font-medium">{s.companyName || `Company #${s.companyId}`}</td>
                      <td className="px-4 py-2.5"><Badge className={`text-[10px] border ${pc.cls}`}>{pc.label}</Badge></td>
                      <td className="px-4 py-2.5 text-xs font-bold text-emerald-400">${Number(s.monthlyRate).toLocaleString()}</td>
                      <td className="px-4 py-2.5">
                        <Badge className={`text-[10px] border ${s.status === "active" ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/25" : "bg-white/5 text-white/40 border-white/10"}`}>
                          {s.status === "active" ? "Active" : s.status === "cancelled" ? "Cancelled" : s.status}
                        </Badge>
                      </td>
                      <td className="px-4 py-2.5 text-[11px] text-muted-foreground">
                        {s.nextBillingDate ? new Date(s.nextBillingDate).toLocaleDateString() : "—"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Companies + Drivers quick view */}
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-border bg-card overflow-hidden">
          <div className="px-5 py-4 border-b border-border flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Building2 className="h-4 w-4 text-teal-400" />
              <p className="text-sm font-semibold text-foreground">Companies ({companyList.length})</p>
            </div>
            <Button asChild size="sm" variant="ghost" className="h-6 text-[11px] text-blue-400 hover:text-blue-300">
              <Link href="/companies">View All</Link>
            </Button>
          </div>
          {companyList.length === 0 ? (
            <div className="py-6 text-center text-xs text-muted-foreground">No companies</div>
          ) : (
            <div className="divide-y divide-border/40">
              {companyList.slice(0, 5).map((c: any) => (
                <div key={c.id} className="flex items-center justify-between px-4 py-2.5 hover:bg-white/3 transition-colors">
                  <div>
                    <p className="text-xs font-semibold text-foreground/80">{c.name}</p>
                    <p className="text-[11px] text-muted-foreground">{c.city || "Houston"}, {c.state || "TX"}</p>
                  </div>
                  <Badge className={`text-[10px] border ${c.isActive ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/25" : "bg-white/5 text-white/40 border-white/10"}`}>
                    {c.isActive ? "Active" : "Inactive"}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-xl border border-border bg-card overflow-hidden">
          <div className="px-5 py-4 border-b border-border flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-violet-400" />
              <p className="text-sm font-semibold text-foreground">Drivers ({driverList.length})</p>
            </div>
            <Button asChild size="sm" variant="ghost" className="h-6 text-[11px] text-blue-400 hover:text-blue-300">
              <Link href="/drivers">View All</Link>
            </Button>
          </div>
          {driverList.length === 0 ? (
            <div className="py-6 text-center text-xs text-muted-foreground">No drivers</div>
          ) : (
            <div className="divide-y divide-border/40">
              {driverList.slice(0, 5).map((d: any) => (
                <div key={d.id} className="flex items-center justify-between px-4 py-2.5 hover:bg-white/3 transition-colors">
                  <div>
                    <p className="text-xs font-semibold text-foreground/80">{d.firstName} {d.lastName}</p>
                    <p className="text-[11px] text-muted-foreground">{d.phone || "—"}</p>
                  </div>
                  <Badge className={`text-[10px] border ${d.status === "active" || d.status === "on_duty" ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/25" : "bg-white/5 text-white/40 border-white/10"}`}>
                    {d.status === "active" ? "Active" : d.status === "on_duty" ? "On Duty" : d.status || "—"}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
