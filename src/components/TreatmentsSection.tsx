import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { Smile, Brain, Moon, Baby, Sparkles, Bone } from "lucide-react";

const treatments = [
  {
    icon: Smile,
    title: "Ortodontia",
    description: "Alinhamento dentário e correção da mordida com técnicas modernas e eficazes.",
  },
  {
    icon: Brain,
    title: "DTM / Dor Orofacial",
    description: "Diagnóstico e tratamento de disfunções temporomandibulares e dores orofaciais.",
  },
  {
    icon: Moon,
    title: "Odontologia do Sono",
    description: "Tratamento de ronco e apneia do sono com dispositivos intraorais personalizados.",
  },
  {
    icon: Baby,
    title: "Odontopediatria",
    description: "Cuidados odontológicos especializados para crianças em um ambiente acolhedor.",
  },
  {
    icon: Sparkles,
    title: "Clínica Geral / Dentística",
    description: "Restaurações estéticas, limpezas e cuidados preventivos para toda a família.",
  },
  {
    icon: Bone,
    title: "Ortopedia Funcional",
    description: "Tratamento ortopédico funcional dos maxilares para correções esqueléticas.",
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
          <span className="text-sm font-medium tracking-widest uppercase text-gold">Especialidades</span>
          <h2 className="font-heading text-3xl md:text-4xl lg:text-5xl font-semibold text-foreground mt-3">
            Tratamentos
          </h2>
          <p className="text-muted-foreground mt-4 max-w-2xl mx-auto">
            Oferecemos uma ampla gama de tratamentos odontológicos com foco em qualidade e resultados.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {treatments.map((t, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="group bg-background rounded-2xl p-8 hover:shadow-elegant transition-all duration-500 hover:-translate-y-1"
            >
              <div className="w-14 h-14 rounded-xl bg-gold-light flex items-center justify-center mb-5 group-hover:bg-gold transition-colors duration-300">
                <t.icon size={24} className="text-primary group-hover:text-primary-foreground transition-colors duration-300" />
              </div>
              <h3 className="font-heading text-xl font-semibold text-foreground mb-3">{t.title}</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">{t.description}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TreatmentsSection;
