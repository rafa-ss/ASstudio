import { Scissors, Sparkles, UserRound } from "lucide-react";
import { Container } from "../ui/Container";
import { SectionHeading } from "../ui/SectionHeading";

const pillars = [
  { icon: UserRound, title: "Leitura de estilo", text: "Seu rosto, seu cabelo e sua rotina orientam cada decisão." },
  { icon: Scissors, title: "Técnica e precisão", text: "Corte, barba e acabamento executados com método e atenção." },
  { icon: Sparkles, title: "Resultado que dura", text: "Finalização e orientações para manter o visual em dia." },
];

export function BarberSection() {
  return (
    <section className="relative overflow-hidden bg-ink-950 py-24 sm:py-32">
      <Container className="grid items-center gap-14 lg:grid-cols-[1.05fr_1fr] lg:gap-20">
        <div className="relative">
          <div className="absolute -inset-4 -z-10 translate-x-6 translate-y-6 border border-cream/20" />
          <img
            src="/images/barbeiro.jpg"
            alt="Barbeiro finalizando um atendimento na AS Studio"
            loading="lazy"
            className="aspect-[4/5] w-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-ink-950/80 via-transparent to-transparent" />
          <p className="absolute bottom-7 left-7 max-w-[16rem] font-display text-2xl italic leading-snug text-bone">
            “Cada cliente tem um estilo. Meu trabalho é revelá-lo.”
          </p>
        </div>

        <div>
          <SectionHeading
            eyebrow="O barbeiro"
            title="Um profissional. Atenção inteira em você."
            description="Na AS Studio, o atendimento é próximo do começo ao fim. Sem pressa, sem produção em série: uma cadeira, um padrão de exigência e o compromisso de entender o que você quer antes de pegar a tesoura."
          />

          <div className="mt-10 space-y-7">
            {pillars.map((pillar, index) => {
              const Icon = pillar.icon;
              return (
                <div key={pillar.title} className="group flex gap-5">
                  <div className="flex flex-col items-center">
                    <span className="grid h-12 w-12 shrink-0 place-items-center border border-cream/35 text-cream transition-colors duration-500 group-hover:bg-cream group-hover:text-onAccent">
                      <Icon className="h-5 w-5" strokeWidth={1.5} />
                    </span>
                    {index < pillars.length - 1 && <span className="mt-3 h-full w-px bg-white/10" />}
                  </div>
                  <div className="pb-2">
                    <h3 className="text-sm font-semibold uppercase tracking-[0.16em] text-bone">{pillar.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-mist">{pillar.text}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </Container>
    </section>
  );
}
