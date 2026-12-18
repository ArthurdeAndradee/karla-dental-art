import { test, expect } from "@playwright/test";

test.use({ baseURL: process.env.CLINIC_TEST_URL ?? "http://localhost:8081", channel: process.env.CLINIC_TEST_BROWSER });

test("admin login, pending email, PDF, mobile layout, deletion and logout", async ({ page }) => {
  let loggedIn = false;
  let forms = [{
    id: "11111111-1111-4111-8111-111111111111", created_at: "2026-11-10T12:00:00Z",
    nome: "TESTE DO SISTEMA", cpf: "000.000.000-00", telefone: "82000000000",
    email: "teste@example.com", profissao: "Teste", idade: "36", nascimento: "01/01/1990", sexo: "Feminino",
    endereco: "Rua de Teste, 123, apartamento 45", bairro: "Centro", cep: "57000-000", cidade: "Maceió", estado: "AL",
    motivo: "Avaliação", indicado_por: null, historia: "História fictícia para testes.", usa_medicacao: "Sim", medicacao_descricao: "Medicação de teste",
    condicoes: ["Artrose"], dores: { "Dor ao mastigar?": "Não" }, consentimento_lgpd: true, consentimento_lgpd_em: "2026-11-10T12:00:00Z", pdf_path: null, email_status: "failed",
  }];
  const actions: string[] = [];
  const supabaseRequests: string[] = [];
  page.on("request", (request) => { if (request.url().includes("supabase.co")) supabaseRequests.push(request.url()); });
  await page.route("**/api/index.php?*", async (route) => {
    const action = new URL(route.request().url()).searchParams.get("action")!;
    actions.push(action);
    let data: unknown = {};
    if (action === "session") data = { session: loggedIn ? { email: "doctor@example.com" } : null, csrfToken: "test" };
    if (action === "login") { loggedIn = true; data = { session: { email: "doctor@example.com" }, csrfToken: "rotated" }; }
    if (action === "forms") data = { forms };
    if (action === "resend") { forms[0].email_status = "sent"; data = { ok: true, emailSent: true }; }
    if (action === "delete") { forms = []; data = { ok: true }; }
    if (action === "logout") { loggedIn = false; data = { ok: true }; }
    await route.fulfill({ json: data });
  });
  await page.goto("/admin/fichas");
  await page.getByLabel("Email", { exact: true }).fill("doctor@example.com");
  await page.getByLabel("Senha", { exact: true }).fill("only-a-test-password");
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
  await expect(page.getByRole("heading", { name: "TESTE DO SISTEMA" })).toBeVisible();
  await expect(page.getByText("Rua de Teste, 123, apartamento 45", { exact: true })).toBeVisible();
  await page.getByRole("searchbox", { name: "Buscar paciente" }).fill("000.000");
  await expect(page.getByRole("button", { name: /TESTE DO SISTEMA/ })).toBeVisible();
  await page.screenshot({ path: "/private/tmp/clinic-admin-desktop.png", fullPage: true });
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.getByRole("heading", { name: "TESTE DO SISTEMA" })).toHaveCount(1);
  await page.screenshot({ path: "/private/tmp/clinic-admin-mobile.png" });
  await page.getByText("Rua de Teste, 123, apartamento 45", { exact: true }).scrollIntoViewIfNeeded();
  await page.screenshot({ path: "/private/tmp/clinic-admin-mobile-details.png" });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.getByRole("button", { name: "Reenviar email pendente" }).click();
  await expect(page.getByText("Email enviado com sucesso.", { exact: true })).toBeVisible();
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Baixar PDF" }).click();
  expect((await download).suggestedFilename()).toContain("ficha-teste-do-sistema");
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "Apagar ficha", exact: true }).click();
  await expect(page.getByText("Nenhuma ficha encontrada.")).toBeVisible();
  await page.getByRole("button", { name: "Sair", exact: true }).click();
  await expect(page.getByRole("button", { name: "Entrar", exact: true })).toBeVisible();
  expect(actions).toEqual(expect.arrayContaining(["session", "login", "forms", "resend", "delete", "logout"]));
  expect(supabaseRequests).toEqual([]);
});
