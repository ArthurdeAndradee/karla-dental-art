import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import clinicEntrance from "@/assets/Saladrakarla2.png";
import clinicReception from "@/assets/Saladrakarla.png";
import clinicRoom from "@/assets/Saladrakarla1.png";

const images = [
  { src: clinicEntrance, alt: "Entrada da clínica Dra. Karla Amaral" },
  { src: clinicReception, alt: "Recepção da clínica" },
  { src: clinicRoom, alt: "Sala de atendimento pronta para locação" },
];

const GallerySection = () => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section id="clinica" className="py-24 lg:py-32 bg-background" ref={ref}>
      <div className="container mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <span className="text-sm font-medium tracking-widest uppercase text-gold">
            Em nossa clínica
          </span>
          <h2 className="font-heading text-3xl md:text-4xl lg:text-5xl font-semibold text-foreground mt-3">
            Alugue nossa sala para o seu atendimento
          </h2>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-4 lg:gap-6">
          {images.map((img, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={inView ? { opacity: 1, scale: 1 } : {}}
              transition={{ duration: 0.5, delay: i * 0.15 }}
              className="group overflow-hidden rounded-lg shadow-card"
            >
              <img
                src={img.src}
                alt={img.alt}
                className="w-full h-64 md:h-72 object-cover transition-transform duration-700 group-hover:scale-105"
                loading="lazy"
              />
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, delay: 0.25 }}
          className="max-w-5xl mx-auto mt-12 lg:mt-16"
        >
          <div className="grid lg:grid-cols-[1.35fr_0.85fr] gap-8 items-center">
            <p className="text-lg leading-relaxed text-muted-foreground text-center lg:text-left">
              Se você é um profissional da área da saúde: médico, dentista,
              nutricionista, psicólogo, fisioterapeuta, esteticista, temos um
              espaço pronto para receber seus pacientes com conforto e
              profissionalismo.
            </p>

            <a
              href="#contato"
              className="inline-flex w-full items-center justify-center rounded-full bg-accent px-10 py-4 text-base font-semibold text-accent-foreground transition-all duration-300 hover:-translate-y-0.5 hover:shadow-elegant"
            >
              Saiba mais
            </a>
          </div>

          <p className="mt-8 text-center text-base text-muted-foreground">
            Clique no botão e saiba como garantir seu horário!
          </p>
        </motion.div>
      </div>
    </section>
  );
};

export default GallerySection;
