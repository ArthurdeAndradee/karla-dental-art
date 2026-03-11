import { motion } from "framer-motion";
import { Award, Clock, Star } from "lucide-react";
import heroImg from "@/assets/dra-karla-hero.jpg";

const HeroSection = () => {
  return (
    <section id="inicio" className="relative min-h-screen flex items-center bg-gradient-hero overflow-hidden">
      <div className="container mx-auto px-6 py-20 lg:py-0">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Text */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="space-y-8"
          >
            <div className="flex items-center gap-3">
              <span className="h-px w-12 bg-gold" />
              <span className="text-sm font-medium tracking-widest uppercase text-muted-foreground">
                Odontologia Especializada
              </span>
            </div>

            <h1 className="font-heading text-4xl md:text-5xl lg:text-6xl font-semibold leading-tight text-foreground">
              Cuidado especializado para seu{" "}
              <span className="text-gradient-gold">sorriso</span> e sua qualidade de vida
            </h1>

            <p className="text-lg text-muted-foreground max-w-lg leading-relaxed">
              Tratamentos odontológicos com tecnologia, experiência e atendimento humanizado.
            </p>

            <div className="flex flex-wrap gap-4">
              <a
                href="https://wa.me/5582999999999"
                target="_blank"
                rel="noopener noreferrer"
                className="bg-primary text-primary-foreground px-8 py-4 rounded-full font-medium hover:bg-accent transition-all duration-300 hover:shadow-elegant"
              >
                Agendar Consulta
              </a>
              <a
                href="https://wa.me/5582999999999"
                target="_blank"
                rel="noopener noreferrer"
                className="border border-primary text-foreground px-8 py-4 rounded-full font-medium hover:bg-primary hover:text-primary-foreground transition-all duration-300"
              >
                Falar no WhatsApp
              </a>
            </div>

            {/* Trust badges */}
            <div className="flex flex-wrap gap-6 pt-4">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Award size={18} className="text-gold" />
                <span>CRO/AL 3456</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Clock size={18} className="text-gold" />
                <span>+30 anos de experiência</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Star size={18} className="text-gold" />
                <span>+5.000 pacientes atendidos</span>
              </div>
            </div>
          </motion.div>

          {/* Image */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="relative"
          >
            <div className="relative rounded-2xl overflow-hidden shadow-elegant">
              <img
                src={heroImg}
                alt="Dra. Karla Amaral - Odontologista"
                className="w-full h-[500px] lg:h-[600px] object-cover"
                loading="eager"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-foreground/10 to-transparent" />
            </div>
            {/* Floating badge */}
            <div className="absolute -bottom-4 -left-4 bg-background rounded-xl p-4 shadow-card">
              <p className="font-heading text-2xl font-bold text-foreground">30+</p>
              <p className="text-xs text-muted-foreground">Anos de experiência</p>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
