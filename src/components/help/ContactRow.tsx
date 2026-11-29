import { Icon } from "@/components/ui/Icon";
import { telHref, whatsappHref } from "@/lib/content/phone";
import type { Helper } from "@/lib/content/schema";

/**
 * One person guests can call or WhatsApp: the name, the number and what they help with, then a round
 * WhatsApp button and a Call pill. In the help card and the traditional marriage note.
 */
export function ContactRow({ contact, withNote = true }: { contact: Helper; withNote?: boolean }) {
  return (
    <li className="flex items-center gap-2.5 border-t border-hairline py-3">
      <span className="flex min-w-0 flex-1 flex-col">
        {/* A long name wraps rather than losing its end on a small phone. */}
        <span className="font-serif text-[20px] leading-tight [overflow-wrap:anywhere] italic">{contact.name}</span>
        <span className="text-[12px] tracking-[0.08em] text-mocha">{contact.phone}</span>
        {withNote && contact.note ? (
          <span className="text-[12.5px] leading-snug text-mocha">{contact.note}</span>
        ) : null}
      </span>
      <a
        href={whatsappHref(contact.phone)}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`WhatsApp ${contact.name}`}
        className="press flex size-11 shrink-0 items-center justify-center rounded-full border border-stone text-cocoa no-underline transition-colors hover:border-cocoa"
      >
        <Icon name="chat" size={18} />
      </a>
      <a
        href={telHref(contact.phone)}
        aria-label={`Call ${contact.name}, ${contact.phone}`}
        className="press flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-2 rounded-full bg-cocoa px-4 text-[11px] uppercase tracking-[0.18em] text-white no-underline max-[359px]:px-0"
      >
        <Icon name="phone" size={15} className="text-ember" />
        {/* Under 360 px wide the pill is a round button, so the name keeps its room. */}
        <span aria-hidden className="max-[359px]:hidden">
          Call
        </span>
      </a>
    </li>
  );
}
