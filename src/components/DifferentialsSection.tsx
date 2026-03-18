import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { Heart, Cpu, BrainCircuit, Sofa, UserCheck } from "lucide-react";

const differentials = [
  {
    icon: Heart,
    title: "Atendimento humanizado",
    desc: "Cuidado individualizado para cada paciente.",
  },
  {
    icon: Cpu,
    title: "Tecnologia moderna",
    desc: "Equipamentos de última geração para diagnósticos precisos.",
  },
  {
    icon: BrainCircuit,
    title: "Especialização em DTM",
    desc: "Referência no tratamento de disfunções temporomandibulares.",
  },
  {
    icon: Sofa,
    title: "Ambiente confortável",
    desc: "Consultório projetado para seu conforto e bem-estar.",
  },
  {
    icon: UserCheck,
    title: "Tratamentos personalizados",
    desc: "Planos sob medida para cada necessidade.",
  },
];

const DifferentialsSection = () => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section className="py-24 lg:py-32 bg-background" ref={ref}>
      <div className="container mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <span className="text-sm font-medium tracking-widest uppercase text-gold">
            Por que escolher a Dra.Karla Amaral?
          </span>
          <h2 className="font-heading text-3xl md:text-4xl lg:text-5xl font-semibold text-foreground mt-3">
            Diferenciais
          </h2>
        </motion.div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-6">
          {differentials.map((d, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="text-center p-6 rounded-2xl hover:bg-card hover:shadow-card transition-all duration-300"
            >
              <div className="w-12 h-12 rounded-full bg-gold-light flex items-center justify-center mx-auto mb-4">
                <d.icon size={22} className="text-primary" />
              </div>
              <h3 className="font-heading text-lg font-semibold text-foreground mb-2">
                {d.title}
              </h3>
              <p className="text-sm text-muted-foreground">{d.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default DifferentialsSection;
