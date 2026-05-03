import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Truck, Package, Gauge, CheckCircle, ArrowRight, ArrowLeft,
  Shield, Globe, Activity, AlertCircle, Building2, MapPin,
  Hash, Users, Star, ChevronRight, Sparkles, Lock,
} from "lucide-react";

type Role = "dispatcher" | "shipper" | "driver";

const ROLES = [
  {
    value: "dispatcher" as const,
    icon: Truck,
    title: "Taşıyıcı",
    subtitle: "Carrier / Fleet Owner",
    desc: "Filo sahibi, taşıyıcı şirket veya dispatcher iseniz",
    color: "from-blue-500 to-indigo-600",
    glow: "rgba(99,102,241,0.3)",
    border: "border-indigo-500/30",
    activeBorder: "border-indigo-400",
    textColor: "text-indigo-400",
    features: ["Araç & sürücü yönetimi", "AI dispatch board", "IFTA hesap", "Uyumluluk takibi"],
  },
  {
    value: "shipper" as const,
    icon: Package,
    title: "Gönderici",
    subtitle: "Shipper / Broker",
    desc: "Yük sahibi, ithalatçı veya freight broker iseniz",
    color: "from-emerald-500 to-teal-600",
    glow: "rgba(16,185,129,0.3)",
    border: "border-emerald-500/30",
    activeBorder: "border-emerald-400",
    textColor: "text-emerald-400",
    features: ["Kargo takibi", "BOL & POD yönetimi", "Tedarikçi CRM", "Fatura sistemi"],
  },
  {
    value: "driver" as const,
    icon: Gauge,
    title: "Sürücü",
    subtitle: "CDL Driver / Owner-Operator",
    desc: "Profesyonel sürücü veya owner-operator iseniz",
    color: "from-violet-500 to-purple-600",
    glow: "rgba(139,92,246,0.3)",
    border: "border-violet-500/30",
    activeBorder: "border-violet-400",
    textColor: "text-violet-400",
    features: ["HOS takip", "DVIR raporu", "Dijital cüzdan", "Yük bildirim"],
  },
];

const ROLE_QUESTIONS: Record<Role, { id: string; label: string; type: "text" | "select"; placeholder?: string; options?: string[] }[]> = {
  dispatcher: [
    { id: "companyName",   label: "Şirket / İşletme Adı",   type: "text",   placeholder: "örn. ACME Transport Inc." },
    { id: "dotNumber",     label: "DOT Numarası",            type: "text",   placeholder: "örn. 3421987" },
    { id: "mcNumber",      label: "MC Numarası",             type: "text",   placeholder: "örn. 821456" },
    { id: "fleetSize",     label: "Araç Sayısı",             type: "select", options: ["1-5 araç", "6-15 araç", "16-50 araç", "50-200 araç", "200+ araç"] },
    { id: "truckType",     label: "Ağırlıklı Kamyon Tipi",   type: "select", options: ["Dry Van", "Reefer", "Flatbed", "Tanker", "Lowboy", "Karışık"] },
    { id: "operatingArea", label: "Çalışma Bölgesi",         type: "select", options: ["Yalnızca Amerika (CONUS)", "Kuzey Amerika (US/CAN/MEX)", "Uluslararası", "Karma"] },
  ],
  shipper: [
    { id: "companyName",    label: "Şirket / Kurum Adı",    type: "text",   placeholder: "örn. Global Exports Ltd." },
    { id: "industry",       label: "Sektör",                type: "select", options: ["Üretim & Sanayi", "Perakende & E-Ticaret", "Tarım & Gıda", "İnşaat & Malzeme", "Kimya & Tehlikeli Madde", "Diğer"] },
    { id: "monthlyVolume",  label: "Aylık Sevkiyat Hacmi",  type: "select", options: ["1-10 yük/ay", "11-50 yük/ay", "51-200 yük/ay", "200+ yük/ay"] },
    { id: "freightType",    label: "Yük Tipi",              type: "select", options: ["Paletli Yük (FTL)", "Kısmi Yük (LTL)", "Dökme Yük", "Frigorifik", "Proje Kargo", "Karma"] },
    { id: "originRegion",   label: "Çıkış Bölgesi",         type: "text",   placeholder: "örn. Chicago, IL veya AB Geneli" },
    { id: "destRegion",     label: "Hedef Bölge",           type: "text",   placeholder: "örn. Los Angeles, CA veya Global" },
  ],
  driver: [
    { id: "cdlClass",       label: "CDL Sınıfı",            type: "select", options: ["Class A (Kombine)", "Class B (Tek Ünite)", "Class C (Yolcu/Tehlikeli)"] },
    { id: "experience",     label: "Deneyim Süresi",        type: "select", options: ["< 1 yıl", "1-3 yıl", "3-10 yıl", "10+ yıl"] },
    { id: "endorsements",   label: "Ek Onaylar",            type: "select", options: ["Yok", "Hazmat (H)", "Tanker (N)", "Doubles/Triples (T)", "Yolcu (P)", "Birden fazla"] },
    { id: "freightPref",    label: "Tercih Ettiğiniz Yük",  type: "select", options: ["Dry Van", "Reefer", "Flatbed", "Tanker", "Lowboy", "Fark Etmez"] },
    { id: "driverType",     label: "Sürücü Tipi",           type: "select", options: ["Şirkete Bağlı Sürücü", "Owner-Operator", "Lease Sürücüsü", "Geçici / Sezonluk"] },
    { id: "baseState",      label: "Bulunduğunuz Eyalet",   type: "text",   placeholder: "örn. Texas, California, Florida..." },
  ],
};

const STEPS = ["Üyelik Tipi", "Profil Bilgileri", "Hesap Oluştur", "Onay"];

export default function Register() {
  const [, setLocation] = useLocation();
  const { setAuth } = useAuth();

  const [step, setStep]               = useState(0);
  const [role, setRole]               = useState<Role>("dispatcher");
  const [roleAnswers, setRoleAnswers]  = useState<Record<string, string>>({});
  const [form, setForm]               = useState({ firstName: "", lastName: "", email: "", password: "", phone: "" });
  const [error, setError]             = useState<string | null>(null);

  const selectedRole = ROLES.find(r => r.value === role)!;
  const questions     = ROLE_QUESTIONS[role];
  const Icon          = selectedRole.icon;

  const reg = useMutation({
    mutationFn: async () => {
      const resp = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          role,
          metadata: roleAnswers,
          plan: "professional",
          monthlyRate: 999,
        }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data?.message || data?.error || "Kayıt oluşturulamadı");
      return data;
    },
    onSuccess: (data: any) => {
      setAuth(data.token, data.user);
      setLocation("/dashboard");
    },
    onError: (err: any) => setError(err?.message || "Kayıt oluşturulamadı"),
  });

  const canProceed = () => {
    if (step === 1) return questions.every(q => !!roleAnswers[q.id]);
    if (step === 2) return form.firstName && form.lastName && form.email && form.password.length >= 8;
    return true;
  };

  const next = () => { if (canProceed()) setStep(s => s + 1); };
  const back = () => setStep(s => Math.max(0, s - 1));

  return (
    <div className="min-h-screen bg-[#040610] flex">
      {/* Left panel */}
      <div className="hidden lg:flex flex-col w-[400px] shrink-0 relative overflow-hidden" style={{ background: "linear-gradient(135deg, rgba(99,102,241,0.08) 0%, rgba(139,92,246,0.05) 50%, rgba(59,130,246,0.04) 100%)" }}>
        <div className="absolute inset-0 dot-grid opacity-60" />
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-indigo-500/30 to-transparent" />

        <div className="relative z-10 flex flex-col h-full p-9">
          <Link href="/" className="flex items-center gap-3 mb-14">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl shrink-0" style={{ background: "linear-gradient(135deg,#6366F1,#8B5CF6)", boxShadow: "0 4px 16px rgba(99,102,241,0.4)" }}>
              <Truck className="h-4.5 w-4.5 text-white" />
            </div>
            <div>
              <p className="text-sm font-black text-white tracking-wide">BITERLOGISTICS</p>
              <p className="text-[9px] text-white/30 tracking-widest uppercase">Global Freight Platform</p>
            </div>
          </Link>

          {/* Steps */}
          <div className="space-y-3 mb-10">
            {STEPS.map((s, i) => (
              <div key={s} className={`flex items-center gap-3 ${i <= step ? "opacity-100" : "opacity-30"}`}>
                <div className={`h-7 w-7 rounded-full flex items-center justify-center text-[11px] font-black shrink-0 transition-all ${
                  i < step ? "bg-emerald-500 text-white" : i === step ? "text-white" : "border border-white/15 text-white/40"
                }`} style={i === step ? { background: "linear-gradient(135deg,#6366F1,#8B5CF6)", boxShadow: "0 0 12px rgba(99,102,241,0.4)" } : {}}>
                  {i < step ? <CheckCircle className="h-3.5 w-3.5" /> : i + 1}
                </div>
                <p className={`text-xs font-semibold ${i === step ? "text-white" : "text-white/40"}`}>{s}</p>
                {i === step && <span className="text-[10px] text-indigo-400 font-medium">← Şu an</span>}
              </div>
            ))}
          </div>

          {/* Selected role card */}
          <div className="glass-card rounded-2xl p-5 border border-white/6 mb-auto">
            <div className={`h-10 w-10 rounded-xl mb-3 flex items-center justify-center bg-gradient-to-br ${selectedRole.color}`}>
              <Icon className="h-5 w-5 text-white" />
            </div>
            <p className="text-sm font-bold text-white">{selectedRole.title}</p>
            <p className="text-[11px] text-white/40 mb-4">{selectedRole.subtitle}</p>
            <div className="space-y-2">
              {selectedRole.features.map(f => (
                <div key={f} className="flex items-center gap-2">
                  <CheckCircle className="h-3 w-3 text-emerald-400 shrink-0" />
                  <span className="text-[11px] text-white/50">{f}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 glass-card rounded-xl p-4 border border-amber-500/15">
            <div className="flex items-center gap-2 mb-1">
              <Star className="h-3.5 w-3.5 text-amber-400" />
              <span className="text-xs font-bold text-amber-400">$999/ay · Tüm özellikler</span>
            </div>
            <p className="text-[11px] text-white/35">Sınırsız kullanım · Kredi kartı gerekmez · İptal garantisi</p>
          </div>
        </div>
      </div>

      {/* Right panel - form */}
      <div className="flex flex-1 flex-col items-center justify-center px-5 py-12 relative overflow-y-auto">
        <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse at 60% 30%, rgba(99,102,241,0.04) 0%, transparent 60%)" }} />
        <div className="relative z-10 w-full max-w-md">

          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-2.5 justify-center mb-8">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg" style={{ background: "linear-gradient(135deg,#6366F1,#8B5CF6)" }}>
              <Truck className="h-4 w-4 text-white" />
            </div>
            <span className="text-sm font-black text-white">BITERLOGISTICS</span>
          </div>

          {/* Progress bar */}
          <div className="flex gap-1.5 mb-8">
            {STEPS.map((_, i) => (
              <div key={i} className={`h-1 flex-1 rounded-full transition-all duration-500 ${i <= step ? "" : "bg-white/8"}`}
                style={i <= step ? { background: "linear-gradient(90deg,#6366F1,#8B5CF6)" } : {}} />
            ))}
          </div>

          {error && (
            <div className="flex items-center gap-2 rounded-xl border border-red-500/20 bg-red-500/8 px-4 py-3 text-xs text-red-400 mb-5">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" />
              {error}
            </div>
          )}

          {/* STEP 0: Choose role */}
          {step === 0 && (
            <div className="space-y-5">
              <div>
                <h1 className="text-2xl font-black text-white mb-1">Üyelik Tipini Seç</h1>
                <p className="text-sm text-white/40">Rolünüze özel panel ve araçlar aktif edilecek</p>
              </div>
              <div className="space-y-3">
                {ROLES.map(r => {
                  const RIcon = r.icon;
                  const isSelected = role === r.value;
                  return (
                    <button key={r.value} onClick={() => setRole(r.value)}
                      className={`w-full rounded-2xl border p-5 text-left transition-all ${
                        isSelected ? `${r.activeBorder} ring-1 ring-indigo-400/30` : `${r.border} hover:border-white/15`
                      }`}
                      style={{
                        background: isSelected ? `linear-gradient(135deg, ${r.glow.replace("0.3", "0.06")}, rgba(255,255,255,0.02))` : "rgba(255,255,255,0.02)",
                        boxShadow: isSelected ? `0 0 30px ${r.glow}` : undefined,
                      }}>
                      <div className="flex items-center gap-4">
                        <div className={`h-11 w-11 rounded-xl flex items-center justify-center shrink-0 bg-gradient-to-br ${r.color}`}
                          style={{ boxShadow: isSelected ? `0 4px 16px ${r.glow}` : undefined }}>
                          <RIcon className="h-5.5 w-5.5 text-white" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="text-sm font-bold text-white">{r.title}</p>
                            <span className={`text-[10px] ${r.textColor}`}>{r.subtitle}</span>
                          </div>
                          <p className="text-[12px] text-white/40 mt-0.5">{r.desc}</p>
                        </div>
                        <div className={`h-5 w-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-all ${
                          isSelected ? "border-transparent" : "border-white/20"
                        }`} style={isSelected ? { background: "linear-gradient(135deg,#6366F1,#8B5CF6)" } : {}}>
                          {isSelected && <div className="h-2 w-2 rounded-full bg-white" />}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
              <button onClick={next} className="w-full rounded-xl py-3 text-sm font-bold text-white flex items-center justify-center gap-2 btn-primary">
                Devam Et <ArrowRight className="h-4 w-4" />
              </button>
              <p className="text-center text-xs text-white/25">
                Zaten hesabınız var mı?{" "}
                <Link href="/login" className="text-indigo-400 hover:text-indigo-300 font-medium">Giriş Yap</Link>
              </p>
            </div>
          )}

          {/* STEP 1: Role-specific questions */}
          {step === 1 && (
            <div className="space-y-5">
              <div>
                <h1 className="text-2xl font-black text-white mb-1">{selectedRole.title} Profili</h1>
                <p className="text-sm text-white/40">Platformu size özel yapılandırmak için birkaç soru</p>
              </div>
              <div className="space-y-4">
                {questions.map(q => (
                  <div key={q.id} className="space-y-1.5">
                    <Label className="text-xs font-semibold text-white/60">{q.label}</Label>
                    {q.type === "text" ? (
                      <Input
                        value={roleAnswers[q.id] || ""}
                        onChange={e => setRoleAnswers(prev => ({ ...prev, [q.id]: e.target.value }))}
                        placeholder={q.placeholder}
                        className="h-10 text-sm rounded-xl text-white placeholder:text-white/20"
                        style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)" }}
                      />
                    ) : (
                      <select
                        value={roleAnswers[q.id] || ""}
                        onChange={e => setRoleAnswers(prev => ({ ...prev, [q.id]: e.target.value }))}
                        className="w-full h-10 rounded-xl text-sm px-3 text-white outline-none focus:ring-1 focus:ring-indigo-500/50"
                        style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)" }}
                      >
                        <option value="" style={{ background: "#1a1f3e" }}>Seçin...</option>
                        {q.options?.map(o => <option key={o} value={o} style={{ background: "#1a1f3e" }}>{o}</option>)}
                      </select>
                    )}
                  </div>
                ))}
              </div>
              <div className="flex gap-3">
                <button onClick={back} className="flex items-center gap-1.5 rounded-xl px-5 py-3 text-sm font-semibold text-white/50 border border-white/8 hover:border-white/15 hover:text-white/80 transition-all">
                  <ArrowLeft className="h-4 w-4" /> Geri
                </button>
                <button onClick={next} disabled={!canProceed()}
                  className="flex-1 rounded-xl py-3 text-sm font-bold text-white flex items-center justify-center gap-2 btn-primary disabled:opacity-40 disabled:cursor-not-allowed">
                  Devam Et <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: Account creation */}
          {step === 2 && (
            <div className="space-y-5">
              <div>
                <h1 className="text-2xl font-black text-white mb-1">Hesap Oluştur</h1>
                <p className="text-sm text-white/40">Giriş bilgilerinizi belirleyin</p>
              </div>
              <div className="space-y-3.5">
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-white/60">Ad</Label>
                    <Input value={form.firstName} onChange={e => setForm(p => ({ ...p, firstName: e.target.value }))} placeholder="John"
                      className="h-10 text-sm rounded-xl text-white placeholder:text-white/20"
                      style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)" }} />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-white/60">Soyad</Label>
                    <Input value={form.lastName} onChange={e => setForm(p => ({ ...p, lastName: e.target.value }))} placeholder="Smith"
                      className="h-10 text-sm rounded-xl text-white placeholder:text-white/20"
                      style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)" }} />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-white/60">E-posta</Label>
                  <Input type="email" value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} placeholder="siz@sirket.com"
                    className="h-10 text-sm rounded-xl text-white placeholder:text-white/20"
                    style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)" }} />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-white/60">Telefon (opsiyonel)</Label>
                  <Input value={form.phone} onChange={e => setForm(p => ({ ...p, phone: e.target.value }))} placeholder="+1 (555) 000-0000"
                    className="h-10 text-sm rounded-xl text-white placeholder:text-white/20"
                    style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)" }} />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold text-white/60">Şifre (min. 8 karakter)</Label>
                  <Input type="password" value={form.password} onChange={e => setForm(p => ({ ...p, password: e.target.value }))} placeholder="••••••••"
                    className="h-10 text-sm rounded-xl text-white placeholder:text-white/20"
                    style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)" }} />
                  {form.password && form.password.length < 8 && (
                    <p className="text-[11px] text-red-400">En az 8 karakter gerekli</p>
                  )}
                </div>
              </div>
              <div className="flex gap-3">
                <button onClick={back} className="flex items-center gap-1.5 rounded-xl px-5 py-3 text-sm font-semibold text-white/50 border border-white/8 hover:border-white/15 hover:text-white/80 transition-all">
                  <ArrowLeft className="h-4 w-4" /> Geri
                </button>
                <button onClick={next} disabled={!canProceed()}
                  className="flex-1 rounded-xl py-3 text-sm font-bold text-white flex items-center justify-center gap-2 btn-primary disabled:opacity-40 disabled:cursor-not-allowed">
                  İncele & Onayla <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: Confirmation */}
          {step === 3 && (
            <div className="space-y-5">
              <div>
                <h1 className="text-2xl font-black text-white mb-1">Üyeliği Onayla</h1>
                <p className="text-sm text-white/40">Bilgilerinizi kontrol edin ve hesabı oluşturun</p>
              </div>

              <div className="glass-card rounded-2xl p-5 border border-white/6 space-y-4">
                <div className="flex items-center gap-3">
                  <div className={`h-10 w-10 rounded-xl flex items-center justify-center bg-gradient-to-br ${selectedRole.color}`}>
                    <Icon className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-white">{selectedRole.title} — {selectedRole.subtitle}</p>
                    <p className="text-xs text-white/40">{form.email}</p>
                  </div>
                </div>
                <div className="border-t border-white/6 pt-4">
                  <p className="text-xs font-semibold text-white/40 uppercase tracking-wider mb-2.5">Profil Bilgileri</p>
                  <div className="grid grid-cols-2 gap-2">
                    {questions.map(q => (
                      <div key={q.id} className="rounded-lg bg-white/3 px-3 py-2">
                        <p className="text-[10px] text-white/30">{q.label}</p>
                        <p className="text-[11px] font-semibold text-white truncate">{roleAnswers[q.id] || "—"}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-amber-500/20 bg-amber-500/6 p-5">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-bold text-white">{selectedRole.title} Üyeliği</span>
                  <span className="text-xl font-black gradient-text-gold">$999<span className="text-sm font-medium text-white/40">/ay</span></span>
                </div>
                <p className="text-[11px] text-white/40">Tüm özellikler dahil · İstediğiniz zaman iptal · SOC 2 Type II güvenlik</p>
              </div>

              <div className="flex gap-3">
                <button onClick={back} className="flex items-center gap-1.5 rounded-xl px-5 py-3 text-sm font-semibold text-white/50 border border-white/8 hover:border-white/15 hover:text-white/80 transition-all">
                  <ArrowLeft className="h-4 w-4" /> Geri
                </button>
                <button onClick={() => reg.mutate()} disabled={reg.isPending}
                  className="flex-1 rounded-xl py-3 text-sm font-bold text-white flex items-center justify-center gap-2 btn-primary disabled:opacity-50">
                  {reg.isPending ? "Oluşturuluyor..." : <><Lock className="h-3.5 w-3.5" /> Üyelik Oluştur</>}
                </button>
              </div>
              <p className="text-center text-[11px] text-white/20">
                Hesap oluşturarak Hizmet Koşulları ve Gizlilik Politikası'nı kabul edersiniz.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
