import { useMemo, useState, type FormEvent } from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';
import { Snowflake, Search, MapPin, Clock3, Heart, Sparkles, Users, Plus } from 'lucide-react';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { AuthDialog } from '@/features/buddies/auth-dialog';
import { useBuddies } from '@/features/buddies/use-buddies';
import { findMatches, emptyProfile, allInterests, type ProfileForm } from '@/features/buddies/matching';
import { supabase } from '@/integrations/supabase/client';
export const Route = createFileRoute('/')({
  validateSearch: z.object({ tab: z.string().optional(), q: z.string().optional(), filter: z.string().optional() }),
  head: () => ({ meta: [
    { title: 'WinterBreak Buddy — Find your winter crew' },
    { name: 'description', content: 'Find students with shared interests for study sessions, game nights and cozy virtual hangouts.' },
    { property: 'og:title', content: 'WinterBreak Buddy — Find your winter crew' },
    { property: 'og:description', content: 'Make this winter less lonely with students who share what you love.' },
    { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary_large_image' },
  ] }),
  component: Index,
});
function Index() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const tab = search.tab === 'My connections' ? 'My connections' : 'Discover';
  const query = search.q ?? '';
  const filter = ['Study partner','Gaming buddy','Virtual hangout'].includes(search.filter ?? '') ? search.filter! : 'All';
  const setTab = (value: string) => { void navigate({ to: '.', search: prev => ({ ...prev, tab: value }), replace: true }); };
  const setQuery = (value: string) => { void navigate({ to: '.', search: prev => ({ ...prev, q: value }), replace: true }); };
  const setFilter = (value: string) => { void navigate({ to: '.', search: prev => ({ ...prev, filter: value }), replace: true }); };
  const { session, ready, profile, people, connected, saveProfile: persistProfile, connect: persistConnection, loading, error, signOut: cloudSignOut } = useBuddies();
  const [modal, setModal] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [notice, setNotice] = useState('');
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<ProfileForm>(emptyProfile);
  const matches = useMemo(() => findMatches(people, profile, query, filter), [people, profile, query, filter]);
  function openProfile() {
    if (!session) { setAuthOpen(true); return; }
    if (loading) { setNotice('Your profile is loading. Please try again in a moment.'); return; }
    setForm(profile ? { name: profile.name, city: profile.city, timezone: profile.timezone, bio: profile.bio, looking: profile.looking, interests: [...profile.interests] } : emptyProfile);
    setModal(true);
  }
  async function saveProfile(e: FormEvent) {
    e.preventDefault();
    if (!form.name.trim() || !form.city.trim()) { setNotice('Please enter your name and city.'); return; }
    setSaving(true);
    try { await persistProfile(form); setModal(false); setTab('Discover'); setNotice('Your profile is ready. Let’s find your people!'); }
    catch { setNotice('Your profile couldn’t be saved. Please try again.'); }
    finally { setSaving(false); }
  }
  const toggleInterest = (i: string) => setForm(f => ({ ...f, interests: f.interests.includes(i) ? f.interests.filter(x => x !== i) : [...f.interests, i] }));
  async function connect(id: string) {
    if (!session || !profile) { openProfile(); return; }
    try { await persistConnection(id); setNotice(id.startsWith('sample-') ? 'Example connection saved. Sample profiles cannot be contacted.' : 'Connection saved! Find it in My connections.'); }
    catch { setNotice('This connection couldn’t be saved. Please try again.'); }
  }
  async function signOut() { const { error } = await cloudSignOut(); if (error) setNotice('Sign out failed. Please try again.'); else setNotice('You have signed out.'); }
  return <div className="app-shell" data-ready={ready ? "true" : "false"}>
    <header className="topbar"><a className="brand" href="#"><span className="brand-icon"><Snowflake size={22}/></span><span>WinterBreak <b>Buddy</b></span></a><nav><button className={tab==='Discover'?'active':''} onClick={()=>setTab('Discover')}>Discover</button><button className={tab==='My connections'?'active':''} onClick={()=>setTab('My connections')}>My connections</button></nav><button className="profile-button" onClick={openProfile}>{profile ? 'My profile' : 'Create profile'} <span>{profile?.emoji || '＋'}</span></button>{session && <button className="signout" onClick={signOut}>Sign out</button>}</header>
    <main>
      <section className="hero"><div className="hero-copy"><div className="eyebrow"><Snowflake size={14}/> YOUR WINTER, MORE CONNECTED</div><h1>Make this winter<br/><span>less lonely.</span></h1><p>Find your people for study sessions, game nights, and cozy virtual hangouts — wherever winter break takes you.</p><div className="hero-actions"><button className="primary" onClick={()=>profile?document.getElementById('discover')?.scrollIntoView({behavior:'smooth'}):openProfile()}>Find your buddies <span>→</span></button><div className="social-proof"><div className="avatar-stack"><i>🌷</i><i>🧑🏻‍💻</i><i>📚</i></div><small>Good company makes<br/>break better.</small></div></div></div><div className="hero-art"><div className="snow s1">✳</div><div className="snow s2">❄</div><div className="window"><div className="moon"></div><div className="hill h1"></div><div className="hill h2"></div><div className="tree t1">♠</div><div className="tree t2">♠</div></div><div className="note-card"><span>☕</span><div><b>Little plans,</b><small>big winter memories.</small></div></div></div></section>
      <section className="stats"><div><Users/><b>Shared interests</b><small>Start with what you love</small></div><div><Clock3/><b>Timezone friendly</b><small>Find a time that works</small></div><div><Heart/><b>Real connections</b><small>Study, play, or just chat</small></div></section>
      <section className="discover-section" id="discover"><div className="section-heading"><div><div className="eyebrow">THE GOOD PART</div><h2>{tab === 'Discover' ? 'Meet your winter crew' : 'Your connections'}</h2><p>{tab === 'Discover' ? 'A few friendly faces with something in common.' : 'People you’ve saved to connect with.'}</p></div><button className="outline" onClick={openProfile}><Plus size={16}/> Edit profile</button></div>
        {!profile && <div className="profile-prompt"><Sparkles/><div><b>Your profile makes matching better</b><p>Choose a few interests to see students who share them.</p></div><button onClick={openProfile}>Create profile <span>→</span></button></div>}
        <div className="filters"><div className="search"><Search size={17}/><input aria-label="Search buddies" placeholder="Search people, interests, or places..." value={query} onChange={e=>setQuery(e.target.value)}/></div><select aria-label="Activity filter" value={filter} onChange={e=>setFilter(e.target.value)}><option>All</option><option>Study partner</option><option>Gaming buddy</option><option>Virtual hangout</option></select></div>
        <p className="sample-note">The five illustrated profiles are examples from the original starter, not real members.</p>{loading && <p role="status">Loading your community…</p>}{error && <p role="alert" className="form-message">We couldn’t load your saved data. Please refresh and try again.</p>}<div className="people-grid">{(tab==='My connections'?findMatches(people.filter(p=>connected.includes(p.id)), null, query, filter):matches).map(p => {const shared = profile ? p.interests.filter(i=>profile.interests.includes(i)) : []; return <article className="person-card" key={p.id}><div className={`person-avatar ${p.color}`}><span>{p.emoji}</span><i></i></div><div className="person-main"><div className="person-title"><div><h3>{p.name}{p.age ? `, ${p.age}` : ''}</h3><small><MapPin size={13}/>{p.city}</small></div><button className={`heart ${connected.includes(p.id)?'hearted':''}`} onClick={()=>connect(p.id)} aria-label={`Connect with ${p.name}`}><Heart size={18} fill={connected.includes(p.id)?'currentColor':'none'}/></button></div><p>{p.bio}</p><div className="tags">{p.interests.map(i=><span key={i}>{i}</span>)}</div><div className="card-bottom"><span><Clock3 size={13}/>{p.timezone}</span><button onClick={()=>connect(p.id)}>{connected.includes(p.id)?'Connected ✓':'Connect'} <span>→</span></button></div>{profile && shared.length>0 && <div className="match-label"><Sparkles size={12}/> {shared.length} shared {shared.length===1?'interest':'interests'}</div>}</div></article>})}</div>
        {(tab==='My connections'?findMatches(people.filter(p=>connected.includes(p.id)), null, query, filter):matches).length===0 && <div className="empty"><Snowflake size={30}/><h3>No matches just yet</h3><p>Try another search or update your interests.</p></div>}
      </section>
      <section className="bottom-cta"><div><div className="eyebrow">A LITTLE LESS SCROLLING, A LITTLE MORE CONNECTING</div><h2>Your people are out there.</h2><p>Make room for a new connection this winter.</p></div><button className="primary" onClick={openProfile}>Join the community <span>→</span></button></section>
    </main>
    <footer><a className="brand" href="#"><span className="brand-icon"><Snowflake size={18}/></span><span>WinterBreak <b>Buddy</b></span></a><small>Made for a warmer winter. ❄️</small><small>© 2026 WinterBreak Buddy</small></footer>
    {notice && <div className="toast" role="status"><Sparkles size={16}/>{notice}</div>}
    <Dialog open={modal} onOpenChange={setModal}><DialogContent className="winter-dialog"><form className="modal" onSubmit={saveProfile}><div className="eyebrow"><Snowflake size={13}/> YOUR LITTLE INTRO</div><DialogTitle asChild><h2>{profile ? 'Edit your profile' : 'Create your profile'}</h2></DialogTitle><DialogDescription className="modal-intro">A few details help us find students you’ll click with.</DialogDescription><label>Your name<input required maxLength={100} value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="e.g. Alex Morgan"/></label><div className="form-row"><label>City / country<input required maxLength={150} value={form.city} onChange={e=>setForm({...form,city:e.target.value})} placeholder="e.g. Amman, Jordan"/></label><label>Timezone<select value={form.timezone} onChange={e=>setForm({...form,timezone:e.target.value})}><option>UTC+2</option><option>UTC+0</option><option>UTC+1</option><option>UTC+3</option><option>UTC+4</option><option>UTC−5</option><option>UTC−8</option></select></label></div><label>A little about you<textarea value={form.bio} onChange={e=>setForm({...form,bio:e.target.value})} placeholder="What are you into this winter?" rows={3}/></label><label>What are you looking for?<select value={form.looking} onChange={e=>setForm({...form,looking:e.target.value})}><option>Study partner</option><option>Gaming buddy</option><option>Virtual hangout</option></select></label><label>Pick your interests</label><div className="interest-picker">{allInterests.map(i=><button type="button" key={i} className={form.interests.includes(i)?'selected':''} onClick={()=>toggleInterest(i)}>{i}</button>)}</div><button className="primary submit" type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save my profile'} <span>→</span></button><small className="privacy">Your profile is visible to signed-in members. Your saved connections stay private.</small></form></DialogContent></Dialog>
    <AuthDialog open={authOpen} onOpenChange={setAuthOpen}/>
  </div>
}
