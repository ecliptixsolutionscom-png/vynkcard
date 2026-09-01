import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Container, Reveal, SectionHeading } from "./primitives";

const faqs = [
  {
    q: "Do I have to design anything myself?",
    a: "No. Vynk Card is a fully done-for-you service. You submit your business information through our onboarding form and our design team builds, reviews and publishes the card for you.",
  },
  {
    q: "How long does delivery take?",
    a: "Most cards are delivered within 48 hours of a completed submission. Business and Agency plans get a priority designer with same-day drafts.",
  },
  {
    q: "Can I request changes after delivery?",
    a: "Yes. Every plan includes revision rounds, and ongoing edits are handled by our team — just message support with what you need changed.",
  },
  {
    q: "What do I receive at the end?",
    a: "A live smart card URL, a print-ready QR code pack (SVG, PNG, PDF), a vCard for contact saving, and access to your analytics dashboard.",
  },
  {
    q: "Can I use my own domain?",
    a: "Yes. Custom domains with SSL are included from the Agency plan and can be added to any other plan.",
  },
  {
    q: "Is my business data safe?",
    a: "All submissions are encrypted in transit and stored securely. We never share your assets or contact data with third parties.",
  },
];

export function FAQ() {
  return (
    <section id="faq" className="scroll-mt-28 py-14 md:py-20">
      <Container>
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
          <SectionHeading
            align="left"
            eyebrow="FAQ"
            title={<>Questions, answered</>}
            subtitle="Still unsure? Book a free consultation and we'll recommend the right plan."
          />
          <Reveal delay={0.1}>
            <Accordion type="single" collapsible className="space-y-3">
              {faqs.map((f, i) => (
                <AccordionItem
                  key={f.q}
                  value={`item-${i}`}
                  className="rounded-2xl border border-border bg-card/25 px-6 transition-colors data-[state=open]:border-primary/35"
                >
                  <AccordionTrigger className="py-5 text-left text-[15px] font-medium hover:no-underline">
                    {f.q}
                  </AccordionTrigger>
                  <AccordionContent className="pb-5 text-sm leading-relaxed text-muted-foreground">
                    {f.a}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </Reveal>
        </div>
      </Container>
    </section>
  );
}