import { defaultCustomisation } from "./engines";
import type { Customisation, Engine } from "./types";

/**
 * The all-stories bundle: one payment, one kit for every story, all written for the same guests.
 * The order the customer filled in is the main order; the other stories get their own orders
 * (with no charge of their own) so each one is built, delivered and personalised like any other kit.
 */

/** Customisation for another story in the bundle: that story's own setting and victim, the party's shared details. */
export function bundleCustomisation(engine: Engine, main: Customisation): Customisation {
  return {
    ...defaultCustomisation(engine),
    tone: main.tone,
    host_plays_detective: main.host_plays_detective,
    allow_couple_romance: main.allow_couple_romance,
    party_date: main.party_date,
    party_time: main.party_time,
    party_address: main.party_address,
    host_name: main.host_name,
    invite_message: main.invite_message,
    extra_family_details: main.extra_family_details,
    pet: main.pet,
    dinner_menu: main.dinner_menu,
    // A fresh surprise in every story, and each story keeps its own setting.
    killer_guest_id: "random",
    custom_setting: "",
  };
}
