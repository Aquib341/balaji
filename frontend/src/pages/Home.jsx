import { Hero } from "../components/Hero";
import { About } from "../components/About";
import { ProductCatalog } from "../components/ProductCatalog";
import { ProductionGallery } from "../components/ProductionGallery";
import { ContactForm } from "../components/ContactForm";
import { Marquee } from "../components/Marquee";

export default function Home() {
  return (
    <>
      <Hero />
      <Marquee />
      <About />
      <ProductCatalog compact />
      <ProductionGallery />
      <ContactForm />
    </>
  );
}
