import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Celebrations } from "@/components/home/Celebrations";
import { contentDefaults } from "@/lib/content/defaults";
import type { Helper } from "@/lib/content/schema";
import { TraditionalFormNote, TraditionalNote } from "./TraditionalNote";

const traditional = contentDefaults.traditional;
const contacts: Helper[] = [
  { name: "Daniel Afriyie", phone: "055 936 8495", note: "Directions and parking" },
  { name: "Lilian Fosu Gyamfi", phone: "0557120372", note: "Seating and the reception" },
];

describe("the traditional marriage note on the home page", () => {
  const html = renderToStaticMarkup(createElement(TraditionalNote, { traditional, contacts }));

  it("gives the date, the title and the note", () => {
    expect(html).toContain('aria-label="Friday 4 December"');
    expect(html).toContain(">Fri<");
    expect(html).toContain(">Dec<");
    expect(html).toContain("Our traditional marriage");
    expect(html).toContain("By invitation");
    expect(html).toContain("please call one of our RSVP contacts");
  });

  it("lists everyone in Help on the day with Call and WhatsApp, leaving out what they help with on the day", () => {
    expect(html).toContain('aria-label="Call Daniel Afriyie, 055 936 8495"');
    expect(html).toContain('href="tel:+233557120372"');
    expect(html).toContain('href="https://wa.me/233557120372"');
    expect(html).not.toContain("Directions and parking");
  });

  it("shows nothing once hidden", () => {
    expect(
      renderToStaticMarkup(createElement(TraditionalNote, { traditional: { ...traditional, hidden: true }, contacts })),
    ).toBe("");
  });
});

describe("the traditional marriage note in the RSVP form", () => {
  it("says there is nothing to reply for it, and who to call", () => {
    const html = renderToStaticMarkup(createElement(TraditionalFormNote, { traditional, contacts }));
    expect(html).toContain("Friday 4 December · By invitation");
    expect(html).toContain("There is no need to reply for it in this form.");
    expect(html).toContain('aria-label="Call Lilian Fosu Gyamfi, 0557120372"');
  });
});

describe("the celebrations section", () => {
  const venues = contentDefaults.venues;
  const celebrations = contentDefaults.celebrations;

  it("follows the cards with the note when it is given, and not otherwise", () => {
    expect(
      renderToStaticMarkup(createElement(Celebrations, { celebrations, venues, traditional, contacts })),
    ).toContain("Our traditional marriage");
    expect(renderToStaticMarkup(createElement(Celebrations, { celebrations, venues }))).not.toContain(
      "Our traditional marriage",
    );
  });
});
