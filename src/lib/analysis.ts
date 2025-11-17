export type CandlePoint = [number, number];

export type AssetAnalysis = {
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

const round = (value: number | null | undefined, digits = 2) => {
  if (value === null || value === undefined || Number.isNaN(value)) return null;
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
};

const percentageChange = (current: number, previous: number | undefined) => {
  if (!previous) return null;
  return round(((current - previous) / previous) * 100, 2);
};

const calculateMovingAverage = (prices: number[], window: number) => {
  if (prices.length < window) return null;
  const subset = prices.slice(-window);
  const sum = subset.reduce((acc, price) => acc + price, 0);
  return round(sum / subset.length, 2);
};

const calculateVolatility = (prices: number[]) => {
  if (prices.length < 2) return null;
  const returns = [];
  for (let i = 1; i < prices.length; i += 1) {
    const prev = prices[i - 1];
    const current = prices[i];
    returns.push(Math.log(current / prev));
  }
  const mean =
    returns.reduce((acc, value) => acc + value, 0) / returns.length;
  const variance =
    returns.reduce((acc, value) => acc + (value - mean) ** 2, 0) /
    returns.length;
  return round(Math.sqrt(variance) * Math.sqrt(365) * 100, 2);
};

const calculateRSI = (prices: number[], period = 14) => {
  if (prices.length <= period) return null;
  const gains: number[] = [];
  const losses: number[] = [];

  for (let i = 1; i < prices.length; i += 1) {
    const change = prices[i] - prices[i - 1];
    if (change >= 0) {
      gains.push(change);
      losses.push(0);
    } else {
      gains.push(0);
      losses.push(Math.abs(change));
    }
  }

  const sliceStart = gains.length - period;
  if (sliceStart < 0) return null;

  const avgGain =
    gains.slice(sliceStart).reduce((acc, value) => acc + value, 0) / period;
  const avgLoss =
    losses.slice(sliceStart).reduce((acc, value) => acc + value, 0) / period;

  if (avgLoss === 0) return 100;
  const rs = avgGain / avgLoss;
  return round(100 - 100 / (1 + rs), 2);
};

const evaluateVolumeTrend = (volumes: number[]) => {
  if (volumes.length < 3) return "neutral";
  const recent = volumes.slice(-3);
  if (recent[2] > recent[1] && recent[1] > recent[0]) return "increasing";
  if (recent[2] < recent[1] && recent[1] < recent[0]) return "decreasing";
  return "neutral";
};

const describeVolatility = (volatility: number | null) => {
  if (volatility === null) return "Belirsiz volatilite";
  if (volatility > 80) return "Çok yüksek volatilite";
  if (volatility > 50) return "Yüksek volatilite";
  if (volatility > 20) return "Orta volatilite";
  return "Düşük volatilite";
};

type StrategyContext = {
  riskTolerance: "low" | "medium" | "high";
  focus: "momentum" | "mean-reversion" | "breakout";
};

const decideAction = (
  metrics: {
    change24h: number | null;
    change7d: number | null;
    movingAverage7d: number | null;
    price: number;
    rsi14: number | null;
    volatility: number | null;
    volumeTrend: "increasing" | "decreasing" | "neutral";
  },
  strategy: StrategyContext,
) => {
  const reasons: string[] = [];
  let action: AssetAnalysis["action"] = "watch";
  let confidence: AssetAnalysis["confidence"] = "medium";

  const { change24h, change7d, movingAverage7d, price, rsi14, volatility, volumeTrend } =
    metrics;

  if (movingAverage7d !== null) {
    const distanceFromMA = percentageChange(price, movingAverage7d);
    if (distanceFromMA !== null && distanceFromMA > 4) {
      reasons.push("Fiyat 7 günlük ortalamanın belirgin üstünde");
    } else if (distanceFromMA !== null && distanceFromMA < -4) {
      reasons.push("Fiyat 7 günlük ortalamanın belirgin altında");
    }
  }

  if (change7d !== null) {
    reasons.push(`7 günlük değişim ${change7d}%`);
  }

  if (change24h !== null) {
    reasons.push(`24 saatlik değişim ${change24h}%`);
  }

  if (rsi14 !== null) {
    if (rsi14 > 70) reasons.push("RSI aşırı alım bölgesinde");
    else if (rsi14 < 30) reasons.push("RSI aşırı satım bölgesinde");
    else reasons.push("RSI dengeli bölgede");
  }

  if (volumeTrend === "increasing") {
    reasons.push("Hacim artış trendinde");
  } else if (volumeTrend === "decreasing") {
    reasons.push("Hacim zayıflıyor");
  }

  const isBullish =
    (change7d !== null && change7d > 5) ||
    (change24h !== null && change24h > 2);
  const isBearish =
    (change7d !== null && change7d < -5) ||
    (change24h !== null && change24h < -2);

  switch (strategy.focus) {
    case "momentum":
      if (isBullish && volumeTrend !== "decreasing") {
        action = "buy";
        reasons.push("Momentum odaklı sinyal: pozitif trend");
      } else if (isBearish) {
        action = "watch";
        reasons.push("Momentum zayıf, temkinli ol");
      }
      break;
    case "mean-reversion":
      if (
        movingAverage7d !== null &&
        price < movingAverage7d &&
        rsi14 !== null &&
        rsi14 < 40
      ) {
        action = "buy";
        reasons.push("Mean reversion fırsatı: fiyat ortalamanın altında");
      } else if (
        movingAverage7d !== null &&
        price > movingAverage7d &&
        rsi14 !== null &&
        rsi14 > 65
      ) {
        action = "take-profit";
        reasons.push("Mean reversion uyarısı: fiyat ortalamanın üstünde");
      } else {
        action = "hold";
      }
      break;
    case "breakout":
      if (isBullish && volumeTrend === "increasing") {
        action = "buy";
        reasons.push("Breakout senaryosu güçleniyor");
        confidence = "high";
      } else if (isBearish && volumeTrend === "increasing") {
        action = "take-profit";
        reasons.push("Ters breakout riski, kar almayı düşün");
      } else {
        action = "watch";
      }
      break;
    default:
      break;
  }

  if (strategy.riskTolerance === "low" && volatility !== null && volatility > 60) {
    confidence = "low";
    reasons.push("Risk profiline göre volatilite yüksek");
  } else if (
    strategy.riskTolerance === "high" &&
    volatility !== null &&
    volatility < 30
  ) {
    reasons.push("Volatilite düşük, getiriler sınırlı olabilir");
  }

  if (action === "watch" && reasons.length === 0) {
    reasons.push("Belirgin sinyal yok");
  }

  return { action, confidence, reasons };
};

type MarketData = {
  prices: CandlePoint[];
  total_volumes: CandlePoint[];
};

export const buildAnalysis = (
  asset: { id: string; name: string; symbol: string },
  marketData: MarketData,
  strategy: StrategyContext,
): AssetAnalysis => {
  const closingPrices = marketData.prices.map((point) => point[1]);
  const volumes = marketData.total_volumes.map((point) => point[1]);
  const price = round(closingPrices[closingPrices.length - 1], 2) ?? 0;
  const change24h = percentageChange(
    closingPrices[closingPrices.length - 1],
    closingPrices[closingPrices.length - 2],
  );
  const change7d =
    closingPrices.length > 7
      ? percentageChange(
          closingPrices[closingPrices.length - 1],
          closingPrices[closingPrices.length - 8],
        )
      : null;
  const movingAverage7d = calculateMovingAverage(closingPrices, 7);
  const volatility = calculateVolatility(closingPrices);
  const rsi14 = calculateRSI(closingPrices, 14);
  const volumeTrend = evaluateVolumeTrend(volumes);

  const { action, confidence, reasons } = decideAction(
    {
      change24h,
      change7d,
      movingAverage7d,
      price,
      rsi14,
      volatility,
      volumeTrend,
    },
    strategy,
  );

  const summarySegments = [
    `Güncel fiyat: $${price}`,
    change24h !== null ? `24s değişim: ${change24h}%` : undefined,
    change7d !== null ? `7g değişim: ${change7d}%` : undefined,
    movingAverage7d !== null
      ? `7g ortalama: $${movingAverage7d}`
      : undefined,
    rsi14 !== null ? `RSI14: ${rsi14}` : undefined,
    describeVolatility(volatility),
  ].filter(Boolean);

  return {
    id: asset.id,
    name: asset.name,
    symbol: asset.symbol,
    price,
    change24h,
    change7d,
    movingAverage7d,
    volatility,
    rsi14,
    volumeTrend,
    summary: summarySegments.join(" • "),
    action,
    confidence,
    reasoning: reasons,
  };
};

