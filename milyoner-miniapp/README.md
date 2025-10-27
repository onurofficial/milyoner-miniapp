
# Milyoner: Kripto Quiz — Farcaster Mini App (Next.js + Vercel KV)

**Açıklama:** “Kripto bilginizi test edin ve puanınızı Farcaster’da paylaşın.”

## 0) Bu projeyi GitHub'a gönder
1. Bu klasörü bir repo olarak oluştur (GitHub → New Repository → `milyoner-miniapp`)
2. Dosyaları yükle (drag/drop) ve `main` branch'e push et

## 1) Vercel'e Import et (ZIP yok, GitHub ile)
- Vercel → **Add New → Project → Import Git Repository**
- Reponu seç → **Deploy**

## 2) Vercel KV (veritabanı) ayarları
Project → Settings → Environment Variables:
- `KV_URL` = (Vercel KV otomatik oluştur → URL)
- `KV_REST_API_TOKEN` = (Vercel KV → Write Token)
- (opsiyonel) `KV_REST_API_READ_ONLY_TOKEN` = (Read-only token)

Vercel Dashboard'ta **Storage → Vercel KV → Create Database** diyerek kolayca oluşturabilirsin.

## 3) Manifest (Farcaster)
`public/.well-known/farcaster.json` içindeki **YOUR_DOMAIN** alanlarını **Vercel URL'in** ile değiştir:
- Örn: `https://milyoner-miniapp.vercel.app/icons/icon-512.png`
Ayrıca `accountAssociation.header/payload/signature` alanlarına **Base account association aracı** ile aldığın değerleri koy.

## 4) Test
- `https://<senin-adresin>.vercel.app` adresini aç
- Cüzdan bağla → Test et → Skor kaydet
- `GET /api/score` ile leaderboard’u görebilirsin

## 5) Yayınla
- Warpcast’ta yeni post → adresi yapıştır → paylaş

---

## API
- `POST /api/score` → `{ address, score }`
- `GET /api/score?limit=20` → `{ ok, data: [{address, score}] }`

Not: Demo auth serbesttir. Üretimde Farcaster Mini App Quick Auth ile token doğrulama eklemen önerilir.

## Geliştirme
```bash
npm i
npm run dev
```
