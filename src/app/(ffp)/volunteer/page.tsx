import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { PageHero, SectionHeading } from "@/components/brand/bits";
import { VolunteerForm } from "@/components/forms/volunteer-form";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Volunteer",
  description: "Give your time to Fit For Purpose Wellness Initiative. Help at BURN IT UP! events, wellness seminars and community sports days.",
  alternates: { canonical: "/volunteer" },
};

const WAYS = [
  { title: "On the day", text: "Set up the space, welcome people, handle registration and keep the session moving." },
  { title: "With a skill", text: "Lead a session, give first aid, take photos and video, or help run our social media." },
  { title: "In the community", text: "Speak, teach, encourage and pray with people, and bring someone new along." },
];

const STEPS = [
  { title: "Tell us about you", text: "Fill in the short form on this page." },
  { title: "We get in touch", text: "Someone from the team replies to talk about where you would fit." },
  { title: "Join an event", text: "Come along, meet the team and get started." },
];

export default function VolunteerPage() {
  return (
    <>
      <PageHero eyebrow="Volunteer" title="Lend your strength." intro="Every session runs on people who show up early, stay late and look out for others. You do not need to be a fitness expert to help.">
        <Button asChild size="lg"><a href="#apply">Offer to help <ArrowRight /></a></Button>
      </PageHero>

      <section className="py-20 md:py-28">
        <div className="container-x">
          <SectionHeading eyebrow="Ways to help" title="Find your place on the team" className="mb-12" />
          <ul className="grid gap-4 md:grid-cols-3">
            {WAYS.map((w, i) => (
              <li key={w.title} className={["bg-accent text-ink", "bg-[#e9ecb0] text-ink", "bg-primary text-on-primary"][i] + " flex min-h-72 flex-col justify-between p-8"}>
                <h3 className="display text-4xl">{w.title}</h3>
                <p className="mt-10 text-lg leading-relaxed">{w.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="apply" className="scroll-mt-20 border-t hairline bg-surface py-20 md:py-28" aria-labelledby="apply-title">
        <div className="container-x grid gap-14 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <SectionHeading eyebrow="Get started" title={<span id="apply-title">It takes two minutes</span>} />
            <ol className="mt-10">
              {STEPS.map((s, i) => (
                <li key={s.title} className="relative border-l-2 border-accent pb-9 pl-8 last:pb-0">
                  <span className="absolute -left-4 top-0 grid size-8 place-items-center rounded-full bg-accent text-sm font-bold text-ink">{i + 1}</span>
                  <h3 className="display text-2xl">{s.title}</h3>
                  <p className="mt-2 text-ink/75">{s.text}</p>
                </li>
              ))}
            </ol>
          </div>
          <div className="lg:col-span-6 lg:col-start-7"><VolunteerForm /></div>
        </div>
      </section>
    </>
  );
}
