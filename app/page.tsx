import { CalendarHeart, Globe2, Link2, MailCheck } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { BookingPreview } from "@/components/landing/booking-preview";
import { Pricing } from "@/components/landing/pricing";
import { Logo } from "@/components/logo";
import { SiteHeader } from "@/components/site-header";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";

const FEATURES = [
  { icon: Link2, title: "One link, every meeting", body: "A personal booking page at slotify.app/you with all your meeting types in one place." },
  { icon: CalendarHeart, title: "Availability your way", body: "Set weekly hours, buffers between calls, minimum notice and days off. Only open times are shown." },
  { icon: Globe2, title: "Time zones, handled", body: "Guests see times in their own time zone. No mental math, no missed calls." },
  { icon: MailCheck, title: "Instant confirmations", body: "Both sides get an email with a calendar invite, and a link to cancel if plans change." },
];

const STEPS = [
  { title: "Set your hours", body: "Tell Slotify when you are free. It takes a minute." },
  { title: "Share your link", body: "Send it by email, add it to your site or your bio." },
  { title: "Get booked", body: "People pick a time. You both get a confirmation." },
];

const FAQ = [
  { q: "Do my guests need an account?", a: "No. Anyone with your link can book with just their name and email." },
  { q: "Does Slotify connect to Google Calendar?", a: "Not yet. Your availability comes from the hours you set in Slotify, and every confirmation includes a calendar invite you can add in one click." },
  { q: "What happens if I cancel Pro?", a: "You keep Pro until the end of your billing period. Nothing is deleted; extra event types are simply hidden until you upgrade again." },
  { q: "Can a guest cancel a booking?", a: "Yes. The confirmation email has a private link to cancel, and you are notified straight away." },
];

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        {/* Hero */}
        <section className="relative flex min-h-[92svh] flex-col justify-end overflow-hidden rounded-b-[2.5rem] text-white">
          <Image src="/images/hero.jpg" alt="" fill priority sizes="100vw" className="object-cover object-[70%_50%]" />
          <video
            className="absolute inset-0 size-full object-cover object-[70%_50%] motion-reduce:hidden"
            src="/images/hero.mp4"
            poster="/images/hero.jpg"
            autoPlay
            muted
            loop
            playsInline
            aria-hidden
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-black/5 to-black/25" />

          <div className="relative mx-auto flex w-full max-w-6xl items-end justify-between gap-8 px-4 pb-16 sm:px-6 sm:pb-24">
            <div>
              <p className="eyebrow text-white/85">Scheduling, beautifully simple</p>
              <h1 className="mt-4 font-display text-7xl font-extralight leading-[0.9] tracking-tight sm:text-8xl lg:text-[10rem]">
                Booked.
              </h1>
              <p className="mt-6 max-w-md text-base text-white/85 sm:text-lg">
                Share one link. Let people pick a time that works for both of you. No back-and-forth emails.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button asChild size="lg" className="h-12 rounded-full bg-white px-7 text-ink hover:bg-white/90">
                  <Link href="/sign-up">Create your link</Link>
                </Button>
                <Button asChild size="lg" variant="ghost" className="h-12 rounded-full border border-white/40 px-7 text-white hover:bg-white/15 hover:text-white">
                  <Link href="#pricing">See pricing</Link>
                </Button>
              </div>
            </div>
            <p className="hidden text-right text-[11px] uppercase leading-6 tracking-[0.3em] text-white/85 md:block">
              Your time
              <br />
              Your rules
              <br />
              One link
              <span className="mt-2 ml-auto block h-px w-14 bg-white/70" />
            </p>
          </div>
        </section>

        {/* Product preview */}
        <section className="px-4 py-20 sm:px-6 sm:py-28">
          <div className="mx-auto max-w-6xl">
            <SectionHeading eyebrow="How it looks" title="A booking page worth sharing" />
            <div className="mt-14">
              <BookingPreview />
            </div>
          </div>
        </section>

        {/* Features */}
        <section id="features" className="scroll-mt-8 px-4 pb-20 sm:px-6 sm:pb-28">
          <div className="mx-auto max-w-6xl">
            <SectionHeading eyebrow="Why Slotify" title="Everything a calendar link should be" />
            <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {FEATURES.map(({ icon: Icon, title, body }) => (
                <div key={title} className="rounded-[1.75rem] border bg-card p-6">
                  <span className="flex size-11 items-center justify-center rounded-full bg-accent text-accent-foreground">
                    <Icon className="size-5" />
                  </span>
                  <h3 className="mt-6 font-display text-xl font-normal">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* How it works */}
        <section className="px-4 pb-20 sm:px-6 sm:pb-28">
          <div className="mx-auto grid max-w-6xl gap-10 border-y py-16 md:grid-cols-3">
            {STEPS.map((step, i) => (
              <div key={step.title}>
                <span className="font-display text-6xl font-extralight text-primary">0{i + 1}</span>
                <h3 className="mt-4 font-display text-2xl font-light">{step.title}</h3>
                <p className="mt-2 text-muted-foreground">{step.body}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Pricing */}
        <section id="pricing" className="scroll-mt-8 px-4 pb-20 sm:px-6 sm:pb-28">
          <SectionHeading eyebrow="Pricing" title="Simple plans, no surprises" />
          <div className="mt-14">
            <Pricing />
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="scroll-mt-8 px-4 pb-20 sm:px-6 sm:pb-28">
          <div className="mx-auto max-w-3xl">
            <SectionHeading eyebrow="FAQ" title="Good questions" />
            <Accordion type="single" collapsible className="mt-10">
              {FAQ.map(({ q, a }) => (
                <AccordionItem key={q} value={q}>
                  <AccordionTrigger className="text-base">{q}</AccordionTrigger>
                  <AccordionContent className="text-muted-foreground">{a}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </section>

        {/* Final call to action */}
        <section className="px-4 pb-6 sm:px-6">
          <div className="relative mx-auto max-w-6xl overflow-hidden rounded-[2.5rem] px-6 py-20 text-center text-white sm:py-28">
            <Image src="/images/hero.jpg" alt="" fill sizes="100vw" className="object-cover object-[60%_40%]" />
            <div className="absolute inset-0 bg-black/30" />
            <div className="relative">
              <p className="eyebrow text-white/85">A calmer calendar awaits</p>
              <h2 className="mt-4 font-display text-5xl font-extralight sm:text-7xl">Get booked.</h2>
              <Button asChild size="lg" className="mt-8 h-12 rounded-full bg-white px-8 text-ink hover:bg-white/90">
                <Link href="/sign-up">Create your free link</Link>
              </Button>
            </div>
          </div>
        </section>
      </main>

      <footer className="px-4 py-10 sm:px-6">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 text-sm text-muted-foreground sm:flex-row">
          <Logo className="text-foreground" />
          <p>© Slotify. Time, well kept.</p>
        </div>
      </footer>
    </>
  );
}

function SectionHeading({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <div className="text-center">
      <p className="eyebrow text-primary">{eyebrow}</p>
      <h2 className="mx-auto mt-4 max-w-2xl text-balance font-display text-4xl font-light tracking-tight sm:text-5xl">{title}</h2>
    </div>
  );
}
