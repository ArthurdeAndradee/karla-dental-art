import { motion, useInView } from "framer-motion";
import { useRef } from "react";

const CtaSection = () => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section className="py-24 lg:py-32 bg-gradient-cta" ref={ref}>
      <div className="container mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center max-w-3xl mx-auto space-y-8"
        >
          <h2 className="font-heading text-3xl md:text-4xl lg:text-5xl font-semibold text-primary-foreground">
            Agende sua consulta e cuide do seu sorriso com quem entende
          </h2>
          <p className="text-primary-foreground/80 text-lg">
            Entre em contato e dê o primeiro passo para um sorriso mais saudável e bonito.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <a
              href="https://wa.me/+5582987238808"
              target="_blank"
              rel="noopener noreferrer"
              className="bg-background text-foreground px-10 py-4 rounded-full font-medium hover:shadow-elegant transition-all duration-300 hover:-translate-y-0.5"
            >
              Falar no WhatsApp
            </a>
            <a
              href="#contato"
              className="border border-primary-foreground/30 text-primary-foreground px-10 py-4 rounded-full font-medium hover:bg-primary-foreground/10 transition-all duration-300"
            >
              Agendar Consulta
            </a>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default CtaSection;
