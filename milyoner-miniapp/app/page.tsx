'use client';

import { useEffect, useMemo, useState } from 'react';

type Q = { q: string; a: string[]; correct: number };

const QUESTIONS: Q[] = [
  { q: "Bitcoin'in maksimum arzı kaç adettir?", a: ["21 milyon", "84 milyon", "42 milyon", "Sınırsız"], correct: 0 },
  { q: "Ethereum'da 2022'de gerçekleşen 'The Merge' ile ne oldu?", a: ["PoW'dan PoS'a geçildi", "Blok ödülü iki katına çıktı", "Bitcoin'e köprü kuruldu", "NFT'ler yasaklandı"], correct: 0 },
  { q: "Bir cüzdan adresi genellikle aşağıdakilerden hangisidir?", a: ["Özel anahtar", "Genel anahtarın türevi", "Seed phrase", "Madenci kimliği"], correct: 1 },
  { q: "Uniswap hangi tür protokoldür?", a: ["Merkezi borç verme", "AMM/DEX", "Layer-2 rollup", "Oracle ağı"], correct: 1 },
  { q: "Stablecoin'lerin amacı nedir?", a: ["Fiyatı sabit varlıklara endekslemek", "Hash oranını artırmak", "Blok boyutunu küçültmek", "Madencilik maliyetini düşürmek"], correct: 0 },
  { q: "Gas ücreti hangi birimle ifade edilir?", a: ["Satoshi", "Lamport", "Gwei", "DOT"], correct: 2 },
  { q: "Seed phrase neden önemlidir?", a: ["İşlem ücretini azaltır", "Cüzdan kurtarmayı sağlar", "Token fiyatını artırır", "NFT basımını hızlandırır"], correct: 1 },
  { q: "Layer-2 çözümleri temel olarak neyi hedefler?", a: ["Merkeziyetsizliği azaltmayı", "Ölçeklenebilirliği artırmayı", "Madenciliği kaldırmayı", "Token arzını azaltmayı"], correct: 1 },
  { q: "NFT terimi neyin kısaltmasıdır?", a: ["Non-Fee Transaction", "Non-Fungible Token", "New Financial Tool", "Network File Transfer"], correct: 1 },
  { q: "EIP-1559'un getirdiği 'base fee' ile ne yapılır?", a: ["Madencilere ekstra ödül verilir", "Yakılır (burn)", "DApp'lere dağıtılır", "Staking havuzlarına eklenir"], correct: 1 },
];

function cls(...a: (string|false|undefined)[]) { return a.filter(Boolean).join(" "); }

export default function Page() {
  const [sdk, setSdk] = useState<any>(null);
  const [isMini, setIsMini] = useState<boolean>(false);
  const [addr, setAddr] = useState<string | null>(null);
  const [i, setI] = useState(0);
  const [score, setScore] = useState(0);
  const [used5050, setUsed5050] = useState(false);
  const [locked, setLocked] = useState(false);
  const [finished, setFinished] = useState(false);
  const q = QUESTIONS[i];

  useEffect(() => {
    (async () => {
      const mod = await import("https://esm.sh/@farcaster/miniapp-sdk");
      setSdk(mod.sdk);
      try {
        const inside = await mod.sdk.isInMiniApp();
        setIsMini(!!inside);
        try { mod.sdk.actions.ready(); } catch {}
      } catch {}
    })();
  }, []);

  async function connect() {
    try {
      const provider = await sdk?.wallet?.getEthereumProvider();
      const accounts = await provider?.request?.({ method: "eth_requestAccounts" });
      const a = accounts?.[0] ?? null;
      setAddr(a);
    } catch {
      alert("Bağlantı başarısız");
    }
  }

  function onAnswer(idx: number) {
    if (locked) return;
    setLocked(true);
    const correct = idx === q.correct;
    setScore((s) => Math.max(0, s + (correct ? 10 : -5)));
    setTimeout(() => {
      setLocked(false);
    }, 300);
  }

  function next() {
    if (i < QUESTIONS.length - 1) setI(i + 1);
    else setFinished(true);
  }

  function use5050() {
    if (used5050) return;
    setUsed5050(true);
    // UI hint only; disabling two wrong options handled via CSS class toggles
  }

  async function saveScore() {
    if (!addr) { alert("Önce cüzdan bağla"); return; }
    try {
      const res = await fetch("/api/score", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ address: addr, score }),
      });
      const js = await res.json();
      if (!js.ok) throw new Error(js.error || "Hata");
      alert("Skor kaydedildi!");
    } catch (e: any) {
      alert("Kaydedilemedi: " + (e?.message || ""));
    }
  }

  const shareUrl = useMemo(() => {
    const u = new URL("https://warpcast.com/~/compose");
    u.searchParams.set("text", `Milyoner: Kripto Quiz skorumu geçebilir misin? Puanım: ${score}/100`);
    u.searchParams.set("embeds[]", typeof window !== "undefined" ? window.location.origin : "");
    return u.toString();
  }, [score]);

  return (
    <div className="wrap">
      <header className="top">
        <h1>🟦 Milyoner: Kripto Quiz</h1>
        <div className="right">
          <button onClick={connect}>{addr ? "Bağlandı" : "Cüzdanı Bağla"}</button>
          {addr && <small className="muted">{addr.slice(0,6)}…{addr.slice(-4)}</small>}
        </div>
      </header>

      {!finished ? (
        <main className="card">
          <div className="row">
            <div>Soru: {i+1}/10</div>
            <div>Puan: {score}</div>
          </div>
          <h2>{q.q}</h2>

          <div className="answers">
            {q.a.map((opt, idx) => (
              <button
                key={idx}
                className={cls("answer", used5050 && idx !== q.correct && idx !== (q.correct + 1) % 4 && "dim")}
                onClick={() => onAnswer(idx)}
                disabled={locked}
              >
                {opt}
              </button>
            ))}
          </div>

          <div className="row">
            <button className="ghost" disabled={used5050} onClick={use5050}>50:50</button>
            <button onClick={next}>Sonraki</button>
          </div>

          <p className="muted">
            {isMini ? "Mini App ortamında çalışıyor." : "En iyi deneyim için Farcaster Mini App içinde açın."}
          </p>
        </main>
      ) : (
        <main className="card center">
          <h2>🥳 Bitti!</h2>
          <p>Toplam Puanınız: <strong>{score}</strong></p>
          <div className="row center">
            <a className="btn" href={shareUrl} target="_blank">Farcaster'da Paylaş</a>
            <button onClick={()=>{ setI(0); setScore(0); setUsed5050(false); setFinished(false); }}>Tekrar Oyna</button>
            <button onClick={saveScore} disabled={!addr}>Skoru Kaydet</button>
          </div>
        </main>
      )}

      <footer className="foot">
        <small className="muted">© 2025 Milyoner Miniapp • Farcaster • Base</small>
      </footer>

      <style jsx>{`
        .wrap { max-width: 760px; margin: 0 auto; padding: 16px; color: #e6e6f0; background: #0b0b0f; min-height: 100vh; }
        .top { display:flex; justify-content: space-between; align-items:center; }
        .right { display:flex; gap:10px; align-items:center; }
        .card { background:#14141a; border:1px solid #23232b; border-radius:16px; padding:16px; margin-top:12px; }
        .row { display:flex; justify-content: space-between; align-items:center; gap:8px; }
        .answers { display:grid; grid-template-columns:1fr; gap:8px; margin:12px 0; }
        .answer { text-align:left; background:#101018; border:1px solid #23232b; border-radius:12px; padding:12px; }
        .answer.dim { opacity:.5; }
        .ghost { background:transparent; border:1px solid #23232b; }
        button, .btn { background:#4a7afe; border:1px solid #4a7afe; color:#fff; padding:10px 14px; border-radius:12px; }
        button:disabled { opacity:.6; }
        .muted { color:#9aa0a6; }
        .center { text-align:center; }
        .foot { margin:24px 0; text-align:center; }
      `}</style>
    </div>
  );
}
