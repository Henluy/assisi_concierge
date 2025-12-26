import { createAdminClient } from './supabase';

// --- Types ---
export type UserPlan = 'free' | 'premium';
export type MerchantPlan = 'standard' | 'sponsored';

interface PlaceResult {
    place_id?: string;
    name: string;
    types?: string[];
    [key: string]: unknown;
}

// --- Configuration ---
const QUOTA_LIMIT_FREE = 5;
const AFFILIATE_ID_BOOKING = '12345'; // Example Affiliate ID
const AFFILIATE_ID_VIATOR = '67890'; // Example Affiliate ID

// --- 1. Freemium: User Quota Management ---

export const checkUserQuota = async (userId: string): Promise<{ allowed: boolean; remaining: number; plan: UserPlan }> => {
    const supabase = createAdminClient();
    if (!supabase) return { allowed: true, remaining: 100, plan: 'free' }; // Dev mode fallback

    // 1. Get or Create Profile
    const { data: initialProfile, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', userId)
        .single();

    let profile = initialProfile;

    if (error && error.code === 'PGRST116') {
        // Not found, create new
        const { data: newProfile, error: createError } = await supabase
            .from('profiles')
            .insert({ user_id: userId })
            .select()
            .single();

        if (createError) {
            console.error('Error creating profile:', createError);
            return { allowed: true, remaining: 0, plan: 'free' }; // Fail open
        }
        profile = newProfile;
    }

    // 2. Check Quota
    if (profile.plan === 'premium') {
        return { allowed: true, remaining: 9999, plan: 'premium' };
    }

    // Reset logic is handled by DB trigger, but for safety/UI we calc here too
    const today = new Date().toISOString().split('T')[0];
    const lastDate = new Date(profile.last_request_date).toISOString().split('T')[0];

    let currentCount = profile.daily_requests_count;
    if (lastDate !== today) {
        currentCount = 0;
    }

    if (currentCount >= QUOTA_LIMIT_FREE) {
        return { allowed: false, remaining: 0, plan: 'free' };
    }

    return { allowed: true, remaining: QUOTA_LIMIT_FREE - currentCount, plan: 'free' };
};

export const incrementUserQuota = async (userId: string) => {
    const supabase = createAdminClient();
    if (!supabase) return;

    const { data: profile } = await supabase
        .from('profiles')
        .select('daily_requests_count, last_request_date')
        .eq('user_id', userId)
        .single();

    if (!profile) return;

    // Supabase trigger handles the date reset logic on update, 
    // but we can be explicit to be safe.
    await supabase.from('profiles').update({
        daily_requests_count: profile.daily_requests_count + 1,
        // Trigger will fix the date if it's old
    }).eq('user_id', userId);
};


// --- 2. Tracking & Affiliate Logic ---

/**
 * Generates an affiliate link if the place is not a partner.
 * If it IS a partner, returns the internal tracking link.
 */
export const getMonetizedLink = async (place: PlaceResult): Promise<{ url: string; is_affiliate: boolean; is_sponsored: boolean }> => {

    // A. Check if it's a registered merchant in OUR DB
    const supabase = createAdminClient();
    if (supabase && place.place_id) {
        const { data: merchant } = await supabase
            .from('merchants')
            .select('id, subscription_plan')
            .eq('google_place_id', place.place_id)
            .single();

        if (merchant) {
            // It's a partner!
            // Return internal tracking link (assumes we have a route for this)
            // For now, returning a direct link with query params
            return {
                url: `https://assisi.ai/place/${merchant.id}?ref=ai_chat`,
                is_affiliate: false,
                is_sponsored: merchant.subscription_plan === 'sponsored'
            };
        }
    }

    // B. Not a partner -> Generate Affiliate Link
    let affiliateUrl = '';
    const isHotel = place.types?.includes('lodging') || place.types?.includes('hotel');
    const isActivity = place.types?.includes('tourist_attraction') || place.types?.includes('point_of_interest');
    // const isRestaurant = place.types?.includes('restaurant') || place.types?.includes('food'); // Unused

    const encodedName = encodeURIComponent(place.name + ' Assisi');

    if (isHotel) {
        // Booking.com Example
        affiliateUrl = `https://www.booking.com/searchresults.html?ss=${encodedName}&aid=${AFFILIATE_ID_BOOKING}`;
    } else if (isActivity) {
        // Viator Example
        affiliateUrl = `https://www.viator.com/searchResults/all?text=${encodedName}&pid=${AFFILIATE_ID_VIATOR}`;
    } else {
        // Fallback (TripAdvisor or Google Maps)
        affiliateUrl = `https://www.google.com/maps/search/?api=1&query=${encodedName}&query_place_id=${place.place_id}`;
    }

    return {
        url: affiliateUrl,
        is_affiliate: true, // It is an external affiliate link
        is_sponsored: false
    };
};
