import { useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import { GraduationCap, Award, Globe, Users } from "lucide-react";
import aboutImg from "@/assets/AboutDraKarla.jpeg";

const credentials = [
  { icon: GraduationCap, text: "Doutora em Clínicas Odontológicas (DTM/DOF)" },
  { icon: GraduationCap, text: "Mestre em Saúde da Criança" },
  { icon: Award, text: "Especialista em Ortodontia" },
  { icon: Award, text: "Especialista em Odontologia do Sono" },
  { icon: Globe, text: "Training at Marc Institute – Miami" },
  {
    icon: Users,
    text: "Membro da Sociedade Brasileira de DTM e Dor Orofacial",
  },
];

const AboutSection = () => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });
  const [showMore, setShowMore] = useState(false);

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
            <div className="relative rounded-2xl overflow-hidden shadow-elegant bg-[#e9e3de] min-h-[500px] flex items-center justify-center">
              <img
                src={aboutImg}
                alt=""
                aria-hidden="true"
                className="absolute inset-0 w-full h-full object-cover object-center scale-105 blur-2xl opacity-30"
                loading="lazy"
              />
              <img
                src={aboutImg}
                alt="Dra. Karla Amaral"
                className="relative z-10 w-full h-[500px] object-contain object-center"
                loading="lazy"
              />
              <div className="absolute -bottom-6 -right-6 w-32 h-32 border-2 border-gold rounded-2xl -z-10 pointer-events-none" />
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
              <span className="text-sm font-medium tracking-widest uppercase text-gold">
                Sobre
              </span>
              <h2 className="font-heading text-3xl md:text-4xl lg:text-5xl font-semibold text-foreground mt-3">
                Dra. Karla Amaral
              </h2>
            </div>

            <div className="space-y-4 text-muted-foreground leading-relaxed text-lg">
              <p>
                A Odontologia, para mim, é uma realização, uma alegria e uma
                missão! Conheci essa profissão através dos meus pais, ambos
                cirurgiões-dentistas, e desde criança me identifiquei com a área
                da saúde, em especial com a Odontologia.
              </p>
              <p>
                Meu propósito é oferecer sempre qualidade nos atendimentos,
                trazendo o que há de mais moderno e atualizado na profissão.
                Para isso, estou constantemente estudando e buscando as melhores
                técnicas e tratamentos para meus pacientes.
              </p>
              <p>
                Estudar e ensinar são, para mim, fontes de enorme satisfação.
                Encaro essas atividades como uma forma estimulante e prazerosa
                de aproveitar o tempo, sempre com o objetivo de evoluir e
                compartilhar conhecimento.
              </p>
            </div>

            <div className="space-y-6">
              <button
                type="button"
                onClick={() => setShowMore((current) => !current)}
                className="inline-flex items-center justify-center rounded-full bg-accent px-8 py-3 text-sm font-semibold text-accent-foreground transition-all duration-300 hover:-translate-y-0.5 hover:shadow-elegant"
              >
                {showMore ? "Mostrar menos" : "Saiba mais"}
              </button>

              {showMore && (
                <div className="rounded-2xl bg-card p-6 md:p-8 space-y-4">
                  <div>
                    <h3 className="font-heading text-2xl font-semibold text-foreground">
                      Saiba mais sobre a Dra Karla Amaral
                    </h3>
                  </div>

                  <div className="space-y-4 text-muted-foreground leading-relaxed">
                    <p>
                      São 30 anos de formada pela UFAL (Universidade Federal de
                      Alagoas). Segui para especialização em Ortodontia e
                      Ortopedia Funcional dos Maxilares, em Recife. Logo em
                      seguida, fui aprovada no primeiro concurso que prestei e
                      assumi o cargo de cirurgiã-dentista na Prefeitura de
                      Maceió.
                    </p>
                    <p>
                      Posteriormente, atuei como professora substituta da UFAL,
                      na disciplina de Clínica Integrada, durante três anos.
                      Nesse período, ingressei no Mestrado em Saúde da Criança
                      (UFAL) e, simultaneamente, concluí a pós-graduação em
                      Ortodontia Avançada, pela ABO (Associação Brasileira de
                      Odontologia).
                    </p>
                    <p>
                      Com a abertura do curso de Odontologia no CESMAC (Centro
                      de Estudos Superiores de Maceió), fui convidada para
                      integrar o corpo docente, função que desempenhei por seis
                      anos. Também realizei outra especialização em Ortodontia
                      pela ABO/AL.
                    </p>
                    <p>
                      Concluí o Doutorado em Clínicas Odontológicas, com ênfase
                      em Disfunção Temporomandibular, pela São Leopoldo Mandic,
                      em Campinas (SP). Além disso, sou pós-graduada em
                      Harmonização Orofacial e Odontologia do Sono, e realizei
                      um Training at Marc Institute Miami (EUA).
                    </p>
                    <p>
                      Atualmente, atuo como professora em cursos de
                      pós-graduação em Odontologia no Brasil e em Portugal.
                    </p>
                  </div>
                </div>
              )}
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              {credentials.map((cred, i) => (
                <div
                  key={i}
                  className="flex items-start gap-3 p-3 rounded-xl bg-card hover:shadow-card transition-shadow duration-300"
                >
                  <cred.icon size={20} className="text-gold mt-0.5 shrink-0" />
                  <span className="text-sm text-secondary-foreground">
                    {cred.text}
                  </span>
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
