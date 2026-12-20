CREATE TABLE public.profiles (
 id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
 name text NOT NULL,
 city text,
 timezone text,
 bio text,
 interests text[] NOT NULL DEFAULT '{}',
 looking_for text,
 created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Authenticated students read profiles" ON public.profiles FOR SELECT TO authenticated USING (true);
CREATE POLICY "Students insert own profile" ON public.profiles FOR INSERT TO authenticated WITH CHECK ((select auth.uid()) = id);
CREATE POLICY "Students update own profile" ON public.profiles FOR UPDATE TO authenticated USING ((select auth.uid()) = id) WITH CHECK ((select auth.uid()) = id);
CREATE TABLE public.connections (
 user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
 buddy_id text NOT NULL,
 created_at timestamptz NOT NULL DEFAULT now(),
 PRIMARY KEY (user_id, buddy_id)
);
GRANT SELECT, INSERT, DELETE ON public.connections TO authenticated;
GRANT ALL ON public.connections TO service_role;
ALTER TABLE public.connections ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Students read own connections" ON public.connections FOR SELECT TO authenticated USING ((select auth.uid()) = user_id);
CREATE POLICY "Students save own connections" ON public.connections FOR INSERT TO authenticated WITH CHECK ((select auth.uid()) = user_id);
CREATE POLICY "Students remove own connections" ON public.connections FOR DELETE TO authenticated USING ((select auth.uid()) = user_id);
CREATE INDEX connections_buddy_id_idx ON public.connections(buddy_id);
CREATE INDEX connections_user_created_idx ON public.connections(user_id, created_at DESC);