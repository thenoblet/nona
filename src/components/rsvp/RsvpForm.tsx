"use client";

import { useActionState, useState } from "react";
import type { EventId } from "@/content/wedding";
import type { Celebration, Helper, SiteContent, Traditional } from "@/lib/content/schema";
import type { Answer } from "@/lib/data/types";
import { submitRsvp } from "@/app/(site)/rsvp/actions";
import { initialRsvpState, type RsvpState, type RsvpValues } from "./options";
import { ReplyForm } from "./ReplyForm";
import { ReplySent } from "./ReplySent";

/** The RSVP flow: the form, then the thank-you with a summary. */
export function RsvpForm({
  celebrations,
  venues,
  siteUrl,
  helpers,
  traditional,
}: {
  celebrations: Celebration[];
  venues: SiteContent["venues"];
  siteUrl: string;
  /** Who to call for help on the day, shown on the thank-you to a guest who is coming. */
  helpers: Helper[];
  /** The traditional marriage, by invitation: a note in the form with the same people to call. */
  traditional?: Traditional;
}) {
  const [state, dispatch, pending] = useActionState(submitRsvp, initialRsvpState);
  const [answers, setAnswers] = useState<RsvpValues["answers"]>({});
  // "Change my reply" hides this saved reply and brings the form back with its values.
  const [reopened, setReopened] = useState<RsvpState | null>(null);

  if (state.status === "sent" && reopened !== state) {
    return (
      <ReplySent
        celebrations={celebrations}
        venues={venues}
        siteUrl={siteUrl}
        helpers={helpers}
        values={state.values}
        onChange={() => setReopened(state)}
      />
    );
  }

  return (
    <ReplyForm
      celebrations={celebrations}
      venues={venues}
      traditional={traditional}
      contacts={helpers}
      state={state}
      pending={pending}
      dispatch={dispatch}
      answers={answers}
      onAnswer={(id: EventId, value: Answer) => setAnswers((prev) => ({ ...prev, [id]: value }))}
    />
  );
}
