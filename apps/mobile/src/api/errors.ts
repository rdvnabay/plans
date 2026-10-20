export class MobileApiError extends Error {
  constructor(
    message: string,
    public readonly status?: number
  ) {
    super(message);
    this.name = "MobileApiError";
  }
}

export const NETWORK_ERROR_MESSAGE = "Sunucuya ulaşılamadı. Telefon ve bilgisayarın aynı ağda olduğunu kontrol edin.";

type ProblemDetails = { title?: string; detail?: string; errors?: Record<string, string[]> };

/** API'nin Problem Details gövdesinden kullanıcıya gösterilecek ilk anlamlı mesajı çıkarır. */
export async function readProblemMessage(response: Response, fallback: string): Promise<string> {
  try {
    const problem = (await response.json()) as ProblemDetails;
    const validation = problem.errors ? Object.values(problem.errors).flat().filter(Boolean) : [];
    if (validation.length > 0) return validation.join("\n");
    return problem.detail || problem.title || fallback;
  } catch {
    return fallback;
  }
}
