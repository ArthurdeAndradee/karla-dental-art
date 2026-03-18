import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { Star } from "lucide-react";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";

const testimonials = [
  {
    name: "Paulo Amaral",
    date: "",
    avatar: {
      kind: "initial",
      label: "P",
      bg: "#c04d2d",
    },
    text: "Atendimento humanizado e de altíssima qualidade. Profissional que realmente se importa com o paciente!",
  },
  {
    name: "Larissa de Moraes Amaral",

    avatar: {
      kind: "initial",
      label: "L",
      bg: "#f57c00",
    },
    text: "Profissional muito competente e atenciosa. O consultório é um luxo!",
  },
  {
    name: "Josiane Rodrigues",

    avatar: {
      kind: "initial",
      label: "J",
      bg: "#7cb342",
    },
    text: "A Dra Karla e a Lili (atendente) são muito atenciosas. Durante todo o tratamento a Dra utilizou diversas técnicas que me ajudaram a relaxar e estabilizar minha tensão mandibular.",
  },
  {
    name: "Gilma Matis",

    avatar: {
      kind: "initial",
      label: "G",
      bg: "#5c6bc0",
    },
    text: "Conhecer a Dra. Karla foi incrível. Excelente profissional, atenciosa e acolhedora. Me senti muito acolhida e cuidada durante o tratamento.",
  },
  {
    name: "rebecca",

    avatar: {
      kind: "initial",
      label: "R",
      bg: "#8d6e63",
    },
    text: "Profissional excelente, ambiente confortável e aconchegante, atendente simpática e eficiente. Passei meses no tratamento de DTM e fui muito bem atendida.",
  },
  {
    name: "Fernanda Maria",

    avatar: {
      kind: "initial",
      label: "F",
      bg: "#26a69a",
    },
    text: "Atendimento acolhedor, uma dedicação sem igual a cada explicação e orientação.",
  },
];

const TestimonialsSection = () => {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section id="depoimentos" className="py-20 lg:py-24 bg-[#c79257]" ref={ref}>
      <div className="container mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <span className="text-sm font-medium tracking-widest uppercase text-gold">
            Depoimentos
          </span>
          <h2 className="font-heading text-3xl md:text-4xl lg:text-5xl font-semibold text-primary-foreground mt-3">
            Comentários do Google
          </h2>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, delay: 0.15 }}
          className="mx-auto max-w-6xl"
        >
          <Carousel opts={{ align: "start", loop: true }} className="w-full">
            <CarouselContent className="-ml-4">
              {testimonials.map((testimonial) => (
                <CarouselItem
                  key={testimonial.name}
                  className="pl-4 basis-full md:basis-1/2 lg:basis-1/3"
                >
                  <div className="pt-8">
                    <article className="relative min-h-[340px] rounded-[16px] bg-white px-7 pb-8 pt-10 text-center shadow-[0_8px_18px_rgba(78,45,15,0.18)]">
                      <div className="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2">
                        <div
                          className="relative flex h-16 w-16 items-center justify-center rounded-full text-[30px] font-semibold text-white ring-4 ring-[#c79257]"
                          style={{ backgroundColor: testimonial.avatar.bg }}
                          aria-hidden="true"
                        >
                          {testimonial.avatar.label}
                          <span className="absolute -bottom-1 -right-1 inline-flex h-6 w-6 items-center justify-center rounded-full bg-white text-[11px] font-bold shadow-sm ring-1 ring-border">
                            <span className="text-[#4285F4]">G</span>
                          </span>
                        </div>
                      </div>

                      <h3 className="mt-2 text-[26px] leading-none font-semibold text-foreground">
                        {testimonial.name}
                      </h3>
                      <p className="mt-2 text-sm text-muted-foreground">
                        {testimonial.date}
                      </p>

                      <div className="mt-4 flex items-center justify-center gap-1">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            size={16}
                            className="fill-[#fbbc04] text-[#fbbc04]"
                          />
                        ))}
                        <span className="ml-1 inline-flex h-4 w-4 items-center justify-center rounded-full bg-[#4285F4] text-[9px] font-bold text-white">
                          ✓
                        </span>
                      </div>

                      <p className="mx-auto mt-6 max-w-[260px] text-[18px] leading-[1.35] text-foreground">
                        {testimonial.text}
                      </p>
                    </article>
                  </div>
                </CarouselItem>
              ))}
            </CarouselContent>

            <CarouselPrevious className="left-2 top-1/2 h-10 w-10 border-none bg-white text-foreground shadow-md hover:bg-white md:-left-5 lg:-left-8" />
            <CarouselNext className="right-2 top-1/2 h-10 w-10 border-none bg-white text-foreground shadow-md hover:bg-white md:-right-5 lg:-right-8" />
          </Carousel>
        </motion.div>
      </div>
    </section>
  );
};

export default TestimonialsSection;
