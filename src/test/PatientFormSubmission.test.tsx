import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup } from "@testing-library/react";
import PatientForm from "@/pages/PatientForm";
import { clinicApi } from "@/lib/clinicApi";

vi.mock("@/lib/clinicApi", () => ({ clinicApi: vi.fn() }));
vi.mock("@/lib/patientFormPdf", () => ({ generatePatientPdf: vi.fn(async () => new Blob(["%PDF-test"], { type: "application/pdf" })) }));

afterEach(() => { cleanup(); vi.clearAllMocks(); });

describe("patient submission to HostGator", () => {
  it("sends the full form and acknowledges a saved form even when email is pending", async () => {
    vi.mocked(clinicApi).mockResolvedValue({ ok: true, emailSent: false });
    render(<PatientForm />);
    const fill = (label: RegExp, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } });
    fill(/^Nome/, "TESTE DO SISTEMA");
    fill(/^CPF/, "00000000000");
    fill(/^Telefone/, "82000000000");
    fill(/^Email/, "teste@example.com");
    fill(/^Profissão/, "Teste");
    fill(/^Idade/, "36");
    fill(/^Data de nascimento/, "01011990");
    fill(/^Sexo/, "Feminino");
    fireEvent.click(screen.getByRole("button", { name: "Próximo" }));
    fill(/^Endereço/, "Rua Teste, 123, apartamento 45");
    fill(/^Bairro/, "Centro");
    fill(/^CEP/, "57000-000");
    fill(/^Cidade/, "Maceió");
    fill(/^Estado/, "AL");
    fireEvent.click(screen.getByRole("button", { name: "Próximo" }));
    fill(/^Motivo da consulta/, "Consulta de teste");
    fill(/^Foi indicado/, "Profissional Teste");
    fill(/^Conte um pouco/, "História de teste");
    fill(/^Está tomando/, "Sim");
    fill(/^Qual medicação/, "Medicamento Teste");
    fireEvent.click(screen.getByLabelText("Artrose"));
    fireEvent.click(screen.getByRole("button", { name: "Próximo" }));
    for (const select of screen.getAllByRole("combobox")) fireEvent.change(select, { target: { value: "Não" } });
    fireEvent.click(screen.getByRole("checkbox"));
    fireEvent.submit(screen.getByRole("button", { name: "Enviar" }).closest("form")!);
    await waitFor(() => expect(clinicApi).toHaveBeenCalledOnce());
    expect(clinicApi).toHaveBeenCalledWith("submit", expect.objectContaining({
      form: expect.objectContaining({
        nome: "TESTE DO SISTEMA", cpf: "000.000.000-00", endereco: "Rua Teste, 123, apartamento 45",
        bairro: "Centro", cep: "57000-000", cidade: "Maceió", estado: "AL",
        indicado_por: "Profissional Teste", historia: "História de teste",
        usa_medicacao: "Sim", medicacao_descricao: "Medicamento Teste", condicoes: ["Artrose"],
        consentimento_lgpd: true,
      }),
      pdfBase64: expect.any(String),
    }));
    expect(await screen.findByText(/Ficha recebida pela clínica/)).toBeInTheDocument();
  });
});
