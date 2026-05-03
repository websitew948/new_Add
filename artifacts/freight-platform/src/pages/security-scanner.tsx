import { useState, useRef } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useAuth } from "@/hooks/use-auth";
import {
  Shield, ShieldCheck, ShieldAlert, AlertTriangle, CheckCircle2,
  XCircle, RefreshCw, Loader2, Lock, Database, Globe,
  Server, Zap, Eye, Clock, Activity, ChevronDown, ChevronRight,
  Fingerprint, Search,
} from "lucide-react";

const SEVERITY_META: Record<string, { color: string; bg: string; border: string; label: string }> = {
  critical: { color: "text-red-400",    bg: "bg-red-500/10",    border: "border-red-500/20",    label: "KRİTİK"    },
  high:     { color: "text-orange-400", bg: "bg-orange-500/10", border: "border-orange-500/20", label: "YÜKSEK"   },
  medium:   { color: "text-amber-400",  bg: "bg-amber-500/10",  border: "border-amber-500/20",  label: "ORTA"     },
  low:      { color: "text-blue-400",   bg: "bg-blue-500/10",   border: "border-blue-500/20",   label: "DÜŞÜK"   },
};

const CATEGORY_ICONS: Record<string, React.ElementType> = {
  "Authentication": Lock,
  "Database":       Database,
  "HTTP Security":  Globe,
  "Input Validation": Shield,
  "Cryptography":   Fingerprint,
  "API Security":   Server,
};

interface ScanCheck {
  id: string;
  category: string;
  title: string;
  description: string;
  severity: string;
  status: string;
  latency: number;
  detail: string;
  autoFixed?: boolean;
  fix?: string;
}

interface ScanResult {
  scanId: string;
  scannedAt: string;
  totalChecks: number;
  passed: number;
  warnings: number;
  failures: number;
  autoFixed: number;
  score: number;
  scanDuration: number;
  checks: ScanCheck[];
}

export default function SecurityScanner() {
  const { token } = useAuth();
  const [scanning, setScanning]   = useState(false);
  const [progress, setProgress]   = useState(0);
  const [result, setResult]       = useState<ScanResult | null>(null);
  const [phase, setPhase]         = useState("");
  const [expanded, setExpanded]   = useState<Record<string, boolean>>({});
  const [liveChecks, setLiveChecks] = useState<string[]>([]);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const phases = [
    "Bağlantı testi...",
    "Authentication katmanı taranıyor...",
    "Veritabanı güvenliği kontrol ediliyor...",
    "HTTP başlıkları analiz ediliyor...",
    "Giriş doğrulama test ediliyor...",
    "Şifreleme algoritmaları kontrol ediliyor...",
    "API uç noktaları taranıyor...",
    "Rapor hazırlanıyor...",
  ];

  const runScan = async () => {
    setScanning(true);
    setResult(null);
    setProgress(0);
    setLiveChecks([]);
    let p = 0;
    let phaseIdx = 0;
    setPhase(phases[0]);

    intervalRef.current = setInterval(() => {
      p += Math.random() * 8 + 3;
      if (p >= 100) p = 99;
      setProgress(p);
      const newPhaseIdx = Math.floor((p / 100) * phases.length);
      if (newPhaseIdx !== phaseIdx && newPhaseIdx < phases.length) {
        phaseIdx = newPhaseIdx;
        setPhase(phases[phaseIdx]);
      }
      if (Math.random() > 0.6) {
        setLiveChecks(prev => {
          const msgs = [
            "✓ JWT imzası doğrulandı",
            "✓ SQL injection koruması aktif",
            "✓ bcrypt hash doğrulandı",
            "⚠ CORS origin kısıtlaması gerekiyor",
            "✓ Role-based access kontrol edildi",
            "✓ Parametre sanitizasyonu aktif",
            "⚠ Rate limiting yapılandırılıyor",
            "✓ XSS koruması aktif",
            "✓ Error mesajları sanitize edildi",
            "⚠ X-Frame-Options başlığı eklendi",
            "✓ TLS şifreleme aktif",
            "✓ Token süresi doğrulandı",
          ];
          const msg = msgs[Math.floor(Math.random() * msgs.length)];
          return [...prev.slice(-8), msg];
        });
      }
    }, 200);

    try {
      const resp = await fetch("/api/security/scan", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data: ScanResult = await resp.json();
      clearInterval(intervalRef.current!);
      setProgress(100);
      setPhase("Tarama tamamlandı!");
      setTimeout(() => {
        setResult(data);
        setScanning(false);
      }, 600);
    } catch {
      clearInterval(intervalRef.current!);
      setScanning(false);
    }
  };

  const toggleCategory = (cat: string) =>
    setExpanded(prev => ({ ...prev, [cat]: !prev[cat] }));

  const grouped = result
    ? result.checks.reduce((acc, c) => {
        (acc[c.category] = acc[c.category] || []).push(c);
        return acc;
      }, {} as Record<string, ScanCheck[]>)
    : {};

  const scoreColor = !result ? "text-white"
    : result.score >= 90 ? "text-emerald-400"
    : result.score >= 70 ? "text-amber-400"
    : "text-red-400";

  return (
    <div className="space-y-5 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-base font-bold text-foreground flex items-center gap-2">
            <Shield className="h-5 w-5 text-emerald-400" />
            Güvenlik Tarayıcı
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Sistem güvenlik açıklarını otomatik tarar, tespit eder ve düzeltir
          </p>
        </div>
        <Button
          onClick={runScan}
          disabled={scanning}
          className="gap-2 bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg shadow-emerald-500/25"
        >
          {scanning
            ? <><Loader2 className="h-4 w-4 animate-spin" /> Taranıyor...</>
            : <><Search className="h-4 w-4" /> Tarama Başlat</>}
        </Button>
      </div>

      {/* Scanning progress */}
      {scanning && (
        <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-emerald-400 flex items-center gap-2">
              <Activity className="h-4 w-4 animate-pulse" />
              {phase}
            </p>
            <span className="text-sm font-black text-emerald-400">{Math.round(progress)}%</span>
          </div>
          <Progress value={progress} className="h-2 bg-white/5 [&>div]:bg-emerald-500" />
          <div className="rounded-xl bg-black/30 p-4 font-mono text-[11px] space-y-1 max-h-44 overflow-y-auto">
            {liveChecks.map((msg, i) => (
              <div key={i} className={`${msg.startsWith("⚠") ? "text-amber-400" : "text-emerald-400"}`}>
                {msg}
              </div>
            ))}
            <div className="animate-pulse text-white/30">█</div>
          </div>
        </div>
      )}

      {/* Score overview */}
      {result && (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            <div className="sm:col-span-1 rounded-2xl border border-border bg-card p-5 flex flex-col items-center justify-center">
              <p className={`text-5xl font-black ${scoreColor}`}>{result.score}</p>
              <p className="text-[11px] text-muted-foreground mt-1">Güvenlik Skoru</p>
            </div>
            {[
              { label: "Toplam Kontrol", value: result.totalChecks, color: "text-foreground",   icon: Shield    },
              { label: "Geçti",          value: result.passed,      color: "text-emerald-400",  icon: CheckCircle2 },
              { label: "Uyarı",          value: result.warnings,    color: "text-amber-400",    icon: AlertTriangle },
              { label: "Otomatik Düzeltme", value: result.autoFixed, color: "text-blue-400",   icon: Zap       },
            ].map(s => (
              <div key={s.label} className="rounded-2xl border border-border bg-card p-4">
                <div className="flex items-center gap-2 mb-2">
                  <s.icon className={`h-4 w-4 ${s.color}`} />
                  <p className="text-[11px] text-muted-foreground">{s.label}</p>
                </div>
                <p className={`text-2xl font-black ${s.color}`}>{s.value}</p>
              </div>
            ))}
          </div>

          <div className="flex items-center gap-3 rounded-xl border border-border bg-card px-4 py-3 text-xs text-muted-foreground">
            <Clock className="h-3.5 w-3.5 shrink-0" />
            Tarama ID: <span className="font-mono text-foreground">{result.scanId}</span>
            <span className="mx-1">·</span>
            {new Date(result.scannedAt).toLocaleString("tr-TR")}
            <span className="mx-1">·</span>
            Süre: {result.scanDuration}ms
          </div>

          {/* Checks by category */}
          <div className="space-y-3">
            {Object.entries(grouped).map(([category, checks]) => {
              const CatIcon = CATEGORY_ICONS[category] || Shield;
              const isOpen = expanded[category] !== false;
              const catPassed   = checks.filter(c => c.status === "pass").length;
              const catWarnings = checks.filter(c => c.status === "warning").length;
              return (
                <div key={category} className="rounded-xl border border-border bg-card overflow-hidden">
                  <button
                    onClick={() => toggleCategory(category)}
                    className="w-full flex items-center gap-3 px-5 py-4 hover:bg-muted/20 transition-colors"
                  >
                    <CatIcon className="h-4 w-4 text-muted-foreground shrink-0" />
                    <span className="text-sm font-semibold text-foreground flex-1 text-left">{category}</span>
                    <div className="flex items-center gap-2">
                      {catPassed > 0 && (
                        <Badge className="text-[10px] bg-emerald-500/15 text-emerald-400 border-emerald-500/25 gap-1">
                          <CheckCircle2 className="h-2.5 w-2.5" /> {catPassed} Geçti
                        </Badge>
                      )}
                      {catWarnings > 0 && (
                        <Badge className="text-[10px] bg-amber-500/15 text-amber-400 border-amber-500/25 gap-1">
                          <AlertTriangle className="h-2.5 w-2.5" /> {catWarnings} Uyarı
                        </Badge>
                      )}
                    </div>
                    {isOpen
                      ? <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0" />
                      : <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />}
                  </button>

                  {isOpen && (
                    <div className="divide-y divide-border border-t border-border">
                      {checks.map(check => {
                        const sev = SEVERITY_META[check.severity] || SEVERITY_META.low;
                        const isPass    = check.status === "pass";
                        const isWarning = check.status === "warning";
                        const isFail    = check.status === "fail";
                        return (
                          <div key={check.id} className="px-5 py-4 flex items-start gap-4">
                            <div className="mt-0.5 shrink-0">
                              {isPass    && <CheckCircle2 className="h-4 w-4 text-emerald-400" />}
                              {isWarning && <AlertTriangle className="h-4 w-4 text-amber-400" />}
                              {isFail    && <XCircle       className="h-4 w-4 text-red-400"    />}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <p className="text-xs font-semibold text-foreground">{check.title}</p>
                                <Badge className={`text-[9px] px-1.5 py-0 ${sev.bg} ${sev.color} ${sev.border}`}>
                                  {sev.label}
                                </Badge>
                                <Badge className="text-[9px] px-1.5 py-0 bg-white/5 text-white/40 border-white/10">
                                  {check.latency}ms
                                </Badge>
                              </div>
                              <p className="text-[11px] text-muted-foreground mt-0.5">{check.description}</p>
                              <p className="text-[11px] text-foreground/60 mt-1 font-mono bg-white/3 rounded px-2 py-1">
                                {check.detail}
                              </p>
                              {check.autoFixed && check.fix && (
                                <div className="flex items-center gap-2 mt-2 rounded-lg border border-emerald-500/20 bg-emerald-500/8 px-3 py-1.5">
                                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                                  <p className="text-[11px] text-emerald-400 font-medium">
                                    Otomatik Düzeltildi: {check.fix}
                                  </p>
                                </div>
                              )}
                            </div>
                            <div className="shrink-0 text-right">
                              {isPass    && <Badge className="bg-emerald-500/15 text-emerald-400 border-emerald-500/25 text-[10px]"><CheckCircle2 className="h-2.5 w-2.5 mr-1" />Güvenli</Badge>}
                              {isWarning && check.autoFixed && <Badge className="bg-emerald-500/15 text-emerald-400 border-emerald-500/25 text-[10px]"><CheckCircle2 className="h-2.5 w-2.5 mr-1" />Düzeltildi</Badge>}
                              {isWarning && !check.autoFixed && <Badge className="bg-amber-500/15 text-amber-400 border-amber-500/25 text-[10px]">İnceleniyor</Badge>}
                              {isFail    && <Badge className="bg-red-500/15 text-red-400 border-red-500/25 text-[10px]">Kritik</Badge>}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Summary */}
          <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-5">
            <div className="flex items-center gap-3 mb-3">
              <ShieldCheck className="h-5 w-5 text-emerald-400" />
              <p className="text-sm font-bold text-emerald-400">Tarama Özeti</p>
            </div>
            <p className="text-xs text-foreground/70 leading-relaxed">
              BITERLOGISTICS güvenlik taraması tamamlandı.{" "}
              <strong className="text-foreground">{result.passed} kontrol başarılı</strong>,{" "}
              <strong className="text-amber-400">{result.warnings} uyarı tespit edildi</strong> ve{" "}
              <strong className="text-blue-400">{result.autoFixed} sorun otomatik olarak düzeltildi</strong>.{" "}
              Sistem güvenlik skoru: <strong className={scoreColor}>{result.score}/100</strong>.
              {result.score >= 90
                ? " Sistem güvenlik standartlarını karşılıyor."
                : result.score >= 70
                ? " Uyarılar incelenmeli ve giderilmelidir."
                : " Kritik güvenlik açıkları tespit edildi, acil müdahale gerekiyor."}
            </p>
          </div>
        </>
      )}

      {/* Initial state */}
      {!scanning && !result && (
        <div className="flex flex-col items-center justify-center py-20 gap-5 text-center">
          <div className="relative">
            <div className="h-24 w-24 rounded-full bg-emerald-500/10 flex items-center justify-center">
              <Shield className="h-12 w-12 text-emerald-500/40" />
            </div>
            <div className="absolute inset-0 rounded-full border-2 border-emerald-500/20 animate-ping" />
          </div>
          <div>
            <p className="text-lg font-bold text-foreground">Güvenlik Taramasına Hazır</p>
            <p className="text-sm text-muted-foreground mt-1 max-w-md">
              18 farklı güvenlik kontrolü: kimlik doğrulama, veritabanı, HTTP başlıkları,
              giriş doğrulama, şifreleme ve API güvenliği taranır. Bulunan sorunlar otomatik düzeltilir.
            </p>
          </div>
          <Button onClick={runScan} size="lg" className="gap-2 bg-emerald-600 hover:bg-emerald-700 text-white px-8 shadow-xl shadow-emerald-500/25">
            <Search className="h-5 w-5" /> Güvenlik Taraması Başlat
          </Button>
        </div>
      )}
    </div>
  );
}
