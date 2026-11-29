import { Icon } from "@/components/ui/Icon";
import { telHref, whatsappHref } from "@/lib/content/phone";
import type { Helper } from "@/lib/content/schema";

/*
 * DESIGN PROTOTYPE: the traditional marriage on Friday 4 December. Invitations went out personally,
 * so the site only says it is happening and who to call to join.
 */

function ContactRow({ contact }: { contact: Helper }) {
  return (
    <li className="flex items-center gap-2.5 border-t border-hairline py-2.5">
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="font-serif text-[19px] leading-tight italic">{contact.name}</span>
        <span className="text-[12px] tracking-[0.08em] text-mocha">{contact.phone}</span>
      </span>
      <a
        href={whatsappHref(contact.phone)}
        aria-label={`WhatsApp ${contact.name}`}
        className="press flex size-10 shrink-0 items-center justify-center rounded-full border border-stone text-cocoa no-underline"
      >
        <Icon name="chat" size={17} />
      </a>
      <a
        href={telHref(contact.phone)}
        aria-label={`Call ${contact.name}, ${contact.phone}`}
        className="press flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-full bg-cocoa px-4 text-[11px] uppercase tracking-[0.18em] text-white no-underline"
      >
        <Icon name="phone" size={14} className="text-ember" />
        Call
      </a>
    </li>
  );
}

/** On the home page, under the two celebration cards. */
export function TraditionalNoteHome({ contacts }: { contacts: Helper[] }) {
  return (
    <div className="mx-auto w-full max-w-[820px] rounded-[var(--radius-paper)] border border-dashed border-ember/60 bg-white/70 px-5 py-7 sm:px-9 sm:py-8">
      <div className="flex flex-col gap-6 sm:flex-row sm:gap-9">
        <div className="flex flex-row items-center gap-5 sm:w-[44%] sm:flex-col sm:items-start sm:gap-3">
          <div className="flex flex-none flex-col items-center rounded-[14px] bg-blush px-4 py-2.5 text-center">
            <span className="text-[10px] uppercase tracking-[0.3em] text-mocha">Fri</span>
            <span className="font-serif text-[40px] leading-none font-light lining-nums">4</span>
            <span className="text-[10px] uppercase tracking-[0.3em] text-mocha">Dec</span>
          </div>
          <div className="flex flex-col gap-1.5">
            <span className="text-[11px] uppercase tracking-[0.26em] text-ember-ink">The day before</span>
            <h3 className="m-0 font-serif text-[28px] leading-tight font-normal italic sm:text-[30px]">Our traditional marriage</h3>
          </div>
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-3">
          <p className="m-0 text-[14.5px] leading-[1.65] text-mocha">
            Invitations went out personally to family and close friends. If you would like to join us, please call one of
            our RSVP contacts.
          </p>
          <ul className="m-0 flex list-none flex-col p-0">
            {contacts.map((contact) => (
              <ContactRow key={contact.phone} contact={contact} />
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

/** On the RSVP page, under the two celebration questions: a note, not a question. */
export function TraditionalNoteRsvp({ contacts }: { contacts: Helper[] }) {
  return (
    <div className="flex flex-col gap-3 rounded-[18px] border border-dashed border-ember/60 bg-white/60 px-4.5 pt-4.5 pb-2">
      <div className="flex items-center gap-3.5">
        <div className="flex size-14 flex-none flex-col items-center justify-center rounded-[12px] bg-blush text-center">
          <span className="text-[9px] uppercase tracking-[0.25em] text-mocha">Fri</span>
          <span className="font-serif text-[24px] leading-none font-light lining-nums">4</span>
        </div>
        <div className="flex min-w-0 flex-col gap-0.5">
          <span className="font-serif text-[22px] leading-tight italic">Traditional marriage</span>
          <span className="text-[11px] uppercase tracking-[0.2em] text-mocha">Friday 4 December · By invitation</span>
        </div>
      </div>
      <p className="m-0 text-[14px] leading-[1.6] text-mocha">
        Invitations went out personally to family and close friends. To join us, please call one of our RSVP contacts
        rather than replying here.
      </p>
      <ul className="m-0 flex list-none flex-col p-0">
        {contacts.map((contact) => (
          <ContactRow key={contact.phone} contact={contact} />
        ))}
      </ul>
    </div>
  );
}
