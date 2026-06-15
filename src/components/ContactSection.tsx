import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { MapPin, Phone, Clock, MessageCircle } from "lucide-react";

const ContactSection = () => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section id="contato" className="py-24 lg:py-32 bg-background" ref={ref}>
      <div className="container mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <span className="text-sm font-medium tracking-widest uppercase text-gold">
            Contato
          </span>
          <h2 className="font-heading text-3xl md:text-4xl lg:text-5xl font-semibold text-foreground mt-3">
            Fale Conosco
          </h2>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-12">
          {/* Info */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="space-y-8"
          >
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-gold-light flex items-center justify-center shrink-0">
                <MapPin size={20} className="text-primary" />
              </div>
              <div>
                <h3 className="font-heading text-lg font-semibold text-foreground">
                  Localização
                </h3>
                <p className="text-muted-foreground mt-1">
                  Edf. Empresarial Le Monde
                  <br />
                  Jatiúca – Maceió / AL
                  <br />
                  Sala 901
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-gold-light flex items-center justify-center shrink-0">
                <Phone size={20} className="text-primary" />
              </div>
              <div>
                <h3 className="font-heading text-lg font-semibold text-foreground">
                  Telefone
                </h3>
                <p className="text-muted-foreground mt-1">
                  (82) +55 82 98723-8808
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-gold-light flex items-center justify-center shrink-0">
                <MessageCircle size={20} className="text-primary" />
              </div>
              <div>
                <h3 className="font-heading text-lg font-semibold text-foreground">
                  WhatsApp
                </h3>
                <a
                  href="https://wa.me/+5582987238808"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gold hover:underline mt-1 inline-block"
                >
                  Clique aqui para falar conosco
                </a>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-gold-light flex items-center justify-center shrink-0">
                <Clock size={20} className="text-primary" />
              </div>
              <div>
                <h3 className="font-heading text-lg font-semibold text-foreground">
                  Horário
                </h3>
                <p className="text-muted-foreground mt-1">
                  Segunda a Quinta-feira: 8h – 18h
                  <br />
                  Sexta-feira: 8h – 14h
                </p>
              </div>
            </div>
          </motion.div>

          {/* Map */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="rounded-2xl overflow-hidden shadow-card h-[400px]"
          >
            <iframe
              src="https://www.google.com/maps?q=Edf.%20Empresarial%20Le%20Monde%2C%20R.%20Jos%C3%A9%20Soares%20Sobrinho%2C%20119%20-%20Sala%20901%20-%20Jati%C3%BAca%2C%20Macei%C3%B3%20-%20AL%2C%2057036-640&hl=pt-BR&z=17&output=embed"
              width="100%"
              height="100%"
              style={{ border: 0 }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title="Localização da clínica"
            />
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default ContactSection;
