/// <reference lib="deno.ns" />

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

type PatientFormEmailPayload = {
  form?: {
    id?: string;
    nome?: string;
    cpf?: string | null;
    telefone?: string;
    email?: string;
    profissao?: string;
    idade?: string;
    nascimento?: string;
    sexo?: string;
    endereco?: string;
    bairro?: string;
    cep?: string;
    cidade?: string;
    estado?: string;
    motivo?: string;
    indicado_por?: string | null;
    historia?: string;
    usa_medicacao?: string | null;
    medicacao_descricao?: string | null;
    condicoes?: string[];
    dores?: Record<string, string>;
  };
  pdfBase64?: string;
  pdfFileName?: string;
};

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (request.method !== "POST") {
    return jsonResponse({ error: "Método não permitido." }, 405);
  }

  try {
    const { form, pdfBase64, pdfFileName } =
      (await request.json()) as PatientFormEmailPayload;

    if (!form?.nome || !pdfBase64 || !pdfFileName) {
      return jsonResponse({ error: "Dados da ficha incompletos." }, 400);
    }

    const resendApiKey = Deno.env.get("RESEND_API_KEY");
    const recipientEmail = Deno.env.get("DRA_KARLA_EMAIL");
    const fromEmail =
      Deno.env.get("FROM_EMAIL") ?? "Ficha de Paciente <onboarding@resend.dev>";

    if (!resendApiKey || !recipientEmail) {
      return jsonResponse(
        {
          error:
            "Configure RESEND_API_KEY e DRA_KARLA_EMAIL nos secrets do Supabase.",
        },
        500,
      );
    }

    const emailResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [recipientEmail],
        subject: `Nova ficha de paciente - ${form.nome}`,
        html: getEmailHtml(form),
        attachments: [
          {
            filename: pdfFileName,
            content: pdfBase64,
          },
        ],
      }),
    });

    if (!emailResponse.ok) {
      const errorText = await emailResponse.text();

      return jsonResponse(
        {
          error: `Não foi possível enviar o email. ${errorText}`,
        },
        502,
      );
    }

    return jsonResponse({ ok: true });
  } catch (error) {
    return jsonResponse(
      {
        error:
          error instanceof Error
            ? error.message
            : "Não foi possível processar a ficha.",
      },
      500,
    );
  }
});

const jsonResponse = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: {
      ...corsHeaders,
      "Content-Type": "application/json",
    },
  });

const getEmailHtml = (
  form: NonNullable<PatientFormEmailPayload["form"]>,
) => {
  const conditions = form.condicoes?.length
    ? form.condicoes.join(", ")
    : "Nenhuma marcada";
  const pains = Object.entries(form.dores ?? {})
    .map(
      ([question, answer]) =>
        `<li><strong>${escapeHtml(question)}:</strong> ${escapeHtml(
          answer || "Não informado",
        )}</li>`,
    )
    .join("");

  return `
    <div style="font-family: Arial, sans-serif; color: #2f2924; line-height: 1.5;">
      <h1 style="font-size: 22px; margin-bottom: 8px;">Nova ficha de paciente</h1>
      <p style="margin-top: 0;">A ficha completa em PDF está anexada a este email.</p>

      <h2 style="font-size: 16px; margin-top: 24px;">Dados pessoais</h2>
      ${getRows([
        ["Nome completo", form.nome],
        ["CPF", form.cpf],
        ["Telefone", form.telefone],
        ["Email", form.email],
        ["Profissão", form.profissao],
        ["Idade", form.idade],
        ["Data de nascimento", form.nascimento],
        ["Sexo", form.sexo],
      ])}

      <h2 style="font-size: 16px; margin-top: 24px;">Endereço</h2>
      ${getRows([
        ["Endereço", form.endereco],
        ["Bairro", form.bairro],
        ["CEP", form.cep],
        ["Cidade", form.cidade],
        ["Estado", form.estado],
      ])}

      <h2 style="font-size: 16px; margin-top: 24px;">Consulta</h2>
      ${getRows([
        ["Motivo", form.motivo],
        ["Indicado por", form.indicado_por],
        ["História clínica", form.historia],
        ["Está tomando medicação?", form.usa_medicacao],
        [
          "Qual medicação?",
          form.usa_medicacao === "Sim"
            ? form.medicacao_descricao
            : "Não se aplica",
        ],
        ["Condições", conditions],
      ])}

      <h2 style="font-size: 16px; margin-top: 24px;">Dores e sintomas</h2>
      <ul style="padding-left: 20px;">${pains}</ul>
    </div>
  `;
};

const getRows = (rows: Array<[string, string | null | undefined]>) =>
  `
    <table style="border-collapse: collapse; width: 100%; max-width: 680px;">
      <tbody>
        ${rows
          .map(
            ([label, value]) => `
              <tr>
                <td style="border-bottom: 1px solid #eee; padding: 8px 12px 8px 0; font-weight: 700; width: 190px;">${escapeHtml(label)}</td>
                <td style="border-bottom: 1px solid #eee; padding: 8px 0;">${escapeHtml(value || "Não informado")}</td>
              </tr>
            `,
          )
          .join("")}
      </tbody>
    </table>
  `;

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
