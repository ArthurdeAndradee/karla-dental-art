import { jsPDF } from "jspdf";

export type PatientPdfValues = {
  nome: string;
  cpf?: string | null;
  telefone: string;
  email: string;
  profissao: string;
  idade: string;
  nascimento: string;
  sexo: string;
  endereco: string;
  bairro: string;
  cep: string;
  cidade: string;
  estado: string;
  motivo: string;
  indicadoPor?: string | null;
  historia: string;
  usaMedicacao?: string | null;
  medicacaoDescricao?: string | null;
  condicoes: string[];
  dores: Record<string, string>;
};

const loadImageAsDataUrl = async (path: string) => {
  const response = await fetch(path);
  const blob = await response.blob();

  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
};

const addWrappedText = (
  doc: jsPDF,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
) => {
  const lines = doc.splitTextToSize(text || "Não informado", maxWidth);
  doc.text(lines, x, y);
  return y + lines.length * 6;
};

const ensurePageSpace = (doc: jsPDF, y: number, requiredSpace = 28) => {
  if (y + requiredSpace <= 280) {
    return y;
  }

  doc.addPage();
  return 20;
};

export const generatePatientPdf = async (
  form: PatientPdfValues,
  formId: string,
) => {
  const doc = new jsPDF();
  let y = 18;

  try {
    const logo = await loadImageAsDataUrl("/favicon.png");
    doc.addImage(logo, "PNG", 87, y, 36, 36);
    y += 46;
  } catch {
    y += 8;
  }

  doc.setTextColor(35, 28, 23);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(18);
  doc.text("Ficha do Paciente", 105, y, { align: "center" });
  y += 8;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text(`Registro: ${formId}`, 105, y, { align: "center" });
  y += 14;

  const addSection = (title: string, rows: Array<[string, string]>) => {
    y = ensurePageSpace(doc, y, 34);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    doc.setTextColor(142, 98, 55);
    doc.text(title, 20, y);
    y += 8;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(65, 57, 50);

    rows.forEach(([label, value]) => {
      y = ensurePageSpace(doc, y, 18);
      y = addWrappedText(
        doc,
        `${label}: ${value || "Não informado"}`,
        20,
        y,
        170,
      );
      y += 3;
    });

    y += 5;
  };

  addSection("Dados pessoais", [
    ["Nome completo", form.nome],
    ["CPF", form.cpf ?? ""],
    ["Telefone", form.telefone],
    ["Email", form.email],
    ["Profissão", form.profissao],
    ["Idade", form.idade],
    ["Data de nascimento", form.nascimento],
    ["Sexo", form.sexo],
  ]);

  addSection("Endereço", [
    ["Endereço", form.endereco],
    ["Bairro", form.bairro],
    ["CEP", form.cep],
    ["Cidade", form.cidade],
    ["Estado", form.estado],
  ]);

  addSection("Motivo da consulta", [
    ["Motivo", form.motivo],
    ["Indicado por", form.indicadoPor ?? ""],
    ["História clínica", form.historia],
    ["Está tomando alguma medicação?", form.usaMedicacao ?? ""],
    [
      "Qual medicação?",
      form.usaMedicacao === "Sim"
        ? form.medicacaoDescricao ?? ""
        : "Não se aplica",
    ],
    [
      "Condições",
      form.condicoes.length ? form.condicoes.join(", ") : "Nenhuma marcada",
    ],
  ]);

  addSection(
    "Dores e sintomas",
    Object.entries(form.dores ?? {}).map(([question, answer]) => [
      question,
      answer,
    ]),
  );

  addSection("Consentimento", [
    [
      "LGPD",
      "Paciente autorizou o envio e armazenamento dos dados para fins de atendimento odontológico.",
    ],
  ]);

  return doc.output("blob");
};
