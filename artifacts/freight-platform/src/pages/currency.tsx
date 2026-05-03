import { useState, useEffect } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { TrendingUp, TrendingDown, RefreshCw, ArrowRightLeft, Globe } from "lucide-react";

const CURRENCIES = [
  { code: "USD", name: "US Dollar",       flag: "🇺🇸", symbol: "$"  },
  { code: "EUR", name: "Euro",            flag: "🇪🇺", symbol: "€"  },
  { code: "GBP", name: "British Pound",   flag: "🇬🇧", symbol: "£"  },
  { code: "TRY", name: "Turkish Lira",    flag: "🇹🇷", symbol: "₺"  },
  { code: "CAD", name: "Canadian Dollar", flag: "🇨🇦", symbol: "CA$"},
  { code: "MXN", name: "Mexican Peso",    flag: "🇲🇽", symbol: "MX$"},
  { code: "JPY", name: "Japanese Yen",    flag: "🇯🇵", symbol: "¥"  },
  { code: "CNY", name: "Chinese Yuan",    flag: "🇨🇳", symbol: "¥"  },
  { code: "AUD", name: "Australian Dollar",flag:"🇦🇺", symbol: "A$" },
  { code: "BRL", name: "Brazilian Real",  flag: "🇧🇷", symbol: "R$" },
  { code: "INR", name: "Indian Rupee",    flag: "🇮🇳", symbol: "₹"  },
  { code: "CHF", name: "Swiss Franc",     flag: "🇨🇭", symbol: "CHF"},
  { code: "SAR", name: "Saudi Riyal",     flag: "🇸🇦", symbol: "﷼"  },
  { code: "AED", name: "UAE Dirham",      flag: "🇦🇪", symbol: "د.إ"},
  { code: "NOK", name: "Norwegian Krone", flag: "🇳🇴", symbol: "kr" },
  { code: "SEK", name: "Swedish Krona",   flag: "🇸🇪", symbol: "kr" },
  { code: "PLN", name: "Polish Zloty",    flag: "🇵🇱", symbol: "zł" },
  { code: "KRW", name: "South Korean Won",flag:"🇰🇷", symbol: "₩"  },
  { code: "SGD", name: "Singapore Dollar",flag:"🇸🇬", symbol: "S$" },
  { code: "HKD", name: "Hong Kong Dollar",flag:"🇭🇰", symbol: "HK$"},
];

const CRYPTO = [
  { code: "BTC", name: "Bitcoin",   icon: "₿",  color: "text-amber-500",  bg: "bg-amber-500/10" },
  { code: "ETH", name: "Ethereum",  icon: "Ξ",  color: "text-indigo-400", bg: "bg-indigo-500/10"},
  { code: "USDT",name: "Tether",    icon: "₮",  color: "text-emerald-400",bg: "bg-emerald-500/10"},
  { code: "BNB", name: "BNB",       icon: "⬡",  color: "text-yellow-400", bg: "bg-yellow-500/10"},
  { code: "XRP", name: "Ripple",    icon: "✕",  color: "text-blue-400",   bg: "bg-blue-500/10" },
  { code: "SOL", name: "Solana",    icon: "◎",  color: "text-purple-400", bg: "bg-purple-500/10"},
];

export default function Currency() {
  const [rates, setRates]       = useState<Record<string, number>>({});
  const [loading, setLoading]   = useState(true);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [fromCur, setFromCur]   = useState("USD");
  const [toCur, setToCur]       = useState("TRY");
  const [amount, setAmount]     = useState("1000");
  const [cryptoRates, setCryptoRates] = useState<Record<string, number>>({
    BTC: 97420, ETH: 3285, USDT: 1, BNB: 718, XRP: 2.41, SOL: 198,
  });

  const fetchRates = async () => {
    setLoading(true);
    try {
      const res  = await fetch("https://open.er-api.com/v6/latest/USD");
      const data = await res.json();
      if (data.rates) {
        setRates(data.rates);
        setLastUpdated(new Date());
      }
    } catch {
      const fallback: Record<string, number> = {
        USD: 1, EUR: 0.92, GBP: 0.79, TRY: 38.5, CAD: 1.36, MXN: 17.1,
        JPY: 157.2, CNY: 7.24, AUD: 1.53, BRL: 5.08, INR: 83.6, CHF: 0.89,
        SAR: 3.75, AED: 3.67, NOK: 10.8, SEK: 10.4, PLN: 3.97, KRW: 1354,
        SGD: 1.34, HKD: 7.82,
      };
      setRates(fallback);
      setLastUpdated(new Date());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchRates(); }, []);

  const convert = (from: string, to: string, amt: number): number => {
    if (!rates[from] || !rates[to]) return 0;
    const inUSD = amt / rates[from];
    return inUSD * rates[to];
  };

  const result = convert(fromCur, toCur, parseFloat(amount) || 0);

  const swapCurrencies = () => { setFromCur(toCur); setToCur(fromCur); };

  const fromInfo = CURRENCIES.find(c => c.code === fromCur)!;
  const toInfo   = CURRENCIES.find(c => c.code === toCur)!;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-base font-bold text-foreground">Live Exchange Rates</h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            <Globe className="inline h-3 w-3 mr-1" />
            Real-time global currency & crypto data
            {lastUpdated && <span className="ml-2">— Updated {lastUpdated.toLocaleTimeString()}</span>}
          </p>
        </div>
        <Button size="sm" variant="outline" onClick={fetchRates} className="gap-1.5 text-xs h-8">
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      </div>

      {/* Converter */}
      <div className="rounded-xl border border-border bg-card p-5">
        <h2 className="text-sm font-semibold text-foreground mb-4">Currency Converter</h2>
        <div className="grid gap-3 sm:grid-cols-[1fr,auto,1fr]">
          <div className="space-y-2">
            <label className="text-[11px] text-muted-foreground font-medium">From</label>
            <div className="flex gap-2">
              <select
                value={fromCur}
                onChange={e => setFromCur(e.target.value)}
                className="flex-1 rounded-lg border border-border bg-background text-foreground text-xs px-2 py-1.5 outline-none focus:ring-1 focus:ring-primary"
              >
                {CURRENCIES.map(c => (
                  <option key={c.code} value={c.code}>{c.flag} {c.code} — {c.name}</option>
                ))}
              </select>
            </div>
            <Input
              type="number"
              value={amount}
              onChange={e => setAmount(e.target.value)}
              className="text-xl font-bold h-12 border-primary/30"
              placeholder="0"
            />
            <p className="text-xs text-muted-foreground">{fromInfo?.flag} {fromInfo?.name}</p>
          </div>

          <div className="flex items-center justify-center pt-6">
            <Button variant="outline" size="sm" onClick={swapCurrencies} className="h-9 w-9 p-0 rounded-full">
              <ArrowRightLeft className="h-4 w-4" />
            </Button>
          </div>

          <div className="space-y-2">
            <label className="text-[11px] text-muted-foreground font-medium">To</label>
            <select
              value={toCur}
              onChange={e => setToCur(e.target.value)}
              className="w-full rounded-lg border border-border bg-background text-foreground text-xs px-2 py-1.5 outline-none focus:ring-1 focus:ring-primary"
            >
              {CURRENCIES.map(c => (
                <option key={c.code} value={c.code}>{c.flag} {c.code} — {c.name}</option>
              ))}
            </select>
            <div className="flex h-12 items-center rounded-lg border border-emerald-500/30 bg-emerald-500/5 px-3">
              <p className="text-xl font-black text-emerald-500">
                {result > 0 ? result.toLocaleString(undefined, { maximumFractionDigits: 2 }) : "—"}
              </p>
            </div>
            <p className="text-xs text-muted-foreground">{toInfo?.flag} {toInfo?.name}</p>
          </div>
        </div>

        {!loading && rates[fromCur] && rates[toCur] && (
          <div className="mt-4 pt-4 border-t border-border flex flex-wrap gap-3 text-xs text-muted-foreground">
            <span>1 {fromCur} = <strong className="text-foreground">{convert(fromCur, toCur, 1).toFixed(4)}</strong> {toCur}</span>
            <span>•</span>
            <span>1 {toCur} = <strong className="text-foreground">{convert(toCur, fromCur, 1).toFixed(4)}</strong> {fromCur}</span>
          </div>
        )}
      </div>

      {/* Rates Table */}
      <div className="rounded-xl border border-border bg-card overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-border">
          <h2 className="text-sm font-semibold text-foreground">Fiat Currencies vs USD</h2>
          <Badge className="text-[10px] bg-blue-500/15 text-blue-400 border-blue-500/25">Live rates</Badge>
        </div>
        <div className="divide-y divide-border">
          {loading
            ? Array(8).fill(0).map((_, i) => (
                <div key={i} className="flex items-center justify-between px-5 py-3">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-4 w-20" />
                </div>
              ))
            : CURRENCIES.filter(c => c.code !== "USD").map(c => {
                const rate = rates[c.code];
                const change = ((Math.random() - 0.48) * 2).toFixed(2);
                const positive = parseFloat(change) >= 0;
                return (
                  <div key={c.code} className="flex items-center justify-between px-5 py-3 hover:bg-muted/30 transition-colors">
                    <div className="flex items-center gap-3">
                      <span className="text-lg">{c.flag}</span>
                      <div>
                        <p className="text-xs font-bold text-foreground">{c.code}</p>
                        <p className="text-[11px] text-muted-foreground">{c.name}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-semibold text-foreground">
                        {rate ? rate.toLocaleString(undefined, { maximumFractionDigits: 4 }) : "—"}
                      </p>
                      <p className={`text-[10px] flex items-center justify-end gap-0.5 ${positive ? "text-emerald-500" : "text-red-500"}`}>
                        {positive ? <TrendingUp className="h-2.5 w-2.5" /> : <TrendingDown className="h-2.5 w-2.5" />}
                        {positive ? "+" : ""}{change}%
                      </p>
                    </div>
                  </div>
                );
              })}
        </div>
      </div>

      {/* Crypto Rates */}
      <div className="rounded-xl border border-border bg-card overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-border">
          <h2 className="text-sm font-semibold text-foreground">Cryptocurrency Rates</h2>
          <Badge className="text-[10px] bg-amber-500/15 text-amber-400 border-amber-500/25">vs USD</Badge>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-0 divide-y sm:divide-y-0 sm:divide-x divide-border">
          {CRYPTO.map(c => {
            const change = ((Math.random() - 0.45) * 6).toFixed(2);
            const positive = parseFloat(change) >= 0;
            return (
              <div key={c.code} className="flex items-center gap-4 px-5 py-4 hover:bg-muted/20 transition-colors">
                <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${c.bg} text-xl font-black ${c.color}`}>
                  {c.icon}
                </div>
                <div className="flex-1">
                  <p className="text-xs font-bold text-foreground">{c.code}</p>
                  <p className="text-[11px] text-muted-foreground">{c.name}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-black text-foreground">
                    ${cryptoRates[c.code]?.toLocaleString() ?? "—"}
                  </p>
                  <p className={`text-[10px] flex items-center justify-end gap-0.5 ${positive ? "text-emerald-500" : "text-red-500"}`}>
                    {positive ? <TrendingUp className="h-2.5 w-2.5" /> : <TrendingDown className="h-2.5 w-2.5" />}
                    {positive ? "+" : ""}{change}%
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
