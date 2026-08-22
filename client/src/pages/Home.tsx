/* Quiet-Confidence Editorial: asymmetrical modular dashboard, graphite rules, and restrained sage signals. */
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  Bell,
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
import { useMemo, useState } from "react";
import { toast } from "sonner";

type View = "overview" | "events" | "updates" | "network" | "journey" | "profile";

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

const people = [
  { name: "Aarav Mehta", initials: "AM", role: "SWE INTERN", company: "GOOGLE", batch: "2025" },
  { name: "Ira Nair", initials: "IN", role: "PRODUCT ENGINEER", company: "RAZORPAY", batch: "2024" },
  { name: "Rohan Iyer", initials: "RI", role: "FOUNDER", company: "STEALTH AI", batch: "2023" },
  { name: "Maya Rao", initials: "MR", role: "BACKEND ENGINEER", company: "MICROSOFT", batch: "2025" },
  { name: "Ishita Paul", initials: "IP", role: "DESIGN TECHNOLOGIST", company: "SWIGGY", batch: "2024" },
  { name: "Kabir Sen", initials: "KS", role: "SRE", company: "AMAZON", batch: "2023" },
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
          <button onClick={() => toast("The shortcut directory is being prepared.")}>OPEN SHORTCUTS <Command size={14} /></button>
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
          <div className="feature-event-info"><span>AI CLUB / HACKATHON</span><h2>Gradient<br />Rush</h2><p>BUILD SOMETHING IMPOSSIBLE IN 12 HOURS.</p><button onClick={() => toast("Gradient Rush brief opened.")}>OPEN BRIEF <ArrowUpRight size={16} /></button></div>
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
  const filters = ["ALL", "HACKATHON", "WORKSHOP", "TALK", "COMPETITIVE PROGRAMMING"];
  const matchingEvents = useMemo(() => filter === "ALL" ? events : events.filter((event) => event.category.toUpperCase() === filter), [filter]);
  return <>
    <PageIntro {...pageCopy.events} />
    <div className="filter-bar" aria-label="Event categories">{filters.map((item) => <button key={item} className={filter === item ? "is-selected" : ""} onClick={() => setFilter(item)}>{item}</button>)}</div>
    <section className="event-list">{matchingEvents.map((event, index) => <motion.article className={`event-row ${event.featured ? "has-featured" : ""}`} key={event.title} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.05, duration: 0.2 }}><div className="event-row-number">0{index + 1}</div><div className={`event-row-art ${event.featured ? "has-art" : ""}`}><span>{event.group}</span></div><div className="event-row-main"><p>{event.category}</p><h2>{event.title}</h2><span>{event.summary}</span></div><dl><div><dt>WHEN</dt><dd>{event.date}</dd></div><div><dt>WHERE</dt><dd>{event.venue}</dd></div><div><dt>ROOM</dt><dd>{event.people} PEOPLE</dd></div></dl><button className="row-cta" onClick={() => toast(`${event.title} registration opens in the live portal.`)}>REGISTER <ArrowUpRight size={16} /></button></motion.article>)}</section>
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
  const matches = people.filter((person) => `${person.name} ${person.role} ${person.company}`.toLowerCase().includes(query.toLowerCase()));
  return <>
    <section className="network-hero"><div><PageIntro {...pageCopy.network} compact /><label className="search-field"><Search size={19} /><input aria-label="Search the network" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="SEARCH PEOPLE, TEAMS OR COMPANIES" /></label><div className="network-numbers"><span><b>184</b> ACTIVE BUILDERS</span><span><b>42</b> COMPANIES</span><span><b>17</b> CITIES</span></div></div><div className="network-art" role="img" aria-label="Abstract network structure" /></section>
    <section className="people-grid">{matches.map((person, index) => <motion.article className="person-card" key={person.name} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.04, duration: 0.2 }}><div className="initials">{person.initials}</div><p>{person.role} / {person.company}</p><h2>{person.name}</h2><span>BATCH {person.batch}</span><button onClick={() => toast(`Opening ${person.name}’s public profile.`)}>VIEW PROFILE <ExternalLink size={14} /></button></motion.article>)}</section>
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
  return <>
    <PageIntro {...pageCopy.profile} />
    <section className="profile-layout"><article className="profile-card"><div className="profile-monogram">RS</div><p>COMPUTER SCIENCE · BATCH 2024</p><h2>Raghav Sharma</h2><span>SST24CS142</span><button onClick={() => toast("Profile editor is being prepared.")}>EDIT PROFILE <ChevronRight size={15} /></button></article><div className="profile-details"><article><span>GROUP</span><strong>A7</strong><p>YOUR CURRENT COHORT</p></article><article><span>PARTICIPATION</span><strong>78%</strong><p>ABOVE CAMPUS AVERAGE</p></article><article><span>LAST CHECK-IN</span><strong>04 AUG</strong><p>AI PRODUCT SPRINT</p></article><article className="profile-note"><Sparkles size={20} /><div><span>NEXT UNLOCK</span><strong>Builder’s circle</strong><p>Attend two more live rooms to enter the September cohort.</p></div></article></div></section>
  </>;
}

function PageIntro({ eyebrow, title, description, compact = false }: { eyebrow: string; title: string; description: string; compact?: boolean }) {
  return <header className={`page-intro ${compact ? "is-compact" : ""}`}><p>{eyebrow}</p><h1>{title}</h1><span>{description}</span></header>;
}
