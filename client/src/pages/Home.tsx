/* Quiet-Confidence Editorial: asymmetrical modular dashboard, graphite rules, and restrained sage signals. */
import { AnimatePresence, motion } from "framer-motion";
import {
  Activity,
  ArrowUpRight,
  Bell,
  CalendarCheck2,
  CalendarDays,
  Check,
  ChevronRight,
  Command,
  Compass,
  ExternalLink,
  LayoutDashboard,
  Menu,
  Network,
  Plus,
  Search,
  Sparkles,
  UserRound,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

type View = "overview" | "events" | "updates" | "network" | "journey" | "profile";

type NetworkPerson = {
  name: string;
  initials: string;
  role: string;
  company: string;
  batch: string;
  analytics: {
    participation: number;
    events: number;
    connections: number;
    sessions: number;
    momentum: number[];
    specialty: string;
    activity: string;
    rank: string;
  };
};

const navItems: { id: View; label: string; icon: React.ReactNode }[] = [
  { id: "overview", label: "Overview", icon: <LayoutDashboard size={18} /> },
  { id: "events", label: "Events", icon: <CalendarDays size={18} /> },
  { id: "updates", label: "Updates", icon: <Bell size={18} /> },
  { id: "network", label: "Network", icon: <Network size={18} /> },
  { id: "journey", label: "My journey", icon: <Compass size={18} /> },
  { id: "profile", label: "Profile", icon: <UserRound size={18} /> },
];

const pageCopy: Record<View, { eyebrow: string; title: string; description: string }> = {
  overview: { eyebrow: "Monday · 05 August", title: "Make this week count.", description: "A precise view of the rooms, teams and conversations worth showing up for." },
  events: { eyebrow: "Event board", title: "Where your week opens up.", description: "Focused rooms for building, competing, learning and meeting people who move you forward." },
  updates: { eyebrow: "Official channel", title: "The things you should know.", description: "Important campus information, without the group-chat overflow." },
  network: { eyebrow: "Scaler network", title: "Closer than a cold email.", description: "Find engineers, founders and builders across the Scaler ecosystem." },
  journey: { eyebrow: "Personal index", title: "Your momentum, recorded.", description: "Every room you committed to and every milestone you unlocked." },
  profile: { eyebrow: "Student record", title: "Raghav Sharma.", description: "Your current participation record at SST." },
};

const events = [
  { title: "Gradient Rush", category: "Hackathon", group: "AI Club", date: "TODAY · 21:00", venue: "2ND FLOOR", people: "148", summary: "Build something impossible in twelve hours.", featured: true },
  { title: "Founder Signal", category: "Talk", group: "E-Cell", date: "TOMORROW · 18:30", venue: "MAIN ATRIUM", people: "212", summary: "A candid evening with people turning code into companies.", featured: false },
  { title: "Systems Under Pressure", category: "Competitive programming", group: "CP Guild", date: "FRI · 20:00", venue: "LAB 04", people: "89", summary: "Elegant constraints, brutal edge cases, one fast room.", featured: false },
  { title: "Ship With Agents", category: "Workshop", group: "Product Studio", date: "SAT · 11:00", venue: "INNOVATION BAY", people: "176", summary: "Design, prompt and deploy your first agentic workflow.", featured: false },
];

const updates = [
  ["VENUE CHANGED", "Gradient Rush moves to the 2nd Floor project studio for better mentor access.", "12 MIN AGO", true],
  ["DEADLINE EXTENDED", "Founder Signal registrations now close tomorrow at 08:00.", "1 HR AGO", true],
  ["RESULTS PUBLISHED", "The AI Product Sprint leaderboard is live for all participating teams.", "YESTERDAY", false],
  ["MENTORSHIP SCHEDULE", "This week pairs product, systems and startup mentors across three evenings.", "MONDAY", false],
] as const;

const people: NetworkPerson[] = [
  { name: "Aarav Mehta", initials: "AM", role: "SWE INTERN", company: "GOOGLE", batch: "2025", analytics: { participation: 94, events: 18, connections: 254, sessions: 12, momentum: [42, 56, 49, 76, 80, 92], specialty: "Distributed systems", activity: "Most active in hackathons", rank: "TOP 8%" } },
  { name: "Ira Nair", initials: "IN", role: "PRODUCT ENGINEER", company: "RAZORPAY", batch: "2024", analytics: { participation: 88, events: 22, connections: 198, sessions: 16, momentum: [51, 67, 58, 73, 86, 85], specialty: "Product discovery", activity: "Leads founder sessions", rank: "TOP 12%" } },
  { name: "Rohan Iyer", initials: "RI", role: "FOUNDER", company: "STEALTH AI", batch: "2023", analytics: { participation: 82, events: 14, connections: 317, sessions: 9, momentum: [38, 43, 61, 69, 74, 81], specialty: "Company building", activity: "Highest mentor response rate", rank: "TOP 15%" } },
  { name: "Maya Rao", initials: "MR", role: "BACKEND ENGINEER", company: "MICROSOFT", batch: "2025", analytics: { participation: 91, events: 19, connections: 226, sessions: 14, momentum: [48, 52, 70, 76, 84, 90], specialty: "Platform engineering", activity: "Most consistent weekly streak", rank: "TOP 9%" } },
  { name: "Ishita Paul", initials: "IP", role: "DESIGN TECHNOLOGIST", company: "SWIGGY", batch: "2024", analytics: { participation: 86, events: 17, connections: 241, sessions: 11, momentum: [44, 63, 67, 60, 79, 86], specialty: "Design systems", activity: "Most cross-club collaborations", rank: "TOP 14%" } },
  { name: "Kabir Sen", initials: "KS", role: "SRE", company: "AMAZON", batch: "2023", analytics: { participation: 79, events: 15, connections: 189, sessions: 10, momentum: [36, 45, 56, 64, 59, 78], specialty: "Reliability engineering", activity: "Most systems sessions attended", rank: "TOP 19%" } },
];

const journey = [
  ["ACTIVE", "Gradient Rush", "Your team is confirmed for tonight.", "01"],
  ["NEXT", "Founder Signal", "Calendar locked for tomorrow evening.", "02"],
  ["COMPLETE", "AI Product Sprint", "Certificate unlocked after final demo.", "03"],
  ["COMPLETE", "Systems Jam", "Solved eight of ten reliability challenges.", "04"],
] as const;

const rise = { initial: { opacity: 0, y: 14 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: -8 }, transition: { duration: 0.24 } };

export default function Home() {
  const [view, setView] = useState<View>("overview");
  const [mobileOpen, setMobileOpen] = useState(false);

  const changeView = (next: View) => {
    setView(next);
    setMobileOpen(false);
  };

  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target?.tagName === "INPUT" || target?.tagName === "TEXTAREA") return;
      const shortcuts: Record<string, View> = { o: "overview", e: "events", u: "updates", n: "network", j: "journey", p: "profile" };
      const next = shortcuts[event.key.toLowerCase()];
      if (next) {
        event.preventDefault();
        changeView(next);
      }
    };
    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, []);

  return (
    <div className="dashboard-shell">
      <Sidebar active={view} onChange={changeView} mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />
      <div className="main-area">
        <header className="topline">
          <button className="mobile-menu" aria-label="Open navigation" onClick={() => setMobileOpen(true)}><Menu size={20} /></button>
          <div className="breadcrumb"><span>SST / OPPORTUNITIES</span><i /> <span>{pageCopy[view].eyebrow}</span></div>
          <div className="top-actions">
            <button aria-label="Open notifications" className="quiet-icon" onClick={() => toast("No new alerts — you’re up to date.")}><Bell size={18} /><b /></button>
            <button className="profile-chip" onClick={() => changeView("profile")}><span>RS</span><strong>RAGHAV</strong></button>
          </div>
        </header>

        <AnimatePresence mode="wait">
          <motion.main key={view} className="page-canvas" {...rise}>
            {view === "overview" && <Overview onNavigate={changeView} />}
            {view === "events" && <EventsPage />}
            {view === "updates" && <UpdatesPage />}
            {view === "network" && <NetworkPage />}
            {view === "journey" && <JourneyPage />}
            {view === "profile" && <ProfilePage />}
          </motion.main>
        </AnimatePresence>
      </div>
    </div>
  );
}

function Sidebar({ active, onChange, mobileOpen, onClose }: { active: View; onChange: (value: View) => void; mobileOpen: boolean; onClose: () => void }) {
  return (
    <>
      <button className={`mobile-scrim ${mobileOpen ? "is-visible" : ""}`} onClick={onClose} aria-label="Close navigation" />
      <aside className={`sidebar ${mobileOpen ? "is-mobile-open" : ""}`}>
        <div className="brand-lockup">
          <img src="/manus-storage/sst-orbit-mark_bf8964ea.png" alt="SST Opportunities" />
          <div><strong>SST</strong><span>OPPORTUNITIES</span></div>
          <button className="mobile-close" aria-label="Close navigation" onClick={onClose}><X size={18} /></button>
        </div>
        <nav aria-label="Primary navigation">
          {navItems.map((item, index) => (
            <button key={item.id} className={`side-link ${active === item.id ? "is-active" : ""}`} onClick={() => onChange(item.id)}>
              <span className="side-index">0{index + 1}</span>{item.icon}<span>{item.label}</span><ChevronRight size={15} className="side-chevron" />
            </button>
          ))}
        </nav>
        <div className="sidebar-footer">
          <p>YOUR CURRENT STREAK</p>
          <strong>06 <span>WEEKS</span></strong>
          <div className="streak-line"><i /><i /><i /><i /><i /><i /><i /></div>
          <button onClick={() => toast("Keyboard shortcuts: O Overview · E Events · U Updates · N Network · J Journey · P Profile")}>OPEN SHORTCUTS <Command size={14} /></button>
        </div>
      </aside>
    </>
  );
}

function Overview({ onNavigate }: { onNavigate: (view: View) => void }) {
  return (
    <>
      <section className="hero-panel">
        <div className="hero-copy">
          <p className="section-label">{pageCopy.overview.eyebrow}</p>
          <h1>{pageCopy.overview.title}</h1>
          <p className="hero-description">{pageCopy.overview.description}</p>
          <div className="hero-actions">
            <button className="solid-action" onClick={() => onNavigate("events")}>EXPLORE EVENTS <ArrowUpRight size={17} /></button>
            <button className="text-action" onClick={() => onNavigate("updates")}>SEE THE LATEST <ChevronRight size={17} /></button>
          </div>
        </div>
        <div className="hero-art" role="img" aria-label="Abstract campus opportunity network sculpture" />
        <div className="hero-index"><span>OPPORTUNITY INDEX</span><strong>07.4</strong><i>+1.2 THIS WEEK</i></div>
      </section>

      <section className="overview-grid">
        <article className="panel contribution-panel">
          <PanelHeading eyebrow="CONTRIBUTION HISTORY" title="6 moments of momentum" action="FULL REPORT" onAction={() => onNavigate("journey")} />
          <div className="bar-chart" aria-label="Contribution history for the past six months">
            {[52, 76, 61, 90, 49, 96].map((height, index) => <div key={height} className="bar-column"><i style={{ height: `${height}%` }} /><span>{["MAR", "APR", "MAY", "JUN", "JUL", "AUG"][index]}</span></div>)}
          </div>
          <div className="mini-summary-row">
            <div><span>UPCOMING</span><strong>GRADIENT<br />RUSH</strong><small>TONIGHT · 21:00</small></div>
            <div><span>FOCUS</span><strong>BUILD<br />IN PUBLIC</strong><small>WEEK 06</small></div>
          </div>
        </article>

        <article className="panel pulse-panel">
          <PanelHeading eyebrow="CAMPUS PULSE" title="A clear week ahead" />
          <div className="pulse-number"><strong>12</strong><span>LIVE<br />EVENTS</span></div>
          <div className="pulse-list">
            <p><span>03</span> DEADLINES THIS WEEK</p>
            <p><span>184</span> BUILDERS IN THE NETWORK</p>
            <p><span>07</span> NEW OPPORTUNITIES TODAY</p>
          </div>
          <button className="square-action" onClick={() => onNavigate("events")}>OPEN BOARD <ArrowUpRight size={16} /></button>
        </article>

        <article className="feature-event">
          <div className="event-art" role="img" aria-label="Abstract event artwork" />
          <div className="feature-event-info"><span>AI CLUB / HACKATHON</span><h2>Gradient<br />Rush</h2><p>BUILD SOMETHING IMPOSSIBLE IN 12 HOURS.</p><button onClick={() => onNavigate("events")}>OPEN BRIEF <ArrowUpRight size={16} /></button></div>
        </article>

        <article className="panel update-panel">
          <PanelHeading eyebrow="OFFICIAL UPDATES" title="The signals that matter" action="VIEW ALL" onAction={() => onNavigate("updates")} />
          <div className="compact-updates">
            {updates.slice(0, 3).map(([title, copy, time, unread]) => <button key={title} onClick={() => onNavigate("updates")}><i className={unread ? "is-new" : ""} /><div><strong>{title}</strong><span>{copy}</span></div><em>{time}</em></button>)}
          </div>
        </article>
      </section>
    </>
  );
}

function PanelHeading({ eyebrow, title, action, onAction }: { eyebrow: string; title: string; action?: string; onAction?: () => void }) {
  return <header className="panel-heading"><div><p>{eyebrow}</p><h2>{title}</h2></div>{action && <button onClick={onAction}>{action} <ArrowUpRight size={14} /></button>}</header>;
}

function EventsPage() {
  const [filter, setFilter] = useState("ALL");
  const [registered, setRegistered] = useState<string[]>([]);
  const filters = ["ALL", "HACKATHON", "WORKSHOP", "TALK", "COMPETITIVE PROGRAMMING"];
  const matchingEvents = useMemo(() => filter === "ALL" ? events : events.filter((event) => event.category.toUpperCase() === filter), [filter]);
  const toggleRegistration = (title: string) => {
    const exists = registered.includes(title);
    setRegistered((current) => exists ? current.filter((item) => item !== title) : [...current, title]);
    toast(exists ? `Registration cancelled for ${title}.` : `You’re registered for ${title}.`);
  };
  return <>
    <PageIntro {...pageCopy.events} />
    <div className="filter-bar" aria-label="Event categories">{filters.map((item) => <button key={item} className={filter === item ? "is-selected" : ""} onClick={() => setFilter(item)}>{item}</button>)}</div>
    <section className="event-list">{matchingEvents.map((event, index) => {
      const isRegistered = registered.includes(event.title);
      return <motion.article className={`event-row ${event.featured ? "has-featured" : ""}`} key={event.title} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.05, duration: 0.2 }}><div className="event-row-number">0{index + 1}</div><div className={`event-row-art ${event.featured ? "has-art" : ""}`}><span>{event.group}</span></div><div className="event-row-main"><p>{event.category}</p><h2>{event.title}</h2><span>{event.summary}</span></div><dl><div><dt>WHEN</dt><dd>{event.date}</dd></div><div><dt>WHERE</dt><dd>{event.venue}</dd></div><div><dt>ROOM</dt><dd>{event.people} PEOPLE</dd></div></dl><button className={`row-cta ${isRegistered ? "is-registered" : ""}`} onClick={() => toggleRegistration(event.title)}>{isRegistered ? <>REGISTERED <Check size={16} /></> : <>REGISTER <ArrowUpRight size={16} /></>}</button></motion.article>;
    })}</section>
  </>;
}

function UpdatesPage() {
  return <>
    <PageIntro {...pageCopy.updates} />
    <section className="updates-board">{updates.map(([title, copy, time, unread], index) => <motion.article key={title} className={`update-row ${unread ? "is-unread" : ""}`} initial={{ opacity: 0, x: -14 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: index * 0.06, duration: 0.22 }}><div className="update-sequence">{String(index + 1).padStart(2, "0")}</div><div className="update-copy"><p>{time} {unread && <b>NEW</b>}</p><h2>{title}</h2><span>{copy}</span></div><button onClick={() => toast("The complete update has been opened.")} aria-label={`Open ${title}`}><ArrowUpRight size={19} /></button></motion.article>)}</section>
  </>;
}

function NetworkPage() {
  const [query, setQuery] = useState("");
  const [selectedPerson, setSelectedPerson] = useState<NetworkPerson | null>(null);
  const [followedProfiles, setFollowedProfiles] = useState<string[]>([]);
  const matches = people.filter((person) => `${person.name} ${person.role} ${person.company}`.toLowerCase().includes(query.toLowerCase()));
  const toggleFollow = (name: string) => setFollowedProfiles((current) => current.includes(name) ? current.filter((item) => item !== name) : [...current, name]);
  return <>
    <section className="network-hero"><div><PageIntro {...pageCopy.network} compact /><label className="search-field"><Search size={19} /><input aria-label="Search the network" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="SEARCH PEOPLE, TEAMS OR COMPANIES" /></label><div className="network-numbers"><span><b>184</b> ACTIVE BUILDERS</span><span><b>42</b> COMPANIES</span><span><b>17</b> CITIES</span></div></div><div className="network-art" role="img" aria-label="Abstract network structure" /></section>
    <section className="people-grid">{matches.map((person, index) => <motion.article className="person-card" key={person.name} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.04, duration: 0.2 }}><div className="initials">{person.initials}</div><p>{person.role} / {person.company}</p><h2>{person.name}</h2><span>BATCH {person.batch}</span><button onClick={() => setSelectedPerson(person)}>VIEW ANALYTICS <ExternalLink size={14} /></button></motion.article>)}</section>
    <ProfileAnalytics person={selectedPerson} onClose={() => setSelectedPerson(null)} isFollowing={Boolean(selectedPerson && followedProfiles.includes(selectedPerson.name))} onToggleFollow={() => selectedPerson && toggleFollow(selectedPerson.name)} />
  </>;
}

function JourneyPage() {
  return <>
    <PageIntro {...pageCopy.journey} />
    <section className="journey-summary"><div><span>EVENTS ATTENDED</span><strong>31</strong><i>THIS YEAR</i></div><div><span>BUILDER SCORE</span><strong>07.4</strong><i>+1.2 THIS MONTH</i></div><div><span>CERTIFICATES</span><strong>06</strong><i>UNLOCKED</i></div></section>
    <section className="journey-list">{journey.map(([status, title, copy, number], index) => <motion.article key={title} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.06, duration: 0.2 }}><span className="journey-number">{number}</span><div><p>{status}</p><h2>{title}</h2><span>{copy}</span></div><button onClick={() => toast(`${title} record opened.`)}>OPEN <ArrowUpRight size={16} /></button></motion.article>)}</section>
  </>;
}

function ProfilePage() {
  const [editing, setEditing] = useState(false);
  const [profile, setProfile] = useState({ name: "Raghav Sharma", cohort: "A7" });
  const [draft, setDraft] = useState(profile);
  const saveProfile = () => {
    setProfile(draft);
    setEditing(false);
    toast("Profile details saved.");
  };
  return <>
    <PageIntro eyebrow={pageCopy.profile.eyebrow} title={`${profile.name}.`} description={pageCopy.profile.description} />
    <section className="profile-layout"><article className="profile-card"><div className="profile-monogram">RS</div><p>COMPUTER SCIENCE · BATCH 2024</p><h2>{profile.name}</h2><span>SST24CS142</span><button onClick={() => editing ? saveProfile() : setEditing(true)}>{editing ? <>SAVE PROFILE <Check size={15} /></> : <>EDIT PROFILE <ChevronRight size={15} /></>}</button>{editing && <div className="profile-editor"><label>PREFERRED NAME<input value={draft.name} onChange={(event) => setDraft((current) => ({ ...current, name: event.target.value }))} /></label><label>GROUP<input value={draft.cohort} onChange={(event) => setDraft((current) => ({ ...current, cohort: event.target.value.toUpperCase() }))} /></label><button type="button" onClick={() => { setDraft(profile); setEditing(false); }}>CANCEL</button></div>}</article><div className="profile-details"><article><span>GROUP</span><strong>{profile.cohort}</strong><p>YOUR CURRENT COHORT</p></article><article><span>PARTICIPATION</span><strong>78%</strong><p>ABOVE CAMPUS AVERAGE</p></article><article><span>LAST CHECK-IN</span><strong>04 AUG</strong><p>AI PRODUCT SPRINT</p></article><article className="profile-note"><Sparkles size={20} /><div><span>NEXT UNLOCK</span><strong>Builder’s circle</strong><p>Attend two more live rooms to enter the September cohort.</p></div></article></div></section>
  </>;
}

function ProfileAnalytics({ person, onClose, isFollowing, onToggleFollow }: { person: NetworkPerson | null; onClose: () => void; isFollowing: boolean; onToggleFollow: () => void }) {
  useEffect(() => {
    if (!person) return;
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [person, onClose]);

  if (!person) return null;
  const copyProfileLink = () => {
    void navigator.clipboard?.writeText(`${window.location.origin}/network/${person.name.toLowerCase().replaceAll(" ", "-")}`);
    toast(`${person.name}’s profile link copied.`);
  };

  return (
    <div className="analytics-overlay" role="presentation" onMouseDown={onClose}>
      <motion.section className="analytics-sheet" role="dialog" aria-modal="true" aria-labelledby="analytics-title" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 18 }} transition={{ duration: 0.22 }} onMouseDown={(event) => event.stopPropagation()}>
        <header className="analytics-header"><div><p>NETWORK PROFILE / ANALYTICS</p><h2 id="analytics-title">{person.name}</h2><span>{person.role} · {person.company} · BATCH {person.batch}</span></div><button className="analytics-close" onClick={onClose} aria-label="Close profile analytics"><X size={19} /></button></header>
        <div className="analytics-summary"><div className="analytics-monogram">{person.initials}</div><div className="analytics-context"><span>KNOWN FOR</span><strong>{person.analytics.specialty}</strong><p>{person.analytics.activity}</p></div><div className="analytics-rank"><span>NETWORK RANK</span><strong>{person.analytics.rank}</strong><p>BY PARTICIPATION</p></div></div>
        <section className="analytics-metrics" aria-label={`${person.name} analytics`}><Metric icon={<Activity size={17} />} label="Participation" value={`${person.analytics.participation}%`} detail="LAST 90 DAYS" /><Metric icon={<CalendarCheck2 size={17} />} label="Events" value={String(person.analytics.events)} detail="ATTENDED" /><Metric icon={<Network size={17} />} label="Connections" value={String(person.analytics.connections)} detail="IN NETWORK" /><Metric icon={<Sparkles size={17} />} label="Sessions" value={String(person.analytics.sessions)} detail="LED / MENTORED" /></section>
        <section className="momentum-panel"><div className="analytics-section-heading"><div><p>PARTICIPATION MOMENTUM</p><h3>Six-month activity signal</h3></div><span>MAR — AUG</span></div><div className="momentum-chart">{person.analytics.momentum.map((value, index) => <div key={`${person.name}-${value}-${index}`}><i style={{ height: `${value}%` }} /><span>{["MAR", "APR", "MAY", "JUN", "JUL", "AUG"][index]}</span></div>)}</div></section>
        <footer className="analytics-actions"><button className="analytics-quiet-action" onClick={copyProfileLink}>COPY PROFILE LINK <ExternalLink size={15} /></button><button className={`analytics-follow-action ${isFollowing ? "is-following" : ""}`} onClick={onToggleFollow}>{isFollowing ? <>FOLLOWING <Check size={15} /></> : <>FOLLOW PROFILE <Plus size={15} /></>}</button></footer>
      </motion.section>
    </div>
  );
}

function Metric({ icon, label, value, detail }: { icon: React.ReactNode; label: string; value: string; detail: string }) {
  return <article className="analytics-metric"><span className="metric-icon">{icon}</span><p>{label}</p><strong>{value}</strong><i>{detail}</i></article>;
}

function PageIntro({ eyebrow, title, description, compact = false }: { eyebrow: string; title: string; description: string; compact?: boolean }) {
  return <header className={`page-intro ${compact ? "is-compact" : ""}`}><p>{eyebrow}</p><h1>{title}</h1><span>{description}</span></header>;
}
