import { describe, expect, it } from "vitest";
import { contentDefaults } from "@/lib/content/defaults";
import { sectionSchemas } from "@/lib/content/schema";
import { prepareSection } from "./prepare";

describe("prepareSection", () => {
  it("matches the built-in celebrations' day words", () => {
    expect(prepareSection("celebrations", contentDefaults.celebrations)).toEqual(contentDefaults.celebrations);
  });

  it("turns empty optional celebration fields into null or nothing, and tidies typed times", () => {
    const [ceremony, reception] = prepareSection("celebrations", [
      { ...contentDefaults.celebrations[0], startTime: " 9:30 ", endTime: "", placeDetail: "  " },
      { ...contentDefaults.celebrations[1], startTime: "14.30", endTime: "25:00" },
    ]) as Record<string, unknown>[];
    expect(ceremony.startTime).toBe("09:30");
    expect(ceremony.endTime).toBeNull();
    expect(ceremony).not.toHaveProperty("placeDetail");
    expect(reception.startTime).toBe("14:30");
    expect(reception.endTime).toBe("25:00");
  });

  it("turns typed coordinates into numbers and drops them when both are empty", () => {
    const venues = structuredClone(contentDefaults.venues) as Record<string, Record<string, unknown>>;
    venues.church.coords = { lat: " 7.5 ", lng: "-2.25" };
    venues.reception.coords = { lat: "", lng: "" };
    venues.reception.note = "";
    const prepared = prepareSection("venues", venues) as Record<string, Record<string, unknown>>;

    expect(prepared.church.coords).toEqual({ lat: 7.5, lng: -2.25 });
    expect(prepared.reception).not.toHaveProperty("coords");
    expect(prepared.reception).not.toHaveProperty("note");

    // One coordinate alone is kept, for the schema to refuse.
    venues.reception.coords = { lat: "7", lng: "" };
    const halfTyped = prepareSection("venues", venues) as Record<string, Record<string, unknown>>;
    expect(halfTyped.reception.coords).toEqual({ lat: 7, lng: undefined });

    const result = sectionSchemas.venues.safeParse(halfTyped);
    expect(result.success).toBe(false);
    expect(result.error?.issues.map((issue) => issue.path.join("."))).toEqual(["reception.coords.lng"]);
  });

  it("gives a new wedding-party member a unique id from their name and keeps existing ids", () => {
    const party = [
      ...contentDefaults.party,
      { id: "", name: "Lilian", role: "Bridesmaid" },
      { id: "", name: "Ɔkyeame Ɛsi Bóakye", role: "Usher", lead: false },
      { id: "", name: "Lilian", role: "Flower girl" },
      { id: "", name: "!!", role: "Usher" },
    ];
    const prepared = prepareSection("party", party) as Record<string, unknown>[];

    expect(prepared.slice(0, contentDefaults.party.length)).toEqual(contentDefaults.party);
    expect(prepared.slice(contentDefaults.party.length).map((member) => member.id)).toEqual([
      "lilian-2",
      "okyeame-esi-boakye",
      "lilian-3",
      "member",
    ]);
    expect(prepared[contentDefaults.party.length + 1]).not.toHaveProperty("lead");
    expect(sectionSchemas.party.safeParse(prepared).success).toBe(true);
  });

  it("drops an empty travel link and makes an empty live-stream link null", () => {
    const travel = prepareSection("travel", [{ ...contentDefaults.travel[0], href: " " }]) as Record<string, unknown>[];
    expect(travel[0]).not.toHaveProperty("href");
    expect(prepareSection("liveStream", { url: "  " })).toEqual({ url: null });
    expect(prepareSection("liveStream", { url: " https://example.com/live " })).toEqual({
      url: "https://example.com/live",
    });
  });

  it("leaves out the traditional marriage's unticked hide box, and keeps a ticked one", () => {
    const shown = prepareSection("traditional", { ...contentDefaults.traditional, hidden: undefined });
    expect(shown).not.toHaveProperty("hidden");
    expect(sectionSchemas.traditional.safeParse(shown).success).toBe(true);
    expect(prepareSection("traditional", { ...contentDefaults.traditional, hidden: true })).toHaveProperty("hidden", true);
  });

  it("leaves out the MC's empty line and an unticked hide box, and keeps a ticked one", () => {
    const shown = prepareSection("host", { name: "International MC", role: "Master of ceremonies", note: "  ", hidden: undefined });
    expect(shown).toEqual({ name: "International MC", role: "Master of ceremonies" });
    expect(sectionSchemas.host.safeParse(shown).success).toBe(true);
    const hidden = prepareSection("host", { name: "International MC", role: "Master of ceremonies", note: " Guides the reception ", hidden: true });
    expect(hidden).toEqual({ name: "International MC", role: "Master of ceremonies", note: "Guides the reception", hidden: true });
  });

  it("leaves out a place to stay's empty label, price, phone, map link and note, and trims the rest", () => {
    const prepared = prepareSection("stays", [
      { name: " Guest house ", distance: "About 2 km", tag: " ", price: "", phone: " 024 459 0772 ", mapsUrl: " https://maps.app.goo.gl/abc ", note: "" },
    ]);
    expect(prepared).toEqual([
      { name: " Guest house ", distance: "About 2 km", phone: "024 459 0772", mapsUrl: "https://maps.app.goo.gl/abc" },
    ]);
    expect(sectionSchemas.stays.safeParse(prepared).success).toBe(true);
  });

  it("reads an order of the day item's typed time and leaves out its empty time, note and place", () => {
    const prepared = prepareSection("schedule", [
      { celebration: "ceremony", time: " 9:30 ", title: "Guests arrive", note: " Please be seated early ", place: "" },
      { celebration: "ceremony", time: "14.30", title: "Photos", note: "", place: " Church steps " },
      { celebration: "reception", time: "", title: "Dinner", note: " ", place: " " },
    ]);
    expect(prepared).toEqual([
      { celebration: "ceremony", time: "09:30", title: "Guests arrive", note: "Please be seated early" },
      { celebration: "ceremony", time: "14:30", title: "Photos", place: "Church steps" },
      { celebration: "reception", title: "Dinner" },
    ]);
  });

  it("keeps the order of the day grouped by celebration, each in its own order", () => {
    const prepared = prepareSection("schedule", [
      { celebration: "reception", title: "Dinner" },
      { celebration: "ceremony", title: "Arrive" },
      { celebration: "ceremony", title: "Vows" },
      { celebration: "reception", title: "Dancing" },
    ]) as Record<string, unknown>[];
    expect(prepared.map((item) => item.title)).toEqual(["Arrive", "Vows", "Dinner", "Dancing"]);
  });

  it("trims the maps links", () => {
    const venues = prepareSection("venues", {
      ...contentDefaults.venues,
      reception: { ...contentDefaults.venues.reception, mapsUrl: " https://maps.example.com/reception " },
    }) as Record<string, Record<string, unknown>>;
    expect(venues.reception.mapsUrl).toBe("https://maps.example.com/reception");
  });

  it("never gives a new member an id the built-in list or a portrait already uses", () => {
    // Lilian and James have portraits; with both gone from the list, a new Lilian or James still
    // must not pick up their photos.
    const party = [
      { id: "bernice", name: "Bernice", role: "Bridesmaid" },
      { id: "", name: "Lilian", role: "Usher" },
      { id: "", name: "James", role: "Usher" },
      { id: "", name: "Dennis", role: "Usher" },
    ];
    const prepared = prepareSection("party", party) as Record<string, unknown>[];
    expect(prepared.map((member) => member.id)).toEqual(["bernice", "lilian-2", "james-2", "dennis-2"]);
  });

  it("never gives a new member the id of one with a portrait saved in Site photos (Task 19)", () => {
    const party = [
      { id: "bernice", name: "Bernice", role: "Bridesmaid" },
      { id: "", name: "Ama", role: "Usher" },
      { id: "", name: "Kofi", role: "Usher" },
    ];
    const prepared = prepareSection("party", party, { portraitIds: ["ama", "bernice"] }) as Record<string, unknown>[];
    // Bernice keeps her own id (existing ids never change); a new Ama doesn't get the old Ama's.
    expect(prepared.map((member) => member.id)).toEqual(["bernice", "ama-2", "kofi"]);
  });

  it("passes through what isn't the expected shape, for the schema to refuse", () => {
    expect(prepareSection("celebrations", "nope")).toBe("nope");
    expect(prepareSection("party", [null, 3])).toEqual([null, 3]);
    expect(prepareSection("venues", null)).toBeNull();
  });
});
