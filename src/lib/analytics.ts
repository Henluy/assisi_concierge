type AnalyticsEvent = {
    event_type: string;
    category?: string;
    label?: string;
    metadata?: Record<string, unknown>;
};

export const trackEvent = async (event: AnalyticsEvent) => {
    try {
        // Generate or retrieve a simple session ID
        let sessionId = '';
        if (typeof window !== 'undefined') {
            sessionId = localStorage.getItem('assisi_session_id') || '';
            if (!sessionId) {
                sessionId = crypto.randomUUID();
                localStorage.setItem('assisi_session_id', sessionId);
            }
        }

        await fetch('/api/analytics/track', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                ...event,
                session_id: sessionId
            })
        });
    } catch (err) {
        // Silently fail for analytics to not disrupt UX
        console.warn('Tracking failed', err);
    }
};
