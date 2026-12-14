import { AboutSection } from "../components/home/AboutSection";
import { BlogPreview } from "../components/home/BlogPreview";
import { BarberSection } from "../components/home/BarberSection";
import { ContactSection } from "../components/home/ContactSection";
import { GallerySection } from "../components/home/GallerySection";
import { Hero } from "../components/home/Hero";
import { ServicesSection } from "../components/home/ServicesSection";
import { TestimonialsSection } from "../components/home/TestimonialsSection";

export function HomePage() {
  return (
    <>
      <Hero />
      <AboutSection />
      <ServicesSection />
      <BarberSection />
      <GallerySection />
      <TestimonialsSection />
      <BlogPreview />
      <ContactSection />
    </>
  );
}
