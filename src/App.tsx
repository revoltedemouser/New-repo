import { AnimatePresence, motion } from 'framer-motion'
import {
  Activity,
  ArrowLeft,
  ArrowUpRight,
  BatteryCharging,
  Bell,
  Check,
  ChevronRight,
  CircleDollarSign,
  Crosshair,
  Database,
  Download,
  Fingerprint,
  Hexagon,
  LayoutDashboard,
  LockKeyhole,
  Maximize2,
  Menu,
  Network,
  Play,
  Radar,
  Radio,
  RotateCcw,
  Search,
  Settings2,
  ShieldAlert,
  Target,
  Terminal,
  Timer,
  Trophy,
  Users,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { activity, intelCards, missions, networkNodes, tools, type Mission, type Tool } from './data'
import './App.css'

type Page = 'command' | 'operations' | 'detail' | 'intelligence' | 'network' | 'arsenal' | 'control'
type AudioState = { enabled: boolean; volume: number }

const navItems: { id: Page; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'command', label: 'Command Center', icon: LayoutDashboard },
  { id: 'operations', label: 'Operations', icon: Target },
  { id: 'intelligence', label: 'Intelligence', icon: Fingerprint },
  { id: 'network', label: 'Network Map', icon: Network },
  { id: 'arsenal', label: 'Arsenal', icon: Zap },
  { id: 'control', label: 'Mission Control', icon: Radio },
]

const playTone = (frequency: number, duration = 0.06, volume = 0.04) => {
  const AudioContextClass = window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!AudioContextClass) return
  const context = new AudioContextClass()
  const oscillator = context.createOscillator()
  const gain = context.createGain()
  oscillator.frequency.value = frequency
  oscillator.type = 'sine'
  gain.gain.setValueAtTime(volume, context.currentTime)
  gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + duration)
  oscillator.connect(gain)
  gain.connect(context.destination)
  oscillator.start()
  oscillator.stop(context.currentTime + duration)
  window.setTimeout(() => void context.close(), duration * 1000 + 120)
}

function App() {
  const [booted, setBooted] = useState(false)
  const [page, setPage] = useState<Page>('command')
  const [selectedMission, setSelectedMission] = useState<Mission>(missions[0])
  const [selectedTools, setSelectedTools] = useState<string[]>(['proxy', 'scanner'])
  const [audio, setAudio] = useState<AudioState>({ enabled: true, volume: 55 })
  const [toast, setToast] = useState('')
  const [mobileOpen, setMobileOpen] = useState(false)
  const [execution, setExecution] = useState<'idle' | 'running' | 'success' | 'failed'>('idle')

  const notify = (message: string) => {
    setToast(message)
    window.setTimeout(() => setToast(''), 2800)
  }

  const interaction = (frequency = 520) => {
    if (audio.enabled) playTone(frequency, 0.07, audio.volume / 1000)
  }

  const go = (nextPage: Page) => {
    interaction(440)
    setPage(nextPage)
    setMobileOpen(false)
  }

  if (!booted) {
    return <BootScreen audio={audio} setAudio={setAudio} onBoot={() => { interaction(720); setBooted(true); notify('NEONVAULT LINK ESTABLISHED') }} />
  }

  return (
    <div className="app-shell">
      <Background />
      <aside className={`sidebar ${mobileOpen ? 'sidebar-open' : ''}`}>
        <div className="brand-lockup">
          <div className="brand-mark"><Hexagon size={22} strokeWidth={1.5} /><span>NV</span></div>
          <div><strong>NEON<span>VAULT</span></strong><small>CYBER OPERATIONS // 07</small></div>
        </div>
        <div className="sidebar-label">OPERATIONS DECK</div>
        <nav aria-label="Primary navigation">
          {navItems.map(({ id, label, icon: Icon }) => (
            <button key={id} className={`nav-item ${page === id ? 'active' : ''}`} onClick={() => go(id)}>
              <Icon size={17} /><span>{label}</span>{page === id && <motion.i layoutId="active-nav" />}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="agent-status"><span className="status-dot" /> ALL AGENTS ONLINE <strong>06/06</strong></div>
          <button className="nav-item quiet" onClick={() => notify('Settings are locked while an operation is active')}><Settings2 size={17} /><span>System Config</span></button>
          <div className="operator-card"><div className="avatar">NV</div><div><strong>COMMANDER V.</strong><small>PRIVILEGE // OMEGA</small></div><ChevronRight size={15} /></div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <button className="mobile-menu" aria-label="Open navigation" onClick={() => setMobileOpen(!mobileOpen)}><Menu size={20} /></button>
          <div className="breadcrumbs"><span>NEONVAULT</span><ChevronRight size={13} /><strong>{navItems.find((item) => item.id === page)?.label.toUpperCase()}</strong></div>
          <div className="top-actions"><div className="sync-status"><span className="status-dot" /> NETWORK SYNC <strong>09:42:18</strong></div><button className="icon-button" aria-label="Notifications" onClick={() => notify('No new priority alerts')}><Bell size={17} /><i /></button><SoundControl audio={audio} setAudio={setAudio} /></div>
        </header>

        <AnimatePresence mode="wait">
          <motion.div key={page} className="page-view" initial={{ opacity: 0, y: 12, filter: 'blur(5px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} exit={{ opacity: 0, y: -10, filter: 'blur(5px)' }} transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}>
            {page === 'command' && <CommandCenter go={go} notify={notify} interaction={interaction} />}
            {page === 'operations' && <Operations onSelect={(mission) => { setSelectedMission(mission); go('control') }} onDetail={(mission) => { setSelectedMission(mission); go('detail') }} selectedMission={selectedMission} notify={notify} interaction={interaction} />}
            {page === 'detail' && <MissionDetail mission={selectedMission} onBack={() => go('operations')} onStart={() => { interaction(760); notify('Mission simulation initialized'); setExecution('running'); go('control') }} />}
            {page === 'intelligence' && <Intelligence notify={notify} interaction={interaction} />}
            {page === 'network' && <NetworkMap interaction={interaction} notify={notify} />}
            {page === 'arsenal' && <Arsenal selectedTools={selectedTools} setSelectedTools={setSelectedTools} notify={notify} interaction={interaction} />}
            {page === 'control' && <MissionControl mission={selectedMission} selectedTools={selectedTools} setExecution={setExecution} execution={execution} go={go} notify={notify} interaction={interaction} />}
          </motion.div>
        </AnimatePresence>
      </main>
      <AnimatePresence>{toast && <motion.div className="toast" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 30 }}><Check size={15} /> {toast}</motion.div>}</AnimatePresence>
    </div>
  )
}

function Background() {
  return <div className="fx-layer" aria-hidden="true"><div className="aurora aurora-one" /><div className="aurora aurora-two" /><div className="grid-floor" /><div className="particles">{Array.from({ length: 26 }, (_, index) => <i key={index} style={{ '--i': index } as React.CSSProperties} />)}</div><div className="scanlines" /></div>
}

function BootScreen({ audio, setAudio, onBoot }: { audio: AudioState; setAudio: (value: AudioState) => void; onBoot: () => void }) {
  const [progress, setProgress] = useState(0)
  useEffect(() => { const timer = window.setInterval(() => setProgress((current) => Math.min(current + 2, 100)), 35); return () => window.clearInterval(timer) }, [])
  const ready = progress === 100
  const logs = ['establishing quantum tunnel...', 'loading operator credentials...', 'calibrating ghost protocols...', 'mapping hostile infrastructure...', 'all systems nominal.']
  return <div className="boot-screen"><Background /><div className="boot-corner">NV // SECURE CHANNEL 07 <span>● LIVE</span></div><div className="boot-center"><div className="boot-logo"><div className="brand-mark large"><Hexagon size={48} strokeWidth={1} /><span>NV</span></div><div><h1>NEON<span>VAULT</span></h1><p>CYBER HEIST COMMAND CENTER</p></div></div><div className="boot-ring"><div className="ring-core"><Terminal size={19} /><strong>{progress}%</strong><small>BOOT SEQUENCE</small></div></div><div className="boot-terminal">{logs.map((log, index) => <div key={log} className={progress > index * 20 ? 'visible' : ''}><span>{`0${index + 1}`}</span> {log}<b>OK</b></div>)}</div><button className={`primary-button boot-button ${ready ? '' : 'disabled'}`} disabled={!ready} onClick={onBoot}><Play size={16} fill="currentColor" /> INITIALIZE OPERATION <ArrowUpRight size={16} /></button><div className="boot-audio"><button className="text-button" onClick={() => setAudio({ ...audio, enabled: !audio.enabled })}>{audio.enabled ? <Volume2 size={15} /> : <VolumeX size={15} />} SOUND {audio.enabled ? 'ON' : 'OFF'}</button><span>v.4.08.22 // ENCRYPTED</span></div></div><div className="boot-footer"><span>THREAT INTELLIGENCE / ONLINE</span><span>© NEONVAULT SYSTEMS</span></div></div>
}

function SoundControl({ audio, setAudio }: { audio: AudioState; setAudio: (value: AudioState) => void }) {
  return <div className="sound-control"><button className="icon-button" aria-label="Toggle sound" onClick={() => setAudio({ ...audio, enabled: !audio.enabled })}>{audio.enabled ? <Volume2 size={16} /> : <VolumeX size={16} />}</button><input aria-label="Sound volume" type="range" min="0" max="100" value={audio.volume} onChange={(event) => setAudio({ ...audio, volume: Number(event.target.value) })} /></div>
}

function PageHeading({ eyebrow, title, detail, action }: { eyebrow: string; title: string; detail: string; action?: React.ReactNode }) {
  return <div className="page-heading"><div><div className="eyebrow"><span />{eyebrow}</div><h2>{title}</h2><p>{detail}</p></div>{action}</div>
}

function Panel({ className = '', children, label, action }: { className?: string; children: React.ReactNode; label?: string; action?: React.ReactNode }) {
  return <section className={`panel ${className}`}><div className="panel-corner tl" /><div className="panel-corner br" />{label && <div className="panel-header"><span>{label}</span>{action}</div>}{children}</section>
}

function Gauge({ value, label, color = 'cyan', size = 'normal' }: { value: number; label: string; color?: string; size?: 'normal' | 'large' }) {
  const radius = size === 'large' ? 63 : 46
  const circumference = radius * 2 * Math.PI
  return <div className={`gauge ${size}`}><svg viewBox="0 0 160 160"><circle className="gauge-track" cx="80" cy="80" r={radius} /><motion.circle className={`gauge-value ${color}`} cx="80" cy="80" r={radius} strokeDasharray={circumference} initial={{ strokeDashoffset: circumference }} animate={{ strokeDashoffset: circumference - (value / 100) * circumference }} transition={{ duration: 1.4, ease: 'easeOut' }} /></svg><div className="gauge-text"><strong>{value}<sup>%</sup></strong><span>{label}</span></div></div>
}

function CommandCenter({ go, notify, interaction }: { go: (page: Page) => void; notify: (message: string) => void; interaction: (frequency?: number) => void }) {
  return <><PageHeading eyebrow="OPERATIONS OVERVIEW / 01" title="Command Center" detail="One view. Every signal. No room for noise." action={<button className="outline-button" onClick={() => notify('All systems are operating within parameters')}><Activity size={15} /> SYSTEM STATUS <span className="status-dot" /></button>} /><div className="metric-grid"><Metric icon={<CircleDollarSign />} label="AVAILABLE CREDITS" value="48,290" delta="+12.8%" tone="cyan" /><Metric icon={<Users />} label="ACTIVE AGENTS" value="06 / 06" delta="ALL ONLINE" tone="violet" /><Metric icon={<ShieldAlert />} label="THREAT LEVEL" value="ELEVATED" delta="+04%" tone="amber" /><Metric icon={<Timer />} label="OPERATION WINDOW" value="04:18:32" delta="COUNTING DOWN" tone="magenta" /></div><div className="command-grid"><Panel className="network-panel" label="LIVE NETWORK TOPOLOGY" action={<span className="panel-live"><span className="status-dot" />LIVE FEED</span>}><NetworkGraphic onNodeHover={interaction} /><div className="network-legend"><span><i className="legend-dot cyan" /> SECURE</span><span><i className="legend-dot magenta" /> MONITORED</span><span><i className="legend-dot amber" /> HOSTILE</span></div></Panel><div className="side-stack"><Panel label="SYSTEM INTEGRITY"><div className="gauge-row"><Gauge value={87} label="INTEGRITY" color="cyan" /><div className="gauge-details"><div><span>CORE SYSTEMS</span><strong>STABLE</strong></div><div><span>FIREWALL</span><strong className="text-amber">ELEVATED</strong></div><div><span>ICE ACTIVITY</span><strong className="text-magenta">+18.4%</strong></div></div></div></Panel><Panel label="ACTIVE OBJECTIVE"><div className="objective"><div className="objective-icon"><Crosshair size={23} /></div><div><span>PRIMARY TARGET</span><strong>HELIX ARCHIVE // 07</strong><small>OPERATION GHOST · 94% SUCCESS RATE</small></div><ChevronRight size={18} /></div><button className="ghost-button" onClick={() => go('operations')}>VIEW OPERATION <ArrowUpRight size={14} /></button></Panel></div></div><div className="lower-grid"><Panel className="feed-panel" label="ACTIVITY FEED" action={<button className="icon-button small" aria-label="Download activity" onClick={() => notify('Activity export queued')}><Download size={14} /></button>}><div className="activity-list">{activity.map(([time, agent, message, tone]) => <div className="activity-row" key={`${time}-${agent}`}><time>{time}</time><span className={`activity-bullet ${tone}`} /><div><strong>{agent}</strong><span>{message}</span></div><ArrowUpRight size={13} /></div>)}</div></Panel><Panel className="timeline-panel" label="OPERATION TIMELINE"><div className="timeline"><div className="timeline-progress" /><TimelineItem time="02:00" title="Briefing complete" done /><TimelineItem time="03:15" title="Agents deployed" done /><TimelineItem time="04:30" title="Infiltration window" active /><TimelineItem time="06:00" title="Extraction protocol" /></div></Panel></div></>
}

function Metric({ icon, label, value, delta, tone }: { icon: React.ReactNode; label: string; value: string; delta: string; tone: string }) { return <div className={`metric-card ${tone}`}><div className="metric-icon">{icon}</div><span>{label}</span><strong>{value}</strong><small><ArrowUpRight size={12} /> {delta}</small><div className="metric-spark"><i /><i /><i /><i /><i /><i /><i /></div></div> }
function TimelineItem({ time, title, done, active }: { time: string; title: string; done?: boolean; active?: boolean }) { return <div className={`timeline-item ${done ? 'done' : ''} ${active ? 'active' : ''}`}><span className="timeline-dot">{done ? <Check size={11} /> : active ? <span /> : ''}</span><div><time>{time}</time><strong>{title}</strong></div></div> }

function NetworkGraphic({ onNodeHover }: { onNodeHover: () => void }) { return <div className="network-graphic"><svg viewBox="0 0 700 350" role="img" aria-label="Live network topology"><defs><filter id="glow"><feGaussianBlur stdDeviation="4" result="coloredBlur" /><feMerge><feMergeNode in="coloredBlur" /><feMergeNode in="SourceGraphic" /></feMerge></filter><linearGradient id="line" x1="0" x2="1"><stop stopColor="#52f7d3" stopOpacity=".7" /><stop offset="1" stopColor="#b95dff" stopOpacity=".1" /></linearGradient></defs><g className="network-lines"><path d="M80 200 L205 90 L350 155 L520 75 L635 190 L490 285 L350 155 L205 290 Z" /><path d="M80 200 L350 155 L635 190" /><path d="M205 90 L490 285" /></g><g className="network-packets"><circle r="3"><animateMotion dur="3s" repeatCount="indefinite" path="M80 200 L205 90 L350 155 L520 75" /></circle><circle r="2"><animateMotion dur="4s" repeatCount="indefinite" path="M635 190 L490 285 L350 155" /></circle></g>{[[80, 200, 'agent', 'AGENT'], [205, 90, 'vault', 'VAULT'], [350, 155, 'core', 'CORE'], [520, 75, 'relay', 'RELAY'], [635, 190, 'firewall', 'ICE'], [490, 285, 'ghost', 'GHOST'], [205, 290, 'data', 'DATA']].map(([x, y, key, label]) => <g className={`topology-node ${key === 'firewall' ? 'hostile' : ''}`} key={key} onMouseEnter={onNodeHover} tabIndex={0}><circle className="node-pulse" cx={x} cy={y} r="17" /><circle className="node-core" cx={x} cy={y} r="7" /><text x={Number(x) + 15} y={Number(y) + 4}>{label}</text></g>)}</svg></div> }

function Operations({ onSelect, onDetail, selectedMission, notify, interaction }: { onSelect: (mission: Mission) => void; onDetail: (mission: Mission) => void; selectedMission: Mission; notify: (message: string) => void; interaction: (frequency?: number) => void }) { return <><PageHeading eyebrow="MISSION SELECT / 02" title="Operations" detail="Choose the signal worth disappearing for." action={<div className="filter-pills"><button className="filter-pill active">ALL OPS <span>05</span></button><button className="filter-pill" onClick={() => notify('Showing only high reward operations')}>HIGH REWARD</button></div>} /><div className="mission-grid">{missions.map((mission, index) => <MissionCard key={mission.id} mission={mission} index={index} selected={selectedMission.id === mission.id} onSelect={onSelect} onDetail={onDetail} interaction={interaction} />)}</div></> }
function MissionCard({ mission, index, selected, onSelect, onDetail, interaction }: { mission: Mission; index: number; selected: boolean; onSelect: (mission: Mission) => void; onDetail: (mission: Mission) => void; interaction: (frequency?: number) => void }) { return <motion.article className={`mission-card ${mission.accent} ${selected ? 'selected' : ''}`} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.06 }} onMouseEnter={() => interaction(580)}><div className="mission-art"><div className="mission-orbit" /><div className="mission-glyph">{mission.id === 'ghost' ? '◌' : mission.id === 'blackout' ? '◈' : mission.id === 'zero' ? '⌁' : '✦'}</div><span className="mission-index">0{index + 1} / 05</span><span className="difficulty">{mission.difficulty}</span></div><div className="mission-content"><div className="eyebrow"><span />{mission.codename}</div><h3>{mission.name}</h3><p>{mission.objective}</p><div className="mission-stats"><div><span>RISK</span><strong>{mission.risk}</strong></div><div><span>REWARD</span><strong>{mission.reward}</strong></div><div><span>DURATION</span><strong>{mission.duration}</strong></div></div><div className="mission-footer"><div className="probability"><Gauge value={mission.success} label="" /><span><b>{mission.success}%</b> success probability</span></div><button className="circle-button" aria-label={`Select ${mission.name}`} onClick={() => onSelect(mission)}><ArrowUpRight size={17} /></button></div><button className="mission-detail-link" onClick={() => onDetail(mission)}>OPEN BRIEFING <ArrowUpRight size={13} /></button></div></motion.article> }

function MissionDetail({ mission, onBack, onStart }: { mission: Mission; onBack: () => void; onStart: () => void }) { return <div className="detail-view"><button className="back-button" onClick={onBack}><ArrowLeft size={15} /> BACK TO OPERATIONS</button><div className="detail-hero"><div><div className="eyebrow"><span />MISSION BRIEFING / {mission.codename}</div><h2>{mission.name}</h2><p className="detail-objective">{mission.objective}</p><div className="detail-chips"><span><Target size={13} /> TARGET // {mission.target}</span><span><Timer size={13} /> WINDOW // {mission.duration}</span><span><CircleDollarSign size={13} /> REWARD // {mission.reward}</span></div></div><Simulation mission={mission} /></div><div className="detail-grid"><Panel label="RISK ANALYSIS"><div className="risk-score"><Gauge value={mission.success} label="SUCCESS" color="magenta" size="large" /><div><span className="risk-label">THREAT ASSESSMENT</span><strong className="text-magenta">{mission.risk} EXPOSURE</strong><p>Counter-intelligence activity is elevated around the target perimeter. Maintain signal discipline during bypass.</p></div></div></Panel><Panel label="REQUIRED SKILLS"><div className="skills-list">{mission.skills.map((skill, index) => <div key={skill}><span>0{index + 1}</span><strong>{skill}</strong><i style={{ width: `${80 - index * 12}%` }} /></div>)}</div></Panel></div><div className="detail-actions"><button className="outline-button" onClick={onBack}><RotateCcw size={15} /> CHANGE OPERATION</button><button className="primary-button" onClick={onStart}><Crosshair size={16} /> INITIATE MISSION <ArrowUpRight size={16} /></button></div></div> }
function Simulation({ mission }: { mission: Mission }) { return <div className="simulation"><div className="simulation-header"><span>MISSION SIMULATION</span><span className="panel-live"><span className="status-dot" />SCANNING</span></div><div className="radar"><div className="radar-sweep" /><div className="radar-ring r1" /><div className="radar-ring r2" /><div className="radar-ring r3" /><i className="radar-blip b1" /><i className="radar-blip b2" /><i className="radar-blip b3" /><div className="radar-crosshair" /></div><div className="sim-footer"><span>TARGET SIGNAL</span><strong>{mission.success > 80 ? 'ACQUIRED' : 'PARTIAL'}</strong></div></div> }

function Intelligence({ notify, interaction }: { notify: (message: string) => void; interaction: (frequency?: number) => void }) { const [filter, setFilter] = useState('ALL'); const [expanded, setExpanded] = useState<string | null>(null); const [cards] = useState(intelCards); const visible = cards.filter((card) => filter === 'ALL' || card.type === filter); return <><PageHeading eyebrow="INVESTIGATION BOARD / 03" title="Intelligence" detail="Connect the dots they forgot to erase." action={<div className="intel-actions"><button className="outline-button" onClick={() => notify('Investigation board saved locally')}><Download size={15} /> EXPORT BOARD</button><button className="icon-button" aria-label="Search intelligence" onClick={() => notify('Search is ready for a query')}><Search size={17} /></button></div>} /><div className="intel-toolbar"><div className="filter-pills">{['ALL', 'SUSPECT', 'VULNERABILITY', 'FILE', 'THREAT'].map((item) => <button key={item} className={`filter-pill ${filter === item ? 'active' : ''}`} onClick={() => setFilter(item)}>{item}</button>)}</div><span><span className="status-dot" /> LIVE INTELLIGENCE STREAM</span></div><Panel className="intel-board" label="CASE // EIDOLON"><svg className="clue-lines" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M15 29 C30 32 35 20 50 20" /><path d="M50 20 C60 24 69 36 77 38" /><path d="M18 72 C30 60 35 38 50 20" /><path d="M77 38 C75 52 78 60 70 75" /></svg>{visible.map((card) => <motion.article drag dragMomentum={false} whileDrag={{ scale: 1.04, zIndex: 10 }} key={card.id} className={`intel-card ${card.tone} ${expanded === card.id ? 'expanded' : ''}`} style={{ left: `${card.x}%`, top: `${card.y}%` }} onMouseEnter={() => interaction(610)} onClick={() => setExpanded(expanded === card.id ? null : card.id)}><div className="card-type"><span>{card.type}</span><Maximize2 size={12} /></div><h3>{card.title}</h3><span className="card-meta">{card.meta}</span><p>{card.body}</p><div className="card-foot"><span>CLUE {card.id.slice(1)}</span><button aria-label="Connect clue" onClick={(event) => { event.stopPropagation(); notify(`${card.title} connected to active case`) }}><Network size={13} /></button></div></motion.article>)}</Panel></> }

function NetworkMap({ interaction, notify }: { interaction: (frequency?: number) => void; notify: (message: string) => void }) { const [selected, setSelected] = useState(networkNodes[0]); const [zoom, setZoom] = useState(1); return <><PageHeading eyebrow="LIVE TOPOLOGY / 04" title="Network Map" detail="See the surface. Find the seam." action={<div className="map-controls"><button className="icon-button" aria-label="Zoom out" onClick={() => setZoom(Math.max(.7, zoom - .1))}>−</button><span>{Math.round(zoom * 100)}%</span><button className="icon-button" aria-label="Zoom in" onClick={() => setZoom(Math.min(1.5, zoom + .1))}>+</button></div>} /><div className="map-layout"><Panel className="full-map" label="SECTOR 04 // GLOBAL RELAY" action={<span>DRAG TO PAN · CLICK NODE TO INSPECT</span>}><div className="map-canvas" style={{ transform: `scale(${zoom})` }}><svg viewBox="0 0 1000 600" preserveAspectRatio="none"><defs><filter id="mapglow"><feGaussianBlur stdDeviation="5" result="blur" /><feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge></filter></defs><g className="map-grid-lines">{Array.from({ length: 9 }, (_, i) => <path key={`v${i}`} d={`M${i * 125} 0 V600`} />)}{Array.from({ length: 6 }, (_, i) => <path key={`h${i}`} d={`M0 ${i * 120} H1000`} />)}</g><path className="route-line" d="M500 290 L220 145 L740 130 L790 425 L180 450 L500 290 L790 425" /><path className="route-line alt" d="M220 145 L180 450 M740 130 L500 290" />{networkNodes.map((node) => <g key={node.id} className={`map-node ${selected.id === node.id ? 'selected' : ''} ${node.status === 'ALERT' ? 'alert' : ''}`} transform={`translate(${node.x * 10}, ${node.y * 6.8})`} onClick={() => { interaction(620); setSelected(node) }} onMouseEnter={() => interaction(500)} tabIndex={0}><circle className="map-node-pulse" r="22" /><circle className="map-node-ring" r="13" /><circle className="map-node-core" r="5" /><text y="34">{node.label}</text></g>)}</svg></div><div className="map-legend"><span><i className="legend-dot cyan" /> ACTIVE NODE</span><span><i className="legend-dot magenta" /> ALERT</span><span><i className="legend-dot violet" /> ENCRYPTED CHANNEL</span></div></Panel><AnimatePresence mode="wait"><motion.aside key={selected.id} className="node-panel" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}><div className="node-panel-top"><div className="node-symbol"><Database size={21} /></div><span className={`status-badge ${selected.status === 'ALERT' ? 'alert' : ''}`}><span className="status-dot" /> {selected.status}</span></div><div className="eyebrow"><span />{selected.type}</div><h3>{selected.label}</h3><p className="fictional-ip">{selected.ip}</p><div className="node-stat"><span>SECURITY LEVEL</span><strong>{selected.security}<sup>/100</sup></strong><div className="bar"><i style={{ width: `${selected.security}%` }} /></div></div><div className="node-details"><div><span>CONNECTED SYSTEMS</span><strong>04 CHANNELS</strong></div><div><span>LAST SCAN</span><strong>00:00:42 AGO</strong></div><div><span>VULNERABILITIES</span><strong className="text-amber">{selected.status === 'SECURE' ? 'NONE FOUND' : '03 FLAGGED'}</strong></div></div><button className="primary-button full-button" onClick={() => notify(`Deep scan queued for ${selected.label}`)}><Radar size={15} /> INITIATE DEEP SCAN</button></motion.aside></AnimatePresence></div></> }

function Arsenal({ selectedTools, setSelectedTools, notify, interaction }: { selectedTools: string[]; setSelectedTools: (tools: string[]) => void; notify: (message: string) => void; interaction: (frequency?: number) => void }) { const toggle = (tool: Tool) => { interaction(560); const next = selectedTools.includes(tool.id) ? selectedTools.filter((id) => id !== tool.id) : [...selectedTools, tool.id]; setSelectedTools(next); notify(`${tool.name} ${next.includes(tool.id) ? 'added to' : 'removed from'} loadout`) }; return <><PageHeading eyebrow="EQUIPMENT BAY / 05" title="Arsenal" detail="Build the advantage before you need it." action={<div className="energy-readout"><BatteryCharging size={17} /><span>ENERGY BUDGET</span><strong>{selectedTools.reduce((sum, id) => sum + (tools.find((tool) => tool.id === id)?.energy ?? 0), 0)} <small>/ 100</small></strong></div>} /><div className="arsenal-grid">{tools.map((tool, index) => <motion.article key={tool.id} className={`tool-card ${selectedTools.includes(tool.id) ? 'equipped' : ''}`} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * .05 }} onClick={() => toggle(tool)}><div className="tool-top"><div className="tool-icon">{tool.icon}</div><span className={`rarity ${tool.rarity.toLowerCase()}`}>{tool.rarity}</span><button className="select-tool" aria-label={`${selectedTools.includes(tool.id) ? 'Remove' : 'Select'} ${tool.name}`}>{selectedTools.includes(tool.id) ? <Check size={14} /> : <PlusIcon />}</button></div><div className="eyebrow"><span />{tool.category}</div><h3>{tool.name}</h3><p>{tool.description}</p><div className="tool-meter"><span>POWER</span><div className="bar"><i style={{ width: `${tool.power}%` }} /></div><strong>{tool.power}</strong></div><div className="tool-footer"><span>ENERGY COST</span><strong><Zap size={13} /> {tool.energy}</strong></div></motion.article>)}</div><div className="loadout-bar"><div><span>ACTIVE LOADOUT</span><strong>{selectedTools.length} TOOLS EQUIPPED</strong></div><div className="loadout-icons">{selectedTools.map((id) => { const tool = tools.find((item) => item.id === id); return tool ? <span key={id} title={tool.name}>{tool.icon}</span> : null })}</div><button className="primary-button" onClick={() => notify('Loadout synced with Mission Control')}><Check size={15} /> CONFIRM LOADOUT</button></div></> }
function PlusIcon() { return <span className="plus-icon">+</span> }

function MissionControl({ mission, selectedTools, execution, setExecution, go, notify, interaction }: { mission: Mission; selectedTools: string[]; execution: 'idle' | 'running' | 'success' | 'failed'; setExecution: (value: 'idle' | 'running' | 'success' | 'failed') => void; go: (page: Page) => void; notify: (message: string) => void; interaction: (frequency?: number) => void }) { const [stage, setStage] = useState(0); const [logs, setLogs] = useState<string[]>(['awaiting launch authorization...']); const stages = ['RECONNAISSANCE', 'INFILTRATION', 'BYPASS', 'EXTRACTION', 'COMPLETION']; useEffect(() => { if (execution !== 'running') return; setStage(0); setLogs(['operation link authorized...', 'ghost proxy handshake accepted...']); let index = 0; const timer = window.setInterval(() => { index += 1; if (index < stages.length) { setStage(index); setLogs((current) => [...current.slice(-3), `${stages[index].toLowerCase()} protocol engaged...`]); interaction(440 + index * 90) } else { setExecution(Math.random() > .12 ? 'success' : 'failed'); window.clearInterval(timer) } }, 1300); return () => window.clearInterval(timer) }, [execution, interaction, setExecution]); if (execution !== 'idle') return <ExecutionScreen execution={execution} stage={stage} stages={stages} logs={logs} onReset={() => setExecution('idle')} onFinish={() => go('command')} />; return <><PageHeading eyebrow="FINAL AUTHORIZATION / 06" title="Mission Control" detail="Everything is ready. Make the call." action={<div className="authorization"><LockKeyhole size={14} /> OMEGA AUTHORIZATION</div>} /><div className="control-grid"><Panel className="control-main" label="OPERATION READINESS"><div className="ready-hero"><div className="ready-target"><div className="target-pulse"><Crosshair size={48} /></div><span>TARGET LOCKED</span><strong>{mission.name.toUpperCase()}</strong><small>{mission.target}</small></div><div className="ready-score"><Gauge value={mission.success} label="EST. SUCCESS" color="cyan" size="large" /><span>+{mission.reward} <small>PROJECTED REWARD</small></span></div></div><div className="checklist">{['Mission parameters verified', 'Agent team synchronized', 'Equipment loadout confirmed', 'Extraction route plotted'].map((item) => <div key={item}><span><Check size={12} /></span><strong>{item}</strong><small>READY</small></div>)}</div></Panel><Panel className="control-side" label="LOADOUT SUMMARY"><div className="control-tools">{selectedTools.map((id) => { const tool = tools.find((item) => item.id === id); return tool ? <div key={id}><span className="mini-tool">{tool.icon}</span><div><strong>{tool.name}</strong><small>{tool.category}</small></div><Check size={14} /></div> : null })}</div><button className="ghost-button" onClick={() => go('arsenal')}>EDIT LOADOUT <ArrowUpRight size={14} /></button></Panel></div><div className="launch-zone"><div><div className="eyebrow"><span />FINAL CHECKSUM // 9F-04-AE</div><h3>Ready to breach the impossible?</h3><p>Your operation window is open. All actions are fictional and simulation-only.</p></div><button className="launch-button" onClick={() => { interaction(760); notify('Operation launched — stay sharp'); setExecution('running') }}><span>LAUNCH OPERATION</span><ArrowUpRight size={22} /></button></div></> }

function ExecutionScreen({ execution, stage, stages, logs, onReset, onFinish }: { execution: 'running' | 'success' | 'failed'; stage: number; stages: string[]; logs: string[]; onReset: () => void; onFinish: () => void }) { if (execution === 'success' || execution === 'failed') return <div className={`result-screen ${execution}`}><div className="result-orbit"><div>{execution === 'success' ? <Trophy size={42} /> : <ShieldAlert size={42} />}</div></div><div className="eyebrow"><span />MISSION COMPLETE // SIMULATION RESULT</div><h2>{execution === 'success' ? 'SUCCESS' : 'FAILED'}</h2><p>{execution === 'success' ? 'The vault opened. The signal vanished. Nobody saw you leave.' : 'The perimeter adapted. Your team withdrew before the breach escalated.'}</p><div className="result-stats"><div><span>SCORE</span><strong>{execution === 'success' ? '9,480' : '3,120'}</strong></div><div><span>XP GAINED</span><strong>{execution === 'success' ? '+2,840' : '+620'}</strong></div><div><span>CREDITS</span><strong>{execution === 'success' ? '+2,400' : '+180'}</strong></div></div><div className="result-actions"><button className="outline-button" onClick={onReset}><RotateCcw size={15} /> RUN AGAIN</button><button className="primary-button" onClick={onFinish}>RETURN TO COMMAND <ArrowUpRight size={15} /></button></div></div>; return <div className="execution-screen"><div className="execution-head"><div className="eyebrow"><span />LIVE OPERATION // {stages[stage]}</div><span className="panel-live"><span className="status-dot" /> RECORDING</span></div><div className="execution-center"><div className="big-radar"><div className="radar-sweep" /><div className="radar-ring r1" /><div className="radar-ring r2" /><div className="radar-ring r3" /><i className="radar-blip b1" /><i className="radar-blip b2" /></div><div className="execution-title"><span>STAGE 0{stage + 1} / 05</span><h2>{stages[stage]}</h2><p>Signal is moving through the target perimeter.</p></div></div><div className="stage-track">{stages.map((item, index) => <div className={index <= stage ? 'active' : ''} key={item}><span>{index < stage ? <Check size={12} /> : index === stage ? <Play size={10} fill="currentColor" /> : `0${index + 1}`}</span><strong>{item}</strong></div>)}</div><div className="execution-logs"><Terminal size={15} /> {logs.map((log, index) => <span key={`${log}-${index}`}>{log}</span>)}</div></div> }

export default App
