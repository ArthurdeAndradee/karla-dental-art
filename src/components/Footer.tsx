import { Instagram, Facebook } from "lucide-react";

const Footer = () => {
  return (
    <footer className="bg-foreground py-16">
      <div className="container mx-auto px-6">
        <div className="grid md:grid-cols-3 gap-12 text-primary-foreground/80">
          {/* Brand */}
          <div>
            <p className="font-heading text-2xl font-semibold text-primary-foreground mb-4">
              Dra. Karla Amaral
            </p>
            <p className="text-sm leading-relaxed">
              Odontologia especializada com mais de 30 anos de experiência e
              atendimento humanizado em Maceió/AL.
            </p>
          </div>

          {/* Nav */}
          <div>
            <p className="font-heading text-lg font-semibold text-primary-foreground mb-4">
              Navegação
            </p>
            <nav className="flex flex-col gap-2 text-sm">
              <a
                href="#inicio"
                className="hover:text-primary-foreground transition-colors"
              >
                Início
              </a>
              <a
                href="#sobre"
                className="hover:text-primary-foreground transition-colors"
              >
                Sobre
              </a>
              <a
                href="#tratamentos"
                className="hover:text-primary-foreground transition-colors"
              >
                Tratamentos
              </a>
              <a
                href="#depoimentos"
                className="hover:text-primary-foreground transition-colors"
              >
                Depoimentos
              </a>
              <a
                href="#contato"
                className="hover:text-primary-foreground transition-colors"
              >
                Contato
              </a>
            </nav>
          </div>

          {/* Social */}
          <div>
            <p className="font-heading text-lg font-semibold text-primary-foreground mb-4">
              Redes Sociais
            </p>
            <div className="flex gap-4">
              <a
                href="https://www.instagram.com/dra.karlachristinaamaral/"
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-full border border-primary-foreground/20 flex items-center justify-center hover:bg-primary-foreground/10 transition-colors"
                aria-label="Instagram"
              >
                <Instagram size={18} />
              </a>
            </div>
            <p className="text-sm mt-6">
              Edf. Empresarial Le Monde
              <br /> R. José Soares Sobrinho, 119
              <br />
              Sala 901
              <br />
              Jatiúca, Maceió - AL, 57036-640
            </p>
          </div>
        </div>

        <div className="border-t border-primary-foreground/10 mt-12 pt-8 text-center text-sm text-primary-foreground/50">
          © {new Date().getFullYear()} Dra. Karla Amaral – Odontologia. Todos os
          direitos reservados.
        </div>
      </div>
    </footer>
  );
};

export default Footer;
