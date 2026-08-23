/* Electric Scaler workspace: Firebase-backed role-aware campus operations in a responsive editorial dashboard. */
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  Bell,
  CalendarDays,
  Check,
  ChevronRight,
  ClipboardList,
  Download,
  ExternalLink,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  Plus,
  Search,
  Settings2,
  ShieldCheck,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import { GoogleAuthProvider, onAuthStateChanged, signInWithPopup, signOut, type User } from "firebase/auth";
import {
  Timestamp,
  collection,
  collectionGroup,
  deleteDoc,
  doc,
  getCountFromServer,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  where,
  writeBatch,
  type DocumentData,
} from "firebase/firestore";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { useLocation } from "wouter";
import { firebaseAuth, firebaseConfigured, firestoreDb } from "@/lib/firebase";
import { clubOptions, hasAdminAccess, isOwnerEmail, isSstEmail, resolvePlatformRole, type Club, type PlatformRole } from "@/lib/firebaseConfig";
import { OFFICIAL_ALUMNI_DIRECTORY, type AlumniDirectoryProfile } from "@/data/alumniProfiles";
import { groupEventsByClub, sortEventItems, type EventOrder } from "@/lib/eventOrganization";
import { registrationFromEventDocument } from "@/lib/registrationDocument";
import { removeRegistration, upsertRegistration } from "@/lib/registrationState";

type View = "overview" | "events" | "your-events" | "clubs" | "alumni" | "announcements" | "profile" | "admin";
type Role = PlatformRole;
type UserProfile = { name: string; email: string; rollNo: string; batch: string; group: string; phone?: string; role: Role };
type OpportunityEvent = { id: string; title: string; description: string; club: Club; venue: string; eventDate: Timestamp; registrationDeadline: Timestamp; bannerImage?: string; organizerName: string; createdBy: string; createdAt?: Timestamp; status: "upcoming" | "completed" };
type Announcement = { id: string; title: string; message: string; club: Club; createdAt?: Timestamp; createdBy: string; pinned: boolean };
type Registration = { id: string; eventId: string; uid: string; name: string; email: string; rollNo: string; batch: string; group: string; registeredAt?: Timestamp };
type EventForm = { title: string; description: string; club: Club; venue: string; eventDate: string; registrationDeadline: string; bannerImage: string; organizerName: string; status: "upcoming" | "completed"; announcementMessage: string };
type AlumniRecord = AlumniDirectoryProfile;

const navBase: { id: Exclude<View, "admin">; label: string; icon: React.ReactNode }[] = [
  { id: "overview", label: "Overview", icon: <LayoutDashboard size={18} /> },
  { id: "events", label: "Events", icon: <CalendarDays size={18} /> },
  { id: "your-events", label: "Your events", icon: <ClipboardList size={18} /> },
  { id: "clubs", label: "Club explorer", icon: <Users size={18} /> },
  { id: "alumni", label: "Alumni", icon: <GraduationCap size={18} /> },
  { id: "announcements", label: "Announcements", icon: <Bell size={18} /> },
  { id: "profile", label: "Profile", icon: <Settings2 size={18} /> },
];

const viewLabels: Record<View, string> = { overview: "Campus command", events: "Event discovery", "your-events": "Your registrations", clubs: "Club explorer", alumni: "Alumni network", announcements: "Official channel", profile: "Student record", admin: "Administration" };
const emptyEventForm: EventForm = { title: "", description: "", club: "E-CELL", venue: "", eventDate: "", registrationDeadline: "", bannerImage: "", organizerName: "", status: "upcoming", announcementMessage: "" };

export default function Home() {
  const [, setLocation] = useLocation();
  const isAlumniRoute = typeof window !== "undefined" && window.location.pathname === "/alumni";
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState("");
  const [view, setView] = useState<View>(isAlumniRoute ? "alumni" : "overview");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [events, setEvents] = useState<OpportunityEvent[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [alumniOverrides, setAlumniOverrides] = useState<AlumniRecord[]>([]);

  useEffect(() => {
    const auth = firebaseAuth;
    const db = firestoreDb;
    if (!auth || !db) { setLoading(false); return; }
    return onAuthStateChanged(auth, async (user) => {
      if (!user) { setFirebaseUser(null); setProfile(null); setLoading(false); return; }
      if (!isSstEmail(user.email)) { await signOut(auth); setAuthError("Only @sst.scaler.com Google accounts can access SST Opportunities."); setLoading(false); return; }
      setFirebaseUser(user);
      const profileSnapshot = await getDoc(doc(db, "users", user.uid));
      const storedProfile = profileSnapshot.exists() ? (profileSnapshot.data() as UserProfile) : null;
      const resolvedRole = resolvePlatformRole(user.email, storedProfile?.role);
      if (!storedProfile && isOwnerEmail(user.email)) {
        const ownerProfile: UserProfile = { name: user.displayName || "Raghav", email: user.email || "", rollNo: "—", batch: "—", group: "—", role: "owner" };
        await setDoc(doc(db, "users", user.uid), { ...ownerProfile, createdAt: serverTimestamp(), updatedAt: serverTimestamp(), lastActive: serverTimestamp() });
        setProfile(ownerProfile);
        setLocation("/admin");
      } else if (storedProfile) {
        const normalizedProfile = { ...storedProfile, role: resolvedRole };
        if (resolvedRole === "owner" && storedProfile.role !== "owner") await setDoc(doc(db, "users", user.uid), { role: "owner", updatedAt: serverTimestamp() }, { merge: true });
        setProfile(normalizedProfile);
        if (hasAdminAccess(resolvedRole) && !isAlumniRoute) setLocation("/admin");
      } else setProfile(null);
      setLoading(false);
    });
  }, []);

  useEffect(() => {
    if (!firestoreDb || !firebaseUser || !profile) return;
    const stopEvents = onSnapshot(collection(firestoreDb, "events"), (snapshot) => setEvents(snapshot.docs.map((item) => ({ id: item.id, ...item.data() } as OpportunityEvent))));
    const stopAnnouncements = onSnapshot(collection(firestoreDb, "announcements"), (snapshot) => setAnnouncements(snapshot.docs.map((item) => ({ id: item.id, ...item.data() } as Announcement))));
    const stopAlumni = onSnapshot(collection(firestoreDb, "alumni"), (snapshot) => setAlumniOverrides(snapshot.docs.map((item) => ({ id: item.id, ...item.data() } as AlumniRecord))));
    return () => { stopEvents(); stopAnnouncements(); stopAlumni(); };
  }, [firebaseUser, profile]);

  useEffect(() => {
    const db = firestoreDb;
    if (!db || !firebaseUser) return;
    if (!events.length) { setRegistrations([]); return; }
    let active = true;
    const eventIds = new Set(events.map((event) => event.id));
    const updateFromSnapshot = (event: OpportunityEvent, snapshot: Awaited<ReturnType<typeof getDoc>>) => {
      if (!active) return;
      if (snapshot.exists()) {
        const registration = registrationFromEventDocument(event.id, snapshot.id, snapshot.data() as DocumentData) as Registration;
        setRegistrations((current) => upsertRegistration(current, registration));
      } else setRegistrations((current) => removeRegistration(current, event.id));
    };
    const hydrateExistingRegistrations = async () => {
      const snapshots = await Promise.all(events.map(async (event) => ({ event, snapshot: await getDoc(doc(db, "events", event.id, "registrations", firebaseUser.uid)).catch(() => null) })));
      if (!active) return;
      setRegistrations((current) => snapshots.reduce((next, result) => {
        if (!result.snapshot?.exists()) return removeRegistration(next, result.event.id);
        return upsertRegistration(next, registrationFromEventDocument(result.event.id, result.snapshot.id, result.snapshot.data() as DocumentData) as Registration);
      }, current.filter((registration) => !eventIds.has(registration.eventId))));
    };
    void hydrateExistingRegistrations();
    const stopListeners = events.map((event) => onSnapshot(doc(db, "events", event.id, "registrations", firebaseUser.uid), (snapshot) => updateFromSnapshot(event, snapshot), (error) => console.warn(`Registration listener failed for ${event.id}; retaining confirmed registration state.`, error)));
    return () => { active = false; stopListeners.forEach((stop) => stop()); };
  }, [events, firebaseUser]);

  const signIn = async () => {
    if (!firebaseAuth) return;
    setAuthError("");
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: "select_account" });
    try {
      const result = await signInWithPopup(firebaseAuth, provider);
      if (!isSstEmail(result.user.email)) { await signOut(firebaseAuth); setAuthError("Access denied. Use your @sst.scaler.com Google account."); }
    } catch (error) {
      const code = typeof error === "object" && error && "code" in error ? String(error.code) : "";
      const message = error instanceof Error ? error.message : String(error ?? "Google sign-in could not be completed.");
      const isUnauthorizedDomain = code.includes("unauthorized-domain") || message.includes("unauthorized-domain");
      setAuthError(isUnauthorizedDomain ? `This site’s domain is not yet authorized in Firebase Authentication. Add ${window.location.hostname} under Authentication → Settings → Authorized domains, then try again.` : message);
    }
  };

  const completeOnboarding = async (form: Omit<UserProfile, "email" | "role">) => {
    if (!firestoreDb || !firebaseUser?.email) return;
    await setDoc(doc(firestoreDb, "users", firebaseUser.uid), { ...form, email: firebaseUser.email, role: "student", createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
    setProfile({ ...form, email: firebaseUser.email, role: "student" });
    toast("Your SST profile is ready.");
  };

  const alumni = useMemo(() => {
    const merged = new Map(OFFICIAL_ALUMNI_DIRECTORY.map((item) => [item.id, item]));
    alumniOverrides.forEach((item) => merged.set(item.id, { ...merged.get(item.id), ...item }));
    return Array.from(merged.values());
  }, [alumniOverrides]);

  if (!firebaseConfigured) return <ConfigRequired />;
  if (loading) return <LoadingScreen />;
  if (!firebaseUser) return <SignInScreen onSignIn={signIn} error={authError} />;
  if (!profile) return <Onboarding user={firebaseUser} onSubmit={completeOnboarding} />;

  const registeredEventIds = new Set(registrations.map((item) => item.eventId));
  const switchView = (next: View) => { setView(next); setMobileOpen(false); };
  return <div className="dashboard-shell firebase-workspace">
    <CampusSidebar active={view} profile={profile} mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} onChange={switchView} onSignOut={() => firebaseAuth && signOut(firebaseAuth)} />
    <div className="main-area"><header className="topline"><button className="mobile-menu" onClick={() => setMobileOpen(true)} aria-label="Open navigation"><Menu size={20} /></button><div className="breadcrumb"><span>SCALER / OPPORTUNITIES</span><i /><span>{viewLabels[view]}</span></div><div className="top-actions"><button className="quiet-icon" aria-label="Notifications" onClick={() => toast("Your live updates are in Announcements.")}><Bell size={18} /></button><button className="profile-chip" onClick={() => switchView("profile")}><span>{profile.name.slice(0, 2).toUpperCase()}</span><strong>{profile.name.split(" ")[0].toUpperCase()}</strong></button></div></header>
      <AnimatePresence mode="wait"><motion.main key={view} className="page-canvas" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: .22 }}>
        {view === "overview" && <StudentDashboard events={events} announcements={announcements} registeredIds={registeredEventIds} onNavigate={switchView} />}
        {view === "events" && <EventsPage events={events} registeredIds={registeredEventIds} user={firebaseUser} profile={profile} onRegistered={(registration) => setRegistrations((current) => upsertRegistration(current, registration))} />}
        {view === "your-events" && <YourEvents events={events} registeredIds={registeredEventIds} onNavigate={switchView} />}
        {view === "clubs" && <ClubsPage events={events} onNavigate={switchView} />}
        {view === "alumni" && <AlumniDirectory profiles={alumni} />}
        {view === "announcements" && <AnnouncementsPage announcements={announcements} />}
        {view === "profile" && <StudentProfile profile={profile} user={firebaseUser} onSave={setProfile} />}
        {view === "admin" && profile.role === "admin" && <AdminWorkspace events={events} announcements={announcements} />}
      </motion.main></AnimatePresence>
    </div>
  </div>;
}

function CampusSidebar({ active, profile, mobileOpen, onClose, onChange, onSignOut }: { active: View; profile: UserProfile; mobileOpen: boolean; onClose: () => void; onChange: (view: View) => void; onSignOut: () => void }) {
  const nav = hasAdminAccess(profile.role) ? [...navBase, { id: "admin" as View, label: "Admin", icon: <ShieldCheck size={18} /> }] : navBase;
  return <><button className={`mobile-scrim ${mobileOpen ? "is-visible" : ""}`} onClick={onClose} aria-label="Close navigation" /><aside className={`sidebar ${mobileOpen ? "is-mobile-open" : ""}`}><div className="brand-lockup"><span className="brand-mark"><img src="/manus-storage/scaler-school-of-technology-shield_a3b0b9dd.jpg" alt="Scaler School of Technology" /></span><div><strong>SCALER</strong><span>SCHOOL OF TECHNOLOGY</span></div><button className="mobile-close" onClick={onClose} aria-label="Close navigation"><X size={18} /></button></div><nav aria-label="Campus navigation">{nav.map((item, index) => <button key={item.id} className={`side-link ${active === item.id ? "is-active" : ""}`} onClick={() => onChange(item.id)}><span className="side-index">{String(index + 1).padStart(2, "0")}</span>{item.icon}<span>{item.label}</span><ChevronRight size={15} className="side-chevron" /></button>)}</nav><div className="sidebar-footer"><p>{profile.role === "admin" ? "ADMINISTRATOR" : "SST STUDENT"}</p><strong>{profile.batch} <span>BATCH</span></strong><div className="streak-line"><i /><i /><i /><i /><i /><i /><i /></div><button onClick={onSignOut}>SIGN OUT <LogOut size={14} /></button></div></aside></>;
}

function StudentDashboard({ events, announcements, registeredIds, onNavigate }: { events: OpportunityEvent[]; announcements: Announcement[]; registeredIds: Set<string>; onNavigate: (view: View) => void }) {
  const upcoming = sortEventItems(events.filter((event) => event.status === "upcoming"));
  const registered = upcoming.filter((event) => registeredIds.has(event.id)).slice(0, 3);
  return <><section className="hero-panel firebase-hero"><div className="hero-copy"><p className="section-label">SST OPPORTUNITIES / LIVE</p><h1>Make your next room count.</h1><p className="hero-description">Discover official campus opportunities, register in one click, and keep your SST momentum in one place.</p><div className="hero-actions"><button className="solid-action" onClick={() => onNavigate("events")}>DISCOVER EVENTS <ArrowUpRight size={17} /></button><button className="text-action" onClick={() => onNavigate("announcements")}>OFFICIAL UPDATES <ChevronRight size={17} /></button></div></div><div className="hero-art" role="img" aria-label="Abstract campus opportunity network sculpture" /><div className="hero-index"><span>OPEN ROOMS</span><strong>{upcoming.length.toString().padStart(2, "0")}</strong><i>LIVE FROM FIRESTORE</i></div></section><section className="overview-grid"><article className="panel contribution-panel"><PanelHeading eyebrow="YOUR UPCOMING EVENTS" title={registered.length ? "You’re already on the list" : "Choose your next room"} action="VIEW ALL" onAction={() => onNavigate("your-events")} /><div className="live-list">{registered.length ? registered.map((event) => <EventLine key={event.id} event={event} />) : <Empty copy="Register for an upcoming event and it will appear here." />}</div></article><article className="panel pulse-panel"><PanelHeading eyebrow="CAMPUS PULSE" title="Live from SST" /><div className="pulse-number"><strong>{events.length}</strong><span>DISCOVERABLE<br />EVENTS</span></div><div className="pulse-list"><p><span>{upcoming.length.toString().padStart(2, "0")}</span> UPCOMING EVENTS</p><p><span>{announcements.length.toString().padStart(2, "0")}</span> OFFICIAL UPDATES</p><p><span>{registeredIds.size.toString().padStart(2, "0")}</span> YOUR REGISTRATIONS</p></div><button className="square-action" onClick={() => onNavigate("events")}>OPEN EVENT BOARD <ArrowUpRight size={16} /></button></article><article className="feature-event"><div className="event-art" role="img" aria-label="Abstract event artwork" /><div className="feature-event-info"><span>RECOMMENDED</span><h2>{upcoming[0]?.title ?? "New rooms\ncoming"}</h2><p>{upcoming[0]?.description ?? "Your organizers have not published an upcoming event yet."}</p><button onClick={() => onNavigate("events")}>VIEW DISCOVERY <ArrowUpRight size={16} /></button></div></article><article className="panel update-panel"><PanelHeading eyebrow="LATEST ANNOUNCEMENTS" title="The official signal" action="VIEW ALL" onAction={() => onNavigate("announcements")} /><div className="compact-updates">{announcements.slice(0, 3).map((notice) => <div key={notice.id} className="compact-notice"><i className={notice.pinned ? "is-new" : ""} /><div><strong>{notice.title}</strong><span>{notice.message}</span></div><em>{formatDate(notice.createdAt)}</em></div>)}{!announcements.length && <Empty copy="Announcements published by organizers will appear here." />}</div></article></section></>;
}

function EventsPage({ events, registeredIds, user, profile, onRegistered }: { events: OpportunityEvent[]; registeredIds: Set<string>; user: User; profile: UserProfile; onRegistered: (registration: Registration) => void }) {
  const [search, setSearch] = useState(""); const [club, setClub] = useState<"ALL" | Club>("ALL"); const [upcomingOnly, setUpcomingOnly] = useState(true); const [sort, setSort] = useState<EventOrder>("nearest"); const [busyId, setBusyId] = useState<string | null>(null);
  const filtered = useMemo(() => sortEventItems(events.filter((event) => (!upcomingOnly || event.status === "upcoming") && (club === "ALL" || event.club === club) && `${event.title} ${event.description} ${event.club}`.toLowerCase().includes(search.toLowerCase())), sort), [events, search, club, upcomingOnly, sort]);
  const register = async (event: OpportunityEvent) => { if (!firestoreDb) return; setBusyId(event.id); try { const reference = doc(firestoreDb, "events", event.id, "registrations", user.uid); const existing = await getDoc(reference); if (existing.exists()) { onRegistered({ id: existing.id, eventId: event.id, ...existing.data() } as Registration); toast("You are already registered for this event."); return; } const registration: Registration = { id: user.uid, eventId: event.id, uid: user.uid, name: profile.name, email: profile.email, rollNo: profile.rollNo, batch: profile.batch, group: profile.group }; await setDoc(reference, { ...registration, registeredAt: serverTimestamp() }); onRegistered(registration); toast(`Registered for ${event.title}.`); } catch { toast("Registration could not be saved. Please try again."); } finally { setBusyId(null); } };
  return <><PageIntro eyebrow="EVENT DISCOVERY" title="Find the room that moves you." description="Search live organizer data by title, club, date, or relevance. Your SST profile is used automatically when you register." /><section className="discovery-controls"><label className="search-field"><Search size={18} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="SEARCH EVENTS" /></label><select value={club} onChange={(event) => setClub(event.target.value as "ALL" | Club)}><option value="ALL">ALL CLUBS</option>{clubOptions.map((item) => <option key={item}>{item}</option>)}</select><select value={sort} onChange={(event) => setSort(event.target.value as "nearest" | "latest")}><option value="nearest">NEAREST FIRST</option><option value="latest">LATEST ADDED</option></select><label className="toggle-filter"><input type="checkbox" checked={upcomingOnly} onChange={(event) => setUpcomingOnly(event.target.checked)} /> UPCOMING ONLY</label></section><section className="event-list">{filtered.map((event, index) => <article className="event-row" key={event.id}><div className="event-row-number">{String(index + 1).padStart(2, "0")}</div><div className="event-row-art has-art"><span>{event.club}</span></div><div className="event-row-main"><p>{event.status}</p><h2>{event.title}</h2><span>{event.description}</span></div><dl><div><dt>WHEN</dt><dd>{formatDateTime(event.eventDate)}</dd></div><div><dt>WHERE</dt><dd>{event.venue}</dd></div><div><dt>DEADLINE</dt><dd>{formatDate(event.registrationDeadline)}</dd></div></dl><button className={`row-cta ${registeredIds.has(event.id) ? "is-registered" : ""}`} disabled={busyId === event.id || registeredIds.has(event.id) || event.status === "completed"} onClick={() => register(event)}>{registeredIds.has(event.id) ? <>REGISTERED <Check size={16} /></> : busyId === event.id ? "SAVING…" : "REGISTER NOW"}</button></article>)}{!filtered.length && <Empty copy="No events match those filters yet. Try adjusting your discovery controls." />}</section></>;
}

function YourEvents({ events, registeredIds, onNavigate }: { events: OpportunityEvent[]; registeredIds: Set<string>; onNavigate: (view: View) => void }) {
  const [sort, setSort] = useState<EventOrder>("nearest");
  const items = useMemo(() => events.filter((event) => registeredIds.has(event.id)), [events, registeredIds]);
  const groups = useMemo(() => groupEventsByClub(items, clubOptions, sort), [items, sort]);

  return <>
    <PageIntro eyebrow="YOUR EVENTS" title="You’re on the list." description="Every registration uses your confirmed SST profile and is organized by its hosting club." />
    {items.length ? <>
      <section className="registration-toolbar" aria-label="Registration sorting controls">
        <div><span>YOUR REGISTRATIONS</span><strong>{String(items.length).padStart(2, "0")} EVENTS · {String(groups.length).padStart(2, "0")} CLUB{groups.length === 1 ? "" : "S"}</strong></div>
        <label>SORT WITHIN CLUBS<select value={sort} onChange={(event) => setSort(event.target.value as EventOrder)}><option value="nearest">NEAREST EVENT FIRST</option><option value="latest">LATEST ADDED FIRST</option></select></label>
      </section>
      <section className="registration-groups">
        {groups.map(({ club, events: clubEvents }) => <section className="registration-group" key={club} aria-labelledby={`club-${club.replaceAll(" ", "-")}`}><header className="registration-group-header"><div><span>CLUB REGISTRATIONS</span><h2 id={`club-${club.replaceAll(" ", "-")}`}>{club}</h2></div><strong>{String(clubEvents.length).padStart(2, "0")} EVENT{clubEvents.length === 1 ? "" : "S"}</strong></header><div className="event-list">{clubEvents.map((event, index) => <article className="event-row" key={event.id}><div className="event-row-number">{String(index + 1).padStart(2, "0")}</div><div className="event-row-art has-art"><span>{event.club}</span></div><div className="event-row-main"><p>CONFIRMED</p><h2>{event.title}</h2><span>{event.description}</span></div><dl><div><dt>WHEN</dt><dd>{formatDateTime(event.eventDate)}</dd></div><div><dt>WHERE</dt><dd>{event.venue}</dd></div></dl><span className="registration-confirmed"><Check size={16} /> REGISTERED</span></article>)}</div></section>)}
      </section>
    </> : <Empty copy="You have not registered for an event yet." action="DISCOVER EVENTS" onAction={() => onNavigate("events")} />}
  </>;
}

function ClubsPage({ events, onNavigate }: { events: OpportunityEvent[]; onNavigate: (view: View) => void }) { return <><PageIntro eyebrow="CLUB EXPLORER" title="The organizers behind the room." description="Every club listed here can publish official SST opportunities when its team is enabled as an administrator." /><section className="club-grid">{clubOptions.map((club) => <article key={club} className="club-card"><span>{String(events.filter((event) => event.club === club && event.status === "upcoming").length).padStart(2, "0")} UPCOMING</span><h2>{club}</h2><p>Explore current events from this organizer on the live event board.</p><button onClick={() => onNavigate("events")}>EXPLORE EVENTS <ArrowUpRight size={15} /></button></article>)}</section></> }

function AlumniDirectory({ profiles }: { profiles: AlumniRecord[] }) {
  const [search, setSearch] = useState("");
  const [batch, setBatch] = useState("ALL");
  const [selected, setSelected] = useState<AlumniRecord | null>(null);
  const filtered = useMemo(() => profiles.filter((profile) => (batch === "ALL" || profile.batch === batch) && `${profile.name} ${profile.role} ${profile.organization ?? ""} ${profile.location ?? ""}`.toLowerCase().includes(search.toLowerCase())), [profiles, search, batch]);
  const batches = Array.from(new Set(profiles.map((profile) => profile.batch))).sort();
  return <><PageIntro eyebrow="ALUMNI NETWORK" title="Builders who keep moving." description="Source-backed public profiles from the Scaler School of Technology directory and the supplied validation research." /><section className="alumni-banner"><div><span>OFFICIAL DIRECTORY</span><strong>{profiles.length.toString().padStart(2, "0")}</strong><p>PUBLICLY LISTED SST PROFILES</p></div><div><span>PROFILE SIGNALS</span><strong>{profiles.filter((profile) => profile.confidence === "High").length.toString().padStart(2, "0")}</strong><p>HIGH-CONFIDENCE PUBLIC MATCHES</p></div><a href="https://www.scaler.com/school-of-technology/alum-directory/" target="_blank" rel="noreferrer">VIEW SOURCE DIRECTORY <ExternalLink size={15} /></a></section><section className="alumni-controls"><label className="search-field"><Search size={18} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="SEARCH NAME, ROLE, ORGANIZATION OR LOCATION" /></label><div className="alumni-batches"><button className={batch === "ALL" ? "is-active" : ""} onClick={() => setBatch("ALL")}>ALL</button>{batches.map((item) => <button key={item} className={batch === item ? "is-active" : ""} onClick={() => setBatch(item)}>BATCH {item}</button>)}</div></section><p className="alumni-result-count">SHOWING {filtered.length} OF {profiles.length} PUBLIC DIRECTORY PROFILES</p><section className="alumni-grid">{filtered.map((profile) => <article className="alumni-card" key={profile.id}><div className="alumni-portrait"><img src={profile.imageUrl} alt={`${profile.name} portrait from the official SST directory`} loading="lazy" /><span>BATCH {profile.batch}</span></div><div className="alumni-card-copy"><p>{profile.organization || "SCALER SCHOOL OF TECHNOLOGY"}</p><h2>{profile.name}</h2><strong>{profile.role}</strong><span>{profile.location || profile.school || "Official SST directory profile"}</span></div><button onClick={() => setSelected(profile)}>VIEW PROFILE <ArrowUpRight size={15} /></button></article>)}{!filtered.length && <Empty copy="No public alumni profiles match this search." />}</section>{selected && <div className="analytics-overlay" onMouseDown={() => setSelected(null)}><section className="analytics-sheet alumni-detail" role="dialog" aria-modal="true" aria-labelledby="alumni-detail-title" onMouseDown={(event) => event.stopPropagation()}><button className="analytics-close" onClick={() => setSelected(null)} aria-label="Close alumni profile"><X size={18} /></button><div className="alumni-detail-top"><img src={selected.imageUrl} alt={`${selected.name} portrait`} /><div><p>PUBLICLY LISTED SST PROFILE</p><h2 id="alumni-detail-title">{selected.name}</h2><span>BATCH {selected.batch} · {selected.confidence} CONFIDENCE MATCH</span><strong>{selected.role}</strong>{selected.organization && <em>{selected.organization}</em>}</div></div><div className="alumni-detail-grid"><article><span>PUBLIC HEADLINE</span><p>{selected.publicHeadline || "Profile information is sourced from the official directory."}</p></article><article><span>LOCATION</span><p>{selected.location || "Not publicly listed in the imported profile."}</p></article><article><span>SCHOOL</span><p>{selected.school || "Not publicly listed in the imported profile."}</p></article><article><span>PROFILE SOURCE</span><p>Portrait and directory record are sourced from the official SST public directory.</p></article></div><footer className="analytics-actions"><a className="analytics-quiet-action" href={selected.officialDirectoryUrl} target="_blank" rel="noreferrer">OFFICIAL DIRECTORY <ExternalLink size={15} /></a>{selected.linkedInUrl && <a className="analytics-follow-action" href={selected.linkedInUrl} target="_blank" rel="noreferrer">LINKEDIN PROFILE <ExternalLink size={15} /></a>}</footer></section></div>}</>;
}

function AnnouncementsPage({ announcements }: { announcements: Announcement[] }) { const items = [...announcements].sort((a, b) => Number(b.pinned) - Number(a.pinned) || timestampValue(b.createdAt) - timestampValue(a.createdAt)); return <><PageIntro eyebrow="OFFICIAL CHANNEL" title="The things you should know." description="Published directly by SST organizers. Pinned messages stay at the top." /><section className="updates-board">{items.map((notice, index) => <article className={`update-row ${notice.pinned ? "is-unread" : ""}`} key={notice.id}><div className="update-sequence">{String(index + 1).padStart(2, "0")}</div><div className="update-copy"><p>{formatDate(notice.createdAt)} {notice.pinned && <b>PINNED</b>}</p><h2>{notice.title}</h2><span>{notice.message}</span><em>{notice.club}</em></div></article>)}{!items.length && <Empty copy="No official announcement has been published yet." />}</section></> }

function StudentProfile({ profile, user, onSave }: { profile: UserProfile; user: User; onSave: (profile: UserProfile) => void }) { const [editing, setEditing] = useState(false); const [draft, setDraft] = useState(profile); const save = async () => { if (!firestoreDb) return; const next = { ...draft, email: profile.email, role: profile.role }; await setDoc(doc(firestoreDb, "users", user.uid), { ...next, updatedAt: serverTimestamp() }, { merge: true }); onSave(next); setEditing(false); toast("Profile details saved."); }; return <><PageIntro eyebrow="STUDENT RECORD" title={`${profile.name}.`} description="Keep your registration profile accurate; event registration never asks you to fill it twice." /><section className="profile-layout"><article className="profile-card"><div className="profile-monogram">{profile.name.slice(0, 2).toUpperCase()}</div><p>{profile.role.toUpperCase()} · BATCH {profile.batch}</p><h2>{profile.name}</h2><span>{profile.rollNo}</span><button onClick={() => editing ? save() : setEditing(true)}>{editing ? <>SAVE PROFILE <Check size={15} /></> : <>EDIT PROFILE <ChevronRight size={15} /></>}</button>{editing && <div className="profile-editor"><label>FULL NAME<input value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} /></label><label>GROUP<input value={draft.group} onChange={(event) => setDraft({ ...draft, group: event.target.value.toUpperCase() })} /></label><label>PHONE (OPTIONAL)<input value={draft.phone ?? ""} onChange={(event) => setDraft({ ...draft, phone: event.target.value })} /></label><button type="button" onClick={() => { setDraft(profile); setEditing(false); }}>CANCEL</button></div>}</article><div className="profile-details"><article><span>EMAIL</span><strong className="profile-email">{profile.email}</strong><p>GOOGLE ACCOUNT / READ ONLY</p></article><article><span>GROUP</span><strong>{profile.group}</strong><p>YOUR CURRENT COHORT</p></article><article><span>ROLE</span><strong>{profile.role.toUpperCase()}</strong><p>FIRESTORE PROFILE ROLE</p></article><article className="profile-note"><Sparkles size={20} /><div><span>ONE-CLICK REGISTRATION</span><strong>Profile complete</strong><p>Your confirmed SST details are ready for every event registration.</p></div></article></div></section></> }

function AdminWorkspace({ events, announcements }: { events: OpportunityEvent[]; announcements: Announcement[] }) { const [eventForm, setEventForm] = useState(emptyEventForm); const [editingEvent, setEditingEvent] = useState<OpportunityEvent | null>(null); const [announcementForm, setAnnouncementForm] = useState({ title: "", message: "", club: "E-CELL" as Club, pinned: false }); const [editingAnnouncement, setEditingAnnouncement] = useState<Announcement | null>(null); const [registrations, setRegistrations] = useState<Registration[]>([]); const [registrationEvent, setRegistrationEvent] = useState<OpportunityEvent | null>(null); const [totalRegistrations, setTotalRegistrations] = useState(0);
  useEffect(() => { if (!firestoreDb) return; void getCountFromServer(collectionGroup(firestoreDb, "registrations")).then((result) => setTotalRegistrations(result.data().count)).catch(() => setTotalRegistrations(0)); }, [events]);
  const saveEvent = async () => { if (!firestoreDb || !eventForm.title || !eventForm.eventDate || !eventForm.registrationDeadline || !eventForm.venue || !eventForm.organizerName) return toast("Complete all required event fields."); const eventRef = editingEvent ? doc(firestoreDb, "events", editingEvent.id) : doc(collection(firestoreDb, "events")); const batch = writeBatch(firestoreDb); batch.set(eventRef, { title: eventForm.title, description: eventForm.description, club: eventForm.club, venue: eventForm.venue, eventDate: Timestamp.fromDate(new Date(eventForm.eventDate)), registrationDeadline: Timestamp.fromDate(new Date(eventForm.registrationDeadline)), bannerImage: eventForm.bannerImage, organizerName: eventForm.organizerName, createdBy: firebaseAuth?.currentUser?.uid ?? "", createdAt: editingEvent?.createdAt ?? serverTimestamp(), status: eventForm.status }, { merge: true }); if (eventForm.announcementMessage) batch.set(doc(collection(firestoreDb, "announcements")), { title: eventForm.title, message: eventForm.announcementMessage, club: eventForm.club, createdAt: serverTimestamp(), createdBy: firebaseAuth?.currentUser?.uid ?? "", pinned: false }); await batch.commit(); setEventForm(emptyEventForm); setEditingEvent(null); toast(editingEvent ? "Event updated." : "Event and optional announcement published."); };
  const editEvent = (event: OpportunityEvent) => { setEditingEvent(event); setEventForm({ title: event.title, description: event.description, club: event.club, venue: event.venue, eventDate: inputDate(event.eventDate), registrationDeadline: inputDate(event.registrationDeadline), bannerImage: event.bannerImage ?? "", organizerName: event.organizerName, status: event.status, announcementMessage: "" }); };
  const saveAnnouncement = async () => { if (!firestoreDb || !announcementForm.title || !announcementForm.message) return toast("Add an announcement title and message."); const ref = editingAnnouncement ? doc(firestoreDb, "announcements", editingAnnouncement.id) : doc(collection(firestoreDb, "announcements")); await setDoc(ref, { ...announcementForm, createdAt: editingAnnouncement?.createdAt ?? serverTimestamp(), createdBy: firebaseAuth?.currentUser?.uid ?? "" }, { merge: true }); setAnnouncementForm({ title: "", message: "", club: "E-CELL", pinned: false }); setEditingAnnouncement(null); toast(editingAnnouncement ? "Announcement updated." : "Announcement published."); };
  const openRegistrations = async (event: OpportunityEvent) => { if (!firestoreDb) return; const result = await getDocs(collection(firestoreDb, "events", event.id, "registrations")); setRegistrations(result.docs.map((item) => ({ id: item.id, eventId: event.id, ...item.data() } as Registration))); setRegistrationEvent(event); };
  const exportRegistrations = () => { if (!registrationEvent) return; const lines = [["Name", "Email", "Roll Number", "Batch", "Group", "Registered At"], ...registrations.map((item) => [item.name, item.email, item.rollNo, item.batch, item.group, formatDateTime(item.registeredAt)])].map((row) => row.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(",")); const url = URL.createObjectURL(new Blob([lines.join("\n")], { type: "text/csv" })); const anchor = document.createElement("a"); anchor.href = url; anchor.download = `${registrationEvent.title.toLowerCase().replaceAll(/[^a-z0-9]+/g, "-")}-registrations.csv`; anchor.click(); URL.revokeObjectURL(url); };
  return <><PageIntro eyebrow="ADMIN WORKSPACE" title="Run the official campus board." description="Create live events, publish announcements, inspect registrations, export a CSV, and review real Firestore counts." /><section className="admin-metrics"><AdminMetric label="TOTAL EVENTS" value={events.length} /><AdminMetric label="REGISTRATIONS" value={totalRegistrations} /><AdminMetric label="ANNOUNCEMENTS" value={announcements.length} /><AdminMetric label="UPCOMING" value={events.filter((event) => event.status === "upcoming").length} /></section><section className="admin-grid"><form className="admin-form" onSubmit={(event) => { event.preventDefault(); void saveEvent(); }}><PanelHeading eyebrow={editingEvent ? "EDIT EVENT" : "CREATE EVENT"} title="Event publisher" /><AdminEventFields form={eventForm} onChange={setEventForm} /><button className="solid-action" type="submit">{editingEvent ? "SAVE EVENT" : "PUBLISH EVENT"} <ArrowUpRight size={16} /></button></form><form className="admin-form" onSubmit={(event) => { event.preventDefault(); void saveAnnouncement(); }}><PanelHeading eyebrow={editingAnnouncement ? "EDIT ANNOUNCEMENT" : "PUBLISH ANNOUNCEMENT"} title="Official channel" /><label>TITLE<input value={announcementForm.title} onChange={(event) => setAnnouncementForm({ ...announcementForm, title: event.target.value })} /></label><label>MESSAGE<textarea value={announcementForm.message} onChange={(event) => setAnnouncementForm({ ...announcementForm, message: event.target.value })} /></label><label>CLUB<select value={announcementForm.club} onChange={(event) => setAnnouncementForm({ ...announcementForm, club: event.target.value as Club })}>{clubOptions.map((club) => <option key={club}>{club}</option>)}</select></label><label className="toggle-filter"><input type="checkbox" checked={announcementForm.pinned} onChange={(event) => setAnnouncementForm({ ...announcementForm, pinned: event.target.checked })} /> PIN THIS ANNOUNCEMENT</label><button className="solid-action" type="submit">{editingAnnouncement ? "SAVE ANNOUNCEMENT" : "PUBLISH ANNOUNCEMENT"} <ArrowUpRight size={16} /></button></form></section><section className="admin-records"><PanelHeading eyebrow="EVENT RECORDS" title="Live event management" />{events.map((event) => <article key={event.id} className="admin-record"><div><p>{event.club} · {formatDateTime(event.eventDate)}</p><h3>{event.title}</h3><span>{event.venue} · {event.status}</span></div><div><button onClick={() => editEvent(event)}>EDIT</button><button onClick={() => void openRegistrations(event)}>REGISTRATIONS</button><button className="danger-action" onClick={() => firestoreDb && deleteDoc(doc(firestoreDb, "events", event.id))}>DELETE</button></div></article>)}{!events.length && <Empty copy="Create the first live event from the publisher above." />}</section><section className="admin-records"><PanelHeading eyebrow="ANNOUNCEMENT RECORDS" title="Published updates" />{announcements.map((notice) => <article key={notice.id} className="admin-record"><div><p>{notice.club} · {notice.pinned ? "PINNED" : "STANDARD"}</p><h3>{notice.title}</h3><span>{notice.message}</span></div><div><button onClick={() => { setEditingAnnouncement(notice); setAnnouncementForm({ title: notice.title, message: notice.message, club: notice.club, pinned: notice.pinned }); }}>EDIT</button><button className="danger-action" onClick={() => firestoreDb && deleteDoc(doc(firestoreDb, "announcements", notice.id))}>DELETE</button></div></article>)}{!announcements.length && <Empty copy="Publish the first official update from the channel form." />}</section>{registrationEvent && <div className="analytics-overlay" onMouseDown={() => setRegistrationEvent(null)}><section className="analytics-sheet registration-sheet" role="dialog" aria-modal="true" onMouseDown={(event) => event.stopPropagation()}><header className="analytics-header"><div><p>EVENT REGISTRATIONS</p><h2>{registrationEvent.title}</h2><span>{registrations.length} STUDENT{registrations.length === 1 ? "" : "S"} REGISTERED</span></div><button className="analytics-close" onClick={() => setRegistrationEvent(null)}><X size={18} /></button></header><div className="registration-table">{registrations.map((item) => <div key={item.id}><strong>{item.name}</strong><span>{item.email} · {item.rollNo} · {item.batch}/{item.group}</span></div>)}{!registrations.length && <Empty copy="No student has registered yet." />}</div><footer className="analytics-actions"><button className="analytics-follow-action" onClick={exportRegistrations}>EXPORT CSV <Download size={15} /></button></footer></section></div>}</>;
}

function AdminEventFields({ form, onChange }: { form: EventForm; onChange: (form: EventForm) => void }) { const set = <K extends keyof EventForm>(key: K, value: EventForm[K]) => onChange({ ...form, [key]: value }); return <div className="admin-fields"><label>TITLE<input value={form.title} onChange={(event) => set("title", event.target.value)} /></label><label>DESCRIPTION<textarea value={form.description} onChange={(event) => set("description", event.target.value)} /></label><label>CLUB<select value={form.club} onChange={(event) => set("club", event.target.value as Club)}>{clubOptions.map((club) => <option key={club}>{club}</option>)}</select></label><label>VENUE<input value={form.venue} onChange={(event) => set("venue", event.target.value)} /></label><label>EVENT DATE<input type="datetime-local" value={form.eventDate} onChange={(event) => set("eventDate", event.target.value)} /></label><label>REGISTRATION DEADLINE<input type="datetime-local" value={form.registrationDeadline} onChange={(event) => set("registrationDeadline", event.target.value)} /></label><label>ORGANIZER NAME<input value={form.organizerName} onChange={(event) => set("organizerName", event.target.value)} /></label><label>BANNER IMAGE URL<input value={form.bannerImage} onChange={(event) => set("bannerImage", event.target.value)} /></label><label>STATUS<select value={form.status} onChange={(event) => set("status", event.target.value as EventForm["status"])}><option value="upcoming">UPCOMING</option><option value="completed">COMPLETED</option></select></label><label>OPTIONAL ANNOUNCEMENT<textarea value={form.announcementMessage} onChange={(event) => set("announcementMessage", event.target.value)} /></label></div> }

function Onboarding({ user, onSubmit }: { user: User; onSubmit: (form: Omit<UserProfile, "email" | "role">) => Promise<void> }) { const [form, setForm] = useState({ name: user.displayName ?? "", rollNo: "", batch: "", group: "A", phone: "" }); const [saving, setSaving] = useState(false); return <main className="auth-stage"><section className="auth-panel onboarding-panel"><div className="auth-brand"><span className="auth-mark"><img src="/manus-storage/scaler-school-of-technology-shield_a3b0b9dd.jpg" alt="Scaler School of Technology" /></span><span>FIRST ACCESS / SCALER</span></div><h1>Complete your SST profile.</h1><p>Your official details are saved once and automatically attached to every event registration.</p><form onSubmit={async (event) => { event.preventDefault(); setSaving(true); try { await onSubmit(form); } finally { setSaving(false); } }} className="onboarding-form"><label>FULL NAME<input required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></label><label>SST EMAIL<input readOnly value={user.email ?? ""} /></label><label>ROLL NUMBER<input required value={form.rollNo} onChange={(event) => setForm({ ...form, rollNo: event.target.value.toUpperCase() })} /></label><label>BATCH<input required placeholder="2026–30" value={form.batch} onChange={(event) => setForm({ ...form, batch: event.target.value })} /></label><label>GROUP<select value={form.group} onChange={(event) => setForm({ ...form, group: event.target.value })}><option>A</option><option>B</option></select></label><label>PHONE (OPTIONAL)<input value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} /></label><button className="solid-action" disabled={saving}>{saving ? "SAVING…" : "ENTER SST OPPORTUNITIES"} <ArrowUpRight size={16} /></button></form></section></main> }

function SignInScreen({ onSignIn, error }: { onSignIn: () => void; error: string }) { return <main className="auth-stage"><section className="auth-panel"><div className="auth-brand"><span className="auth-mark"><img src="/manus-storage/scaler-school-of-technology-shield_a3b0b9dd.jpg" alt="Scaler School of Technology" /></span><span>SCALER / OPPORTUNITIES</span></div><p className="section-label">OFFICIAL CAMPUS PLATFORM</p><h1>Every good opportunity starts with access.</h1><p>Sign in with your verified SST Google account to discover events, register in one click, and follow official campus updates.</p><button className="solid-action" onClick={onSignIn}>CONTINUE WITH GOOGLE <ArrowUpRight size={17} /></button>{error && <p className="auth-error">{error}</p>}<small>Access is limited to <strong>@sst.scaler.com</strong> accounts.</small></section></main> }
function ConfigRequired() { return <main className="auth-stage"><section className="auth-panel"><div className="auth-brand"><span className="auth-mark"><img src="/manus-storage/scaler-school-of-technology-shield_a3b0b9dd.jpg" alt="Scaler School of Technology" /></span><span>CONFIGURATION REQUIRED</span></div><h1>Firebase has not been connected yet.</h1><p>Add the managed Firebase web variables listed in <code>.env.local.example</code>, enable Google Authentication, and deploy <code>firestore.rules</code> before students access the platform.</p></section></main> }
function LoadingScreen() { return <main className="auth-stage"><section className="auth-panel loading-panel"><Sparkles size={24} /><p>VERIFYING SST ACCESS…</p></section></main> }
function PageIntro({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) { return <header className="page-intro"><p>{eyebrow}</p><h1>{title}</h1><span>{description}</span></header>; }
function PanelHeading({ eyebrow, title, action, onAction }: { eyebrow: string; title: string; action?: string; onAction?: () => void }) { return <header className="panel-heading"><div><p>{eyebrow}</p><h2>{title}</h2></div>{action && <button onClick={onAction}>{action} <ArrowUpRight size={14} /></button>}</header>; }
function EventLine({ event }: { event: OpportunityEvent }) { return <article className="live-event-line"><span>{formatDate(event.eventDate)}</span><strong>{event.title}</strong><i>{event.club}</i></article>; }
function Empty({ copy, action, onAction }: { copy: string; action?: string; onAction?: () => void }) { return <div className="empty-state"><p>{copy}</p>{action && <button onClick={onAction}>{action} <ArrowUpRight size={14} /></button>}</div>; }
function AdminMetric({ label, value }: { label: string; value: number }) { return <article><span>{label}</span><strong>{value}</strong></article>; }
function timestampValue(value?: Timestamp) { return value?.toMillis?.() ?? 0; }
function formatDate(value?: Timestamp) { return value ? value.toDate().toLocaleDateString(undefined, { day: "2-digit", month: "short", year: "numeric" }).toUpperCase() : "PENDING"; }
function formatDateTime(value?: Timestamp) { return value ? value.toDate().toLocaleString(undefined, { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }).toUpperCase() : "PENDING"; }
function inputDate(value?: Timestamp) { return value ? value.toDate().toISOString().slice(0, 16) : ""; }
