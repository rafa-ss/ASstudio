import { Check } from "lucide-react";
import { Container } from "../ui/Container";
import { SectionHeading } from "../ui/SectionHeading";

const values = [
  "Atendimento individual, do primeiro contato ao acabamento final",
  "Técnicas clássicas e contemporâneas adaptadas ao seu rosto e rotina",
  "Ambiente reservado, confortável e pensado para você desacelerar",
];

export function AboutSection() {
  return (
    <section id="sobre" className="relative hidden overflow-hidden bg-ink-950 py-12 sm:block sm:py-24 lg:py-32">
      <div className="pointer-events-none absolute -left-40 top-20 h-96 w-96 rounded-full bg-cream/[0.04] blur-3xl" />
      <Container className="grid items-center gap-8 lg:grid-cols-2 lg:gap-20">
        <div className="relative order-2 lg:order-1">
          <div className="relative overflow-hidden border border-white/[0.08]">
            <img
              src="/images/galeria-ambiente.jpg"
              alt="Detalhes do ambiente AS Studio"
              loading="lazy"
              className="aspect-[4/3] w-full object-cover transition-transform duration-[1.4s] ease-silk hover:scale-105 sm:aspect-[4/5]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent to-transparent" />
          </div>
          <div className="absolute -bottom-6 -right-4 hidden border border-cream/40 bg-ink px-8 py-6 sm:block lg:-right-8">
            <p className="font-display text-4xl text-cream-light">AS</p>
            <p className="mt-1 text-[0.58rem] uppercase tracking-luxe text-mist">Sua melhor versão</p>
          </div>
          <div className="absolute -left-4 -top-4 h-24 w-24 border-l border-t border-cream/50" />
        </div>

        <div className="order-1 lg:order-2">
          <SectionHeading
            eyebrow="A casa"
            title="Um lugar para cuidar de quem você é."
            description="A AS Studio nasceu de uma ideia simples: barbearia boa é aquela que une técnica, respeito e identidade. Aqui, cada atendimento começa ouvindo você e termina no espelho — com um resultado que faz sentido para o seu estilo."
          />
          <div className="mt-8 h-px w-full hairline" />
          <ul className="mt-8 space-y-5">
            {values.map((value) => (
              <li key={value} className="flex items-start gap-4">
                <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full border border-cream/40 text-cream">
                  <Check className="h-3.5 w-3.5" strokeWidth={2} />
                </span>
                <span className="text-sm leading-relaxed text-bone/80 sm:text-base">{value}</span>
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </section>
  );
}
