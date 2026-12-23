import { Quote } from "lucide-react";
import { Container } from "../ui/Container";
import { SectionHeading } from "../ui/SectionHeading";
import { testimonials } from "../../content/site";

export function TestimonialsSection() {
  return (
    <section className="relative overflow-hidden border-y border-white/[0.05] bg-ink-950 py-12 sm:py-20">
      <div className="pointer-events-none absolute right-0 top-0 h-80 w-80 rounded-full bg-cream/[0.04] blur-3xl" />
      <Container>
        <SectionHeading align="center" eyebrow="Depoimentos" title="Quem vive a experiência, recomenda." />
        <div className="mt-8 grid gap-3 sm:mt-14 sm:gap-6 md:grid-cols-3">
          {testimonials.map((testimonial, index) => (
            <figure
              key={index}
              className="relative flex flex-col border border-white/[0.08] bg-ink-800/70 p-5 transition-colors duration-500 hover:border-cream/30 sm:p-8"
            >
              <Quote className="h-6 w-6 text-cream/60 sm:h-7 sm:w-7" strokeWidth={1.25} />
              <blockquote className="mt-4 flex-1 font-display text-lg leading-relaxed text-bone/90 sm:mt-6 sm:text-xl">
                “{testimonial.quote}”
              </blockquote>
              <figcaption className="mt-4 flex items-center gap-3 border-t border-white/[0.07] pt-4 sm:mt-7 sm:pt-5">
                <span className="h-px w-6 bg-cream/60" />
                <span className="text-[0.62rem] uppercase tracking-luxe text-mist">{testimonial.author}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </Container>
    </section>
  );
}
