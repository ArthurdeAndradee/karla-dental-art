import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

describe("HostGator clinic API", () => {
  const fetchMock = vi.fn();
  beforeEach(() => {
    vi.resetModules();
    fetchMock.mockReset();
    vi.stubGlobal("fetch", fetchMock);
  });
  afterEach(() => vi.unstubAllGlobals());

  it("uses server sessions and the CSRF token for admin actions", async () => {
    fetchMock.mockResolvedValueOnce(Response.json({ session: null, csrfToken: "test-token" }));
    fetchMock.mockResolvedValueOnce(Response.json({ session: { email: "doctor@example.com" }, csrfToken: "rotated-token" }));
    fetchMock.mockResolvedValueOnce(Response.json({ ok: true }));
    const api = await import("@/lib/clinicApi");
    await api.getClinicSession();
    await api.loginClinic("doctor@example.com", "test-password");
    await api.clinicApi("delete", { id: "test-id" });
    expect(fetchMock.mock.calls[1][0]).toBe("/api/index.php?action=login");
    expect(fetchMock.mock.calls[1][1]).toMatchObject({
      credentials: "same-origin", cache: "no-store", method: "POST",
      headers: { "X-CSRF-Token": "test-token" },
    });
    expect(fetchMock.mock.calls[2][1].headers["X-CSRF-Token"]).toBe("rotated-token");
    expect(localStorage.length).toBe(0);
  });

  it("surfaces expired sessions for the admin to return to login", async () => {
    fetchMock.mockResolvedValue(Response.json({ error: "Sua sessão expirou." }, { status: 401 }));
    const { clinicApi } = await import("@/lib/clinicApi");
    await expect(clinicApi("forms")).rejects.toMatchObject({ status: 401, message: "Sua sessão expirou." });
  });

  it("shows a readable error for connection failures", async () => {
    fetchMock.mockRejectedValue(new TypeError("Load failed"));
    const { clinicApi } = await import("@/lib/clinicApi");
    await expect(clinicApi("submit", {})).rejects.toMatchObject({ status: 0, message: expect.stringContaining("conectar") });
  });

  it("does not treat an HTML fallback as a successful submission", async () => {
    fetchMock.mockResolvedValue(new Response("<!doctype html><html></html>"));
    const { clinicApi } = await import("@/lib/clinicApi");
    await expect(clinicApi("submit", {})).rejects.toThrow("indisponível");
  });

  it("preserves saved-but-email-pending results without failing the submission", async () => {
    fetchMock.mockResolvedValue(Response.json({ ok: true, emailSent: false }));
    const { clinicApi } = await import("@/lib/clinicApi");
    await expect(clinicApi("submit", { form: { nome: "TESTE" } })).resolves.toMatchObject({ ok: true, emailSent: false });
  });
});
