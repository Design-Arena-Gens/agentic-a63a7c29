import { NextRequest, NextResponse } from "next/server";
import { buildAnalysis } from "@/lib/analysis";

type AssetInput = {
  id: string;
  name: string;
  symbol: string;
};

type RequestPayload = {
  assets: AssetInput[];
  days?: number;
  riskTolerance?: "low" | "medium" | "high";
  focus?: "momentum" | "mean-reversion" | "breakout";
};

const DEFAULT_DAYS = 30;

const toStrategy = (input: RequestPayload) => ({
  riskTolerance: input.riskTolerance ?? "medium",
  focus: input.focus ?? "momentum",
});

const fetchMarketData = async (assetId: string, days: number) => {
  const url = new URL(
    `https://api.coingecko.com/api/v3/coins/${assetId}/market_chart`,
  );
  url.searchParams.set("vs_currency", "usd");
  url.searchParams.set("days", String(days));
  url.searchParams.set("interval", "daily");

  const response = await fetch(url.toString(), {
    next: { revalidate: 0 },
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(
      `CoinGecko isteği başarısız oldu (${response.status}): ${message}`,
    );
  }

  return response.json();
};

export async function POST(request: NextRequest) {
  try {
    const payload = (await request.json()) as RequestPayload;
    if (!payload.assets?.length) {
      return NextResponse.json(
        { error: "En az bir varlık seçmelisiniz." },
        { status: 400 },
      );
    }

    const days = payload.days && payload.days > 1 ? payload.days : DEFAULT_DAYS;
    const strategy = toStrategy(payload);

    const analyses = await Promise.all(
      payload.assets.map(async (asset) => {
        try {
          const marketData = await fetchMarketData(asset.id, days);
          return {
            success: true as const,
            asset: buildAnalysis(asset, marketData, strategy),
          };
        } catch (error) {
          console.error(`Market data fetch failed for ${asset.id}`, error);
          return {
            success: false as const,
            asset: {
              id: asset.id,
              name: asset.name,
              symbol: asset.symbol,
            },
            error:
              error instanceof Error
                ? error.message
                : "Bilinmeyen bir hata oluştu",
          };
        }
      }),
    );

    return NextResponse.json({
      generatedAt: new Date().toISOString(),
      data: analyses,
    });
  } catch (error) {
    console.error("API request failed", error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Beklenmeyen bir hata oluştu",
      },
      { status: 500 },
    );
  }
}

