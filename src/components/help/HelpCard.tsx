import { Halo } from "@/components/ui/Halo";
import type { Helper } from "@/lib/content/schema";
import { ContactRow } from "./ContactRow";

/**
 * Who guests can call or WhatsApp for help on the day: finding their way to Tepa, the church or the
 * reception, or anything else, since the couple won't have their phones. The helpers are the
 * couple's (Site text, Help on the day); with none, there is no card.
 */
export function HelpCard({
  helpers,
  heading = "Need a hand?",
  className = "",
}: {
  helpers: Helper[];
  heading?: string;
  className?: string;
}) {
  if (helpers.length === 0) return null;
  return (
    <section
      id="help"
      aria-labelledby="help-h"
      className={`flex flex-col gap-4 rounded-[var(--radius-paper)] bg-white px-5 pt-6 pb-3 text-left shadow-[0_1px_2px_rgb(61_41_39/0.06),0_14px_32px_rgb(61_41_39/0.1)] ${className}`}
    >
      <div className="flex items-start gap-3.5">
        <Halo icon="phone" size="md" />
        <div className="flex min-w-0 flex-col gap-1">
          <h2 id="help-h" className="m-0 font-serif text-[26px] leading-tight font-normal italic">
            {heading}
          </h2>
          <p className="m-0 text-[14.5px] leading-[1.6] text-mocha">
            Finding your way to Tepa, the church or the reception, or anything else on the day: call or WhatsApp one of
            these friends. Noblet and Nancy will be away from their phones.
          </p>
        </div>
      </div>
      <ul className="m-0 flex list-none flex-col p-0">
        {helpers.map((helper) => (
          <ContactRow key={`${helper.name} ${helper.phone}`} contact={helper} />
        ))}
      </ul>
    </section>
  );
}
