"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function ThankYouPage() {
  const router = useRouter();
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const totalMs = 5000;
    const stepMs = 50;
    const steps = totalMs / stepMs;
    let cur = 0;
    const id = setInterval(() => {
      cur++;
      setProgress(Math.min(100, Math.round((cur / steps) * 100)));
      if (cur >= steps) {
        clearInterval(id);
        router.push("/");
      }
    }, stepMs);

    return () => clearInterval(id);
  }, [router]);

  return (
    <div className="thankyou-container">
      <h1>Дякуємо за замовлення! 🎉</h1>
      <p>Наш менеджер звʼяжеться з вами найближчим часом. Ви будете перенаправлені на головну.</p>

      <div className="progress-wrap" aria-hidden>
        <div className="progress-bar" style={{ width: `${progress}%` }} />
      </div>

      <p className="muted">Повернення через {Math.ceil((100 - progress) / 20)} с...</p>

      <a className="back-home" href="/">Повернутися зараз</a>
    </div>
  );
}
