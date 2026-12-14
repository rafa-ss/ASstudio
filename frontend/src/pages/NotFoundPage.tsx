import { ButtonLink } from "../components/ui/Button";
import { Container } from "../components/ui/Container";

export function NotFoundPage() {
  return (
    <section className="grid min-h-screen place-items-center bg-ink pt-28">
      <Container className="text-center">
        <p className="font-display text-8xl text-cream/40">404</p>
        <h1 className="mt-4 font-display text-4xl text-bone">Página não encontrada</h1>
        <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-mist">
          O endereço acessado não existe ou foi movido. Volte para a página inicial e continue navegando.
        </p>
        <ButtonLink to="/" size="lg" withArrow className="mt-9">
          Voltar ao início
        </ButtonLink>
      </Container>
    </section>
  );
}
