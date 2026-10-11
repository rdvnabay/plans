import { useEffect, useState, type FormEvent } from "react";
import { apiClient } from "@personalhub/api-client";
import { LockKeyhole, Mail, Sparkles } from "lucide-react";

type AuthPageProps = {
  onAuthenticated: () => void;
};

export function AuthPage({ onAuthenticated }: AuthPageProps) {
  const [isRegistering, setIsRegistering] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [guestEnabled, setGuestEnabled] = useState(false);

  useEffect(() => {
    void apiClient.getAuthOptions()
      .then(options => setGuestEnabled(options.guestEnabled))
      .catch(() => setGuestEnabled(false));
  }, []);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    if (isRegistering && password !== confirmPassword) {
      setError("Parolalar eşleşmiyor.");
      return;
    }

    setIsSubmitting(true);
    try {
      if (isRegistering) await apiClient.register(email.trim(), password);
      await apiClient.login(email.trim(), password);
      onAuthenticated();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "İşlem tamamlanamadı.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-zinc-950 text-zinc-100 flex items-center justify-center p-5">
      <section className="w-full max-w-md rounded-2xl border border-zinc-800 bg-zinc-900/80 p-7 shadow-2xl shadow-black/20">
        <div className="mb-7 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-teal-500/30 bg-teal-500/10 text-teal-300">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-lg font-semibold tracking-tight">PersonalHub</h1>
            <p className="text-xs text-zinc-400">Kişisel gelişim alanınıza giriş yapın</p>
          </div>
        </div>

        <div className="mb-6 grid grid-cols-2 rounded-lg bg-zinc-950 p-1 text-sm">
          <button
            type="button"
            onClick={() => { setIsRegistering(false); setError(""); }}
            className={`rounded-md px-3 py-2 transition-colors ${!isRegistering ? "bg-zinc-800 text-white" : "text-zinc-400 hover:text-zinc-200"}`}
          >
            Giriş yap
          </button>
          <button
            type="button"
            onClick={() => { setIsRegistering(true); setError(""); }}
            className={`rounded-md px-3 py-2 transition-colors ${isRegistering ? "bg-zinc-800 text-white" : "text-zinc-400 hover:text-zinc-200"}`}
          >
            Hesap oluştur
          </button>
        </div>

        <form className="space-y-4" onSubmit={submit}>
          <label className="block space-y-1.5 text-xs font-medium text-zinc-300">
            E-posta
            <span className="relative block">
              <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
              <input
                autoComplete="email"
                type="email"
                required
                value={email}
                onChange={event => setEmail(event.target.value)}
                className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-10 py-2.5 text-sm text-white outline-none transition focus:border-teal-500"
              />
            </span>
          </label>

          <label className="block space-y-1.5 text-xs font-medium text-zinc-300">
            Parola
            <span className="relative block">
              <LockKeyhole className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
              <input
                autoComplete={isRegistering ? "new-password" : "current-password"}
                type="password"
                required
                minLength={6}
                value={password}
                onChange={event => setPassword(event.target.value)}
                className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-10 py-2.5 text-sm text-white outline-none transition focus:border-teal-500"
              />
            </span>
          </label>

          {isRegistering && (
            <label className="block space-y-1.5 text-xs font-medium text-zinc-300">
              Parolayı doğrula
              <input
                autoComplete="new-password"
                type="password"
                required
                minLength={6}
                value={confirmPassword}
                onChange={event => setConfirmPassword(event.target.value)}
                className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-sm text-white outline-none transition focus:border-teal-500"
              />
            </label>
          )}

          {isRegistering && <p className="text-[11px] leading-relaxed text-zinc-500">Parola en az 6 karakter olmalı.</p>}
          {error && <p role="alert" className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">{error}</p>}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-lg bg-teal-500 px-4 py-2.5 text-sm font-semibold text-zinc-950 transition hover:bg-teal-400 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? "İşleniyor…" : isRegistering ? "Hesap oluştur" : "Giriş yap"}
          </button>
        </form>

        {guestEnabled && (
          <div className="mt-5 border-t border-zinc-800 pt-5">
            <button
              type="button"
              onClick={() => { apiClient.startGuestSession(); onAuthenticated(); }}
              className="w-full rounded-lg border border-zinc-700 bg-zinc-800/50 px-4 py-2.5 text-sm font-medium text-zinc-200 transition hover:border-zinc-600 hover:bg-zinc-800"
            >
              Misafir olarak devam et
            </button>
            <p className="mt-2 text-center text-[11px] leading-relaxed text-zinc-500">
              Geliştirme verileri ortak kullanılır ve oturum sonunda saklanmaz.
            </p>
          </div>
        )}
      </section>
    </main>
  );
}
