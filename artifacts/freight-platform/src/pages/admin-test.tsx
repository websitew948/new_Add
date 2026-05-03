import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  CheckCircle2, XCircle, Play, RefreshCw, Shield, Database,
  Server, Lock, Key, Activity, Cpu, Globe, AlertTriangle, Clock
} from "lucide-react";

const BASE = "/api";
function authHeader() {
  return { "Authorization": `Bearer ${localStorage.getItem("biter_token")}`, "Content-Type": "application/json" };
}

const CATEGORY_ICONS: Record<string, any> = {
  "Veritabanı": Database,
  "Kimlik Doğrulama": Lock,
  "API Güvenliği": Shield,
  "Sistem": Server,
  "Şifreleme": Key,
  "Escrow": Globe,
};

export default function AdminTest() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [results, setResults] = useState<any>(null);
  const [progress, setProgress] = useState(0);

  const mutation = useMutation({
    mutationFn: async () => {
      setProgress(0);
      const iv = setInterval(() => setProgress(p => Math.min(p + 4, 92)), 200);
      try {
        const r = await fetch(`${BASE}/system-test/run`, {
          method: "POST",
          headers: authHeader(),
        });
        clearInterval(iv);
        setProgress(100);
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      } catch (err) {
        clearInterval(iv);
        setProgress(0);
        throw err;
      }
    },
    onSuccess: (data) => {
      setResults(data);
      toast({ title: `Test tamamlandı: ${data.passed}/${data.total} geçti` });
    },
    onError: (err: any) => {
      toast({ title: err.message, variant: "destructive" });
    },
  });

  const tests: any[] = results?.tests || [];
  const categories = [...new Set(tests.map((t: any) => {
    if (t.name.includes("Veritabanı") || t.name.includes("Tablo") || t.name.includes("Drizzle") || t.name.includes("Sorgu")) return "Veritabanı";
    if (t.name.includes("JWT") || t.name.includes("Auth") || t.name.includes("Bcrypt") || t.name.includes("TOKEN") || t.name.includes("SESSION")) return "Kimlik Doğrulama";
    if (t.name.includes("Güvenlik") || t.name.includes("Korumalı") || t.name.includes("Input")) return "API Güvenliği";
    if (t.name.includes("Health") || t.name.includes("CORS") || t.name.includes("JSON") || t.name.includes("Seed")) return "Sistem";
    if (t.name.includes("DATABASE") || t.name.includes("Ortam")) return "Sistem";
    if (t.name.includes("Escrow")) return "Escrow";
    return "Sistem";
  }))];

  function getCategory(name: string) {
    if (name.includes("Veritabanı") || name.includes("Tablo") || name.includes("Drizzle") || name.includes("Sorgu")) return "Veritabanı";
    if (name.includes("JWT") || name.includes("Auth") || name.includes("Bcrypt") || name.includes("TOKEN") || name.includes("SESSION")) return "Kimlik Doğrulama";
    if (name.includes("Güvenlik") || name.includes("Korumalı") || name.includes("Input")) return "API Güvenliği";
    if (name.includes("Escrow")) return "Escrow";
    return "Sistem";
  }

  return (
    <div className="space-y-5 max-w-4xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-base font-bold text-foreground flex items-center gap-2">
            <Activity className="h-5 w-5 text-blue-400" /> Sistem Test Paneli
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">Tek tuşla tüm sistemi test et — geçen testler yeşil, başarısız olanlar kırmızı</p>
        </div>
        <Button
          onClick={() => mutation.mutate()}
          disabled={mutation.isPending}
          className="gap-2 bg-blue-500 hover:bg-blue-600 text-white font-semibold"
        >
          {mutation.isPending
            ? <><RefreshCw className="h-4 w-4 animate-spin" />Test Ediliyor...</>
            : <><Play className="h-4 w-4" />Tüm Sistemi Test Et</>}
        </Button>
      </div>

      {mutation.isPending && (
        <div className="rounded-2xl border border-blue-500/20 bg-blue-500/5 p-6 space-y-3">
          <div className="flex items-center justify-between mb-1">
            <p className="text-sm font-semibold text-blue-400">Test çalışıyor...</p>
            <span className="text-xs text-muted-foreground">{progress}%</span>
          </div>
          <Progress value={progress} className="h-2 bg-white/5 [&>div]:bg-blue-500" />
          <p className="text-xs text-muted-foreground">Veritabanı, API, güvenlik, şifreleme ve escrow testleri yapılıyor...</p>
        </div>
      )}

      {results && !mutation.isPending && (
        <>
          <div className="grid grid-cols-4 gap-3">
            <div className="rounded-xl border border-blue-500/20 bg-blue-500/5 p-4 text-center">
              <p className="text-3xl font-black text-blue-400">{results.total}</p>
              <p className="text-[10px] text-muted-foreground mt-1 uppercase tracking-wide">Toplam Test</p>
            </div>
            <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4 text-center">
              <p className="text-3xl font-black text-emerald-400">{results.passed}</p>
              <p className="text-[10px] text-muted-foreground mt-1 uppercase tracking-wide">Geçti</p>
            </div>
            <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-4 text-center">
              <p className="text-3xl font-black text-red-400">{results.failed}</p>
              <p className="text-[10px] text-muted-foreground mt-1 uppercase tracking-wide">Başarısız</p>
            </div>
            <div className={`rounded-xl border p-4 text-center ${results.score >= 90 ? "border-emerald-500/20 bg-emerald-500/5" : results.score >= 70 ? "border-amber-500/20 bg-amber-500/5" : "border-red-500/20 bg-red-500/5"}`}>
              <p className={`text-3xl font-black ${results.score >= 90 ? "text-emerald-400" : results.score >= 70 ? "text-amber-400" : "text-red-400"}`}>{results.score}%</p>
              <p className="text-[10px] text-muted-foreground mt-1 uppercase tracking-wide">Puan</p>
            </div>
          </div>

          <div className={`rounded-2xl border p-4 flex items-center gap-3 ${results.score >= 90 ? "border-emerald-500/25 bg-emerald-500/10" : results.score >= 70 ? "border-amber-500/25 bg-amber-500/10" : "border-red-500/25 bg-red-500/10"}`}>
            {results.score >= 90
              ? <CheckCircle2 className="h-6 w-6 text-emerald-400 shrink-0" />
              : results.score >= 70
              ? <AlertTriangle className="h-6 w-6 text-amber-400 shrink-0" />
              : <XCircle className="h-6 w-6 text-red-400 shrink-0" />}
            <div>
              <p className={`font-bold text-sm ${results.score >= 90 ? "text-emerald-400" : results.score >= 70 ? "text-amber-400" : "text-red-400"}`}>
                {results.score >= 90 ? "Sistem tam düzende!" : results.score >= 70 ? "Küçük sorunlar mevcut" : "Kritik sorunlar tespit edildi"}
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">
                {new Date(results.runAt).toLocaleString("tr-TR")} tarihinde test edildi
              </p>
            </div>
          </div>

          <div className="space-y-4">
            {categories.map(cat => {
              const catTests = tests.filter((t: any) => getCategory(t.name) === cat);
              const catPass = catTests.filter((t: any) => t.pass).length;
              const Icon = CATEGORY_ICONS[cat] || Activity;
              return (
                <div key={cat} className="rounded-2xl border border-border bg-card overflow-hidden">
                  <div className="flex items-center justify-between px-5 py-3 border-b border-border bg-muted/20">
                    <div className="flex items-center gap-2">
                      <Icon className="h-4 w-4 text-muted-foreground" />
                      <p className="text-sm font-semibold text-foreground">{cat}</p>
                    </div>
                    <Badge className={`text-[10px] ${catPass === catTests.length ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/25" : catPass === 0 ? "bg-red-500/15 text-red-400 border-red-500/25" : "bg-amber-500/15 text-amber-400 border-amber-500/25"}`}>
                      {catPass}/{catTests.length}
                    </Badge>
                  </div>
                  <div className="divide-y divide-border">
                    {catTests.map((t: any, i: number) => (
                      <div key={i} className={`flex items-center justify-between px-5 py-3 ${t.pass ? "hover:bg-emerald-500/3" : "hover:bg-red-500/3"} transition-colors`}>
                        <div className="flex items-center gap-3 min-w-0">
                          <div className={`h-7 w-7 rounded-full flex items-center justify-center shrink-0 ${t.pass ? "bg-emerald-500/15" : "bg-red-500/15"}`}>
                            {t.pass
                              ? <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                              : <XCircle className="h-4 w-4 text-red-400" />}
                          </div>
                          <div className="min-w-0">
                            <p className={`text-sm font-medium truncate ${t.pass ? "text-foreground" : "text-red-300"}`}>{t.name}</p>
                            <p className="text-xs text-muted-foreground truncate">{t.detail}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3 shrink-0 ml-4">
                          <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${t.pass ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/25" : "bg-red-500/15 text-red-400 border-red-500/25"}`}>
                            {t.pass ? "GEÇTİ" : "BAŞARISIZ"}
                          </span>
                          {t.duration !== undefined && (
                            <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                              <Clock className="h-2.5 w-2.5" />{t.duration}ms
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {!results && !mutation.isPending && (
        <div className="flex flex-col items-center py-20 gap-4 text-muted-foreground">
          <div className="h-20 w-20 rounded-full bg-blue-500/10 border border-blue-500/20 flex items-center justify-center">
            <Play className="h-10 w-10 text-blue-400/50" />
          </div>
          <div className="text-center">
            <p className="text-base font-semibold text-foreground">Sistemi Test Et</p>
            <p className="text-sm mt-1">Yukarıdaki butona basarak tüm sistem bileşenlerini otomatik test et</p>
            <p className="text-xs mt-2 text-muted-foreground">Veritabanı, API, güvenlik, JWT, Bcrypt, Escrow — hepsi test edilir</p>
          </div>
        </div>
      )}
    </div>
  );
}
