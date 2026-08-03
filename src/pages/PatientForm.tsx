import { useMemo, useState, type FormEvent, type ReactNode } from "react";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import { generatePatientPdf } from "@/lib/patientFormPdf";

const steps = ["Dados", "Endereço", "Consulta", "Dores"];

const conditions = [
  "Diabético",
  "Epilético",
  "Osteoporose",
  "Doenças Cardíacas",
  "Artrose",
  "Lúpus",
  "Fibromialgia",
  "Neuropatia",
  "Sinusite/Rinite alérgica",
  "Gastrite",
  "Refluxo",
  "Outros",
];

const painQuestions = [
  "Tem dor quando abre a boca ou quando mastiga. Uma vez por semana ou mais?",
  "Tem dor na face, têmporas, articulação temporomandibular ou maxilares. Uma vez por semana ou mais?",
  "Já teve a mandíbula presa ou travada de forma que não abrisse completamente a sua boca?",
  "Tem dores de cabeça mais do que uma vez por semana?",
];

const initialForm = {
  nome: "",
  cpf: "",
  telefone: "",
  email: "",
  profissao: "",
  idade: "",
  nascimento: "",
  sexo: "",
  endereco: "",
  bairro: "",
  cep: "",
  cidade: "",
  estado: "",
  motivo: "",
  indicadoPor: "",
  historia: "",
  usaMedicacao: "",
  medicacaoDescricao: "",
  condicoes: [] as string[],
  dores: painQuestions.reduce<Record<string, string>>((acc, question) => {
    acc[question] = "";
    return acc;
  }, {}),
};

type PatientFormValues = typeof initialForm;

const requiredFieldsByStep: Record<
  number,
  Array<{ field: keyof PatientFormValues; label: string }>
> = {
  0: [
    { field: "nome", label: "Nome" },
    { field: "cpf", label: "CPF" },
    { field: "telefone", label: "Telefone" },
    { field: "email", label: "Email" },
    { field: "profissao", label: "Profissão" },
    { field: "idade", label: "Idade" },
    { field: "nascimento", label: "Data de nascimento" },
    { field: "sexo", label: "Sexo" },
  ],
  1: [
    { field: "endereco", label: "Endereço" },
    { field: "bairro", label: "Bairro" },
    { field: "cep", label: "CEP" },
    { field: "cidade", label: "Cidade" },
    { field: "estado", label: "Estado" },
  ],
  2: [
    { field: "motivo", label: "Motivo da consulta" },
    { field: "historia", label: "História clínica" },
    { field: "usaMedicacao", label: "Uso de medicação" },
  ],
};

const getStepValidationError = (
  step: number,
  form: PatientFormValues,
  hasConsent: boolean,
) => {
  const missingField = requiredFieldsByStep[step]?.find(({ field }) => {
    const value = form[field];
    return typeof value === "string" && value.trim() === "";
  });

  if (missingField) {
    return {
      step,
      message: `Preencha o campo obrigatório: ${missingField.label}.`,
    };
  }

  if (step === 0 && form.cpf.replace(/\D/g, "").length !== 11) {
    return {
      step,
      message: "Informe um CPF com 11 dígitos.",
    };
  }

  if (
    step === 2 &&
    form.usaMedicacao === "Sim" &&
    form.medicacaoDescricao.trim() === ""
  ) {
    return {
      step,
      message: "Informe qual medicação está tomando.",
    };
  }

  if (step === 3) {
    const unansweredQuestion = painQuestions.find(
      (question) => !form.dores[question]?.trim(),
    );

    if (unansweredQuestion) {
      return {
        step,
        message: "Responda todas as perguntas sobre dores e sintomas.",
      };
    }

    if (!hasConsent) {
      return {
        step,
        message:
          "Confirme o consentimento para armazenarmos a ficha do paciente.",
      };
    }
  }

  return null;
};

const getFormValidationError = (
  form: PatientFormValues,
  hasConsent: boolean,
) => {
  for (let step = 0; step < steps.length; step += 1) {
    const error = getStepValidationError(step, form, hasConsent);

    if (error) {
      return error;
    }
  }

  return null;
};

const formatBirthDate = (value: string) => {
  const digits = value.replace(/\D/g, "").slice(0, 8);

  if (digits.length <= 2) {
    return digits;
  }

  if (digits.length <= 4) {
    return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  }

  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
};

const formatCpf = (value: string) => {
  const digits = value.replace(/\D/g, "").slice(0, 11);

  if (digits.length <= 3) {
    return digits;
  }

  if (digits.length <= 6) {
    return `${digits.slice(0, 3)}.${digits.slice(3)}`;
  }

  if (digits.length <= 9) {
    return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6)}`;
  }

  return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(
    6,
    9,
  )}-${digits.slice(9)}`;
};

const sanitizeFilePart = (value: string) =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 48) || "paciente";

const getErrorMessage = (error: unknown) => {
  if (error instanceof Error) {
    return error.message;
  }

  if (
    error &&
    typeof error === "object" &&
    "message" in error &&
    typeof error.message === "string"
  ) {
    return error.message;
  }

  return "Não foi possível enviar a ficha. Tente novamente.";
};

const getPatientFormPayload = (
  form: PatientFormValues,
  formId: string,
) => ({
  id: formId,
  nome: form.nome,
  cpf: form.cpf,
  telefone: form.telefone,
  email: form.email,
  profissao: form.profissao,
  idade: form.idade,
  nascimento: form.nascimento,
  sexo: form.sexo,
  endereco: form.endereco,
  bairro: form.bairro,
  cep: form.cep,
  cidade: form.cidade,
  estado: form.estado,
  motivo: form.motivo,
  indicado_por: form.indicadoPor || null,
  historia: form.historia,
  usa_medicacao: form.usaMedicacao,
  medicacao_descricao:
    form.usaMedicacao === "Sim" ? form.medicacaoDescricao : null,
  condicoes: form.condicoes,
  dores: form.dores,
  consentimento_lgpd: true,
  consentimento_lgpd_em: new Date().toISOString(),
  pdf_path: null,
});

const blobToBase64 = async (blob: Blob) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = String(reader.result);
      resolve(result.includes(",") ? result.split(",")[1] : result);
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });

const PatientForm = () => {
  const [currentStep, setCurrentStep] = useState(0);
  const [form, setForm] = useState(initialForm);
  const [hasConsent, setHasConsent] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const progress = useMemo(
    () => ((currentStep + 1) / steps.length) * 100,
    [currentStep],
  );

  const updateField = (field: keyof typeof initialForm, value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const toggleCondition = (condition: string) => {
    setForm((current) => ({
      ...current,
      condicoes: current.condicoes.includes(condition)
        ? current.condicoes.filter((item) => item !== condition)
        : [...current.condicoes, condition],
    }));
  };

  const updatePainAnswer = (question: string, value: string) => {
    setForm((current) => ({
      ...current,
      dores: {
        ...current.dores,
        [question]: value,
      },
    }));
  };

  const updateMedicationUse = (value: string) => {
    setForm((current) => ({
      ...current,
      usaMedicacao: value,
      medicacaoDescricao:
        value === "Sim" ? current.medicacaoDescricao : "",
    }));
  };

  const nextStep = () => {
    const validationError = getStepValidationError(
      currentStep,
      form,
      hasConsent,
    );

    if (validationError) {
      setSubmitStatus({
        type: "error",
        message: validationError.message,
      });
      return;
    }

    setSubmitStatus(null);
    setCurrentStep((step) => Math.min(step + 1, 3));
  };
  const previousStep = () => setCurrentStep((step) => Math.max(step - 1, 0));

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const validationError = getFormValidationError(form, hasConsent);

    if (validationError) {
      setCurrentStep(validationError.step);
      setSubmitStatus({
        type: "error",
        message: validationError.message,
      });
      return;
    }

    if (!isSupabaseConfigured || !supabase) {
      setSubmitStatus({
        type: "error",
        message:
          "Supabase ainda não foi configurado. Preencha VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY no arquivo .env.",
      });
      return;
    }

    setIsSubmitting(true);
    setSubmitStatus(null);

    const formId = crypto.randomUUID();
    const fileName = `ficha-${sanitizeFilePart(form.nome)}-${formId}.pdf`;

    try {
      const pdfBlob = await generatePatientPdf(form, formId);
      const payload = getPatientFormPayload(form, formId);

      const { error: insertError } = await supabase
        .from("patient_forms")
        .insert(payload);

      if (insertError) {
        throw insertError;
      }

      const pdfBase64 = await blobToBase64(pdfBlob);
      const { error: emailError } = await supabase.functions.invoke(
        "send-patient-form-email",
        {
          body: {
            form: payload,
            pdfBase64,
            pdfFileName: fileName,
          },
        },
      );

      if (emailError) {
        throw new Error(
          `Ficha salva, mas não foi possível enviar o email: ${emailError.message}`,
        );
      }

      setSubmitStatus({
        type: "success",
        message: "Ficha enviada com sucesso.",
      });
      setForm(initialForm);
      setHasConsent(false);
      setCurrentStep(0);
    } catch (error) {
      setSubmitStatus({
        type: "error",
        message: getErrorMessage(error),
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-background py-10 md:py-14">
      <div className="mx-auto w-full max-w-4xl px-6">
        <div className="mb-8 flex justify-center">
          <img
            src="/favicon.png"
            alt="Dra. Karla Amaral"
            className="h-24 w-24 object-contain md:h-28 md:w-28"
          />
        </div>

        <div className="mb-10">
          <div className="mb-6 flex items-center justify-between gap-3">
            {steps.map((step, index) => (
              <div key={step} className="flex flex-1 items-center gap-3">
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-md border text-sm font-semibold transition-colors ${
                    index <= currentStep
                      ? "border-accent bg-accent text-accent-foreground"
                      : "border-border bg-background text-muted-foreground"
                  }`}
                >
                  {index + 1}
                </div>
                {index < steps.length - 1 && (
                  <div className="h-px flex-1 bg-border" />
                )}
              </div>
            ))}
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-accent transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-3xl bg-card p-6 shadow-card md:p-10"
        >
          {currentStep === 0 && (
            <FormStep title="Dados pessoais">
              <Input
                label="Nome"
                required
                placeholder="Digite seu nome completo"
                value={form.nome}
                onChange={(value) => updateField("nome", value)}
              />
              <Input
                label="CPF"
                required
                placeholder="000.000.000-00"
                value={form.cpf}
                onChange={(value) => updateField("cpf", formatCpf(value))}
              />
              <Input
                label="Telefone"
                required
                placeholder="Digite seu telefone"
                value={form.telefone}
                onChange={(value) => updateField("telefone", value)}
              />
              <Input
                label="Email"
                required
                type="email"
                placeholder="Digite seu melhor email"
                value={form.email}
                onChange={(value) => updateField("email", value)}
              />
              <Input
                label="Profissão"
                required
                placeholder="Digite sua profissão"
                value={form.profissao}
                onChange={(value) => updateField("profissao", value)}
              />
              <Input
                label="Idade"
                required
                type="number"
                placeholder="Digite sua idade"
                value={form.idade}
                onChange={(value) => updateField("idade", value)}
              />
              <Input
                label="Data de nascimento"
                required
                placeholder="dd/mm/aaaa"
                value={form.nascimento}
                onChange={(value) =>
                  updateField("nascimento", formatBirthDate(value))
                }
              />
              <GenderSelect
                value={form.sexo}
                onChange={(value) => updateField("sexo", value)}
              />
            </FormStep>
          )}

          {currentStep === 1 && (
            <FormStep title="Endereço">
              <Input
                label="Endereço"
                required
                placeholder="Rua, número e complemento"
                value={form.endereco}
                onChange={(value) => updateField("endereco", value)}
              />
              <Input
                label="Bairro"
                required
                placeholder="Digite seu bairro"
                value={form.bairro}
                onChange={(value) => updateField("bairro", value)}
              />
              <Input
                label="CEP"
                required
                placeholder="Digite seu CEP"
                value={form.cep}
                onChange={(value) => updateField("cep", value)}
              />
              <Input
                label="Cidade"
                required
                placeholder="Digite sua cidade"
                value={form.cidade}
                onChange={(value) => updateField("cidade", value)}
              />
              <Input
                label="Estado"
                required
                placeholder="UF"
                value={form.estado}
                onChange={(value) => updateField("estado", value)}
              />
            </FormStep>
          )}

          {currentStep === 2 && (
            <FormStep title="Motivo da consulta">
              <Input
                label="Motivo da consulta"
                required
                placeholder="Digite o motivo da consulta"
                value={form.motivo}
                onChange={(value) => updateField("motivo", value)}
              />
              <Input
                label="Foi indicado por algum profissional?"
                placeholder="Digite o nome do profissional"
                value={form.indicadoPor}
                onChange={(value) => updateField("indicadoPor", value)}
              />
              <Textarea
                label="Conte um pouco da sua história clínica"
                required
                placeholder="Sua resposta"
                value={form.historia}
                onChange={(value) => updateField("historia", value)}
              />

              <Select
                label="Está tomando alguma medicação?"
                required
                value={form.usaMedicacao}
                onChange={updateMedicationUse}
              />

              {form.usaMedicacao === "Sim" && (
                <Input
                  label="Qual medicação?"
                  required
                  placeholder="Digite o nome da medicação"
                  value={form.medicacaoDescricao}
                  onChange={(value) =>
                    updateField("medicacaoDescricao", value)
                  }
                />
              )}

              <div>
                <p className="mb-4 font-medium text-primary">
                  Você tem alguma dessas condições?
                </p>
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {conditions.map((condition) => (
                    <label
                      key={condition}
                      className="flex items-center gap-2 text-sm text-muted-foreground"
                    >
                      <input
                        type="checkbox"
                        checked={form.condicoes.includes(condition)}
                        onChange={() => toggleCondition(condition)}
                        className="h-4 w-4 rounded border-border accent-accent"
                      />
                      {condition}
                    </label>
                  ))}
                </div>
              </div>
            </FormStep>
          )}

          {currentStep === 3 && (
            <FormStep title="Dores e sintomas">
              {painQuestions.map((question) => (
                <Select
                  key={question}
                  label={question}
                  required
                  value={form.dores[question]}
                  onChange={(value) => updatePainAnswer(question, value)}
                />
              ))}

              <label className="flex items-start gap-3 rounded-2xl border border-border bg-background p-4 text-sm text-muted-foreground">
                <input
                  type="checkbox"
                  checked={hasConsent}
                  onChange={(event) => setHasConsent(event.target.checked)}
                  required
                  className="mt-1 h-4 w-4 rounded border-border accent-accent"
                />
                <span>
                  Autorizo o armazenamento dos meus dados pessoais e informações
                  de saúde para fins de atendimento odontológico, conforme a
                  LGPD. <span className="text-destructive">*</span>
                </span>
              </label>
            </FormStep>
          )}

          {submitStatus && (
            <div
              className={`mt-6 rounded-2xl border px-4 py-3 text-sm ${
                submitStatus.type === "success"
                  ? "border-green-200 bg-green-50 text-green-800"
                  : "border-destructive/30 bg-destructive/10 text-destructive"
              }`}
            >
              {submitStatus.message}
            </div>
          )}

          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {currentStep > 0 && (
              <button
                type="button"
                onClick={previousStep}
                disabled={isSubmitting}
                className="rounded-xl bg-gold-light px-6 py-4 font-semibold text-primary transition-colors hover:bg-gold-light/80"
              >
                Voltar
              </button>
            )}

            {currentStep < steps.length - 1 ? (
              <button
                type="button"
                onClick={nextStep}
                className="rounded-xl bg-accent px-6 py-4 font-semibold text-accent-foreground transition-all hover:shadow-elegant sm:col-start-2"
              >
                Próximo
              </button>
            ) : (
              <button
                type="submit"
                disabled={isSubmitting}
                className="rounded-xl bg-accent px-6 py-4 font-semibold text-accent-foreground transition-all hover:shadow-elegant disabled:cursor-not-allowed disabled:opacity-70 sm:col-start-2"
              >
                {isSubmitting ? "Enviando..." : "Enviar"}
              </button>
            )}
          </div>
        </form>
      </div>
    </main>
  );
};

const FormStep = ({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) => (
  <section className="space-y-6">
    <h1 className="font-heading text-3xl font-semibold text-foreground">
      {title}
    </h1>
    {children}
  </section>
);

const Input = ({
  label,
  value,
  onChange,
  type = "text",
  placeholder,
  required,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  placeholder?: string;
  required?: boolean;
}) => (
  <label className="block">
    <span className="mb-2 block font-medium text-primary">
      {label} {required && <span className="text-destructive">*</span>}
    </span>
    <input
      type={type}
      required={required}
      value={value}
      placeholder={placeholder}
      onChange={(event) => onChange(event.target.value)}
      className="w-full rounded-2xl border border-border bg-background px-4 py-4 text-foreground outline-none transition-colors placeholder:text-muted-foreground/50 focus:border-accent"
    />
  </label>
);

const Textarea = ({
  label,
  value,
  onChange,
  placeholder,
  required,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  required?: boolean;
}) => (
  <label className="block">
    <span className="mb-2 block font-medium text-primary">
      {label} {required && <span className="text-destructive">*</span>}
    </span>
    <textarea
      required={required}
      value={value}
      placeholder={placeholder}
      onChange={(event) => onChange(event.target.value)}
      className="min-h-32 w-full rounded-2xl border border-border bg-background px-4 py-4 text-foreground outline-none transition-colors placeholder:text-muted-foreground/50 focus:border-accent"
    />
  </label>
);

const GenderSelect = ({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) => (
  <label className="block">
    <span className="mb-2 block font-medium text-primary">
      Sexo <span className="text-destructive">*</span>
    </span>
    <select
      required
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className="w-full rounded-2xl border border-border bg-background px-4 py-4 text-foreground outline-none transition-colors focus:border-accent"
    >
      <option value="">Selecione</option>
      <option value="Masculino">Masculino</option>
      <option value="Feminino">Feminino</option>
    </select>
  </label>
);

const Select = ({
  label,
  value,
  onChange,
  required,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
}) => (
  <label className="block">
    <span className="mb-2 block font-medium text-primary">
      {label} {required && <span className="text-destructive">*</span>}
    </span>
    <select
      required={required}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      className="w-full rounded-2xl border border-border bg-background px-4 py-4 text-foreground outline-none transition-colors focus:border-accent"
    >
      <option value="">Selecione</option>
      <option value="Sim">Sim</option>
      <option value="Não">Não</option>
    </select>
  </label>
);

export default PatientForm;
