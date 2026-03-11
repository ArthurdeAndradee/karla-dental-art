import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const faqs = [
  {
    q: "Aceita convênios?",
    a: "Atendemos diversos convênios odontológicos. Entre em contato para verificar se o seu plano é aceito.",
  },
  {
    q: "A consulta tem retorno?",
    a: "Sim, oferecemos retorno para acompanhamento de todos os tratamentos realizados.",
  },
  {
    q: "Como funciona o acompanhamento?",
    a: "Após a avaliação inicial, elaboramos um plano de tratamento personalizado com acompanhamento contínuo para garantir os melhores resultados.",
  },
  {
    q: "Quais tratamentos são oferecidos?",
    a: "Oferecemos Ortodontia, DTM/Dor Orofacial, Odontologia do Sono, Odontopediatria, Clínica Geral/Dentística e Ortopedia Funcional dos Maxilares.",
  },
];

const FaqSection = () => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section className="py-24 lg:py-32 bg-card" ref={ref}>
      <div className="container mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <span className="text-sm font-medium tracking-widest uppercase text-gold">FAQ</span>
          <h2 className="font-heading text-3xl md:text-4xl lg:text-5xl font-semibold text-foreground mt-3">
            Perguntas Frequentes
          </h2>
        </motion.div>

        <div className="max-w-2xl mx-auto">
          <Accordion type="single" collapsible className="space-y-3">
            {faqs.map((faq, i) => (
              <AccordionItem
                key={i}
                value={`faq-${i}`}
                className="bg-background rounded-xl border-none px-6 shadow-card"
              >
                <AccordionTrigger className="font-heading text-lg font-semibold text-foreground hover:no-underline">
                  {faq.q}
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground leading-relaxed">
                  {faq.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </section>
  );
};

export default FaqSection;
