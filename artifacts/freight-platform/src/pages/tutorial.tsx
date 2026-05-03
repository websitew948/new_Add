import { useState } from "react";
import { Link } from "wouter";
import {
  LayoutDashboard, Radio, Package, Navigation, Users, Truck, Wrench,
  ShieldCheck, Clock, DollarSign, BarChart3, Wallet, Globe, Route,
  MessageSquare, FileText, UserCheck, Server, ChevronRight, ChevronLeft,
  CheckCircle2, Play, BookOpen, Zap, ArrowRight, Shield, Building2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";

const MODULES = [
  {
    id: "dashboard",
    icon: LayoutDashboard,
    title: "Admin Dashboard",
    color: "text-blue-400",
    bg: "bg-blue-500/10",
    border: "border-blue-500/20",
    link: "/dashboard",
    description: "Sistemin tam genel görünümü — KPI'lar, gelir grafiği ve tüm modüllere hızlı erişim.",
    steps: [
      "Sol üstte BITERLOGISTICS logosuna tıklayarak her zaman ana panele dönebilirsiniz.",
      "KPI kartları: Toplam Yük, Aktif Yük, Sürücüler, Araçlar, Şirketler ve Abonelikler gösterir.",
      "Gelir Grafiği: Aylık yük gelirini görselleştirir. Üzerine gelerek detay görebilirsiniz.",
      "Son Aktivite: Sistemdeki en son işlemleri gerçek zamanlı listeler.",
      "Tüm Modüller: 12 modüle tek tıkla erişim sağlar.",
    ],
    tips: "İpucu: Sol sidebar'daki menü öğeleri kullanıcı rolünüze göre otomatik filtre edilir.",
  },
  {
    id: "dispatch",
    icon: Radio,
    title: "Dispatch Board",
    color: "text-violet-400",
    bg: "bg-violet-500/10",
    border: "border-violet-500/20",
    link: "/dispatch",
    description: "Gerçek zamanlı yük atama ve takip sistemi. Dispatcher'lar yükleri sürücülere buradan atar.",
    steps: [
      "'Dispatch Board' sayfasına sol menüden erişin.",
      "Bekleyen yükleri listede görürsünüz — durum: 'Bekliyor' (sarı) veya 'Atandı' (mavi).",
      "Bir yük satırına tıkladığınızda sürücü atama butonu açılır.",
      "Sürücüyü seçin → 'Ata' butonuna basın → yük 'Atandı' statüsüne geçer.",
      "Teslim edilen yükler otomatik olarak 'Teslim Edildi' (yeşil) olarak işaretlenir.",
    ],
    tips: "İpucu: Yük durumlarını renk kodlarıyla ayırt edebilirsiniz: Sarı=Bekliyor, Mavi=Atandı, Yeşil=Teslim, Kırmızı=İptal.",
  },
  {
    id: "loads",
    icon: Package,
    title: "Yük Yönetimi",
    color: "text-emerald-400",
    bg: "bg-emerald-500/10",
    border: "border-emerald-500/20",
    link: "/loads",
    description: "Tüm yükleri görüntüleyin, yeni yük oluşturun ve yük detaylarını yönetin.",
    steps: [
      "Loads sayfasında tüm yükler listelenir: yük numarası, güzergah, ücret, durum.",
      "'+ Yeni Yük' butonuyla yeni yük kaydı oluşturabilirsiniz.",
      "Yük formunda: kalkış/varış noktası, ağırlık, ücret, emtia bilgilerini doldurun.",
      "Yük durumları: Bekliyor → Atandı → Yolda → Teslim Edildi.",
      "Filtreleme ile durum, tarih veya güzergaha göre yük arayabilirsiniz.",
    ],
    tips: "İpucu: Yük numaraları otomatik olarak 'BL-YYYY-NNNN' formatında oluşturulur.",
  },
  {
    id: "tracking",
    icon: Navigation,
    title: "Canlı Takip",
    color: "text-cyan-400",
    bg: "bg-cyan-500/10",
    border: "border-cyan-500/20",
    link: "/tracking",
    description: "Araçların anlık GPS konumunu ve yük teslimat durumunu gerçek zamanlı izleyin.",
    steps: [
      "Tracking sayfasında aktif araçların listesini görürsünüz.",
      "Her araç için konum, hız ve aktif yük bilgisi gösterilir.",
      "Harita üzerinde araçların konumlarını takip edebilirsiniz.",
      "Sürücü adına tıklayarak o sürücünün detay sayfasına gidebilirsiniz.",
      "'Yenile' butonuyla anlık konum güncellemesini tetikleyebilirsiniz.",
    ],
    tips: "İpucu: GPS verileri her 30 saniyede bir otomatik güncellenir.",
  },
  {
    id: "drivers",
    icon: Users,
    title: "Sürücü Yönetimi",
    color: "text-indigo-400",
    bg: "bg-indigo-500/10",
    border: "border-indigo-500/20",
    link: "/drivers",
    description: "Sürücü kayıtları, CDL bilgileri, çalışma durumu ve performans takibi.",
    steps: [
      "Drivers sayfasında tüm sürücüler listelenir: ad, lisans, durum, şirket.",
      "'+ Yeni Sürücü' butonuyla sürücü kaydı oluşturun.",
      "Form: ad-soyad, e-posta, telefon, CDL numarası, lisans sınıfı ve geçerlilik tarihi.",
      "Sürücü detay sayfasında: aktif yükler, HOS durumu, DVIR kayıtları görünür.",
      "Lisans süresi dolacak sürücüler otomatik uyarı ile işaretlenir.",
    ],
    tips: "İpucu: CDL lisans süre dolumuna 30 gün kala sistem otomatik uyarı gönderir.",
  },
  {
    id: "vehicles",
    icon: Truck,
    title: "Araç Yönetimi",
    color: "text-orange-400",
    bg: "bg-orange-500/10",
    border: "border-orange-500/20",
    link: "/vehicles",
    description: "Filo araçlarını yönetin, bakım durumunu takip edin, araç belgelerini saklayın.",
    steps: [
      "Vehicles sayfasında tüm araçlar VIN, plaka, marka, model, yıl ve durum ile listelenir.",
      "'+ Yeni Araç' butonuyla araç kaydı ekleyin.",
      "Durum: Aktif, Bakımda, Atıl olarak ayarlanabilir.",
      "Araç detay sayfasında kilometre, son bakım tarihi ve atanan sürücü görünür.",
      "Kilometre eşiklerine göre bakım uyarıları otomatik oluşturulur.",
    ],
    tips: "İpucu: Her 25.000 km'de otomatik bakım hatırlatması oluşturulur.",
  },
  {
    id: "maintenance",
    icon: Wrench,
    title: "Bakım Yönetimi",
    color: "text-amber-400",
    bg: "bg-amber-500/10",
    border: "border-amber-500/20",
    link: "/maintenance",
    description: "İş emirleri, bakım programları ve filo sağlığı takibi.",
    steps: [
      "Maintenance sayfasında tüm iş emirleri listelenir: periyodik bakım, onarım, muayene.",
      "Yeni iş emri oluşturun: araç seçin, tür, açıklama, planlı tarih ve maliyet.",
      "İş emri durumları: Planlı → Devam Ediyor → Tamamlandı.",
      "Tamamlanan bakımlarda maliyet otomatik olarak muhasebe sistemine aktarılır.",
      "'Bakım Geçmişi' filtresini kullanarak araç bazında geçmiş görüntüleyin.",
    ],
    tips: "İpucu: PM (Periyodik Bakım) iş emirleri otomatik oluşturulur ve öncelik sırasına göre listelenir.",
  },
  {
    id: "banking",
    icon: Wallet,
    title: "Bankacılık & Cüzdan",
    color: "text-emerald-400",
    bg: "bg-emerald-500/10",
    border: "border-emerald-500/20",
    link: "/banking",
    description: "Dijital cüzdan, 6 haneli kod transferi, QR ödeme, kripto ödemeler ve biyometrik güvenlik.",
    steps: [
      "Banking sayfasında mavi kart üzerinde bakiyenizi ve ödeme kodunuzu görürsünüz.",
      "GÖNDER sekmesi: Alıcının 6 haneli kodunu ve tutarı girin → 4 haneli PIN ile onaylayın.",
      "AL sekmesi: QR kodunuzu veya 6 haneli kodunuzu paylaşarak ödeme alın.",
      "KRİPTO sekmesi: BTC, ETH, USDT, BNB cüzdanlarınıza erişin, QR kodla alın/gönderin.",
      "BİYOMETRİK: Face ID veya Parmak İzi ile kimlik doğrulama yapabilirsiniz.",
      "GEÇMİŞ sekmesi: Tüm işlem geçmişinizi görüntüleyin ve filtreleyin.",
    ],
    tips: "İpucu: QR kod okutulduğunda ödeme otomatik doldurulur. Kodu göndermeden önce PIN ile onaylayın.",
  },
  {
    id: "security",
    icon: Shield,
    title: "Güvenlik Tarayıcı",
    color: "text-emerald-400",
    bg: "bg-emerald-500/10",
    border: "border-emerald-500/20",
    link: "/security",
    description: "Sistem güvenlik açıklarını otomatik tara, raporla ve düzelt.",
    steps: [
      "Security Scanner sayfasına Sol menü → Sistem → Güvenlik Tarayıcı'dan ulaşın.",
      "'Tarama Başlat' butonuna basın — sistem 18 güvenlik kontrolü çalıştırır.",
      "Tarama sırasında canlı log akışını izleyebilirsiniz.",
      "Tarama tamamlandığında 6 kategoride sonuçlar listelenir.",
      "Yeşil = Güvenli, Sarı = Uyarı (Otomatik Düzeltildi), Kırmızı = Kritik.",
      "Güvenlik skoru ve bulunan/düzeltilen sorun sayısı özetlenir.",
    ],
    tips: "İpucu: Taramayı haftalık çalıştırmanız önerilir. Otomatik düzeltme aktif sorunların %80'ini çözer.",
  },
  {
    id: "compliance",
    icon: ShieldCheck,
    title: "Uyumluluk (Compliance)",
    color: "text-green-400",
    bg: "bg-green-500/10",
    border: "border-green-500/20",
    link: "/compliance",
    description: "DOT/FMCSA denetim hazırlığı, global düzenleyici uyumluluk izleme.",
    steps: [
      "Compliance sayfasında US FMCSA ve Uluslararası uyumluluk durumunu görürsünüz.",
      "Kırmızı = Acil eylem gerekiyor, Sarı = Dikkat, Yeşil = Uyumlu.",
      "Her uyumluluk kalemi için son denetim tarihi ve sonraki aksiyon tarihi gösterilir.",
      "Denetim raporu oluşturmak için 'Rapor İndir' butonunu kullanın.",
      "Süresi dolmak üzere belgeler için sistem otomatik uyarı oluşturur.",
    ],
    tips: "İpucu: FMCSA CSA skorlarınızı düzenli kontrol edin — yüksek skor iş bulmayı zorlaştırır.",
  },
  {
    id: "settlements",
    icon: DollarSign,
    title: "Sürücü Ücretlendirme",
    color: "text-amber-400",
    bg: "bg-amber-500/10",
    border: "border-amber-500/20",
    link: "/settlements",
    description: "Sürücü maaş hesapla, kesintileri yönet ve ödeme geçmişini izle.",
    steps: [
      "Settlements sayfasında haftalık/aylık sürücü ödeme özetlerini görürsünüz.",
      "Yük bazında komisyon oranı veya mil başına ücret hesaplaması yapılır.",
      "Kesintiler: yakıt avansı, sigorta, ekipman kira gibi kalemler düşülür.",
      "'Ödemeyi Onayla' ile ödeme durumunu 'Bekliyor'dan 'Ödendi'ye çevirin.",
      "Ödeme geçmişi CSV formatında dışa aktarılabilir.",
    ],
    tips: "İpucu: Owner-operator sürücüler için yük başına %80-85 oran standart kabul edilir.",
  },
  {
    id: "ifta",
    icon: BarChart3,
    title: "IFTA Raporlama",
    color: "text-pink-400",
    bg: "bg-pink-500/10",
    border: "border-pink-500/20",
    link: "/ifta",
    description: "Üç aylık yakıt vergisi dosyalaması ve eyalet bazında mil takibi.",
    steps: [
      "IFTA sayfasında her çeyrek için eyalet bazında mil ve yakıt verilerini görürsünüz.",
      "Araç bazında yakıt alım kayıtlarını 'Yakıt Ekle' ile girin.",
      "Sistem eyalet bazında vergiyi otomatik hesaplar.",
      "'Rapor Oluştur' butonu ile IFTA formunu hazırlayın.",
      "Son ödeme tarihleri: Oca 31 (Q4), Nis 30 (Q1), Tem 31 (Q2), Eki 31 (Q3).",
    ],
    tips: "İpucu: Her yakıt alımında eyaleti ve kilometreyi doğru girmek IFTA hesaplamasını hatasız yapar.",
  },
];

export default function Tutorial() {
  const [activeIdx, setActiveIdx] = useState(0);
  const [stepIdx, setStepIdx]    = useState(0);
  const [completed, setCompleted] = useState<Set<string>>(new Set());

  const mod = MODULES[activeIdx];
  const totalSteps = mod.steps.length;
  const progress = ((stepIdx + 1) / totalSteps) * 100;

  const nextStep = () => {
    if (stepIdx < totalSteps - 1) {
      setStepIdx(stepIdx + 1);
    } else {
      setCompleted(prev => new Set(prev).add(mod.id));
      setStepIdx(0);
      if (activeIdx < MODULES.length - 1) setActiveIdx(activeIdx + 1);
    }
  };
  const prevStep = () => { if (stepIdx > 0) setStepIdx(stepIdx - 1); };
  const selectModule = (idx: number) => { setActiveIdx(idx); setStepIdx(0); };

  const ModIcon = mod.icon;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-base font-bold text-foreground flex items-center gap-2">
          <BookOpen className="h-5 w-5 text-blue-400" />
          BITERLOGISTICS Kullanım Kılavuzu
        </h1>
        <p className="text-xs text-muted-foreground mt-0.5">
          Tüm modüller için adım adım interaktif öğretim rehberi
        </p>
      </div>

      {/* Progress bar */}
      <div className="flex items-center gap-3">
        <div className="flex-1 h-1.5 bg-white/5 rounded-full overflow-hidden">
          <div
            className="h-full bg-blue-500 rounded-full transition-all duration-500"
            style={{ width: `${(completed.size / MODULES.length) * 100}%` }}
          />
        </div>
        <span className="text-xs text-muted-foreground">{completed.size}/{MODULES.length} tamamlandı</span>
      </div>

      <div className="grid lg:grid-cols-4 gap-4">
        {/* Module list */}
        <div className="lg:col-span-1 space-y-1">
          {MODULES.map((m, i) => {
            const MIcon = m.icon;
            const isDone = completed.has(m.id);
            return (
              <button
                key={m.id}
                onClick={() => selectModule(i)}
                className={`w-full flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-left transition-all ${
                  i === activeIdx
                    ? `${m.bg} ${m.border} border`
                    : "hover:bg-white/3"
                }`}
              >
                <div className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/5`}>
                  {isDone
                    ? <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                    : <MIcon className={`h-3.5 w-3.5 ${i === activeIdx ? m.color : "text-muted-foreground"}`} />}
                </div>
                <span className={`text-xs font-medium truncate ${i === activeIdx ? "text-foreground" : "text-muted-foreground"}`}>
                  {m.title}
                </span>
              </button>
            );
          })}
        </div>

        {/* Main content */}
        <div className="lg:col-span-3 space-y-4">
          {/* Module header */}
          <div className={`rounded-2xl border ${mod.border} ${mod.bg} p-6`}>
            <div className="flex items-start gap-4">
              <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/10`}>
                <ModIcon className={`h-6 w-6 ${mod.color}`} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-base font-bold text-foreground">{mod.title}</h2>
                  {completed.has(mod.id) && (
                    <Badge className="text-[10px] bg-emerald-500/15 text-emerald-400 border-emerald-500/25 gap-1">
                      <CheckCircle2 className="h-2.5 w-2.5" /> Tamamlandı
                    </Badge>
                  )}
                </div>
                <p className="text-xs text-muted-foreground mt-1">{mod.description}</p>
              </div>
              <Button asChild size="sm" variant="outline" className="shrink-0 gap-1.5 text-xs">
                <Link href={mod.link}>
                  <Play className="h-3 w-3" /> Aç
                </Link>
              </Button>
            </div>
          </div>

          {/* Steps */}
          <div className="rounded-2xl border border-border bg-card overflow-hidden">
            <div className="px-5 py-4 border-b border-border">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs font-semibold text-foreground">
                  Adım {stepIdx + 1} / {totalSteps}
                </p>
                <span className="text-xs text-muted-foreground">{Math.round(progress)}%</span>
              </div>
              <Progress value={progress} className="h-1.5 bg-white/5 [&>div]:bg-blue-500" />
            </div>

            <div className="p-6 min-h-[160px]">
              <div className="flex gap-4">
                <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${mod.bg} ${mod.border} border text-sm font-black ${mod.color}`}>
                  {stepIdx + 1}
                </div>
                <p className="text-sm text-foreground leading-relaxed">
                  {mod.steps[stepIdx]}
                </p>
              </div>
            </div>

            {/* Steps list */}
            <div className="px-5 pb-4 space-y-1">
              {mod.steps.map((step, i) => (
                <button
                  key={i}
                  onClick={() => setStepIdx(i)}
                  className={`w-full flex items-start gap-2.5 rounded-lg px-3 py-2 text-left transition-colors ${
                    i === stepIdx ? "bg-blue-500/10" : "hover:bg-white/3"
                  }`}
                >
                  <div className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[10px] font-black ${
                    i < stepIdx ? "bg-emerald-500/20 text-emerald-400"
                    : i === stepIdx ? "bg-blue-500/20 text-blue-400"
                    : "bg-white/5 text-white/30"
                  }`}>
                    {i < stepIdx ? "✓" : i + 1}
                  </div>
                  <span className={`text-xs leading-snug ${i === stepIdx ? "text-foreground" : "text-muted-foreground"}`}>
                    {step}
                  </span>
                </button>
              ))}
            </div>

            <div className="flex items-center gap-3 px-5 py-4 border-t border-border">
              <Button onClick={prevStep} disabled={stepIdx === 0} variant="outline" size="sm" className="gap-1.5 text-xs">
                <ChevronLeft className="h-3.5 w-3.5" /> Önceki
              </Button>
              <div className="flex-1" />
              <Button onClick={nextStep} size="sm" className={`gap-1.5 text-xs bg-blue-500 hover:bg-blue-600 text-white`}>
                {stepIdx < totalSteps - 1
                  ? <><ChevronRight className="h-3.5 w-3.5" /> Sonraki</>
                  : <><CheckCircle2 className="h-3.5 w-3.5" /> Tamamla</>}
              </Button>
            </div>
          </div>

          {/* Tip */}
          <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 px-4 py-3 flex items-start gap-2.5">
            <Zap className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
            <p className="text-xs text-amber-400/90">{mod.tips}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
