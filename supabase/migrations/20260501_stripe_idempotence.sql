-- Idempotence guard for Stripe webhook events.
-- Prevents double-processing on retry/replay.

CREATE TABLE IF NOT EXISTS public.stripe_events (
    event_id TEXT PRIMARY KEY,
    event_type TEXT NOT NULL,
    received_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    processed BOOLEAN NOT NULL DEFAULT true
);

ALTER TABLE public.stripe_events ENABLE ROW LEVEL SECURITY;

-- Service role only — no public policies.

CREATE INDEX IF NOT EXISTS stripe_events_received_at_idx
    ON public.stripe_events (received_at DESC);
