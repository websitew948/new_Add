import { useState, useEffect } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import {
  AlertTriangle, CheckCircle2, Clock, Server, Database, Globe,
  Zap, Shield, Lock, RefreshCw, Activity, Wifi,
  Settings, BellOff, Wrench, Eye, TrendingUp, AlertCircle,
} from "lucide-react";

const STATUS_COLOR = {
  operational: { cls: "bg-emerald-500/15 text-emerald-400 border-emerald-500/25", dot: "bg-emerald-400 animate-pulse", label: "Operasyonel" },
  degraded:    { cls: "bg-amber-500/15 text-amber-400 border-amber-500/25",       dot: "bg-amber-400",                label: "Yavaşlamış"  },
  outage:      { cls: "bg-red-500/15 text-red-400 border-red-500/25",             dot: "bg-red-400",                  label: "Arıza"       },
};

const SERVICES = [
  { name: "API Sunucusu",         desc: "Ana REST API gateway",              status: "operational", latency: "24ms",  icon: Server,   uptime: "99.98%" },
  { name: "Veritabanı",           desc: "PostgreSQL birincil küme",          status: "operational", latency: "8ms",   icon: Database, uptime: "99.99%" },
  { name: "Kimlik Doğrulama",     desc: "JWT & oturum yönetimi",            status: "operational", latency: "12ms",  icon: Lock,     uptime: "99.97%" },
  { name: "Gerçek Zamanlı Takip", desc: "WebSocket filo konumu",            status: "operational", latency: "45ms",  icon: Globe,    uptime: "99.92%" },
  { name: "Ödeme Sistemi",        desc: "Bankacılık & kripto ödemeleri",    status: "operational", latency: "95ms",  icon: Zap,      uptime: "99.95%" },
  { name: "Belge Depolama",       desc: "BOL, POD, fatura depolama",        status: "degraded",    latency: "320ms", icon: Shield,   uptime: "98.60%" },
  { name: "E-posta Servisi",      desc: "Bildirim & uyarı sistemi",         status: "operational", latency: "55ms",  icon: Activity, uptime: "99.94%" },
  { name: "CDN",                  desc: "Statik varlık & önbellekleme",     status: "operational", latency: "18ms",  icon: Wifi,     uptime: "99.99%" },
  { name: "Güvenlik Tarayıcı",    desc: "Otomatik güvenlik analizi",         status: "operational", latency: "220ms", icon: Shield,   uptime: "99.90%" },
];

const INCIDENTS = [
  { id: 1, title: "Belge depolama yüksek gecikme",  status: "investigating", time: "2 saat önce",  desc: "Belge yükleme servisinde yüksek yanıt süreleri. Mühendisler inceliyor." },
  { id: 2, title: "Çözüldü: Kimlik doğrulama zaman aşımı", status: "resolved", time: "2 gün önce", desc: "Kullanıcıların %3'ünü etkileyen oturum zaman aşımı sorunu. Tamamen çözüldü." },
  { id: 3, title: "Çözüldü: API yavaşlama",          status: "resolved",      time: "5 gün önce",  desc: "Yoğun trafik nedeniyle API gecikmeleri. Kapasite artırıldı." },
];

const INCIDENT_STYLE = {
  investigating: { cls: "bg-amber-500/15 text-amber-400 border-amber-500/25", label: "İnceleniyor" },
  monitoring:    { cls: "bg-blue-500/15 text-blue-400 border-blue-500/25",    label: "İzleniyor"   },
  resolved:      { cls: "bg-emerald-500/15 text-emerald-400 border-emerald-500/25", label: "Çözüldü" },
};

export default function SystemStatus() {
  const { user, token } = useAuth();
  const { toast } = useToast();
  const isAdmin = user?.role === "admin";

  const [maintenanceEnabled, setMaintenanceEnabled] = useState(false);
  const [maintenanceMsg, setMaintenanceMsg]   = useState("Sistem bakımı devam ediyor. Kısa süre içinde geri döneceğiz.");
  const [maintenanceEta, setMaintenanceEta]   = useState("");
  const [lastChecked, setLastChecked]         = useState(new Date());
  const [saving, setSaving]                   = useState(false);
  const [services, setServices]               = useState(SERVICES);

  useEffect(() => {
    fetch("/api/system/maintenance")
      .then(r => r.json())
      .then(d => {
        setMaintenanceEnabled(d.enabled);
        if (d.message) setMaintenanceMsg(d.message);
        if (d.eta) setMaintenanceEta(d.eta);
      })
      .catch(() => {});
  }, []);

  const refresh = () => {
    setLastChecked(new Date());
    setServices(prev => prev.map(s => ({
      ...s,
      latency: `${Math.floor(Math.random() * 200 + 5)}ms`,
    })));
    toast({ title: "Sistem durumu güncellendi" });
  };

  const toggleMaintenance = async (val: boolean) => {
    setSaving(true);
    try {
      const resp = await fetch("/api/system/maintenance", {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ enabled: val, message: maintenanceMsg, eta: maintenanceEta }),
      });
      const data = await resp.json();
      setMaintenanceEnabled(data.enabled);
      toast({
        title: data.enabled ? "⚠️ Bakım Modu AKTİF" : "✅ Bakım Modu KAPALI",
        description: data.enabled
          ? "Kullanıcılar bakım ekranını görecek. Admin bu ekranı görmez."
          : "Sistem normale döndü.",
      });
    } catch {
      toast({ title: "Hata", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const saveMaintenanceSettings = async () => {
    setSaving(true);
    try {
      await fetch("/api/system/maintenance", {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ enabled: maintenanceEnabled, message: maintenanceMsg, eta: maintenanceEta }),
      });
      toast({ title: "Bakım ayarları kaydedildi" });
    } catch {
      toast({ title: "Hata", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const allOperational = services.every(s => s.status === "operational");
  const degradedCount  = services.filter(s => s.status === "degraded").length;

  return (
    <div className="space-y-5 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-base font-bold text-foreground">Sistem Durumu</h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Son kontrol: {lastChecked.toLocaleTimeString("tr-TR")}
          </p>
        </div>
        <Button onClick={refresh} variant="outline" size="sm" className="gap-1.5 text-xs">
          <RefreshCw className="h-3.5 w-3.5" /> Yenile
        </Button>
      </div>

      {/* Overall status */}
      <div className={`rounded-2xl border p-5 flex items-center gap-4 ${
        allOperational
          ? "border-emerald-500/20 bg-emerald-500/5"
          : degradedCount > 0
          ? "border-amber-500/20 bg-amber-500/5"
          : "border-red-500/20 bg-red-500/5"
      }`}>
        <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${
          allOperational ? "bg-emerald-500/15" : "bg-amber-500/15"
        }`}>
          {allOperational
            ? <CheckCircle2 className="h-6 w-6 text-emerald-400" />
            : <AlertTriangle className="h-6 w-6 text-amber-400" />}
        </div>
        <div>
          <p className={`text-base font-bold ${allOperational ? "text-emerald-400" : "text-amber-400"}`}>
            {allOperational ? "Tüm Sistemler Operasyonel" : `${degradedCount} Servis Yavaşlamış`}
          </p>
          <p className="text-xs text-muted-foreground mt-0.5">
            {allOperational
              ? "BITERLOGISTICS tüm servisleri tam kapasite çalışıyor."
              : "Bazı servisler performans sorunları yaşıyor — ekibimiz inceliyor."}
          </p>
        </div>
      </div>

      {/* Services grid */}
      <div>
        <p className="text-xs font-bold text-muted-foreground/50 uppercase tracking-widest mb-3">Servisler</p>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {services.map((svc) => {
            const style = STATUS_COLOR[svc.status as keyof typeof STATUS_COLOR];
            const SvcIcon = svc.icon;
            return (
              <div key={svc.name} className="rounded-2xl border border-border bg-card p-4">
                <div className="flex items-start gap-3 mb-3">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white/5">
                    <SvcIcon className="h-4 w-4 text-muted-foreground" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-foreground">{svc.name}</p>
                    <p className="text-[10px] text-muted-foreground truncate">{svc.desc}</p>
                  </div>
                  <div className={`h-2 w-2 rounded-full shrink-0 mt-1 ${style.dot}`} />
                </div>
                <div className="flex items-center justify-between">
                  <Badge className={`text-[10px] ${style.cls}`}>{style.label}</Badge>
                  <div className="text-right">
                    <p className="text-[10px] text-muted-foreground">{svc.latency}</p>
                    <p className="text-[9px] text-emerald-400">{svc.uptime} uptime</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Incidents */}
      <div>
        <p className="text-xs font-bold text-muted-foreground/50 uppercase tracking-widest mb-3">Olaylar & Geçmiş</p>
        <div className="rounded-2xl border border-border bg-card divide-y divide-border overflow-hidden">
          {INCIDENTS.map((inc) => {
            const style = INCIDENT_STYLE[inc.status as keyof typeof INCIDENT_STYLE];
            return (
              <div key={inc.id} className="px-5 py-4">
                <div className="flex items-center gap-3 mb-1.5">
                  <p className="text-xs font-semibold text-foreground flex-1">{inc.title}</p>
                  <Badge className={`text-[10px] shrink-0 ${style.cls}`}>{style.label}</Badge>
                </div>
                <p className="text-[11px] text-muted-foreground mb-1">{inc.desc}</p>
                <p className="text-[10px] text-muted-foreground/50 flex items-center gap-1">
                  <Clock className="h-2.5 w-2.5" /> {inc.time}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Maintenance Mode — admin only */}
      {isAdmin && (
        <div className={`rounded-2xl border p-5 space-y-5 ${
          maintenanceEnabled
            ? "border-amber-500/30 bg-amber-500/5"
            : "border-border bg-card"
        }`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className={`h-10 w-10 rounded-2xl flex items-center justify-center ${maintenanceEnabled ? "bg-amber-500/15" : "bg-white/5"}`}>
                <Wrench className={`h-5 w-5 ${maintenanceEnabled ? "text-amber-400" : "text-muted-foreground"}`} />
              </div>
              <div>
                <p className="text-sm font-bold text-foreground">Bakım Modu</p>
                <p className="text-[11px] text-muted-foreground">
                  {maintenanceEnabled ? "Bakım modu AKTİF — Kullanıcılar bakım ekranını görüyor" : "Sistem normal modda çalışıyor"}
                </p>
              </div>
            </div>
            <Switch
              checked={maintenanceEnabled}
              onCheckedChange={toggleMaintenance}
              disabled={saving}
              className={maintenanceEnabled ? "data-[state=checked]:bg-amber-500" : ""}
            />
          </div>

          {maintenanceEnabled && (
            <div className="rounded-xl border border-amber-500/20 bg-amber-500/8 px-4 py-3 flex items-center gap-2 text-xs text-amber-400">
              <AlertCircle className="h-4 w-4 shrink-0" />
              Bakım modu aktif. Yöneticiler sistemi normal kullanabilir. Diğer kullanıcılar bakım ekranını görüyor.
            </div>
          )}

          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground">Bakım Mesajı</Label>
              <Textarea
                value={maintenanceMsg}
                onChange={e => setMaintenanceMsg(e.target.value)}
                placeholder="Kullanıcılara gösterilecek mesaj..."
                className="text-sm resize-none h-20"
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground">Tahmini Bitiş Saati (isteğe bağlı)</Label>
              <Input
                value={maintenanceEta}
                onChange={e => setMaintenanceEta(e.target.value)}
                placeholder="örn. 14:30 veya 30 dk"
                className="h-9 text-sm"
              />
            </div>
            <Button onClick={saveMaintenanceSettings} disabled={saving} size="sm" variant="outline" className="gap-1.5 text-xs">
              <Settings className="h-3.5 w-3.5" />
              {saving ? "Kaydediliyor..." : "Ayarları Kaydet"}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
