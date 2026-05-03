import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import {
  LayoutDashboard, Truck, Map, Users, Settings, LogOut, MessageSquare,
  FileText, Building2, Gauge, CreditCard, Container, Package,
  Navigation, ClipboardList, ShieldCheck, DollarSign, BarChart3,
  Wrench, Radio, Clock, Route, UserCheck, Globe, Wallet, Activity,
  Server, Shield, BookOpen, Fingerprint, Lock, FlaskConical,
  ChevronRight,
} from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { ThemeToggle } from "@/components/theme-toggle";
import {
  Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupContent,
  SidebarGroupLabel, SidebarHeader, SidebarMenu, SidebarMenuButton,
  SidebarMenuItem, SidebarProvider, SidebarTrigger,
} from "@/components/ui/sidebar";

type NavItem  = { title: string; url: string; icon: React.ElementType };
type NavGroup = { group: string; items: NavItem[] };

const ROLE_META: Record<string, { labelTR: string; color: string; bg: string; dotColor: string }> = {
  admin:      { labelTR: "Süper Admin",  color: "text-red-400",     bg: "bg-red-500/15",     dotColor: "bg-red-400"    },
  dispatcher: { labelTR: "Taşıyıcı",    color: "text-blue-400",    bg: "bg-blue-500/15",    dotColor: "bg-blue-400"   },
  shipper:    { labelTR: "Gönderici",   color: "text-emerald-400", bg: "bg-emerald-500/15", dotColor: "bg-emerald-400"},
  driver:     { labelTR: "Sürücü",      color: "text-violet-400",  bg: "bg-violet-500/15",  dotColor: "bg-violet-400" },
};

function getNavGroups(role?: string): NavGroup[] {
  const ops: NavItem[] = [
    { title: "Dashboard",         url: "/dashboard",         icon: LayoutDashboard },
    { title: "Dispatch Board",    url: "/dispatch",          icon: Radio           },
    { title: "Yükler",            url: "/loads",             icon: Package         },
    { title: "Canlı Takip",       url: "/tracking",          icon: Navigation      },
    { title: "Belgeler",          url: "/documents",         icon: FileText        },
  ];
  const fleet: NavItem[] = [
    { title: "Sürücüler",         url: "/drivers",           icon: Users           },
    { title: "Araçlar",           url: "/vehicles",          icon: Truck           },
    { title: "Treylerler",        url: "/trailers",          icon: Container       },
    { title: "Bakım",             url: "/maintenance",       icon: Wrench          },
  ];
  const compliance: NavItem[] = [
    { title: "Uyumluluk",         url: "/compliance",        icon: ShieldCheck     },
    { title: "HOS / ELD",         url: "/hos",               icon: Clock           },
    { title: "DVIR",              url: "/dvir",              icon: ClipboardList   },
  ];
  const finance: NavItem[] = [
    { title: "Ödemeler",          url: "/settlements",       icon: DollarSign      },
    { title: "Escrow Sistemi",    url: "/escrow",            icon: Lock            },
    { title: "IFTA Raporları",    url: "/ifta",              icon: BarChart3       },
    { title: "Bankacılık",        url: "/banking",           icon: Wallet          },
    { title: "Döviz Kurları",     url: "/currency",          icon: Globe           },
    { title: "Abonelikler",       url: "/subscriptions",     icon: CreditCard      },
  ];
  const tools: NavItem[] = [
    { title: "Güzergah Hesapla",  url: "/route-calculator",  icon: Route           },
    { title: "Gönderi Takip",     url: "/shipment-tracking", icon: Package         },
    { title: "Müşteri CRM",       url: "/customers",         icon: UserCheck       },
    { title: "AI Asistan",        url: "/ai",                icon: MessageSquare   },
    { title: "Takograf",          url: "/tachometer",        icon: Gauge           },
    { title: "Kılavuz",           url: "/tutorial",          icon: BookOpen        },
  ];
  const system: NavItem[] = [
    { title: "Güvenlik",          url: "/security",          icon: Shield          },
    { title: "Sistem Testi",      url: "/admin-test",        icon: FlaskConical    },
    { title: "Sistem Durumu",     url: "/system-status",     icon: Server          },
    { title: "Şirketler",         url: "/companies",         icon: Building2       },
    { title: "Admin Paneli",      url: "/admin",             icon: Settings        },
  ];

  if (role === "admin") return [
    { group: "Operasyon",  items: ops        },
    { group: "Filo",       items: fleet      },
    { group: "Uyumluluk",  items: compliance },
    { group: "Finans",     items: finance    },
    { group: "Araçlar",    items: tools      },
    { group: "Sistem",     items: system     },
  ];
  if (role === "dispatcher") return [
    { group: "Operasyon",  items: ops        },
    { group: "Filo",       items: fleet      },
    { group: "Uyumluluk",  items: compliance },
    { group: "Finans",     items: finance.filter(i => i.title !== "Abonelikler") },
    { group: "Araçlar",    items: tools      },
  ];
  if (role === "shipper") return [
    { group: "Operasyon",  items: ops.filter(i => ["/dashboard","/loads","/tracking","/documents"].includes(i.url)) },
    { group: "Finans",     items: [finance[3], finance[4], finance[1]] },
    { group: "Araçlar",    items: [tools[1], tools[2], tools[3]] },
  ];
  if (role === "driver") return [
    { group: "İşlerim",    items: [ops[0], ops[2], ops[3]] },
    { group: "Uyumluluk",  items: [compliance[1], compliance[2]] },
    { group: "Finans",     items: [finance[3], finance[4]] },
    { group: "Araçlar",    items: [tools[3], tools[5]] },
  ];
  return [{ group: "Navigasyon", items: [ops[0], ops[2], ops[3], tools[3]] }];
}

export function AppLayout({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  const { user, logout } = useAuth();
  const navGroups = getNavGroups(user?.role);
  const meta    = ROLE_META[user?.role || ""] || { labelTR: user?.role || "Kullanıcı", color: "text-white/50", bg: "bg-white/10", dotColor: "bg-gray-400" };
  const initials = `${user?.firstName?.[0] || ""}${user?.lastName?.[0] || ""}`.toUpperCase() || "U";

  const currentTitle = navGroups
    .flatMap(g => g.items)
    .find(i => i.url === location || (i.url !== "/dashboard" && location.startsWith(i.url)))
    ?.title || "BITERLOGISTICS";

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-background text-foreground">
        {/* ── Sidebar ── */}
        <Sidebar className="border-r-0">
          <SidebarHeader className="px-3 py-4" style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
            <Link href="/dashboard" className="flex items-center gap-3 group px-1">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl shrink-0" style={{ background: "linear-gradient(135deg,#6366F1,#8B5CF6)", boxShadow: "0 4px 14px rgba(99,102,241,0.45)" }}>
                <Truck className="h-4 w-4 text-white" />
              </div>
              <div>
                <p className="text-[11px] font-black text-sidebar-foreground tracking-wider">BITERLOGISTICS</p>
                <p className="text-[8px] text-sidebar-foreground/25 mt-0.5 tracking-widest uppercase">Global Freight OS</p>
              </div>
            </Link>
          </SidebarHeader>

          {/* User identity card */}
          <div className="mx-3 mt-3 mb-1 rounded-xl px-3 py-2.5" style={{ background: "rgba(99,102,241,0.08)", border: "1px solid rgba(99,102,241,0.12)" }}>
            <div className="flex items-center gap-2.5">
              <div className="relative flex h-8 w-8 items-center justify-center rounded-full text-white text-xs font-black shrink-0"
                style={{ background: "linear-gradient(135deg,#6366F1,#8B5CF6)", boxShadow: "0 2px 10px rgba(99,102,241,0.4)" }}>
                {initials}
                <span className={`absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-[#0c1220] ${meta.dotColor} animate-pulse`} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-bold text-sidebar-foreground truncate">{user?.firstName} {user?.lastName}</p>
                <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[9px] font-bold ${meta.color} ${meta.bg} mt-0.5`}>
                  {meta.labelTR}
                </span>
              </div>
            </div>
          </div>

          <SidebarContent className="px-2 py-1">
            {navGroups.map((group) => (
              <SidebarGroup key={group.group} className="py-1">
                <SidebarGroupLabel className="text-[8px] font-black uppercase tracking-[0.12em] px-2.5 mb-1 text-sidebar-foreground/20">
                  {group.group}
                </SidebarGroupLabel>
                <SidebarGroupContent>
                  <SidebarMenu className="gap-0.5">
                    {group.items.map((item) => {
                      const isActive = location === item.url || (item.url !== "/dashboard" && location.startsWith(item.url));
                      return (
                        <SidebarMenuItem key={item.title}>
                          <SidebarMenuButton asChild isActive={isActive}>
                            <Link href={item.url}
                              className={`flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-[11px] font-medium transition-all ${
                                isActive
                                  ? "text-white font-semibold"
                                  : "text-sidebar-foreground/45 hover:text-sidebar-foreground/80 hover:bg-white/4"
                              }`}
                              style={isActive ? { background: "linear-gradient(135deg, rgba(99,102,241,0.25), rgba(139,92,246,0.15))", border: "1px solid rgba(99,102,241,0.25)", boxShadow: "0 2px 10px rgba(99,102,241,0.15)" } : {}}>
                              <item.icon className={`h-3.5 w-3.5 shrink-0 ${isActive ? "text-indigo-400" : ""}`} />
                              {item.title}
                              {isActive && <ChevronRight className="h-3 w-3 ml-auto text-indigo-400/60" />}
                            </Link>
                          </SidebarMenuButton>
                        </SidebarMenuItem>
                      );
                    })}
                  </SidebarMenu>
                </SidebarGroupContent>
              </SidebarGroup>
            ))}
          </SidebarContent>

          <SidebarFooter className="p-3" style={{ borderTop: "1px solid rgba(255,255,255,0.06)" }}>
            <button
              onClick={logout}
              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-[11px] text-sidebar-foreground/35 hover:text-red-400 transition-all hover:bg-red-500/8"
            >
              <LogOut className="h-3.5 w-3.5" />
              Çıkış Yap
            </button>
          </SidebarFooter>
        </Sidebar>

        {/* ── Main area ── */}
        <div className="flex flex-1 flex-col overflow-hidden min-w-0">
          {/* Top bar */}
          <header className="flex h-11 shrink-0 items-center gap-3 px-4 lg:px-5" style={{ borderBottom: "1px solid rgba(255,255,255,0.06)", background: "rgba(255,255,255,0.02)", backdropFilter: "blur(12px)" }}>
            <SidebarTrigger className="text-white/30 hover:text-white/70 -ml-1 transition-colors" />
            <div className="h-3.5 w-px bg-white/8" />
            <p className="text-[11px] font-semibold text-white/60 flex-1">{currentTitle}</p>
            <div className="flex items-center gap-1.5">
              <Link href="/system-status" className="hidden sm:flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[10px] font-medium transition-all hover:bg-white/5"
                style={{ border: "1px solid rgba(16,185,129,0.2)", color: "rgba(16,185,129,0.8)" }}>
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Aktif
              </Link>
              <Link href="/security" className="hidden sm:flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[10px] font-medium transition-all hover:bg-white/5"
                style={{ border: "1px solid rgba(99,102,241,0.2)", color: "rgba(99,102,241,0.8)" }}>
                <Shield className="h-3 w-3" />
                Güvenlik
              </Link>
              <Link href="/currency" className="hidden sm:flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[10px] font-medium text-white/35 transition-all hover:text-white/60 hover:bg-white/5"
                style={{ border: "1px solid rgba(255,255,255,0.08)" }}>
                <Globe className="h-3 w-3" />
                Kur
              </Link>
              <ThemeToggle />
            </div>
          </header>

          {/* Content */}
          <main className="flex-1 overflow-y-auto p-4 lg:p-6">
            {children}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
