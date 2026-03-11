import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { GraduationCap, Award, Globe, Users } from "lucide-react";
import aboutImg from "@/assets/dra-karla-about.jpg";

const credentials = [
  { icon: GraduationCap, text: "Doutora em Clínicas Odontológicas (DTM/DOF)" },
  { icon: GraduationCap, text: "Mestre em Saúde da Criança" },
  { icon: Award, text: "Especialista em Ortodontia" },
  { icon: Award, text: "Especialista em Odontologia do Sono" },
  { icon: Globe, text: "Training at Marc Institute – Miami" },
  { icon: Users, text: "Membro da Sociedade Brasileira de DTM e Dor Orofacial" },
];

const AboutSection = () => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section id="sobre" className="py-24 lg:py-32 bg-background" ref={ref}>
      <div className="container mx-auto px-6">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          {/* Image */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.7 }}
          >
            <div className="relative">
              <img
                src={aboutImg}
                alt="Dra. Karla Amaral"
                className="rounded-2xl w-full h-[500px] object-cover shadow-elegant"
                loading="lazy"
              />
              <div className="absolute -bottom-6 -right-6 w-32 h-32 border-2 border-gold rounded-2xl -z-10" />
            </div>
          </motion.div>

          {/* Text */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="space-y-8"
          >
            <div>
              <span className="text-sm font-medium tracking-widest uppercase text-gold">Sobre</span>
              <h2 className="font-heading text-3xl md:text-4xl lg:text-5xl font-semibold text-foreground mt-3">
                Dra. Karla Amaral
              </h2>
            </div>

            <p className="text-muted-foreground leading-relaxed text-lg">
              Com mais de <strong className="text-foreground">30 anos de experiência</strong>, a Dra. Karla Amaral
              dedica sua carreira à odontologia com excelência, combinando atendimento humanizado, tecnologia de
              ponta e atualização constante nas melhores práticas da odontologia mundial.
            </p>

            <div className="grid sm:grid-cols-2 gap-4">
              {credentials.map((cred, i) => (
                <div
                  key={i}
                  className="flex items-start gap-3 p-3 rounded-xl bg-card hover:shadow-card transition-shadow duration-300"
                >
                  <cred.icon size={20} className="text-gold mt-0.5 shrink-0" />
                  <span className="text-sm text-secondary-foreground">{cred.text}</span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
