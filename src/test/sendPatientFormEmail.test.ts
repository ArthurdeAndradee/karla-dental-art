import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";

const form = {
  nome: "Paciente Teste",
  cpf: "000.000.000-00",
  telefone: "(82) 00000-0000",
  email: "paciente@example.com",
  profissao: "Profissional de teste",
  idade: "36",
  nascimento: "01/01/1990",
  sexo: "Feminino",
  endereco: "Rua de Teste, 123, apartamento 45",
  bairro: "Bairro de Teste",
  cep: "57000-000",
  cidade: "Maceio",
  estado: "AL",
  motivo: "Consulta de teste",
  indicado_por: "Profissional indicador",
  historia: "Historia clinica de teste",
  usa_medicacao: "Sim",
  medicacao_descricao: "Medicamento de teste",
  condicoes: ["Artrose", "Refluxo"],
  dores: {
    "Dor ao mastigar?": "Sim",
    "Dor na face?": "Nao",
    "Mandibula travada?": "Nao",
    "Dores de cabeca?": "Sim",
  },
};

describe("patient form email", () => {
  let handler: (request: Request) => Promise<Response>;
  let emailFetch: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    vi.resetModules();
    vi.stubGlobal("Deno", {
      serve: (callback: typeof handler) => { handler = callback; },
      env: {
        get: (name: string) => ({
          RESEND_API_KEY: "test-key",
          DRA_KARLA_EMAIL: "doutora@example.com",
          FROM_EMAIL: "Ficha <fichas@example.com>",
        })[name],
      },
    });
    emailFetch = vi.fn().mockResolvedValue(new Response("{}", { status: 200 }));
    vi.stubGlobal("fetch", emailFetch);
    await import("../../supabase/functions/send-patient-form-email/index");
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  const sendForm = async (values: typeof form) => {
    const response = await handler(new Request("https://example.com/form", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        form: values,
        pdfBase64: "cGRmLXRlc3Rl",
        pdfFileName: "ficha-teste.pdf",
      }),
    }));
    expect(response.status).toBe(200);
    expect(emailFetch).toHaveBeenCalledOnce();
    return JSON.parse(emailFetch.mock.calls[0][1].body);
  };

  it("includes every patient answer and the PDF for the configured recipient", async () => {
    const email = await sendForm(form);

    expect(email.html).toContain("Nome completo");
    for (const value of Object.values(form)) {
      if (typeof value === "string") {
        expect(email.html).toContain(value);
      }
    }
    for (const condition of form.condicoes) {
      expect(email.html).toContain(condition);
    }
    for (const [question, answer] of Object.entries(form.dores)) {
      expect(email.html).toContain(`<strong>${question}:</strong> ${answer}`);
    }
    expect(email.to).toEqual(["doutora@example.com"]);
    expect(email.attachments).toEqual([
      { filename: "ficha-teste.pdf", content: "cGRmLXRlc3Rl" },
    ]);
  });

  it("escapes address values without interpreting them as HTML", async () => {
    const email = await sendForm({
      ...form,
      endereco: 'Rua <Teste> & "Anexo", 123',
    });

    expect(email.html).toContain("Rua &lt;Teste&gt; &amp; &quot;Anexo&quot;, 123");
    expect(email.html).not.toContain("Rua <Teste>");
  });

  it("handles unanswered optional fields and no medication", async () => {
    const email = await sendForm({
      ...form,
      indicado_por: "",
      usa_medicacao: "Não",
      medicacao_descricao: "",
      condicoes: [],
    });

    expect(email.html).toContain("Não informado");
    expect(email.html).toContain("Não se aplica");
    expect(email.html).toContain("Nenhuma marcada");
    expect(email.html).toContain(form.endereco);
  });
});
