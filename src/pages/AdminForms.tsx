import {
  useEffect,
  useMemo,
  useState,
  type FormEvent,
  type ReactNode,
} from "react";
import { clinicApi, ClinicApiError, getClinicSession, loginClinic, logoutClinic, type ClinicSession } from "@/lib/clinicApi";
import {
  generatePatientPdf,
  type PatientPdfValues,
} from "@/lib/patientFormPdf";

type PatientFormRecord = {
  id: string;
  created_at: string;
  nome: string;
  cpf: string | null;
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
  indicado_por: string | null;
  historia: string;
  usa_medicacao: string | null;
  medicacao_descricao: string | null;
  condicoes: string[];
  dores: Record<string, string>;
  consentimento_lgpd: boolean;
  consentimento_lgpd_em: string | null;
  pdf_path: string | null;
  email_status?: string;
};

const AdminForms = () => {
  const [session, setSession] = useState<ClinicSession | null>(null);
  const [resendingFormId, setResendingFormId] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [forms, setForms] = useState<PatientFormRecord[]>([]);
  const [selectedForm, setSelectedForm] = useState<PatientFormRecord | null>(
    null,
  );
  const [search, setSearch] = useState("");
  const [isLoadingSession, setIsLoadingSession] = useState(true);
  const [isLoadingForms, setIsLoadingForms] = useState(false);
  const [isSubmittingLogin, setIsSubmittingLogin] = useState(false);
  const [deletingFormId, setDeletingFormId] = useState<string | null>(null);
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const filteredForms = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    if (!normalizedSearch) {
      return forms;
    }

    return forms.filter(
      (form) =>
        form.nome.toLowerCase().includes(normalizedSearch) ||
        form.cpf?.toLowerCase().includes(normalizedSearch),
    );
  }, [forms, search]);

  useEffect(() => {
    getClinicSession().then((data) => {
      setSession(data.session);
    }).catch((error) => {
      setMessage({ type: "error", text: getErrorMessage(error) });
    }).finally(() => {
      setIsLoadingSession(false);
    });
  }, []);

  useEffect(() => {
    if (!session) {
      setForms([]);
      setSelectedForm(null);
      return;
    }

    void fetchForms();
  }, [session]);

  const fetchForms = async () => {
    setIsLoadingForms(true);
    setMessage(null);

    try {
      const { forms: records } = await clinicApi<{ forms: PatientFormRecord[] }>("forms");
      setForms(records);
      setSelectedForm((current) => records.find((form) => form.id === current?.id) ?? records[0] ?? null);
    } catch (error) {
      if (error instanceof ClinicApiError && error.status === 401) setSession(null);
      setMessage({ type: "error", text: getErrorMessage(error) });
      setForms([]);
      setSelectedForm(null);
    } finally {
      setIsLoadingForms(false);
    }
  };

  const handleLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setIsSubmittingLogin(true);
    setMessage(null);

    try {
      await getClinicSession();
      const data = await loginClinic(email, password);
      setSession(data.session);
      setPassword("");
    } catch (error) {
      setMessage({
        type: "error",
        text: getErrorMessage(error),
      });
    } finally {
      setIsSubmittingLogin(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logoutClinic();
      setSession(null);
      setForms([]);
      setSelectedForm(null);
    } catch (error) {
      setMessage({ type: "error", text: getErrorMessage(error) });
    }
  };

  const handleDownloadPdf = async (form: PatientFormRecord) => {
    setMessage(null);

    try {
      const pdfBlob = await generatePatientPdf(getPatientPdfValues(form), form.id);
      const url = URL.createObjectURL(pdfBlob);
      const link = document.createElement("a");

      link.href = url;
      link.download = `ficha-${sanitizeFilePart(form.nome)}-${form.id}.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch (error) {
      setMessage({
        type: "error",
        text: getErrorMessage(error),
      });
    }
  };

  const handleDeleteForm = async (form: PatientFormRecord) => {
    const confirmed = window.confirm(
      `Tem certeza que deseja apagar a ficha de ${form.nome}? Essa ação não pode ser desfeita.`,
    );

    if (!confirmed) {
      return;
    }

    setDeletingFormId(form.id);
    setMessage(null);

    try {
      await clinicApi("delete", { id: form.id });
    } catch (error) {
      if (error instanceof ClinicApiError && error.status === 401) setSession(null);
      setMessage({
        type: "error",
        text: getErrorMessage(error),
      });
      setDeletingFormId(null);
      return;
    }

    setForms((currentForms) => {
      const remainingForms = currentForms.filter((item) => item.id !== form.id);
      setSelectedForm((currentSelected) =>
        currentSelected?.id === form.id
          ? remainingForms[0] ?? null
          : currentSelected,
      );
      return remainingForms;
    });
    setMessage({
      type: "success",
      text: "Ficha apagada com sucesso.",
    });
    setDeletingFormId(null);
  };

  const handleResendEmail = async (form: PatientFormRecord) => {
    setResendingFormId(form.id);
    try {
      const result = await clinicApi<{ emailSent: boolean }>("resend", { id: form.id });
      await fetchForms();
      setMessage({ type: result.emailSent ? "success" : "error", text: result.emailSent ? "Email enviado com sucesso." : "A ficha está salva, mas o envio continua pendente. Confira a configuração do Resend." });
    } catch (error) {
      if (error instanceof ClinicApiError && error.status === 401) setSession(null);
      setMessage({ type: "error", text: getErrorMessage(error) });
    } finally {
      setResendingFormId(null);
    }
  };

  if (isLoadingSession) {
    return (
      <AdminShell>
        <p className="text-muted-foreground">Carregando acesso...</p>
      </AdminShell>
    );
  }

  if (!session) {
    return (
      <AdminShell>
        <div className="mx-auto max-w-md rounded-3xl bg-card p-6 shadow-card md:p-8">
          <div className="mb-8 text-center">
            <img
              src="/favicon.png"
              alt="Dra. Karla Amaral"
              className="mx-auto mb-4 h-20 w-20 object-contain"
            />
            <h1 className="font-heading text-3xl font-semibold text-foreground">
              Área da clínica
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Entre para visualizar as fichas enviadas pelos pacientes.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <label className="block">
              <span className="mb-2 block font-medium text-primary">
                Email
              </span>
              <input
                type="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="w-full rounded-2xl border border-border bg-background px-4 py-4 text-foreground outline-none transition-colors focus:border-accent"
              />
            </label>

            <label className="block">
              <span className="mb-2 block font-medium text-primary">
                Senha
              </span>
              <input
                type="password"
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="w-full rounded-2xl border border-border bg-background px-4 py-4 text-foreground outline-none transition-colors focus:border-accent"
              />
            </label>

            {message && <StatusMessage type={message.type} text={message.text} />}

            <button
              type="submit"
              disabled={isSubmittingLogin}
              className="w-full rounded-xl bg-accent px-6 py-4 font-semibold text-accent-foreground transition-all hover:shadow-elegant disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isSubmittingLogin ? "Entrando..." : "Entrar"}
            </button>
          </form>
        </div>
      </AdminShell>
    );
  }

  return (
    <AdminShell>
      <header className="mb-8 flex flex-col gap-4 rounded-3xl bg-card p-6 shadow-card md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-sm font-medium text-accent">Área administrativa</p>
          <h1 className="font-heading text-3xl font-semibold text-foreground">
            Fichas de pacientes
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Pesquise pelo nome e visualize os dados enviados pelo formulário.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={fetchForms}
            disabled={isLoadingForms}
            className="rounded-xl bg-gold-light px-5 py-3 font-semibold text-primary transition-colors hover:bg-gold-light/80 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isLoadingForms ? "Atualizando..." : "Atualizar"}
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="rounded-xl border border-border px-5 py-3 font-semibold text-primary transition-colors hover:bg-muted"
          >
            Sair
          </button>
        </div>
      </header>

      {message && <StatusMessage type={message.type} text={message.text} />}

      <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
        <aside className="rounded-3xl bg-card p-5 shadow-card">
          <label className="block">
            <span className="mb-2 block font-medium text-primary">
              Buscar paciente
            </span>
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Digite o nome"
              className="w-full rounded-2xl border border-border bg-background px-4 py-4 text-foreground outline-none transition-colors placeholder:text-muted-foreground/50 focus:border-accent"
            />
          </label>

          <div className="mt-5 space-y-3">
            {filteredForms.length === 0 ? (
              <p className="rounded-2xl bg-muted p-4 text-sm text-muted-foreground">
                Nenhuma ficha encontrada.
              </p>
            ) : (
              filteredForms.map((form) => (
                <button
                  key={form.id}
                  type="button"
                  onClick={() => setSelectedForm(form)}
                  className={`w-full rounded-2xl border p-4 text-left transition-colors ${
                    selectedForm?.id === form.id
                      ? "border-accent bg-accent/10"
                      : "border-border bg-background hover:border-accent/60"
                  }`}
                >
                  <span className="block font-semibold text-foreground">
                    {form.nome}
                  </span>
                  <span className="mt-1 block text-xs text-muted-foreground">
                    {formatDate(form.created_at)}
                  </span>
                </button>
              ))
            )}
          </div>
        </aside>

        <section className="rounded-3xl bg-card p-5 shadow-card md:p-7">
          {selectedForm ? (
            <FormDetails
              form={selectedForm}
              isDeleting={deletingFormId === selectedForm.id}
              onDelete={handleDeleteForm}
              onDownloadPdf={handleDownloadPdf}
              onResendEmail={handleResendEmail}
              isResending={resendingFormId === selectedForm.id}
            />
          ) : (
            <p className="text-muted-foreground">
              Selecione uma ficha para visualizar os detalhes.
            </p>
          )}
        </section>
      </div>
    </AdminShell>
  );
};

const AdminShell = ({ children }: { children: ReactNode }) => (
  <main className="min-h-screen bg-background py-10 md:py-14">
    <div className="mx-auto w-full max-w-7xl px-6">{children}</div>
  </main>
);

const FormDetails = ({
  form,
  isDeleting,
  onDelete,
  onDownloadPdf,
  onResendEmail,
  isResending,
}: {
  form: PatientFormRecord;
  isDeleting: boolean;
  onDelete: (form: PatientFormRecord) => void;
  onDownloadPdf: (form: PatientFormRecord) => void;
  onResendEmail: (form: PatientFormRecord) => void;
  isResending: boolean;
}) => (
  <div>
    <div className="mb-6 flex flex-col gap-4 border-b border-border pb-6 md:flex-row md:items-start md:justify-between">
      <div>
        <h2 className="font-heading text-3xl font-semibold text-foreground">
          {form.nome}
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Enviado em {formatDate(form.created_at)}
        </p>
      </div>

      <div className="flex flex-wrap gap-3">
        {(form.email_status === "failed" || form.email_status === "pending") && (
          <button type="button" disabled={isResending || isDeleting} onClick={() => onResendEmail(form)} className="rounded-xl border border-accent px-5 py-3 font-semibold text-primary disabled:opacity-70">
            {isResending ? "Enviando..." : "Reenviar email pendente"}
          </button>
        )}
        <button
          type="button"
          onClick={() => onDownloadPdf(form)}
          className="rounded-xl bg-accent px-5 py-3 font-semibold text-accent-foreground transition-all hover:shadow-elegant"
        >
          Baixar PDF
        </button>
        <button
          type="button"
          onClick={() => onDelete(form)}
          disabled={isDeleting}
          className="rounded-xl border border-destructive/30 px-5 py-3 font-semibold text-destructive transition-colors hover:bg-destructive/10 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {isDeleting ? "Apagando..." : "Apagar ficha"}
        </button>
      </div>
    </div>

    <div className="grid gap-6 xl:grid-cols-2">
      <DetailGroup
        title="Dados pessoais"
        rows={[
          ["CPF", form.cpf ?? "Não informado"],
          ["Telefone", form.telefone],
          ["Email", form.email],
          ["Profissão", form.profissao],
          ["Idade", form.idade],
          ["Data de nascimento", form.nascimento],
          ["Sexo", form.sexo],
        ]}
      />

      <DetailGroup
        title="Endereço"
        rows={[
          ["Endereço", form.endereco],
          ["Bairro", form.bairro],
          ["CEP", form.cep],
          ["Cidade", form.cidade],
          ["Estado", form.estado],
        ]}
      />

      <DetailGroup
        title="Motivo da consulta"
        rows={[
          ["Motivo", form.motivo],
          ["Indicado por", form.indicado_por ?? "Não informado"],
          ["História clínica", form.historia],
          [
            "Está tomando alguma medicação?",
            form.usa_medicacao ?? "Não informado",
          ],
          [
            "Qual medicação?",
            form.usa_medicacao === "Sim"
              ? form.medicacao_descricao ?? "Não informado"
              : "Não se aplica",
          ],
          [
            "Condições",
            form.condicoes?.length
              ? form.condicoes.join(", ")
              : "Nenhuma marcada",
          ],
        ]}
      />

      <DetailGroup
        title="Dores e sintomas"
        rows={Object.entries(form.dores ?? {}).map(([question, answer]) => [
          question,
          answer || "Não informado",
        ])}
      />
    </div>
  </div>
);

const DetailGroup = ({
  title,
  rows,
}: {
  title: string;
  rows: Array<[string, string]>;
}) => (
  <div className="rounded-2xl border border-border bg-background p-5">
    <h3 className="mb-4 font-heading text-2xl font-semibold text-primary">
      {title}
    </h3>
    <dl className="space-y-4">
      {rows.map(([label, value]) => (
        <div key={label}>
          <dt className="text-sm font-semibold text-foreground">{label}</dt>
          <dd className="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
            {value || "Não informado"}
          </dd>
        </div>
      ))}
    </dl>
  </div>
);

const StatusMessage = ({
  type,
  text,
}: {
  type: "success" | "error";
  text: string;
}) => (
  <div
    className={`mb-6 rounded-2xl border px-4 py-3 text-sm ${
      type === "success"
        ? "border-green-200 bg-green-50 text-green-800"
        : "border-destructive/30 bg-destructive/10 text-destructive"
    }`}
  >
    {text}
  </div>
);

const getPatientPdfValues = (form: PatientFormRecord): PatientPdfValues => ({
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
  indicadoPor: form.indicado_por,
  historia: form.historia,
  usaMedicacao: form.usa_medicacao,
  medicacaoDescricao: form.medicacao_descricao,
  condicoes: form.condicoes ?? [],
  dores: form.dores ?? {},
});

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

  return "Não foi possível gerar o PDF.";
};

const formatDate = (date: string) =>
  new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(new Date(date));

export default AdminForms;
