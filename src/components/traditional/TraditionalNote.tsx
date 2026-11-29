import { ContactRow } from "@/components/help/ContactRow";
import type { Helper, Traditional } from "@/lib/content/schema";

/** "Friday" → "Fri", "December" → "Dec", for the small date tile. */
const short = (word: string) => word.slice(0, 3);

/** Whether the note shows at all: the couple can hide it in Site text. */
export function showsTraditional(traditional: Traditional): boolean {
  return !traditional.hidden;
}

/**
 * The traditional marriage on the home page, under the two celebration cards. Invitations went out
 * personally, so this is a note, not a third card: dashed, and with no reply or calendar button. It
 * says who to call to join: the helpers from Help on the day, who are the RSVP contacts.
 */
export function TraditionalNote({ traditional, contacts }: { traditional: Traditional; contacts: Helper[] }) {
  if (!showsTraditional(traditional)) return null;
  const { weekday, day, month, title, note } = traditional;
  return (
    <section
      aria-labelledby="traditional-h"
      className="mx-auto w-full max-w-[820px] rounded-[var(--radius-paper)] border border-dashed border-ember/60 bg-white/70 px-5 py-7 sm:px-9 sm:py-8"
    >
      <div className="flex flex-col gap-6 sm:flex-row sm:gap-9">
        <div className="flex flex-row items-center gap-5 sm:w-[44%] sm:flex-col sm:items-start sm:gap-3">
          <p
            aria-label={`${weekday} ${day} ${month}`}
            className="m-0 flex flex-none flex-col items-center rounded-[14px] border border-ember/25 bg-blush px-4 py-2.5 text-center"
          >
            <span aria-hidden className="text-[10px] uppercase tracking-[0.3em] text-mocha">
              {short(weekday)}
            </span>
            <span aria-hidden className="font-serif text-[40px] leading-none font-light lining-nums">
              {day}
            </span>
            <span aria-hidden className="text-[10px] uppercase tracking-[0.3em] text-mocha">
              {short(month)}
            </span>
          </p>
          <div className="flex flex-col gap-1.5">
            <span className="text-[11px] uppercase tracking-[0.26em] text-ember-ink">By invitation</span>
            <h3
              id="traditional-h"
              className="m-0 font-serif text-[28px] leading-tight font-normal italic sm:text-[30px]"
            >
              {title}
            </h3>
          </div>
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-3">
          <p className="m-0 text-[14.5px] leading-[1.65] whitespace-pre-line text-mocha">{note}</p>
          {contacts.length > 0 ? (
            <ul className="m-0 flex list-none flex-col p-0">
              {contacts.map((contact) => (
                <ContactRow key={`${contact.name} ${contact.phone}`} contact={contact} withNote={false} />
              ))}
            </ul>
          ) : null}
        </div>
      </div>
    </section>
  );
}

/**
 * The same note in the RSVP form, after the celebration questions, so nobody looks for a box to tick
 * for it: guests who'd like to join call rather than reply here.
 */
export function TraditionalFormNote({ traditional, contacts }: { traditional: Traditional; contacts: Helper[] }) {
  if (!showsTraditional(traditional)) return null;
  const { weekday, day, month, title, note } = traditional;
  return (
    <section
      aria-labelledby="traditional-form-h"
      className="flex flex-col gap-3 rounded-[18px] border border-dashed border-ember/60 bg-white/60 px-4.5 pt-4.5 pb-2"
    >
      <div className="flex items-center gap-3.5">
        <p
          aria-hidden
          className="m-0 flex size-14 flex-none flex-col items-center justify-center rounded-[12px] border border-ember/25 bg-blush text-center"
        >
          <span className="text-[9px] uppercase tracking-[0.25em] text-mocha">{short(weekday)}</span>
          <span className="font-serif text-[24px] leading-none font-light lining-nums">{day}</span>
        </p>
        <div className="flex min-w-0 flex-col gap-0.5">
          <h3 id="traditional-form-h" className="m-0 font-serif text-[22px] leading-tight font-normal italic">
            {title}
          </h3>
          <span className="text-[11px] uppercase tracking-[0.2em] text-mocha">
            {weekday} {day} {month} · By invitation
          </span>
        </div>
      </div>
      <p className="m-0 text-[14px] leading-[1.6] whitespace-pre-line text-mocha">{note}</p>
      <p className="m-0 text-[14px] leading-[1.6] text-mocha">There is no need to reply for it in this form.</p>
      {contacts.length > 0 ? (
        <ul className="m-0 flex list-none flex-col p-0">
          {contacts.map((contact) => (
            <ContactRow key={`${contact.name} ${contact.phone}`} contact={contact} withNote={false} />
          ))}
        </ul>
      ) : null}
    </section>
  );
}
