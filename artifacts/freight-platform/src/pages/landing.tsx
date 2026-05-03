import { Link } from "wouter";
import {
  Truck, Globe, Shield, Zap, BarChart3, FileText, DollarSign, Radio,
  Route, Bitcoin, ArrowRight, CheckCircle, Star, Package, Clock,
  Lock, Wallet, ChevronRight, Activity, Map, Users, Fingerprint,
  Gauge, Building2, Sparkles, TrendingUp, Award, Cpu, Layers,
} from "lucide-react";

const FEATURES = [
  { icon: Radio,       title: "Akıllı Dispatch",        desc: "AI destekli yük eşleştirme ile 150+ ülkede gerçek zamanlı atama.",       color: "text-indigo-400",  glow: "rgba(99,102,241,0.15)",  border: "border-indigo-500/20",  bg: "bg-indigo-500/8"   },
  { icon: Shield,      title: "Global Uyumluluk",        desc: "FMCSA, AB taşımacılık ve uluslararası mevzuat otomatik takip.",           color: "text-emerald-400", glow: "rgba(16,185,129,0.15)",  border: "border-emerald-500/20", bg: "bg-emerald-500/8"  },
  { icon: Route,       title: "Rota Optimizasyonu",      desc: "Çok duraklı planlama — yakıt, tol ve trafik hesabı dahil.",              color: "text-violet-400",  glow: "rgba(139,92,246,0.15)",  border: "border-violet-500/20",  bg: "bg-violet-500/8"   },
  { icon: Clock,       title: "ELD / HOS Takibi",        desc: "FMCSA uyumlu elektronik kayıt — anlık sürücü saati uyarıları.",          color: "text-cyan-400",    glow: "rgba(6,182,212,0.15)",   border: "border-cyan-500/20",    bg: "bg-cyan-500/8"     },
  { icon: Wallet,      title: "Dijital Bankacılık",      desc: "Cüzdan, 6 haneli kod, QR ödeme, biyometrik güvenlik.",                  color: "text-amber-400",   glow: "rgba(245,158,11,0.15)",  border: "border-amber-500/20",   bg: "bg-amber-500/8"    },
  { icon: Bitcoin,     title: "Kripto Ödemeler",         desc: "BTC, ETH, USDT, BNB ile global fatura ödemeleri.",                     color: "text-orange-400",  glow: "rgba(249,115,22,0.15)",  border: "border-orange-500/20",  bg: "bg-orange-500/8"   },
  { icon: Fingerprint, title: "Biyometrik Güvenlik",     desc: "Face ID ve Parmak İzi ile ödeme onayı — bankacılık seviyesi.",          color: "text-pink-400",    glow: "rgba(236,72,153,0.15)",  border: "border-pink-500/20",    bg: "bg-pink-500/8"     },
  { icon: Globe,       title: "Canlı Döviz Kurları",     desc: "20+ fiat ve 6 kripto para anlık çevrim — gerçek zamanlı.",              color: "text-teal-400",    glow: "rgba(20,184,166,0.15)",  border: "border-teal-500/20",    bg: "bg-teal-500/8"     },
  { icon: BarChart3,   title: "IFTA & Analitik",         desc: "Otomatik çeyreklik yakıt vergisi ve derin operasyonel analiz.",         color: "text-blue-400",    glow: "rgba(59,130,246,0.15)",  border: "border-blue-500/20",    bg: "bg-blue-500/8"     },
  { icon: FileText,    title: "Belge Merkezi",           desc: "BOL, POD ve fatura üretimi — dijital imza ve bulut depolama.",          color: "text-indigo-400",  glow: "rgba(99,102,241,0.15)",  border: "border-indigo-500/20",  bg: "bg-indigo-500/8"   },
  { icon: Layers,      title: "Escrow Sistemi",          desc: "Güvenli ödeme emaneti — çift taraflı onay ile otomatik serbest bırakma.", color: "text-purple-400", glow: "rgba(168,85,247,0.15)", border: "border-purple-500/20",  bg: "bg-purple-500/8"   },
  { icon: Activity,    title: "Gerçek Zamanlı Takip",    desc: "Araç konumu, yük durumu ve anlık operasyon izleme.",                   color: "text-emerald-400", glow: "rgba(16,185,129,0.15)",  border: "border-emerald-500/20", bg: "bg-emerald-500/8"  },
];

const STATS = [
  { value: "12,400+", label: "Aktif Taşıyıcı",        icon: Truck     },
  { value: "$4.8B+",  label: "Taşınan Yük Değeri",    icon: Package   },
  { value: "150+",    label: "Desteklenen Ülke",       icon: Globe     },
  { value: "98.7%",   label: "Zamanında Teslim",       icon: TrendingUp},
];

const MEMBERSHIPS = [
  {
    role: "dispatcher",
    icon: Truck,
    title: "Taşıyıcı",
    subtitle: "Carrier / Fleet Owner",
    desc: "Filo sahibi ve taşıyıcılar için tam kapsamlı yönetim platformu",
    color: "from-blue-500 to-indigo-600",
    glow: "shadow-blue-500/25",
    border: "border-blue-500/25",
    tag: "En Popüler",
    features: ["Sınırsız araç & sürücü yönetimi", "AI destekli dispatch board", "HOS/ELD takibi", "IFTA otomatik hesap", "DOT/MC uyumluluk", "Filo analitik & raporlama"],
  },
  {
    role: "shipper",
    icon: Package,
    title: "Gönderici",
    subtitle: "Shipper / Broker",
    desc: "Yük sahipleri ve brokerlar için sevkiyat takip ve yönetim sistemi",
    color: "from-emerald-500 to-teal-600",
    glow: "shadow-emerald-500/25",
    border: "border-emerald-500/25",
    tag: null,
    features: ["Yük ilanı & broker bağlantısı", "Gerçek zamanlı kargo takibi", "Dijital BOL & POD", "Fatura & ödeme yönetimi", "Tedarikçi CRM", "Çok kanallı bildirimler"],
  },
  {
    role: "driver",
    icon: Gauge,
    title: "Sürücü",
    subtitle: "CDL Driver / Owner-Operator",
    desc: "Profesyonel sürücüler için mobil odaklı güçlü yönetim aracı",
    color: "from-violet-500 to-purple-600",
    glow: "shadow-violet-500/25",
    border: "border-violet-500/25",
    tag: null,
    features: ["Kişisel HOS takip dashboard'u", "DVIR dijital araç raporu", "Yerleşik navigasyon", "Dijital cüzdan & kripto", "Belge tarama & depolama", "Haftalık maaş raporu"],
  },
];

const TESTIMONIALS = [
  { quote: "BITERLOGISTICS dispatch süremizi %60 kısalttı. Global kur hesaplayıcı aylık binlerce dolar tasarruf sağlıyor.", name: "James Okafor",  role: "Filo Müdürü, Lagos & London",    stars: 5 },
  { quote: "Kripto ödeme entegrasyonu uluslararası fatura ödemelerinde oyunu değiştirdi. Artık banka havalesi gecikmesi yok.", name: "Ana Souza", role: "Direktör, São Paulo Logistics",  stars: 5 },
  { quote: "Dünya standartlarında uyumluluk takibi. FMCSA'dan AB mevzuatına tek platform.", name: "Erik Larsen",    role: "Operasyon Lideri, Kopenhag",     stars: 5 },
];

export default function Landing() {
  return (
    <div className="min-h-screen bg-[#040610] text-white overflow-x-hidden">
      {/* Ambient background */}
      <div className="pointer-events-none fixed inset-0 z-0">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 h-[900px] w-[900px] rounded-full" style={{ background: "radial-gradient(circle, rgba(99,102,241,0.08) 0%, rgba(99,102,241,0.02) 50%, transparent 70%)" }} />
        <div className="absolute top-1/4 right-0 h-[600px] w-[600px] rounded-full" style={{ background: "radial-gradient(circle, rgba(139,92,246,0.06) 0%, transparent 70%)" }} />
        <div className="absolute bottom-0 left-0 h-[500px] w-[500px] rounded-full" style={{ background: "radial-gradient(circle, rgba(59,130,246,0.05) 0%, transparent 70%)" }} />
        <div className="absolute inset-0 dot-grid opacity-100" />
      </div>

      {/* Navbar */}
      <nav className="relative z-20 flex items-center justify-between px-6 py-5 max-w-7xl mx-auto">
        <div className="flex items-center gap-3">
          <div className="relative flex h-10 w-10 items-center justify-center rounded-xl shrink-0" style={{ background: "linear-gradient(135deg, #6366F1, #8B5CF6)", boxShadow: "0 4px 20px rgba(99,102,241,0.5)" }}>
            <Truck className="h-5 w-5 text-white" />
          </div>
          <div>
            <span className="text-sm font-black tracking-wider">BITERLOGISTICS</span>
            <span className="ml-2 hidden sm:inline text-[9px] tracking-widest uppercase border border-white/10 rounded-full px-2 py-0.5 text-white/30">Global</span>
          </div>
        </div>
        <div className="hidden md:flex items-center gap-7 text-xs font-medium text-white/40">
          {[["Özellikler","#features"],["Üyelikler","#pricing"],["Uyumluluk","#compliance"],["Hakkında","#about"]].map(([l,h]) => (
            <a key={l} href={h} className="hover:text-white/80 transition-colors">{l}</a>
          ))}
        </div>
        <div className="flex items-center gap-2.5">
          <Link href="/login" className="rounded-xl px-4 py-2 text-xs font-semibold text-white/60 hover:text-white hover:bg-white/5 transition-all">
            Giriş Yap
          </Link>
          <Link href="/register" className="rounded-xl px-4 py-2 text-xs font-bold text-white flex items-center gap-1.5 transition-all btn-primary">
            Başla <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative z-10 pt-20 pb-32 px-6 text-center max-w-5xl mx-auto">
        <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/20 bg-indigo-500/8 px-4 py-2 mb-8">
          <Sparkles className="h-3.5 w-3.5 text-indigo-400" />
          <span className="text-xs font-semibold text-indigo-300">150+ ülkede aktif · Enterprise-grade güvenlik</span>
        </div>
        <h1 className="text-5xl sm:text-7xl font-black leading-[1.05] tracking-tight mb-7">
          <span className="text-white">Küresel Lojistiği</span>
          <br />
          <span className="gradient-text">Yeniden Tanımla</span>
        </h1>
        <p className="text-base sm:text-lg text-white/45 max-w-2xl mx-auto leading-relaxed mb-10">
          Dispatch, uyumluluk, bankacılık, kripto ödemeler, biyometrik güvenlik ve canlı döviz kurları — filonuzun global ölçekte çalışması için ihtiyacınız olan her şey tek platformda.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-16">
          <Link href="/register" className="flex items-center gap-2 rounded-2xl px-7 py-3.5 text-sm font-bold text-white transition-all btn-primary">
            Ücretsiz Başla <ArrowRight className="h-4 w-4" />
          </Link>
          <Link href="/login" className="flex items-center gap-2 rounded-2xl px-7 py-3.5 text-sm font-semibold text-white/70 border border-white/10 hover:border-white/20 hover:text-white hover:bg-white/5 transition-all">
            Demo Girişi <ChevronRight className="h-4 w-4" />
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-3xl mx-auto">
          {STATS.map(({ value, label, icon: Icon }) => (
            <div key={label} className="stat-card rounded-2xl p-5 text-center card-hover">
              <div className="flex justify-center mb-2">
                <Icon className="h-5 w-5 text-indigo-400" />
              </div>
              <p className="text-2xl font-black gradient-text-blue">{value}</p>
              <p className="text-[11px] text-white/35 mt-1">{label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="features" className="relative z-10 py-24 px-6 max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/8 px-4 py-2 mb-5">
            <Cpu className="h-3.5 w-3.5 text-emerald-400" />
            <span className="text-xs font-semibold text-emerald-300">Özellikler</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-black text-white mb-4">
            Lojistiğin Her Boyutu,<br /><span className="gradient-text">Tek Platformda</span>
          </h2>
          <p className="text-sm text-white/40 max-w-xl mx-auto">Enterprise-grade araçlar, sezgisel arayüzle.</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {FEATURES.map(({ icon: Icon, title, desc, color, glow, border, bg }) => (
            <div key={title} className={`glass-card rounded-2xl p-5 card-hover ${border}`} style={{ boxShadow: `0 0 40px ${glow}` }}>
              <div className={`h-10 w-10 rounded-xl ${bg} border ${border} flex items-center justify-center mb-4`}>
                <Icon className={`h-5 w-5 ${color}`} />
              </div>
              <p className="text-sm font-bold text-white mb-1.5">{title}</p>
              <p className="text-[12px] text-white/40 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Memberships / Pricing */}
      <section id="pricing" className="relative z-10 py-24 px-6 max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/20 bg-amber-500/8 px-4 py-2 mb-5">
            <Award className="h-3.5 w-3.5 text-amber-400" />
            <span className="text-xs font-semibold text-amber-300">Üyelik Planları</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-black text-white mb-4">
            Rolünüze Özel,<br /><span className="gradient-text-gold">Tam Kapsamlı Üyelik</span>
          </h2>
          <p className="text-sm text-white/40 max-w-xl mx-auto mb-3">Her üyelik tipine özel dashboard, araçlar ve özellikler.</p>
          <div className="inline-flex items-center gap-2 rounded-xl bg-white/5 border border-white/8 px-5 py-2.5">
            <span className="text-xs text-white/50">Tüm planlar</span>
            <span className="text-2xl font-black gradient-text">$999</span>
            <span className="text-xs text-white/50">/ay · Tüm özellikler dahil</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {MEMBERSHIPS.map(({ role, icon: Icon, title, subtitle, desc, color, glow, border, tag, features }) => (
            <div key={role} className={`relative glass-card rounded-3xl p-7 card-hover border ${border} ${tag ? "ring-1 ring-indigo-500/30" : ""}`}
              style={{ boxShadow: tag ? `0 8px 40px rgba(99,102,241,0.2)` : undefined }}>
              {tag && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <span className="rounded-full px-4 py-1 text-[10px] font-bold text-white" style={{ background: "linear-gradient(135deg,#6366F1,#8B5CF6)" }}>{tag}</span>
                </div>
              )}
              <div className={`h-12 w-12 rounded-2xl mb-5 flex items-center justify-center bg-gradient-to-br ${color}`} style={{ boxShadow: `0 4px 20px ${glow.replace("shadow-","rgba(")}` }}>
                <Icon className="h-6 w-6 text-white" />
              </div>
              <p className="text-lg font-black text-white">{title}</p>
              <p className="text-xs text-white/35 mb-3">{subtitle}</p>
              <p className="text-[12px] text-white/45 mb-5 leading-relaxed">{desc}</p>
              <div className="flex items-baseline gap-1.5 mb-6">
                <span className="text-3xl font-black gradient-text">$999</span>
                <span className="text-xs text-white/40">/ay</span>
              </div>
              <div className="space-y-2.5 mb-7">
                {features.map(f => (
                  <div key={f} className="flex items-start gap-2">
                    <CheckCircle className="h-3.5 w-3.5 text-emerald-400 shrink-0 mt-0.5" />
                    <span className="text-[12px] text-white/55">{f}</span>
                  </div>
                ))}
              </div>
              <Link href="/register" className={`flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-bold text-white transition-all w-full bg-gradient-to-r ${color} hover:opacity-90`} style={{ boxShadow: `0 4px 16px rgba(99,102,241,0.3)` }}>
                Üyelik Oluştur <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          ))}
        </div>

        <div className="mt-10 text-center">
          <p className="text-xs text-white/25">Kredi kartı gerekmez · SOC 2 Type II Uyumlu · 7/24 Destek · Sınırsız kullanım</p>
        </div>
      </section>

      {/* Testimonials */}
      <section className="relative z-10 py-20 px-6 max-w-6xl mx-auto">
        <div className="text-center mb-14">
          <h2 className="text-2xl sm:text-3xl font-black text-white mb-3">Dünya Genelinde <span className="gradient-text">Güvenilen Platform</span></h2>
          <p className="text-sm text-white/35">12,400+ taşıyıcı, gönderici ve sürücünün tercihi</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {TESTIMONIALS.map(({ quote, name, role, stars }) => (
            <div key={name} className="glass-card rounded-2xl p-6 border border-white/6">
              <div className="flex gap-0.5 mb-4">
                {Array.from({ length: stars }).map((_, i) => (
                  <Star key={i} className="h-3.5 w-3.5 text-amber-400 fill-amber-400" />
                ))}
              </div>
              <p className="text-[13px] text-white/60 leading-relaxed mb-5">"{quote}"</p>
              <div className="flex items-center gap-3">
                <div className="h-8 w-8 rounded-full flex items-center justify-center text-[11px] font-black text-white" style={{ background: "linear-gradient(135deg,#6366F1,#8B5CF6)" }}>
                  {name.split(" ").map(n => n[0]).join("")}
                </div>
                <div>
                  <p className="text-xs font-bold text-white">{name}</p>
                  <p className="text-[10px] text-white/35">{role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="relative z-10 py-24 px-6">
        <div className="max-w-3xl mx-auto text-center">
          <div className="glass-card rounded-3xl p-12 border border-indigo-500/15" style={{ boxShadow: "0 0 80px rgba(99,102,241,0.1)" }}>
            <div className="h-16 w-16 rounded-2xl mx-auto mb-6 flex items-center justify-center" style={{ background: "linear-gradient(135deg,#6366F1,#8B5CF6)", boxShadow: "0 8px 32px rgba(99,102,241,0.4)" }}>
              <Zap className="h-8 w-8 text-white" />
            </div>
            <h2 className="text-3xl font-black text-white mb-4">Bugün Başla</h2>
            <p className="text-sm text-white/45 max-w-lg mx-auto mb-8">
              Rolünüze özel üyelik oluşturun ve BITERLOGISTICS'in tüm gücünü keşfedin. Kurulum dakikalar içinde tamamlanır.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link href="/register" className="flex items-center gap-2 rounded-xl px-8 py-3.5 text-sm font-bold text-white transition-all btn-primary">
                Ücretsiz Başla <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/login" className="flex items-center gap-2 rounded-xl px-8 py-3.5 text-sm font-semibold text-white/60 border border-white/10 hover:border-white/20 hover:text-white transition-all">
                Demo Girişi
              </Link>
            </div>
            <p className="mt-6 text-xs text-white/20">admin@biterlogistics.com · password ile demo hesabına erişin</p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-white/5 py-10 px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg" style={{ background: "linear-gradient(135deg,#6366F1,#8B5CF6)" }}>
              <Truck className="h-3.5 w-3.5 text-white" />
            </div>
            <span className="text-xs font-black text-white/60">BITERLOGISTICS</span>
          </div>
          <p className="text-[11px] text-white/20">© 2026 BITERLOGISTICS Global · Tüm hakları saklıdır · SOC 2 Type II</p>
          <div className="flex items-center gap-2">
            <span className="flex items-center gap-1.5 text-[11px] text-emerald-400">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Sistem Aktif
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
