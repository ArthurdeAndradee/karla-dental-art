import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { Smile, Brain, Moon, Baby, Sparkles, Bone } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const treatments = [
  {
    icon: Smile,
    title: "Ortodontia",
    description:
      "Alinhamento dentário e correção da mordida com técnicas modernas e eficazes.",
  },
  {
    icon: Brain,
    title: "DTM / Dor Orofacial",
    description:
      "Disfunção temporomandibular e dor orofacial estão ligadas a uma área específica da odontologia que trata dores e disfunções na região da face e dos maxilares. O paciente pode apresentar dores ou desconfortos na face, têmporas, mandíbula ou ao redor do ouvido, além de estalos, ruídos ou travamentos na mandíbula ao abrir e fechar a boca. Também podem ocorrer dor ao mastigar, falar ou bocejar, dores de cabeça frequentes, dor ou pressão nos dentes sem causa aparente, zumbido nos ouvidos, sensação de ouvido cheio ou tontura, tensões e dores nos músculos do pescoço e ombros, que podem estar relacionadas ao bruxismo da vigília ou do sono. O tratamento proporciona um impacto importante na melhoria da qualidade de vida.",
  },
  {
    icon: Moon,
    title: "Odontologia do Sono",
    description:
      "A odontologia do sono é uma área da odontologia que atua na prevenção, diagnóstico e tratamento de distúrbios do sono que têm relação direta com a saúde bucal, os maxilares e a respiração. O principal foco está relacionado a problemas como ronco, apneia obstrutiva do sono, bruxismo do sono e alterações de mordida ou posicionamento da mandíbula que influenciam na respiração. A melhora da qualidade do sono proporciona mais energia e disposição durante o dia, combatendo a sonolência excessiva, além de proteger os dentes e a articulação temporomandibular (ATM) contra desgastes e dores, contribuindo para a saúde geral.",
  },
  {
    icon: Baby,
    title: "Odontopediatria",
    description:
      "Cuidado com a saúde bucal de bebês, crianças e adolescentes, acompanhando o desenvolvimento dos dentes de leite e permanentes.",
  },
  {
    icon: Sparkles,
    title: "Clínica Geral / Dentística",
    description:
      "Especialidades que cuidam de forma ampla, incluindo avaliação, diagnóstico e tratamento da saúde bucal. Foco na estética, restaurações, clareamento dental, desenvolvendo forma, função e beleza do sorriso.",
  },
  {
    icon: Bone,
    title: "Ortopedia Funcional dos maxilares",
    description:
      "A ortodontia e ortopedia funcional dos maxilares, por meio de aparelhos móveis e fixos, tratam problemas relacionados ao crescimento e desenvolvimento da face, dos arcos dentários e da oclusão, proporcionando dentes alinhados, oclusão funcional e um belo sorriso. Os aparelhos ortodônticos invisíveis são imperceptíveis e confortáveis, ajudando no tratamento e na harmonização do sorriso.",
  },
];

const TreatmentsSection = () => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section id="tratamentos" className="py-24 lg:py-32 bg-card" ref={ref}>
      <div className="container mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <span className="text-sm font-medium tracking-widest uppercase text-gold">
            Especialidades
          </span>
          <h2 className="font-heading text-3xl md:text-4xl lg:text-5xl font-semibold text-foreground mt-3">
            Tratamentos
          </h2>
          <p className="text-muted-foreground mt-4 max-w-2xl mx-auto">
            Nosso tratamento clínico odontológico é realizado com dedicação e
            excelência, garantindo o melhor cuidado para a sua saúde bucal.
            Contamos com uma equipe de profissionais qualificados e utilizamos
            tecnologia de ponta para proporcionar conforto e resultados
            eficazes. Agende sua consulta e sorria com mais confiança!
          </p>
        </motion.div>

        <Accordion
          type="single"
          collapsible
          className="grid gap-6 md:grid-cols-2 lg:grid-cols-3"
        >
          {treatments.map((t, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: i * 0.1 }}
            >
              <AccordionItem
                value={`treatment-${i}`}
                className="group rounded-2xl border-0 bg-background px-8 py-6 shadow-card transition-all duration-500 hover:-translate-y-1 hover:shadow-elegant"
              >
                <AccordionTrigger className="py-0 hover:no-underline">
                  <div className="flex w-full items-start gap-4 text-left">
                    <div className="w-14 h-14 rounded-xl bg-gold-light flex items-center justify-center shrink-0 group-data-[state=open]:bg-gold group-hover:bg-gold transition-colors duration-300">
                      <t.icon
                        size={24}
                        className="text-primary group-data-[state=open]:text-primary-foreground group-hover:text-primary-foreground transition-colors duration-300"
                      />
                    </div>
                    <div className="flex-1 pt-2">
                      <h3 className="font-heading text-xl font-semibold text-foreground">
                        {t.title}
                      </h3>
                      <p className="mt-1 text-sm text-muted-foreground">
                        Clique para ver a descrição
                      </p>
                    </div>
                  </div>
                </AccordionTrigger>

                <AccordionContent className="pt-5">
                  <p className="text-muted-foreground text-sm leading-relaxed">
                    {t.description}
                  </p>
                </AccordionContent>
              </AccordionItem>
            </motion.div>
          ))}
        </Accordion>
      </div>
    </section>
  );
};

export default TreatmentsSection;
