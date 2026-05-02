import { createAdminClient } from "./supabase";

export type UserPlan = "free" | "premium";
export type MerchantPlan = "standard" | "sponsored";

interface PlaceResult {
  place_id?: string;
  name: string;
  types?: string[];
  [key: string]: unknown;
}

const AFFILIATE_ID_BOOKING = process.env.BOOKING_AFFILIATE_ID || "";
const AFFILIATE_ID_VIATOR = process.env.VIATOR_AFFILIATE_ID || "";

/**
 * Generates an affiliate link if the place is not a partner.
 * If it IS a partner, returns the internal tracking link.
 */
export const getMonetizedLink = async (
  place: PlaceResult,
): Promise<{ url: string; is_affiliate: boolean; is_sponsored: boolean }> => {
  // A. Check if it's a registered merchant in OUR DB
  const supabase = createAdminClient();
  if (supabase && place.place_id) {
    const { data: merchant } = await supabase
      .from("merchants")
      .select("id, subscription_plan")
      .eq("google_place_id", place.place_id)
      .maybeSingle();

    if (merchant) {
      return {
        url: `https://assisi.ai/place/${merchant.id}?ref=ai_chat`,
        is_affiliate: false,
        is_sponsored: merchant.subscription_plan === "sponsored",
      };
    }
  }

  // B. Not a partner -> Generate Affiliate Link (only if affiliate IDs configured)
  const isHotel =
    place.types?.includes("lodging") || place.types?.includes("hotel");
  const isActivity =
    place.types?.includes("tourist_attraction") ||
    place.types?.includes("point_of_interest");
  const encodedName = encodeURIComponent(place.name + " Assisi");

  let affiliateUrl: string;
  if (isHotel && AFFILIATE_ID_BOOKING) {
    affiliateUrl = `https://www.booking.com/searchresults.html?ss=${encodedName}&aid=${AFFILIATE_ID_BOOKING}`;
  } else if (isActivity && AFFILIATE_ID_VIATOR) {
    affiliateUrl = `https://www.viator.com/searchResults/all?text=${encodedName}&pid=${AFFILIATE_ID_VIATOR}`;
  } else {
    affiliateUrl = `https://www.google.com/maps/search/?api=1&query=${encodedName}${place.place_id ? `&query_place_id=${place.place_id}` : ""}`;
  }

  return {
    url: affiliateUrl,
    is_affiliate: Boolean(AFFILIATE_ID_BOOKING || AFFILIATE_ID_VIATOR),
    is_sponsored: false,
  };
};
