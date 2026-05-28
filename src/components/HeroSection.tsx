import { motion } from "framer-motion";
import { Award, Clock, Star } from "lucide-react";
import heroImg from "@/assets/DraKarlamainn.jpeg";

const HeroSection = () => {
  return (
    <section
      id="inicio"
      className="relative min-h-screen flex items-center bg-gradient-hero overflow-hidden"
    >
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
              <span className="text-gradient-gold">sorriso</span> e sua
              qualidade de vida
            </h1>

            <p className="text-lg text-muted-foreground max-w-lg leading-relaxed">
              Tratamentos odontológicos com tecnologia, experiência e
              atendimento humanizado.
            </p>

            {/* Trust badges */}
            <div className="flex flex-wrap gap-6 pt-4">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Award size={18} className="text-gold" />
                <span>CRO/AL 1768</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Clock size={18} className="text-gold" />
                <span>+30 anos de experiência</span>
              </div>
            </div>
          </motion.div>

          {/* Image */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="relative flex justify-center lg:justify-end"
          >
            <div className="relative w-full max-w-[540px] lg:max-w-[620px] rounded-2xl overflow-hidden shadow-elegant bg-[#e9e3de]">
              <img
                src={heroImg}
                alt="Dra. Karla Amaral - Odontologista"
                className="w-full h-[500px] lg:h-[620px] object-cover object-[center_8%]"
                loading="eager"
              />
              <img
                src="/favicon.png"
                alt=""
                aria-hidden="true"
                className="absolute bottom-5 right-5 w-20 md:w-24 lg:w-28 opacity-60 pointer-events-none"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-foreground/10 via-transparent to-transparent pointer-events-none" />
            </div>
            {/* Floating badge */}
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
