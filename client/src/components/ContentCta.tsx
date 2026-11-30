import { tr } from "@/content/paths";
import { Button } from "@/components/ui/button";
import { Link } from "./Link";
import { useLanguage } from "../contexts/LanguageContext";

const CTA_LABEL = { en: "Request a private consultation", fr: "Demander une consultation privée", zh: "预约私人咨询" };

/** Closing call-to-action shared by landing pages and articles. */
export default function ContentCta({ title, text }: { title?: string; text?: string }) {
  const { language } = useLanguage();
  return (
    <section className="py-24 text-center bg-gradient-to-b from-card/50 to-background">
      <div className="container max-w-3xl space-y-6">
        <h2 className="font-serif-classic text-3xl tracking-wide font-light text-foreground">
          {title || tr(language, { en: "Let's discuss your project in confidence", fr: "Parlons de votre projet en toute confidentialité", zh: "以完全保密的方式，与我们探讨您的项目" })}
        </h2>
        <p className="font-sans-modern text-base text-muted-foreground font-light leading-relaxed">
          {text ||
            tr(language, {
              en: "A first, no-obligation conversation to define your brief, budget and timeline.",
              fr: "Un premier échange, sans engagement, pour définir votre cahier des charges, votre budget et votre calendrier.",
              zh: "首次沟通不附带任何义务，帮助您明确需求、预算与时间安排。",
            })}
        </p>
        <Link href="/contact-newsletter" title={tr(language, CTA_LABEL)}>
          <Button className="bg-primary text-primary-foreground hover:bg-primary/90 font-sans-modern text-xs tracking-widest uppercase py-6 px-10 rounded-none">
            {tr(language, CTA_LABEL)}
          </Button>
        </Link>
      </div>
    </section>
  );
}
