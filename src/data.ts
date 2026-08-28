export type Mission = {
  id: string
  name: string
  codename: string
  difficulty: string
  risk: string
  reward: string
  duration: string
  success: number
  accent: string
  objective: string
  target: string
  skills: string[]
}

export type Tool = {
  id: string
  name: string
  category: string
  rarity: string
  power: number
  energy: number
  description: string
  icon: string
}

export const missions: Mission[] = [
  { id: 'ghost', name: 'Operation Ghost', codename: 'NV-01 / SILENT RUN', difficulty: 'EASY', risk: 'LOW', reward: '2,400 CR', duration: '08:40', success: 94, accent: 'cyan', objective: 'Extract a dormant identity shard without waking the perimeter.', target: 'Helix Biodyne // Archive 07', skills: ['Stealth', 'Social engineering', 'Signal masking'] },
  { id: 'blackout', name: 'Blackout Protocol', codename: 'NV-07 / GRIDFALL', difficulty: 'HARD', risk: 'HIGH', reward: '8,750 CR', duration: '21:15', success: 71, accent: 'magenta', objective: 'Blind a hostile surveillance grid for one perfect window.', target: 'Nexus Grid // East relay', skills: ['Grid warfare', 'Timing', 'Counter-ICE'] },
  { id: 'extraction', name: 'Neon Extraction', codename: 'NV-12 / LUMEN', difficulty: 'MEDIUM', risk: 'MED', reward: '5,600 CR', duration: '14:20', success: 83, accent: 'violet', objective: 'Pull a high-value asset from a quarantined memory vault.', target: 'Morrow Bank // Cold storage', skills: ['Cryptography', 'Forensics', 'Rapid exfil'] },
  { id: 'zero', name: 'Zero Hour', codename: 'NV-19 / CLOCK//0', difficulty: 'EXTREME', risk: 'CRITICAL', reward: '12,900 CR', duration: '31:00', success: 58, accent: 'amber', objective: 'Rewrite the countdown before the city-scale failsafe fires.', target: 'Axiom Authority // Core', skills: ['Exploit craft', 'Systems', 'Composure'] },
  { id: 'phantom', name: 'Phantom Vault', codename: 'NV-24 / EIDOLON', difficulty: 'HARD', risk: 'HIGH', reward: '9,420 CR', duration: '25:45', success: 76, accent: 'cyan', objective: 'Find the vault that officially does not exist.', target: 'Orpheus Cloud // Null zone', skills: ['Pattern analysis', 'Deception', 'Deep dive'] },
]

export const tools: Tool[] = [
  { id: 'proxy', name: 'Ghost Proxy', category: 'INFILTRATION', rarity: 'EPIC', power: 88, energy: 18, description: 'Reroutes your signature through nine impossible jurisdictions.', icon: '◈' },
  { id: 'decoder', name: 'Quantum Decoder', category: 'CRYPTOGRAPHY', rarity: 'LEGENDARY', power: 96, energy: 32, description: 'Collapses rotating keyspace into one navigable probability.', icon: '⌬' },
  { id: 'scanner', name: 'Neural Scanner', category: 'INTELLIGENCE', rarity: 'RARE', power: 74, energy: 12, description: 'Maps intent patterns hiding beneath routine network noise.', icon: '◎' },
  { id: 'key', name: 'Phantom Key', category: 'ACCESS', rarity: 'EPIC', power: 91, energy: 22, description: 'A one-use credential that remembers who you meant to be.', icon: '⌁' },
  { id: 'injector', name: 'Zero-Day Injector', category: 'OFFENSE', rarity: 'MYTHIC', power: 99, energy: 40, description: 'Opens a window where the target insists there is a wall.', icon: '✦' },
  { id: 'firewall', name: 'Spectral Firewall', category: 'DEFENSE', rarity: 'RARE', power: 79, energy: 15, description: 'Turns hostile attention into a harmless ghost signal.', icon: '⬡' },
]

export const activity = [
  ['02:41:09', 'AGENT VESPER', 'decrypted relay handshake', 'success'],
  ['02:39:54', 'SYSTEM', 'new anomaly detected in sector 04', 'warning'],
  ['02:36:12', 'AGENT ORBIT', 'uploaded target fingerprint', 'success'],
  ['02:31:47', 'SYSTEM', 'countermeasure pattern updated', 'info'],
  ['02:28:03', 'AGENT NOX', 'entered shadow channel', 'success'],
]

export const intelCards = [
  { id: 'i1', type: 'SUSPECT', title: 'MARA VENN', meta: 'DIRECTOR // HELIX BIODYNE', body: 'Access pattern overlaps with the archive shard twice in the last 72 hours.', tone: 'cyan', x: 6, y: 18 },
  { id: 'i2', type: 'VULNERABILITY', title: 'GHOST PORT 443', meta: 'SEVERITY // HIGH', body: 'A forgotten maintenance tunnel is still answering on a rotating certificate.', tone: 'magenta', x: 42, y: 11 },
  { id: 'i3', type: 'FILE', title: 'PROJECT EIDOLON', meta: 'CLASSIFICATION // RED', body: 'A deleted index references a vault outside the published topology.', tone: 'violet', x: 70, y: 28 },
  { id: 'i4', type: 'REPORT', title: 'NIGHTSHIFT / 004', meta: 'SOURCE // ORBIT', body: 'Security operators report a blue pulse before every false alarm.', tone: 'amber', x: 22, y: 62 },
  { id: 'i5', type: 'THREAT', title: 'ICE BLOOM', meta: 'CONFIDENCE // 81%', body: 'Adaptive countermeasure likely to propagate through linked nodes.', tone: 'magenta', x: 62, y: 66 },
]

export const networkNodes = [
  { id: 'core', label: 'COMMAND CORE', type: 'CORE', status: 'SECURE', security: 98, ip: '10.0.0.01', x: 50, y: 48 },
  { id: 'helix', label: 'HELIX ARCHIVE', type: 'SERVER', status: 'SCANNING', security: 72, ip: '10.44.07.12', x: 22, y: 24 },
  { id: 'relay', label: 'EAST RELAY', type: 'FIREWALL', status: 'ALERT', security: 88, ip: '10.44.09.08', x: 74, y: 22 },
  { id: 'morrow', label: 'MORROW COLDSTORE', type: 'SERVER', status: 'LOCKED', security: 91, ip: '10.31.22.04', x: 79, y: 71 },
  { id: 'agent', label: 'VESPER NODE', type: 'ENDPOINT', status: 'ACTIVE', security: 64, ip: '172.16.04.88', x: 18, y: 74 },
  { id: 'ghost', label: 'GHOST CHANNEL', type: 'CHANNEL', status: 'ENCRYPTED', security: 86, ip: '172.18.00.13', x: 50, y: 82 },
]
