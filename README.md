## Agentic Piyasa Analiz Paneli

Agentic panel, CoinGecko üzerinden günlük kripto piyasa verilerini çekerek seçtiğiniz varlıkları analiz eder ve strateji odağınıza göre işlem fikirleri üretir. Momentum, mean reversion ve breakout senaryoları için fiyat, volatilite, hacim ve RSI tabanlı hızlı sinyaller sunar.

### Özellikler

- Çoklu varlık seçimi (BTC, ETH, SOL, XRP, ADA, DOGE, LINK vb.)
- 7/14/30/90 günlük veri aralığına göre trend ve volatilite analizi
- Risk profiline göre (düşük/orta/yüksek) güven skorlaması
- Momentum, mean reversion ya da breakout odaklı işlem önerileri
- CoinGecko API üzerinden gerçek zamanlı veri çekimi

### Geliştirme

```bash
npm install
npm run dev
```

Tarayıcıda [http://localhost:3000](http://localhost:3000) adresini açabilirsiniz.

### Analiz Motoru

- Güncel fiyat, 24s ve 7g yüzdesel değişimler
- 7 günlük hareketli ortalama, logaritmik volatilite (yıllıklaştırılmış)
- 14 periyotlu RSI hesaplaması
- Hacim trendi (artan, azalan, nötr)
- Strateji ve risk profiline göre aksiyon (Alım, Elde Tut, Kar Al, İzle) + gerekçeler

### Dağıtım

Projeyi Vercel üzerine dağıtmak için:

```bash
vercel deploy --prod --yes --token $VERCEL_TOKEN --name agentic-a63a7c29
```

Dağıtım tamamlandıktan sonra sonuç URL’si: `https://agentic-a63a7c29.vercel.app`
