import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { Smile, Brain, Moon, Baby, Sparkles, Bone } from "lucide-react";
import ortodontiaImg from "@/assets/Ortodontia.png";
import dtmImg from "@/assets/Dtm.png";
import sonoImg from "@/assets/Odontologia do sono.png";
import odontopediatriaImg from "@/assets/OdontoPediatria.png";
import clinicaGeralImg from "@/assets/Clinica geral.png";
import ortopediaImg from "@/assets/Ortopedia Funcional dos maxilares.png";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const treatments = [
  {
    icon: Smile,
    title: "Ortodontia / Ortopedia Funcional dos Maxilares",
    image: ortodontiaImg,
    imageAlt: "Tratamento de ortodontia",
    description: `A Ortodontia e Ortopedia Funcional dos Maxilares, através de aparelhos móveis e fixos, tratam problemas relacionados ao crescimento e desenvolvimento da face, dos arcos dentários e da oclusão.

Proporcionando dentes alinhados, oclusão funcional e um belo sorriso.

Os Aparelhos Ortodônticos Invisíveis, são imperceptíveis e confortáveis. Tratam problemas relacionados ao crescimento e proporcionando um belo sorriso.`,
  },
  {
    icon: Sparkles,
    title: "Ortodontia Estética",
    image: ortopediaImg,
    imageAlt: "Tratamento de ortopedia funcional dos maxilares",
    description:
      "Os Aparelhos Ortodônticos Invisíveis, são imperceptíveis e confortáveis. Tratam problemas relacionados ao crescimento e proporcionando um belo sorriso.",
  },
  {
    icon: Brain,
    title: "DTM / Dor Orofacial",
    image: dtmImg,
    imageAlt: "Tratamento de DTM e dor orofacial",
    description: `Disfunção Temporomandibular/ Dor Orofacial: Estão ligados a uma área específica da odontologia que trata de dores e disfunções na região da face e dos maxilares.
O paciente pode apresentar dores ou desconfortos na face, têmporas, mandíbula ou ao redor do ouvido. Estalos, ruídos ou travamentos na mandíbula ao abrir/fechar a boca. Dor ao mastigar, falar ou bocejar, dores de cabeça frequente (muitas vezes confundidas com enxaqueca ou sinusite).

Dor ou pressão nos dentes sem causa aparente, zumbido nos ouvidos, sensação de ouvido cheio ou tontura, tensões e dores no músculos do pescoço e ombos. Que podem estar relacionadas ao Bruxismo da Vigília ou do Sono.

O tratamento irá proporcionar um impacto importante na melhoria da qualidade de vida.`,
  },
  {
    icon: Moon,
    title: "Odontologia do Sono",
    image: sonoImg,
    imageAlt: "Tratamento de odontologia do sono",
    description:
      "A odontologia do sono é uma área da odontologia que atua na prevenção, diagnóstico e tratamento de distúrbios do sono que têm relação direta com a saúde bucal, os maxilares e a respiração. O principal foco está relacionado a problemas como ronco, apneia obstrutiva do sono, bruxismo do sono e alterações de mordida ou posicionamento da mandíbula que influenciam na respiração. A melhora da qualidade do sono proporciona mais energia e disposição durante o dia, combatendo a sonolência excessiva, além de proteger os dentes e a articulação temporomandibular (ATM) contra desgastes e dores, contribuindo para a saúde geral.",
  },
  {
    icon: Baby,
    title: "Odontopediatria",
    image: odontopediatriaImg,
    imageAlt: "Atendimento odontopediátrico",
    description:
      "Cuidado com a saúde bucal de bebês, crianças e adolescentes, acompanhando o desenvolvimento dos dentes de leite e permanentes.",
  },
  {
    icon: Sparkles,
    title: "Clínica Geral / Dentística",
    image: clinicaGeralImg,
    imageAlt: "Tratamento de clínica geral e dentística",
    description:
      "Especialidades que cuidam de forma ampla, incluindo avaliação, diagnóstico e tratamento da saúde bucal. Foco na estética, restaurações, clareamento dental, desenvolvendo forma, função e beleza do sorriso.",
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
            Utilizo tecnologia de ponta para proporcionar conforto e resultados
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
                className="group overflow-hidden rounded-2xl border-0 bg-background shadow-card transition-all duration-500 hover:-translate-y-1 hover:shadow-elegant"
              >
                <div className="relative h-64 overflow-hidden bg-gradient-to-br from-cream via-background to-gold-light/40 p-1">
                  <img
                    src={t.image}
                    alt={t.imageAlt}
                    className="h-full w-full object-contain scale-110 transition-transform duration-700 group-hover:scale-[1.14]"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-foreground/5 via-transparent to-transparent" />
                </div>

                <AccordionTrigger className="px-8 py-6 hover:no-underline">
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

                <AccordionContent className="px-8 pb-6 pt-0">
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
