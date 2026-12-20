import { useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import type { Session } from '@supabase/supabase-js';
import { supabase } from '@/integrations/supabase/client';
import type { Buddy, ProfileForm } from './matching';
import { sampleBuddies } from './samples';

export function useBuddies() {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);
  const client = useQueryClient();
  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, value) => { setSession(value); setReady(true); });
    void supabase.auth.getSession().then(({ data }) => { setSession(data.session); setReady(true); });
    return () => subscription.unsubscribe();
  }, []);
  const userId = session?.user.id;
  const profilesQuery = useQuery({
    queryKey: ['buddies', userId], enabled: !!userId,
    queryFn: async () => {
      const rows: Buddy[] = [];
      let offset = 0;
      while (true) {
        const { data, error } = await supabase.from('profiles').select('*').order('id').range(offset, offset + 499);
        if (error) throw error;
        if (!data?.length) break;
        rows.push(...data.map(p => ({ id: p.id, name: p.name, city: p.city ?? '', timezone: p.timezone ?? '', bio: p.bio ?? '', interests: p.interests, looking: p.looking_for ?? 'Study partner', emoji: '❄️', color: 'blue' })));
        offset += data.length;
      }
      return rows;
    }
  });
  const connectionsQuery = useQuery({
    queryKey: ['connections', userId], enabled: !!userId,
    queryFn: async () => {
      const ids: string[] = [];
      let offset = 0;
      while (true) {
        const { data, error } = await supabase.from('connections').select('buddy_id').eq('user_id', userId!).order('buddy_id').range(offset, offset + 499);
        if (error) throw error;
        if (!data?.length) break;
        ids.push(...data.map(c => c.buddy_id)); offset += data.length;
      }
      return ids;
    }
  });
  const profile = profilesQuery.data?.find(p => p.id === userId) ?? null;
  const people = [...(profilesQuery.data ?? []).filter(p => p.id !== userId), ...sampleBuddies];
  async function saveProfile(form: ProfileForm) {
    if (!userId) throw new Error('Please sign in to save your profile.');
    const { error } = await supabase.from('profiles').upsert({ id: userId, name: form.name.trim(), city: form.city.trim(), timezone: form.timezone, bio: form.bio.trim(), interests: form.interests, looking_for: form.looking });
    if (error) throw error;
    await client.invalidateQueries({ queryKey: ['buddies', userId] });
  }
  async function connect(id: string) {
    if (!userId || !profile) throw new Error('Create your profile before saving connections.');
    const { error } = await supabase.from('connections').upsert({ user_id: userId, buddy_id: id }, { onConflict: 'user_id,buddy_id', ignoreDuplicates: true });
    if (error) throw error;
    await client.invalidateQueries({ queryKey: ['connections', userId] });
  }
  async function removeConnection(id: string) {
    if (!userId) return;
    const { error } = await supabase.from('connections').delete().eq('user_id', userId).eq('buddy_id', id);
    if (error) throw error;
    await client.invalidateQueries({ queryKey: ['connections', userId] });
  }
  async function signOut() {
    await client.cancelQueries();
    client.clear();
    return supabase.auth.signOut();
  }
  return { signOut, session, ready, profile, people, connected: connectionsQuery.data ?? [], saveProfile, connect, removeConnection, loading: !!userId && (profilesQuery.isPending || connectionsQuery.isPending), error: profilesQuery.error || connectionsQuery.error };
}
