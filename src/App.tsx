import { ChangeEvent, KeyboardEvent, useEffect, useMemo, useState } from 'react';
import {
  Activity,
  ArrowUpRight,
  Bell,
  BellRing,
  BriefcaseBusiness,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  CircleAlert,
  CircleCheck,
  CircleDot,
  Crosshair,
  FilePlus2,
  FileText,
  Filter,
  HelpCircle,
  LayoutDashboard,
  LockKeyhole,
  MapPin,
  MapPinned,
  Menu,
  MessageCircle,
  MessageSquareText,
  MoreHorizontal,
  Navigation,
  PanelLeftClose,
  PanelLeft,
  Plus,
  RefreshCw,
  Search,
  Send,
  Settings2,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Tag,
  Upload,
  UserRound,
  WalletCards,
  Watch,
  X,
} from 'lucide-react';
import logoAsset from './assets/aurenix.jpeg';

type Section = 'dashboard' | 'matches' | 'reports' | 'messages';
type ReportType = 'Lost' | 'Found';
type Category = 'Electronics' | 'Wallets' | 'Bags' | 'Documents' | 'Keys' | 'Accessories';

type Report = {
  id: string;
  type: ReportType;
  title: string;
  category: Category;
  location: string;
  date: string;
  status: string;
  tone: 'gold' | 'blue' | 'green';
  icon: 'wallet' | 'phone' | 'watch' | 'bag';
};

type Match = {
  id: string;
  title: string;
  location: string;
  posted: string;
  score: number;
  reason: string;
  type: 'Found' | 'Lost';
  image: string;
};

type NotificationItem = {
  id: number;
  title: string;
  detail: string;
  time: string;
  unread: boolean;
  icon: 'match' | 'recovery' | 'security';
};

const reports: Report[] = [
  { id: 'ARX-2048', type: 'Lost', title: 'Black leather wallet', category: 'Wallets', location: 'Shoreditch, London', date: 'Today, 09:42', status: 'Matching', tone: 'gold', icon: 'wallet' },
  { id: 'ARX-1982', type: 'Found', title: 'Silver signet watch', category: 'Accessories', location: 'King’s Cross, London', date: 'Yesterday, 16:18', status: 'In review', tone: 'blue', icon: 'watch' },
  { id: 'ARX-1761', type: 'Lost', title: 'Midnight blue phone', category: 'Electronics', location: 'Canary Wharf, London', date: '12 May 2024', status: 'Active', tone: 'green', icon: 'phone' },
];

const matches: Match[] = [
  { id: 'M-001', title: 'Black leather wallet', location: 'Shoreditch High Street', posted: '14 min ago', score: 94, reason: 'Same category, matching colour and a 0.8 mile location radius.', type: 'Found', image: 'https://images.pexels.com/photos/30669626/pexels-photo-30669626.jpeg?auto=compress&cs=tinysrgb&h=650&w=940' },
  { id: 'M-002', title: 'Leather card holder', location: 'Old Street Station', posted: '2 hrs ago', score: 81, reason: 'Similar material and location. Brand detail needs verification.', type: 'Found', image: 'https://images.pexels.com/photos/5827833/pexels-photo-5827833.jpeg?auto=compress&cs=tinysrgb&h=650&w=940' },
];

const mapPins = [
  { id: 'pin-1', name: 'Black leather wallet', location: 'Shoreditch High Street', type: 'Found', left: '28%', top: '34%', accent: 'gold' },
  { id: 'pin-2', name: 'Leather card holder', location: 'Old Street Station', type: 'Found', left: '50%', top: '55%', accent: 'blue' },
  { id: 'pin-3', name: 'Silver signet watch', location: 'King’s Cross', type: 'Found', left: '68%', top: '25%', accent: 'gold' },
  { id: 'pin-4', name: 'Midnight blue phone', location: 'Canary Wharf', type: 'Lost', left: '76%', top: '74%', accent: 'red' },
];

const categories: Category[] = ['Electronics', 'Wallets', 'Bags', 'Documents', 'Keys', 'Accessories'];

function useCountUp(target: number, duration = 900) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    let frame = 0;
    const start = performance.now();
    const animate = (time: number) => {
      const progress = Math.min((time - start) / duration, 1);
      setValue(Math.floor(progress * target));
      if (progress < 1) frame = requestAnimationFrame(animate);
    };
    frame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frame);
  }, [target, duration]);

  return value;
}

function WorkspaceApp() {
  const [activeSection, setActiveSection] = useState<Section>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [activeStat, setActiveStat] = useState('reports');
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);
  const [selectedMatch, setSelectedMatch] = useState<Match | null>(null);
  const [expandedMatch, setExpandedMatch] = useState<string | null>('M-001');
  const [mapQuery, setMapQuery] = useState('');
  const [activePin, setActivePin] = useState(mapPins[0].id);
  const [unread, setUnread] = useState(3);
  const [notifications, setNotifications] = useState<NotificationItem[]>([
    { id: 1, title: 'Potential match found', detail: 'A black leather wallet is 94% similar to your lost report.', time: '14 min ago', unread: true, icon: 'match' },
    { id: 2, title: 'Recovery request updated', detail: 'Your request for the midnight blue phone is under review.', time: '2 hrs ago', unread: true, icon: 'recovery' },
    { id: 3, title: 'Account security check', detail: 'Your sign-in details were verified successfully.', time: 'Yesterday', unread: true, icon: 'security' },
  ]);
  const [toast, setToast] = useState('');
  const [loading, setLoading] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  const [reportType, setReportType] = useState<ReportType>('Lost');
  const [selectedCategory, setSelectedCategory] = useState<Category>('Wallets');
  const [location, setLocation] = useState('Shoreditch, London');
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState([
    { id: 1, from: 'AURENIX', text: 'Your recovery request is ready for review.', time: '10:32', mine: false, status: 'Delivered' },
    { id: 2, from: 'You', text: 'I can verify the initials inside the wallet.', time: '10:34', mine: true, status: 'Read' },
  ]);

  const reportsCount = useCountUp(12);
  const matchCount = useCountUp(4);
  const recoveryCount = useCountUp(2);
  const notificationCount = useCountUp(unread);

  const visiblePins = useMemo(() => {
    const query = mapQuery.trim().toLowerCase();
    if (!query) return mapPins;
    return mapPins.filter((pin) => `${pin.name} ${pin.location} ${pin.type}`.toLowerCase().includes(query));
  }, [mapQuery]);

  const selectedPin = mapPins.find((pin) => pin.id === activePin) ?? mapPins[0];

  const notify = (messageText: string) => {
    setToast(messageText);
    window.setTimeout(() => setToast(''), 2800);
  };

  const navigate = (section: Section) => {
    setActiveSection(section);
    setNotificationsOpen(false);
  };

  const handleRefresh = () => {
    setLoading(true);
    window.setTimeout(() => {
      setLoading(false);
      notify('Workspace refreshed');
    }, 850);
  };

  const handleImageUpload = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    const urls = files.map((file) => URL.createObjectURL(file));
    setImagePreviews((current) => [...current, ...urls].slice(0, 4));
  };

  const submitReport = () => {
    setFormSubmitted(true);
    window.setTimeout(() => {
      setShowReportModal(false);
      setFormSubmitted(false);
      setImagePreviews([]);
      notify(`${reportType} item report submitted for review`);
    }, 1200);
  };

  const markNotificationsRead = () => {
    setNotifications((current) => current.map((item) => ({ ...item, unread: false })));
    setUnread(0);
  };

  const sendMessage = () => {
    if (!message.trim()) return;
    setMessages((current) => [...current, { id: current.length + 1, from: 'You', text: message.trim(), time: 'Now', mine: true, status: 'Sending' }]);
    setMessage('');
    notify('Message sent securely');
  };

  const onMessageKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') sendMessage();
  };

  return (
    <div className="app-shell">
      <aside className={`sidebar ${sidebarOpen ? 'is-open' : 'is-collapsed'}`}>
        <div className="sidebar-topline" />
        <div className="brand-lockup">
          <div className="brand-mark"><img src={logoAsset} alt="AURENIX" /></div>
          {sidebarOpen && <div className="brand-copy"><span>AURENIX</span><small>Beyond innovation.</small></div>}
        </div>

        <div className="workspace-switcher">
          <div className="workspace-avatar">AM</div>
          {sidebarOpen && <div className="workspace-details"><span>Alex Morgan</span><small>Personal workspace</small></div>}
          {sidebarOpen && <ChevronDown size={15} className="muted-icon" />}
        </div>

        <nav className="primary-nav" aria-label="Primary navigation">
          <span className={`nav-label ${!sidebarOpen ? 'sr-only' : ''}`}>Workspace</span>
          <NavButton icon={<LayoutDashboard size={18} />} label="Overview" active={activeSection === 'dashboard'} collapsed={!sidebarOpen} onClick={() => navigate('dashboard')} />
          <NavButton icon={<Sparkles size={18} />} label="Potential matches" count={4} active={activeSection === 'matches'} collapsed={!sidebarOpen} onClick={() => navigate('matches')} />
          <NavButton icon={<FileText size={18} />} label="My reports" count={12} active={activeSection === 'reports'} collapsed={!sidebarOpen} onClick={() => navigate('reports')} />
          <NavButton icon={<MessageCircle size={18} />} label="Messages" count={2} active={activeSection === 'messages'} collapsed={!sidebarOpen} onClick={() => navigate('messages')} />
          <span className={`nav-label nav-label-spaced ${!sidebarOpen ? 'sr-only' : ''}`}>Account</span>
          <NavButton icon={<Settings2 size={18} />} label="Settings" collapsed={!sidebarOpen} onClick={() => notify('Settings are ready for your workspace')} />
          <NavButton icon={<HelpCircle size={18} />} label="Help centre" collapsed={!sidebarOpen} onClick={() => notify('Support is available from your workspace')} />
        </nav>

        {sidebarOpen && <div className="sidebar-trust-card"><div className="trust-icon"><ShieldCheck size={17} /></div><div><strong>Your space is private</strong><span>Reports are only shared with people you approve.</span></div></div>}
        <button className="sidebar-collapse" onClick={() => setSidebarOpen((open) => !open)} aria-label={sidebarOpen ? 'Collapse sidebar' : 'Expand sidebar'}>{sidebarOpen ? <PanelLeftClose size={18} /> : <PanelLeft size={18} />}{sidebarOpen && <span>Collapse menu</span>}</button>
      </aside>

      <main className="main-panel">
        <header className="topbar">
          <div className="mobile-brand"><button className="icon-button mobile-menu" onClick={() => setSidebarOpen((open) => !open)} aria-label="Toggle menu"><Menu size={20} /></button><span>AURENIX</span></div>
          <div className="breadcrumbs"><span>Workspace</span><ChevronRight size={14} /><strong>{activeSection === 'dashboard' ? 'Overview' : activeSection === 'matches' ? 'Potential matches' : activeSection === 'reports' ? 'My reports' : 'Messages'}</strong></div>
          <div className="topbar-actions">
            <button className="topbar-search" onClick={() => notify('Search is available across your reports')}><Search size={17} /><span>Search workspace</span><kbd>⌘ K</kbd></button>
            <div className="notification-wrap">
              <button className={`icon-button notification-button ${notificationsOpen ? 'is-active' : ''}`} onClick={() => setNotificationsOpen((open) => !open)} aria-label="Open notifications"><Bell size={19} />{unread > 0 && <span className="notification-dot">{notificationCount > 9 ? '9+' : notificationCount}</span>}</button>
              {notificationsOpen && <NotificationPanel notifications={notifications} onRead={markNotificationsRead} onClose={() => setNotificationsOpen(false)} onSelect={(item) => { setNotificationsOpen(false); notify(item.title); }} />}
            </div>
            <button className="profile-button" onClick={() => notify('Your AURENIX dashboard is ready')}><span className="profile-avatar">AM</span><span className="profile-name">Alex Morgan</span><ChevronDown size={14} /></button>
          </div>
        </header>

        <div className="page-content">
          {activeSection === 'dashboard' && <DashboardView loading={loading} activeStat={activeStat} setActiveStat={setActiveStat} reportsCount={reportsCount} matchCount={matchCount} recoveryCount={recoveryCount} notificationCount={notificationCount} selectedReport={selectedReport} setSelectedReport={setSelectedReport} visiblePins={visiblePins} selectedPin={selectedPin} activePin={activePin} setActivePin={setActivePin} mapQuery={mapQuery} setMapQuery={setMapQuery} handleRefresh={handleRefresh} navigate={navigate} notify={notify} setShowReportModal={setShowReportModal} setSelectedMatch={setSelectedMatch} />}
          {activeSection === 'matches' && <MatchesView expandedMatch={expandedMatch} setExpandedMatch={setExpandedMatch} setSelectedMatch={setSelectedMatch} notify={notify} />}
          {activeSection === 'reports' && <ReportsView setSelectedReport={setSelectedReport} setShowReportModal={setShowReportModal} notify={notify} />}
          {activeSection === 'messages' && <MessagesView messages={messages} message={message} setMessage={setMessage} onSend={sendMessage} onKeyDown={onMessageKeyDown} notify={notify} />}
        </div>
      </main>

      {showReportModal && <ReportModal reportType={reportType} setReportType={setReportType} selectedCategory={selectedCategory} setSelectedCategory={setSelectedCategory} location={location} setLocation={setLocation} imagePreviews={imagePreviews} onUpload={handleImageUpload} submitted={formSubmitted} onClose={() => setShowReportModal(false)} onSubmit={submitReport} notify={notify} />}
      {selectedMatch && <MatchDrawer match={selectedMatch} onClose={() => setSelectedMatch(null)} notify={notify} />}
      {toast && <div className="toast"><CircleCheck size={18} /><span>{toast}</span><button onClick={() => setToast('')} aria-label="Dismiss notification"><X size={15} /></button></div>}
    </div>
  );
}

function NavButton({ icon, label, count, active, collapsed, onClick }: { icon: React.ReactNode; label: string; count?: number; active?: boolean; collapsed?: boolean; onClick: () => void }) {
  return <button className={`nav-button ${active ? 'active' : ''} ${collapsed ? 'collapsed' : ''}`} onClick={onClick} title={collapsed ? label : undefined}><span className="nav-icon">{icon}</span>{!collapsed && <><span>{label}</span>{count !== undefined && <span className="nav-count">{count}</span>}</>}</button>;
}

function DashboardView({ loading, activeStat, setActiveStat, reportsCount, matchCount, recoveryCount, notificationCount, selectedReport, setSelectedReport, visiblePins, selectedPin, activePin, setActivePin, mapQuery, setMapQuery, handleRefresh, navigate, notify, setShowReportModal, setSelectedMatch }: { loading: boolean; activeStat: string; setActiveStat: (value: string) => void; reportsCount: number; matchCount: number; recoveryCount: number; notificationCount: number; selectedReport: Report | null; setSelectedReport: (report: Report | null) => void; visiblePins: typeof mapPins; selectedPin: typeof mapPins[number]; activePin: string; setActivePin: (id: string) => void; mapQuery: string; setMapQuery: (value: string) => void; handleRefresh: () => void; navigate: (section: Section) => void; notify: (message: string) => void; setShowReportModal: (value: boolean) => void; setSelectedMatch: (match: Match) => void }) {
  return <>
    <section className="welcome-row"><div><p className="eyebrow"><span className="eyebrow-line" /> Thursday, 16 May 2024</p><h1>Good morning, Alex<span className="gold-text">.</span></h1><p className="page-intro">Keep an eye on what matters. Your recovery workspace is looking healthy.</p></div><div className="header-actions"><button className="secondary-button" onClick={handleRefresh}><RefreshCw size={16} className={loading ? 'spin' : ''} /> Refresh</button><button className="primary-button" onClick={() => setShowReportModal(true)}><Plus size={17} /> New report</button></div></section>

    <section className="stat-grid" aria-label="Workspace summary">
      <StatCard icon={<FileText size={18} />} label="Active reports" value={reportsCount} suffix="" detail="3 updated this week" tone="gold" active={activeStat === 'reports'} onClick={() => { setActiveStat('reports'); navigate('reports'); }} />
      <StatCard icon={<Sparkles size={18} />} label="Potential matches" value={matchCount} suffix="" detail="2 need your review" tone="blue" active={activeStat === 'matches'} onClick={() => { setActiveStat('matches'); navigate('matches'); }} />
      <StatCard icon={<Activity size={18} />} label="In recovery" value={recoveryCount} suffix="" detail="One action needed" tone="green" active={activeStat === 'recovery'} onClick={() => { setActiveStat('recovery'); notify('Recovery timeline opened below'); }} />
      <StatCard icon={<BellRing size={18} />} label="Notifications" value={notificationCount} suffix="" detail="All activity is current" tone="red" active={activeStat === 'notifications'} onClick={() => notify('Open the bell to view all notifications')} />
    </section>

    <section className="content-grid top-content-grid">
      <div className="panel report-panel"><PanelHeading eyebrow="Your activity" title="Recent reports" action="View all" onAction={() => navigate('reports')} /><div className="report-list">{reports.map((report) => <ReportRow key={report.id} report={report} selected={selectedReport?.id === report.id} onClick={() => setSelectedReport(selectedReport?.id === report.id ? null : report)} />)}</div>{selectedReport && <div className="inline-detail"><div className="detail-icon"><InfoIcon /></div><div><strong>{selectedReport.title}</strong><span>{selectedReport.status} in {selectedReport.location}. Report ID {selectedReport.id}.</span></div><button onClick={() => notify('Report details are ready to review')}>Open details <ArrowUpRight size={14} /></button></div>}</div>
      <div className="panel recovery-panel"><PanelHeading eyebrow="Recovery journey" title="One step closer" action="Track" onAction={() => notify('Recovery tracking is open')} /><div className="recovery-summary"><div className="recovery-ring"><span>68%</span><small>progress</small></div><div><strong>Black leather wallet</strong><span>Potential match verified</span><span className="success-text"><CircleCheck size={14} /> Awaiting your review</span></div></div><div className="timeline"><TimelineItem label="Report submitted" date="14 May" done /><TimelineItem label="Potential match found" date="Today" done /><TimelineItem label="Your review" date="Next" active /><TimelineItem label="Recovery confirmed" date="—" /></div><button className="text-button" onClick={() => notify('Recovery details expanded')}>View recovery details <ArrowUpRight size={14} /></button></div>
    </section>

    <section className="content-grid bottom-content-grid"><div className="panel map-panel"><PanelHeading eyebrow="Nearby activity" title="Find reports near you" action="" onAction={() => undefined} /><div className="map-toolbar"><div className="map-search"><Search size={16} /><input value={mapQuery} onChange={(event) => setMapQuery(event.target.value)} placeholder="Search a place or report" aria-label="Search nearby reports" />{mapQuery && <button onClick={() => setMapQuery('')} aria-label="Clear map search"><X size={14} /></button>}</div><button className="map-control" onClick={() => notify('Map location permission is not configured')}><Crosshair size={16} /> Locate me</button><button className="map-control square" onClick={() => notify('Google Maps zoom controls are ready when configured')} aria-label="Map options"><SlidersHorizontal size={16} /></button></div><div className="map-surface"><div className="map-grid-lines" />{visiblePins.map((pin) => <button key={pin.id} className={`map-pin ${pin.accent} ${activePin === pin.id ? 'selected' : ''}`} style={{ left: pin.left, top: pin.top }} onClick={() => setActivePin(pin.id)} aria-label={`Open ${pin.name}`}><MapPin size={18} fill="currentColor" /></button>)}<div className="map-label map-label-one">SHOREDITCH</div><div className="map-label map-label-two">OLD STREET</div><div className="map-label map-label-three">CANARY WHARF</div><div className="map-zoom"><button onClick={() => notify('Map zoomed in')} aria-label="Zoom in">+</button><button onClick={() => notify('Map zoomed out')} aria-label="Zoom out">−</button></div>{visiblePins.length === 0 && <div className="map-empty">No nearby reports match that search.</div>}{selectedPin && <div className="map-callout"><div className={`callout-dot ${selectedPin.accent}`} /><div><strong>{selectedPin.name}</strong><span>{selectedPin.location}</span></div><button onClick={() => notify(`${selectedPin.name} selected for review`)} aria-label="View report"><ArrowUpRight size={15} /></button></div>}</div><div className="map-footer"><span><span className="legend-dot gold" /> Found reports</span><span><span className="legend-dot red" /> Lost reports</span><button onClick={() => notify('Connect a Google Maps key to enable live map search')}>Map setup <ArrowUpRight size={13} /></button></div></div><div className="panel matches-panel"><PanelHeading eyebrow="AURENIX intelligence" title="Potential matches" action="See all" onAction={() => navigate('matches')} /><div className="mini-match-list">{matches.map((match) => <MiniMatch key={match.id} match={match} onClick={() => setSelectedMatch(match)} />)}</div><div className="intelligence-note"><Sparkles size={16} /><span>Matches are ranked from report details, proximity and verification signals.</span></div></div></section>
  </>;
}

function StatCard({ icon, label, value, suffix, detail, tone, active, onClick }: { icon: React.ReactNode; label: string; value: number; suffix: string; detail: string; tone: string; active: boolean; onClick: () => void }) {
  return <button className={`stat-card ${tone} ${active ? 'active' : ''}`} onClick={onClick}><span className="stat-icon">{icon}</span><span className="stat-label">{label}</span><strong>{value}{suffix}</strong><span className="stat-detail">{detail}<ArrowUpRight size={14} /></span></button>;
}

function PanelHeading({ eyebrow, title, action, onAction }: { eyebrow: string; title: string; action: string; onAction: () => void }) {
  return <div className="panel-heading"><div><p className="eyebrow compact"><span className="eyebrow-line" /> {eyebrow}</p><h2>{title}</h2></div>{action && <button className="heading-action" onClick={onAction}>{action}<ArrowUpRight size={14} /></button>}</div>;
}

function ReportRow({ report, selected, onClick }: { report: Report; selected: boolean; onClick: () => void }) {
  return <div className={`report-row ${selected ? 'selected' : ''}`} role="button" tabIndex={0} onClick={onClick} onKeyDown={(event) => { if (event.key === 'Enter') onClick(); }}><div className={`report-thumb ${report.tone}`}>{report.icon === 'wallet' ? <WalletCards size={21} /> : report.icon === 'phone' ? <Navigation size={21} /> : report.icon === 'watch' ? <Watch size={21} /> : <BriefcaseBusiness size={21} />}</div><div className="report-info"><strong>{report.title}</strong><span>{report.type} · {report.location}</span></div><div className="report-meta"><span className={`status-chip ${report.tone}`}><CircleDot size={12} /> {report.status}</span><small>{report.date}</small></div><ChevronRight size={16} className="row-chevron" /></div>;
}

function TimelineItem({ label, date, done, active }: { label: string; date: string; done?: boolean; active?: boolean }) {
  return <div className={`timeline-item ${done ? 'done' : ''} ${active ? 'active' : ''}`}><div className="timeline-node">{done ? <Check size={12} /> : active ? <CircleDot size={12} /> : <CircleDot size={10} />}</div><div><strong>{label}</strong><span>{date}</span></div></div>;
}

function MiniMatch({ match, onClick }: { match: Match; onClick: () => void }) {
  return <button className="mini-match" onClick={onClick}><img src={match.image} alt="" /><span className="mini-match-copy"><strong>{match.title}</strong><span>{match.location}</span><small>{match.posted}</small></span><span className="score-badge">{match.score}%</span><ChevronRight size={15} /></button>;
}

function MatchesView({ expandedMatch, setExpandedMatch, setSelectedMatch, notify }: { expandedMatch: string | null; setExpandedMatch: (id: string | null) => void; setSelectedMatch: (match: Match) => void; notify: (message: string) => void }) {
  const [filter, setFilter] = useState('All matches');
  return <><section className="welcome-row compact-welcome"><div><p className="eyebrow"><span className="eyebrow-line" /> AURENIX intelligence</p><h1>Potential matches<span className="gold-text">.</span></h1><p className="page-intro">Review the strongest signals before starting a secure conversation.</p></div><div className="header-actions"><button className="secondary-button" onClick={() => notify('Matching preferences opened')}><SlidersHorizontal size={16} /> Preferences</button></div></section><div className="filter-bar"><div className="filter-title"><Sparkles size={16} /><strong>4 candidate signals</strong><span>Ranked by relevance</span></div><div className="filter-actions"><button className={`filter-button ${filter === 'All matches' ? 'selected' : ''}`} onClick={() => setFilter('All matches')}>All matches</button><button className={`filter-button ${filter === 'Needs review' ? 'selected' : ''}`} onClick={() => setFilter('Needs review')}>Needs review</button><button className="filter-button" onClick={() => notify('More filters opened')}><Filter size={15} /> Filters</button></div></div><section className="match-layout"><div className="match-stack">{matches.map((match) => <MatchCard key={match.id} match={match} expanded={expandedMatch === match.id} onToggle={() => setExpandedMatch(expandedMatch === match.id ? null : match.id)} onOpen={() => setSelectedMatch(match)} onMessage={() => notify('Secure conversation panel opened')} />)}</div><aside className="match-side-panel panel"><div className="side-panel-icon"><ShieldCheck size={20} /></div><h3>Review with confidence</h3><p>AURENIX never confirms ownership automatically. Verify a private detail before moving to recovery.</p><div className="side-check"><CheckCircle2 size={16} /><span>Signals stay private</span></div><div className="side-check"><CheckCircle2 size={16} /><span>Contact details stay hidden</span></div><button className="text-button" onClick={() => notify('Verification guide opened')}>Read verification guide <ArrowUpRight size={14} /></button></aside></section></>;
}

function MatchCard({ match, expanded, onToggle, onOpen, onMessage }: { match: Match; expanded: boolean; onToggle: () => void; onOpen: () => void; onMessage: () => void }) {
  return <article className={`match-card ${expanded ? 'expanded' : ''}`}><div className="match-card-main"><div className="comparison"><div className="comparison-image"><img src={match.image} alt="Potential found item" /><span>Your report</span></div><div className="comparison-divider"><span><Sparkles size={14} /></span></div><div className="comparison-image second"><img src={match.image} alt="Potential matching item" /><span>Found report</span></div></div><div className="match-card-content"><div className="match-card-top"><span className="status-chip blue"><CircleCheck size={12} /> {match.type} report</span><span className="match-time">{match.posted}</span></div><h3>{match.title}</h3><p className="match-location"><MapPin size={14} /> {match.location}</p><div className="score-row"><div className="score-meter"><span style={{ width: `${match.score}%` }} /></div><strong>{match.score}%</strong><span>match confidence</span></div><div className="match-actions"><button className="primary-button small" onClick={onOpen}>Review match <ArrowUpRight size={14} /></button><button className="secondary-button small" onClick={onMessage}><MessageSquareText size={14} /> Message</button><button className="icon-button small-icon" onClick={onToggle} aria-label="Toggle match explanation"><ChevronDown size={17} className={expanded ? 'rotate-180' : ''} /></button></div></div></div>{expanded && <div className="match-explanation"><div className="explanation-heading"><Sparkles size={15} /><strong>Why this was suggested</strong></div><p>{match.reason}</p><div className="signal-grid"><span><Tag size={13} /> Category aligned</span><span><MapPin size={13} /> Within 1 mile</span><span><CalendarDays size={13} /> Date aligned</span></div></div>}</article>;
}

function ReportsView({ setSelectedReport, setShowReportModal, notify }: { setSelectedReport: (report: Report) => void; setShowReportModal: (value: boolean) => void; notify: (message: string) => void }) {
  const [typeFilter, setTypeFilter] = useState<'All' | ReportType>('All');
  const filteredReports = reports.filter((report) => typeFilter === 'All' || report.type === typeFilter);
  return <><section className="welcome-row compact-welcome"><div><p className="eyebrow"><span className="eyebrow-line" /> Your activity</p><h1>My reports<span className="gold-text">.</span></h1><p className="page-intro">Everything you have shared, in one calm and private place.</p></div><button className="primary-button" onClick={() => setShowReportModal(true)}><Plus size={17} /> New report</button></section><section className="panel reports-page-panel"><div className="reports-toolbar"><div className="filter-actions"><button className={`filter-button ${typeFilter === 'All' ? 'selected' : ''}`} onClick={() => setTypeFilter('All')}>All reports</button><button className={`filter-button ${typeFilter === 'Lost' ? 'selected' : ''}`} onClick={() => setTypeFilter('Lost')}>Lost</button><button className={`filter-button ${typeFilter === 'Found' ? 'selected' : ''}`} onClick={() => setTypeFilter('Found')}>Found</button></div><button className="secondary-button small" onClick={() => notify('Report filters opened')}><Filter size={15} /> More filters</button></div><div className="report-list large-list">{filteredReports.map((report) => <ReportRow key={report.id} report={report} selected={false} onClick={() => setSelectedReport(report)} />)}</div><div className="empty-hint"><FilePlus2 size={18} /><span>Keep your report details current to improve match quality.</span><button onClick={() => notify('Report tips opened')}>View tips <ArrowUpRight size={14} /></button></div></section></>;
}

function MessagesView({ messages, message, setMessage, onSend, onKeyDown, notify }: { messages: { id: number; from: string; text: string; time: string; mine: boolean; status: string }[]; message: string; setMessage: (value: string) => void; onSend: () => void; onKeyDown: (event: KeyboardEvent<HTMLInputElement>) => void; notify: (message: string) => void }) {
  return <><section className="welcome-row compact-welcome"><div><p className="eyebrow"><span className="eyebrow-line" /> Secure communication</p><h1>Messages<span className="gold-text">.</span></h1><p className="page-intro">Move recovery forward without exposing your personal details.</p></div><div className="secure-badge"><LockKeyhole size={15} /> End-to-end privacy</div></section><section className="message-layout"><div className="conversation-list panel"><div className="conversation-heading"><div><span className="eyebrow compact">Inbox</span><h2>Active conversations</h2></div><button className="icon-button" onClick={() => notify('Conversation options opened')} aria-label="Conversation options"><MoreHorizontal size={18} /></button></div><button className="conversation-item active"><div className="conversation-avatar"><Sparkles size={17} /></div><div><strong>Wallet recovery</strong><span>AURENIX verification team</span></div><span className="conversation-unread">1</span></button><button className="conversation-item" onClick={() => notify('This conversation is already complete')}><div className="conversation-avatar muted"><UserRound size={17} /></div><div><strong>Watch recovery</strong><span>Closed 2 days ago</span></div></button></div><div className="chat-panel panel"><div className="chat-header"><div className="conversation-avatar"><Sparkles size={17} /></div><div><strong>Wallet recovery</strong><span><span className="online-dot" /> AURENIX verification team</span></div><button className="icon-button" onClick={() => notify('Conversation details opened')} aria-label="Conversation details"><MoreHorizontal size={18} /></button></div><div className="chat-body"><div className="secure-chat-note"><ShieldCheck size={15} /><span>Messages are protected. Your email and phone number remain private.</span></div>{messages.map((item) => <div key={item.id} className={`message-bubble-wrap ${item.mine ? 'mine' : ''}`}><div className={`message-bubble ${item.mine ? 'mine' : ''}`}><p>{item.text}</p><span>{item.time} · {item.status}</span></div></div>)}</div><div className="chat-compose"><button className="icon-button" onClick={() => notify('Attachment sharing is available after verification')} aria-label="Add attachment"><Plus size={18} /></button><input value={message} onChange={(event) => setMessage(event.target.value)} onKeyDown={onKeyDown} placeholder="Write a secure message..." aria-label="Write a secure message" /><button className="send-button" onClick={onSend} aria-label="Send message"><Send size={17} /></button></div></div></section></>;
}

function NotificationPanel({ notifications, onRead, onClose, onSelect }: { notifications: NotificationItem[]; onRead: () => void; onClose: () => void; onSelect: (item: NotificationItem) => void }) {
  return <div className="notification-panel"><div className="notification-heading"><div><span className="eyebrow compact">Activity</span><h3>Notifications</h3></div><button className="text-button" onClick={onRead}>Mark all read</button></div><div className="notification-list">{notifications.map((item) => <button key={item.id} className={`notification-item ${item.unread ? 'unread' : ''}`} onClick={() => onSelect(item)}><div className={`notification-icon ${item.icon}`}>{item.icon === 'match' ? <Sparkles size={16} /> : item.icon === 'recovery' ? <Activity size={16} /> : <ShieldCheck size={16} />}</div><div><strong>{item.title}</strong><p>{item.detail}</p><span>{item.time}</span></div>{item.unread && <span className="unread-dot" />}</button>)}</div><div className="notification-footer"><button onClick={onClose}>View notification centre <ArrowUpRight size={14} /></button></div></div>;
}

function ReportModal({ reportType, setReportType, selectedCategory, setSelectedCategory, location, setLocation, imagePreviews, onUpload, submitted, onClose, onSubmit, notify }: { reportType: ReportType; setReportType: (value: ReportType) => void; selectedCategory: Category; setSelectedCategory: (value: Category) => void; location: string; setLocation: (value: string) => void; imagePreviews: string[]; onUpload: (event: ChangeEvent<HTMLInputElement>) => void; submitted: boolean; onClose: () => void; onSubmit: () => void; notify: (message: string) => void }) {
  const [locationFocused, setLocationFocused] = useState(false);
  const locationOptions = ['Shoreditch, London', 'Old Street Station', 'King’s Cross, London'];
  return <div className="modal-backdrop" role="presentation"><div className="report-modal" role="dialog" aria-modal="true" aria-labelledby="report-title"><div className="modal-header"><div><p className="eyebrow compact"><span className="eyebrow-line" /> New report</p><h2 id="report-title">Share an item report</h2></div><button className="icon-button" onClick={onClose} aria-label="Close report form"><X size={19} /></button></div>{submitted ? <div className="submission-success"><div className="success-animation"><CheckCircle2 size={30} /></div><h3>Report received</h3><p>Your report is ready for AURENIX to match and review.</p></div> : <><div className="type-toggle"><button className={reportType === 'Lost' ? 'active' : ''} onClick={() => setReportType('Lost')}><CircleAlert size={16} /> I lost something</button><button className={reportType === 'Found' ? 'active' : ''} onClick={() => setReportType('Found')}><CircleCheck size={16} /> I found something</button></div><div className="form-grid"><label className="field"><span>Item name</span><input placeholder="e.g. Black leather wallet" /></label><label className="field"><span>Colour or finish</span><input placeholder="e.g. Black" /></label><div className="field full"><span>Category</span><div className="category-list">{categories.map((category) => <button type="button" key={category} className={selectedCategory === category ? 'selected' : ''} onClick={() => setSelectedCategory(category)}>{category}</button>)}</div></div><label className="field full"><span>What makes it identifiable?</span><textarea placeholder="Add a private detail you can use to verify ownership..." rows={3} /></label><div className="field full"><span>Photos <small>Optional, up to 4</small></span><div className="upload-area"><label className="upload-trigger"><Upload size={20} /><strong>Add item photos</strong><span>JPG or PNG, up to 10MB each</span><input type="file" accept="image/png,image/jpeg" multiple onChange={onUpload} /></label>{imagePreviews.length > 0 && <div className="preview-list">{imagePreviews.map((preview, index) => <div className="preview-image" key={preview}><img src={preview} alt={`Selected item ${index + 1}`} /><button onClick={() => notify('Remove photos from the form before submitting')} aria-label="Remove image"><X size={13} /></button></div>)}</div>}</div></div><div className="field full"><span>Location</span><div className={`location-picker ${locationFocused ? 'focused' : ''}`}><MapPinned size={18} /><input value={location} onChange={(event) => setLocation(event.target.value)} onFocus={() => setLocationFocused(true)} onBlur={() => window.setTimeout(() => setLocationFocused(false), 150)} aria-label="Report location" />{locationFocused && <div className="location-suggestions">{locationOptions.filter((option) => option.toLowerCase().includes(location.toLowerCase())).map((option) => <button key={option} onMouseDown={() => { setLocation(option); setLocationFocused(false); }}>{option}<MapPin size={14} /></button>)}</div>}</div><small className="field-note"><LockKeyhole size={12} /> Only an approximate public area is shared</small></div></div><div className="modal-footer"><span><ShieldCheck size={15} /> Your details stay private</span><div><button className="secondary-button" onClick={onClose}>Cancel</button><button className="primary-button" onClick={onSubmit}><FilePlus2 size={16} /> Submit report</button></div></div></>}</div></div>;
}

function MatchDrawer({ match, onClose, notify }: { match: Match; onClose: () => void; notify: (message: string) => void }) {
  return <div className="drawer-backdrop" onClick={onClose}><aside className="match-drawer" onClick={(event) => event.stopPropagation()}><div className="drawer-header"><div><span className="eyebrow compact">Review match</span><h2>{match.title}</h2></div><button className="icon-button" onClick={onClose} aria-label="Close match review"><X size={18} /></button></div><div className="drawer-image"><img src={match.image} alt="Potential item match" /><div className="drawer-score"><strong>{match.score}%</strong><span>confidence</span></div></div><div className="drawer-section"><span className="status-chip blue"><CircleCheck size={12} /> Found report</span><h3>Compare details carefully</h3><p>This item was surfaced because its category, location and timing align with your report. A private verification detail is still required.</p></div><div className="drawer-detail-grid"><div><span>Location</span><strong>{match.location}</strong></div><div><span>Posted</span><strong>{match.posted}</strong></div><div><span>Category</span><strong>Wallets</strong></div><div><span>Report ID</span><strong>ARX-M001</strong></div></div><div className="drawer-checklist"><strong>Before contacting</strong><span><CheckCircle2 size={15} /> Confirm a private detail</span><span><CheckCircle2 size={15} /> Keep communication in AURENIX</span><span><CheckCircle2 size={15} /> Meet in a public place</span></div><div className="drawer-actions"><button className="primary-button" onClick={() => { onClose(); notify('Recovery request started'); }}><ShieldCheck size={16} /> Start recovery request</button><button className="secondary-button" onClick={() => { onClose(); notify('Secure message opened'); }}><MessageSquareText size={16} /> Send a message</button></div></aside></div>;
}

function InfoIcon() { return <CircleAlert size={17} />; }

function App() {
  return <WorkspaceApp />;
}

export default App;
