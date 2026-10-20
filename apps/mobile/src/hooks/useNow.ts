import { useEffect, useState } from "react";

/**
 * Her `intervalMs` milisaniyede güncellenen şimdiki zaman (varsayılan: dakikada bir).
 * Tikler aralığın sınırına hizalanır; böylece dakikalık saat tam dakika başında değişir.
 */
export function useNow(intervalMs = 60_000): Date {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    let timer: ReturnType<typeof setInterval> | undefined;
    const align = setTimeout(
      () => {
        setNow(new Date());
        timer = setInterval(() => setNow(new Date()), intervalMs);
      },
      intervalMs - (Date.now() % intervalMs)
    );
    return () => {
      clearTimeout(align);
      if (timer) clearInterval(timer);
    };
  }, [intervalMs]);
  return now;
}

export function minutesOfDay(date: Date): number {
  return date.getHours() * 60 + date.getMinutes();
}

export function secondsOfDay(date: Date): number {
  return minutesOfDay(date) * 60 + date.getSeconds();
}
