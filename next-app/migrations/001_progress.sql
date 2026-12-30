BEGIN;
CREATE TABLE IF NOT EXISTS public.highroad_progress (
  user_id uuid PRIMARY KEY REFERENCES neon_auth."user"(id) ON DELETE CASCADE,
  progress jsonb NOT NULL CHECK (jsonb_typeof(progress) = 'object'),
  revision integer NOT NULL DEFAULT 1 CHECK (revision > 0),
  updated_at timestamptz NOT NULL DEFAULT now()
);
REVOKE ALL ON public.highroad_progress FROM PUBLIC;
ALTER TABLE public.highroad_progress ENABLE ROW LEVEL SECURITY;
COMMIT;
