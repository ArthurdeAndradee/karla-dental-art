import { useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import { Star, ChevronLeft, ChevronRight } from "lucide-react";

const testimonials = [
  {
    name: "Maria Silva",
    text: "Atendimento humanizado e de altíssima qualidade. A Dra. Karla é uma profissional excepcional, muito atenciosa e competente.",
  },
  {
    name: "João Santos",
    text: "Fui tratado com muito cuidado e atenção. O consultório é lindo e moderno. Recomendo a todos!",
  },
  {
    name: "Ana Oliveira",
    text: "Minha filha adora ir ao dentista agora! A Dra. Karla tem um jeito especial com crianças. Profissional incrível.",
  },
  {
    name: "Carlos Mendes",
    text: "Resolvi meu problema de DTM após anos sofrendo. Sou muito grato pela competência e dedicação da Dra. Karla.",
  },
];

const TestimonialsSection = () => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });
  const [current, setCurrent] = useState(0);

  const next = () => setCurrent((c) => (c + 1) % testimonials.length);
  const prev = () => setCurrent((c) => (c - 1 + testimonials.length) % testimonials.length);

  return (
    <section id="depoimentos" className="py-24 lg:py-32 bg-background" ref={ref}>
      <div className="container mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <span className="text-sm font-medium tracking-widest uppercase text-gold">Depoimentos</span>
          <h2 className="font-heading text-3xl md:text-4xl lg:text-5xl font-semibold text-foreground mt-3">
            O que nossos pacientes dizem
          </h2>
        </motion.div>

        <div className="max-w-2xl mx-auto">
          <motion.div
            key={current}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="bg-card rounded-2xl p-10 text-center shadow-card"
          >
            <div className="flex justify-center gap-1 mb-6">
              {[...Array(5)].map((_, i) => (
                <Star key={i} size={18} className="fill-gold text-gold" />
              ))}
            </div>
            <p className="text-foreground text-lg leading-relaxed italic mb-6">
              "{testimonials[current].text}"
            </p>
            <p className="font-heading text-xl font-semibold text-foreground">
              {testimonials[current].name}
            </p>
          </motion.div>

          <div className="flex justify-center gap-4 mt-8">
            <button
              onClick={prev}
              className="w-10 h-10 rounded-full border border-border flex items-center justify-center hover:bg-card transition-colors"
              aria-label="Anterior"
            >
              <ChevronLeft size={18} className="text-muted-foreground" />
            </button>
            <button
              onClick={next}
              className="w-10 h-10 rounded-full border border-border flex items-center justify-center hover:bg-card transition-colors"
              aria-label="Próximo"
            >
              <ChevronRight size={18} className="text-muted-foreground" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default TestimonialsSection;
