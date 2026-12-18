let csrfToken = "";

export class ClinicApiError extends Error {
  constructor(message: string, public status: number) {
    super(message);
  }
}

export async function clinicApi<T>(action: string, body?: unknown): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`/api/index.php?action=${encodeURIComponent(action)}`, {
      method: body === undefined ? "GET" : "POST",
      credentials: "same-origin",
      cache: "no-store",
      headers: body === undefined ? {} : {
        "Content-Type": "application/json",
        "X-CSRF-Token": csrfToken,
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ClinicApiError("Não foi possível conectar à clínica. Confira sua conexão e tente novamente.", 0);
  }

  const data = await response.json().catch(() => null);
  if (!response.ok || !data || typeof data !== "object" || Array.isArray(data)) {
    throw new ClinicApiError(data?.error ?? "O serviço da clínica está indisponível. Tente novamente em instantes.", response.status);
  }
  if (typeof data.csrfToken === "string") csrfToken = data.csrfToken;
  return data as T;
}

export type ClinicSession = { email: string };
export const getClinicSession = () => clinicApi<{ session: ClinicSession | null }>("session");
export const loginClinic = (email: string, password: string) =>
  clinicApi<{ session: ClinicSession }>("login", { email, password });
export const logoutClinic = () => clinicApi("logout", {});
