import { createFileRoute } from "@tanstack/react-router";
import { PageHero } from "@/components/spido/Misc";

export const Route = createFileRoute("/policies")({
  component: Policies,
});

function Policies() {
  const items = [
    { id: "terms", title: "Terms of participation" },
    { id: "privacy", title: "Privacy policy" },
    { id: "refunds", title: "Refund policy" },
  ];
  return (
    <>
      <PageHero kicker="Policies" title="The" accent="Fine print" />
      <div className="mx-auto max-w-3xl px-5 pb-24 sm:px-10">
        {items.map((p) => (
          <section key={p.id} id={p.id} className="scroll-mt-28 border-t border-silver/15 py-10">
            <h2 className="font-display text-5xl text-platinum">{p.title}</h2>
            <p className="mt-4 text-silver">
              This policy is being finalised and will be published here before registrations open.
            </p>
          </section>
        ))}
      </div>
    </>
  );
}
