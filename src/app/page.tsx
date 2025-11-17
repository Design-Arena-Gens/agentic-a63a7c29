'use client';

import { useMemo, useState } from "react";

type AssetOption = {
  id: string;
  name: string;
  symbol: string;
};

type ApiResponseSuccess = {
  success: true;
  asset: {
    id: string;
    name: string;
    symbol: string;
    price: number;
    change24h: number | null;
    change7d: number | null;
    movingAverage7d: number | null;
    volatility: number | null;
    rsi14: number | null;
    volumeTrend: "increasing" | "decreasing" | "neutral";
    summary: string;
    action: "buy" | "hold" | "take-profit" | "watch";
    confidence: "low" | "medium" | "high";
    reasoning: string[];
  };
};

type ApiResponseError = {
  success: false;
  asset: {
    id: string;
    name: string;
    symbol: string;
  };
  error: string;
};

type AnalysisResponse = {
  generatedAt: string;
  data: (ApiResponseSuccess | ApiResponseError)[];
};

const ASSETS: AssetOption[] = [
  { id: "bitcoin", name: "Bitcoin", symbol: "BTC" },
  { id: "ethereum", name: "Ethereum", symbol: "ETH" },
  { id: "binancecoin", name: "BNB", symbol: "BNB" },
  { id: "solana", name: "Solana", symbol: "SOL" },
  { id: "ripple", name: "XRP", symbol: "XRP" },
  { id: "cardano", name: "Cardano", symbol: "ADA" },
  { id: "dogecoin", name: "Dogecoin", symbol: "DOGE" },
  { id: "chainlink", name: "Chainlink", symbol: "LINK" },
];

const TIMEFRAMES = [
  { label: "7 Gün", value: 7 },
  { label: "14 Gün", value: 14 },
  { label: "30 Gün", value: 30 },
  { label: "90 Gün", value: 90 },
];

const STRATEGIES = [
  { label: "Momentum", value: "momentum" },
  { label: "Mean Reversion", value: "mean-reversion" },
  { label: "Breakout", value: "breakout" },
];

const RISK_LEVELS = [
  { label: "Düşük", value: "low" },
  { label: "Orta", value: "medium" },
  { label: "Yüksek", value: "high" },
];

const actionBadgeStyles: Record<
  ApiResponseSuccess["asset"]["action"],
  string
> = {
  buy: "bg-emerald-100 text-emerald-700 ring-1 ring-emerald-200",
  hold: "bg-sky-100 text-sky-700 ring-1 ring-sky-200",
  "take-profit": "bg-amber-100 text-amber-700 ring-1 ring-amber-200",
  watch: "bg-zinc-100 text-zinc-700 ring-1 ring-zinc-200",
};

const confidenceBadgeStyles: Record<
  ApiResponseSuccess["asset"]["confidence"],
  string
> = {
  high: "bg-emerald-50 text-emerald-600 border border-emerald-100",
  medium: "bg-sky-50 text-sky-600 border border-sky-100",
  low: "bg-amber-50 text-amber-600 border border-amber-100",
};

const formatChange = (value: number | null) => {
  if (value === null || Number.isNaN(value)) return "—";
  const prefix = value > 0 ? "+" : "";
  return `${prefix}${value}%`;
};

const formatTrend = (trend: "increasing" | "decreasing" | "neutral") => {
  switch (trend) {
    case "increasing":
      return "Artan";
    case "decreasing":
      return "Azalan";
    default:
      return "Dengeli";
  }
};

export default function Home() {
  const [selectedAssets, setSelectedAssets] = useState<string[]>([
    "bitcoin",
    "ethereum",
    "solana",
  ]);
  const [timeframe, setTimeframe] = useState<number>(30);
  const [riskTolerance, setRiskTolerance] =
    useState<"low" | "medium" | "high">("medium");
  const [focus, setFocus] = useState<"momentum" | "mean-reversion" | "breakout">(
    "momentum",
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AnalysisResponse | null>(null);

  const selectedAssetObjects = useMemo(
    () =>
      ASSETS.filter((asset) => selectedAssets.includes(asset.id)).map(
        (asset) => ({
          id: asset.id,
          name: asset.name,
          symbol: asset.symbol,
        }),
      ),
    [selectedAssets],
  );

  const toggleAsset = (assetId: string) => {
    setSelectedAssets((prev) =>
      prev.includes(assetId)
        ? prev.filter((id) => id !== assetId)
        : [...prev, assetId],
    );
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          assets: selectedAssetObjects,
          days: timeframe,
          riskTolerance,
          focus,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error ?? "Analiz isteği başarısız oldu");
      }

      const data = (await response.json()) as AnalysisResponse;
      setResult(data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Beklenmeyen bir hata oluştu",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-zinc-950 via-zinc-950 to-zinc-900 text-zinc-100">
      <main className="mx-auto flex max-w-6xl flex-col gap-10 px-6 py-12 lg:px-12">
        <header className="space-y-6 rounded-3xl border border-zinc-800/70 bg-zinc-900/70 p-8 shadow-2xl shadow-emerald-500/5 backdrop-blur">
          <div className="flex flex-col gap-3">
            <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
              Agentic Piyasa Analiz Paneli
            </h1>
            <p className="max-w-3xl text-lg text-zinc-300">
              Günlük kripto veri akışını tarayan ve seçtiğiniz varlıklar için
              işlem fikirleri üreten otonom asistana hoş geldiniz. Strateji ve
              risk profilinizi belirleyin, biz de sizin için dinamik öneriler
              üretelim.
            </p>
          </div>
          <dl className="grid gap-4 text-sm text-zinc-400 sm:grid-cols-3">
            <div>
              <dt className="font-medium text-zinc-100">Veri Kaynağı</dt>
              <dd className="mt-1">CoinGecko günlük market verileri</dd>
            </div>
            <div>
              <dt className="font-medium text-zinc-100">Analiz Motoru</dt>
              <dd className="mt-1">
                Trend, volatilite, RSI ve hacim tabanlı karar ağacı
              </dd>
            </div>
            <div>
              <dt className="font-medium text-zinc-100">Odağınız</dt>
              <dd className="mt-1">
                Güncel setup&apos;lar için personalize işlem fikirleri
              </dd>
            </div>
          </dl>
        </header>

        <section className="grid gap-6 lg:grid-cols-[2fr,3fr]">
          <div className="space-y-6 rounded-3xl border border-zinc-800/70 bg-zinc-900/60 p-8">
            <div className="space-y-3">
              <h2 className="text-xl font-semibold text-zinc-50">
                Varlık Seçimi
              </h2>
              <p className="text-sm text-zinc-400">
                Analiz edilecek tokenları işaretleyin. Panel 4 varlıkla en iyi
                çalışır.
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                {ASSETS.map((asset) => {
                  const isActive = selectedAssets.includes(asset.id);
                  return (
                    <button
                      key={asset.id}
                      type="button"
                      onClick={() => toggleAsset(asset.id)}
                      className={`flex items-center justify-between rounded-2xl border px-5 py-4 transition ${
                        isActive
                          ? "border-emerald-500/70 bg-emerald-500/10 text-emerald-100 shadow-inner shadow-emerald-500/30"
                          : "border-zinc-800 bg-zinc-900/40 text-zinc-200 hover:border-zinc-700 hover:bg-zinc-900"
                      }`}
                    >
                      <div className="text-left">
                        <div className="text-sm uppercase text-zinc-400">
                          {asset.symbol}
                        </div>
                        <div className="font-medium text-zinc-50">
                          {asset.name}
                        </div>
                      </div>
                      <div
                        className={`h-2 w-2 rounded-full ${
                          isActive ? "bg-emerald-400" : "bg-zinc-600"
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-medium text-zinc-300">
                  Zaman Dilimi
                </h3>
                <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {TIMEFRAMES.map((item) => (
                    <button
                      key={item.value}
                      type="button"
                      onClick={() => setTimeframe(item.value)}
                      className={`rounded-2xl border px-4 py-2 text-sm transition ${
                        timeframe === item.value
                          ? "border-emerald-500/80 bg-emerald-500/10 text-emerald-100"
                          : "border-zinc-800 bg-zinc-900/40 text-zinc-200 hover:border-zinc-700"
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <h3 className="text-sm font-medium text-zinc-300">
                  Risk Profili
                </h3>
                <div className="mt-3 grid grid-cols-3 gap-2 text-sm">
                  {RISK_LEVELS.map((risk) => (
                    <button
                      key={risk.value}
                      type="button"
                      onClick={() =>
                        setRiskTolerance(risk.value as typeof riskTolerance)
                      }
                      className={`rounded-2xl border px-4 py-2 transition ${
                        riskTolerance === risk.value
                          ? "border-emerald-500/80 bg-emerald-500/10 text-emerald-100"
                          : "border-zinc-800 bg-zinc-900/40 text-zinc-200 hover:border-zinc-700"
                      }`}
                    >
                      {risk.label}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <h3 className="text-sm font-medium text-zinc-300">
                  Strateji Odağı
                </h3>
                <div className="mt-3 grid grid-cols-3 gap-2 text-sm">
                  {STRATEGIES.map((strategy) => (
                    <button
                      key={strategy.value}
                      type="button"
                      onClick={() =>
                        setFocus(strategy.value as typeof focus)
                      }
                      className={`rounded-2xl border px-4 py-2 transition ${
                        focus === strategy.value
                          ? "border-emerald-500/80 bg-emerald-500/10 text-emerald-100"
                          : "border-zinc-800 bg-zinc-900/40 text-zinc-200 hover:border-zinc-700"
                      }`}
                    >
                      {strategy.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleSubmit}
              disabled={loading || selectedAssets.length === 0}
              className="group relative flex w-full items-center justify-center gap-3 overflow-hidden rounded-2xl bg-emerald-500/90 px-6 py-3 text-base font-semibold text-emerald-50 transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:bg-emerald-700/60"
            >
              <span className="relative z-10">
                {loading ? "Analiz Yapılıyor..." : "Güncel Analizi Başlat"}
              </span>
              <div className="absolute inset-0 opacity-0 transition duration-500 group-hover:opacity-100">
                <div className="absolute -inset-12 translate-x-1/3 translate-y-1/3 rotate-45 bg-white/20 blur-2xl" />
              </div>
            </button>
            {error && (
              <p className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
                {error}
              </p>
            )}
          </div>

          <div className="space-y-6">
            {!result && !loading && (
              <div className="rounded-3xl border border-dashed border-zinc-700 bg-zinc-900/40 p-10 text-center text-zinc-400">
                <h3 className="text-2xl font-semibold text-zinc-100">
                  Analiz hazır
                </h3>
                <p className="mt-3 text-sm leading-6 text-zinc-400">
                  Sağ taraftaki panelden varlıkları, zaman dilimini ve strateji
                  odağını seçin. Ajansal motor anlık verileri tarayıp
                  değerlendirme ve işlem fikirlerini burada listelesin.
                </p>
              </div>
            )}
            {loading && (
              <div className="flex h-full flex-col items-center justify-center gap-4 rounded-3xl border border-zinc-800/70 bg-zinc-900/60 p-10 text-zinc-300">
                <div className="h-12 w-12 animate-spin rounded-full border-4 border-emerald-500/40 border-t-transparent" />
                <p>Piyasa verileri getiriliyor ve analiz ediliyor...</p>
              </div>
            )}

            {result && (
              <div className="space-y-5">
                <div className="flex items-center justify-between rounded-3xl border border-zinc-800/70 bg-zinc-900/60 p-6">
                  <div>
                    <p className="text-sm uppercase text-zinc-500">
                      Son Güncelleme
                    </p>
                    <p className="text-xl font-medium text-zinc-100">
                      {new Date(result.generatedAt).toLocaleString("tr-TR")}
                    </p>
                  </div>
                  <div className="text-sm text-zinc-400">
                    Strateji:{" "}
                    <span className="text-zinc-100">
                      {
                        STRATEGIES.find((strategy) => strategy.value === focus)
                          ?.label
                      }
                    </span>{" "}
                    • Risk:{" "}
                    <span className="text-zinc-100">
                      {RISK_LEVELS.find((risk) => risk.value === riskTolerance)
                        ?.label ?? "Orta"}
                    </span>{" "}
                    • Zaman:{" "}
                    <span className="text-zinc-100">
                      {TIMEFRAMES.find((item) => item.value === timeframe)
                        ?.label ?? "30 Gün"}
                    </span>
                  </div>
                </div>

                <div className="grid gap-4">
                  {result.data.map((entry) =>
                    entry.success ? (
                      <article
                        key={entry.asset.id}
                        className="rounded-3xl border border-zinc-800/70 bg-zinc-900/70 p-6 shadow-lg shadow-emerald-500/5"
                      >
                        <header className="flex flex-wrap items-center gap-3">
                          <div>
                            <h3 className="text-2xl font-semibold text-zinc-50">
                              {entry.asset.name}
                            </h3>
                            <p className="text-sm uppercase tracking-widest text-zinc-500">
                              {entry.asset.symbol}
                            </p>
                          </div>
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wide ${actionBadgeStyles[entry.asset.action]}`}
                          >
                            {entry.asset.action === "buy" && "Alım Fırsatı"}
                            {entry.asset.action === "hold" && "Elde Tut"}
                            {entry.asset.action === "take-profit" &&
                              "Kar Al"}
                            {entry.asset.action === "watch" && "İzle"}
                          </span>
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-medium uppercase tracking-wide ${confidenceBadgeStyles[entry.asset.confidence]}`}
                          >
                            Güven:{" "}
                            {entry.asset.confidence === "high"
                              ? "Yüksek"
                              : entry.asset.confidence === "medium"
                              ? "Orta"
                              : "Düşük"}
                          </span>
                        </header>

                        <div className="mt-4 grid gap-3 text-sm text-zinc-300 sm:grid-cols-2">
                          <div className="rounded-2xl border border-zinc-800/70 bg-zinc-950/40 p-4">
                            <p className="text-xs uppercase text-zinc-500">
                              Özet
                            </p>
                            <p className="mt-2 text-base text-zinc-100">
                              {entry.asset.summary}
                            </p>
                          </div>
                          <dl className="grid grid-cols-2 gap-3 text-sm">
                            <div className="rounded-2xl border border-zinc-800/70 bg-zinc-950/40 p-4">
                              <dt className="text-xs uppercase text-zinc-500">
                                Fiyat
                              </dt>
                              <dd className="mt-1 text-lg font-semibold text-zinc-100">
                                ${entry.asset.price}
                              </dd>
                            </div>
                            <div className="rounded-2xl border border-zinc-800/70 bg-zinc-950/40 p-4">
                              <dt className="text-xs uppercase text-zinc-500">
                                24s Değişim
                              </dt>
                              <dd
                                className={`mt-1 text-lg font-semibold ${
                                  (entry.asset.change24h ?? 0) >= 0
                                    ? "text-emerald-400"
                                    : "text-rose-400"
                                }`}
                              >
                                {formatChange(entry.asset.change24h)}
                              </dd>
                            </div>
                            <div className="rounded-2xl border border-zinc-800/70 bg-zinc-950/40 p-4">
                              <dt className="text-xs uppercase text-zinc-500">
                                7g Değişim
                              </dt>
                              <dd
                                className={`mt-1 text-lg font-semibold ${
                                  (entry.asset.change7d ?? 0) >= 0
                                    ? "text-emerald-400"
                                    : "text-rose-400"
                                }`}
                              >
                                {formatChange(entry.asset.change7d)}
                              </dd>
                            </div>
                            <div className="rounded-2xl border border-zinc-800/70 bg-zinc-950/40 p-4">
                              <dt className="text-xs uppercase text-zinc-500">
                                RSI 14
                              </dt>
                              <dd className="mt-1 text-lg font-semibold text-zinc-100">
                                {entry.asset.rsi14 ?? "—"}
                              </dd>
                            </div>
                            <div className="rounded-2xl border border-zinc-800/70 bg-zinc-950/40 p-4">
                              <dt className="text-xs uppercase text-zinc-500">
                                7g Ortalama
                              </dt>
                              <dd className="mt-1 text-lg font-semibold text-zinc-100">
                                {entry.asset.movingAverage7d
                                  ? `$${entry.asset.movingAverage7d}`
                                  : "—"}
                              </dd>
                            </div>
                            <div className="rounded-2xl border border-zinc-800/70 bg-zinc-950/40 p-4">
                              <dt className="text-xs uppercase text-zinc-500">
                                Hacim Trend
                              </dt>
                              <dd className="mt-1 text-lg font-semibold text-zinc-100">
                                {formatTrend(entry.asset.volumeTrend)}
                              </dd>
                            </div>
                          </dl>
                        </div>

                        <div className="mt-4 space-y-2 text-sm text-zinc-300">
                          <p className="text-xs uppercase text-zinc-500">
                            Karar Mantığı
                          </p>
                          <ul className="space-y-1">
                            {entry.asset.reasoning.map((item) => (
                              <li
                                key={item}
                                className="flex items-start gap-2 rounded-xl bg-zinc-950/50 p-3"
                              >
                                <span className="mt-1 h-1.5 w-1.5 rounded-full bg-emerald-400" />
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </article>
                    ) : (
                      <article
                        key={entry.asset.id}
                        className="rounded-3xl border border-rose-500/30 bg-rose-500/10 p-6 text-rose-100"
                      >
                        <header className="flex items-center gap-3">
                          <h3 className="text-2xl font-semibold">
                            {entry.asset.name}
                          </h3>
                          <span className="rounded-full bg-rose-500/20 px-3 py-1 text-xs uppercase tracking-wide text-rose-200">
                            Veri Hatası
                          </span>
                        </header>
                        <p className="mt-3 text-sm leading-6">{entry.error}</p>
                      </article>
                    ),
                  )}
                </div>
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
