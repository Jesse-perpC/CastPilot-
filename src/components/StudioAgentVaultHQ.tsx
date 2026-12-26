import React, { useState, useEffect } from 'react';
import {
  Building2,
  Users,
  Bot,
  Sparkles,
  Radio,
  Tv,
  DollarSign,
  ShieldCheck,
  Activity,
  Play,
  CheckCircle2,
  AlertTriangle,
  Send,
  RefreshCw,
  Clock,
  BarChart3,
  Disc,
  Layers,
  Zap,
  Lock,
  MessageSquare,
  Award,
  TrendingUp,
  Cpu,
  X
} from 'lucide-react';

interface StudioAgentVaultHQProps {
  addToast?: (message: string, type?: 'success' | 'info' | 'error') => void;
  onClose?: () => void;
}

export default function StudioAgentVaultHQ({ addToast, onClose }: StudioAgentVaultHQProps) {
  const [vaultData, setVaultData] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [activeSubTab, setActiveSubTab] = useState<'vault_offices' | 'music_rating' | 'playlist_clocks' | 'ads_traffic' | 'royalties'>('vault_offices');
  
  // Selected Agent in Vault for direct communication
  const [selectedAgentId, setSelectedAgentId] = useState<string>('agent-ceo');
  const [chatInput, setChatInput] = useState<string>('');
  const [isSending, setIsSending] = useState<boolean>(false);

  // Fetch Vault Data from server
  const fetchVault = async () => {
    try {
      const res = await fetch('/api/studio/vault');
      const data = await res.json();
      if (data.success) {
        setVaultData(data);
      }
    } catch (err) {
      console.error("Failed to fetch studio vault:", err);
      if (addToast) addToast("Failed to connect to Studio AI Agent Vault", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVault();
  }, []);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || isSending) return;

    const message = chatInput.trim();
    setChatInput('');
    setIsSending(true);

    try {
      const res = await fetch('/api/studio/agents/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ agentId: selectedAgentId, message })
      });
      const data = await res.json();
      if (data.success) {
        setVaultData((prev: any) => ({
          ...prev,
          agents: prev.agents.map((a: any) => a.id === data.agent.id ? data.agent : a)
        }));
        if (addToast) addToast(`Message processed by ${data.agent.name}`, "success");
      }
    } catch (err) {
      console.error(err);
      if (addToast) addToast("Failed to communicate with AI Agent", "error");
    } finally {
      setIsSending(false);
    }
  };

  const handleRunCeoAudit = async () => {
    try {
      const res = await fetch('/api/studio/ceo-audit', { method: 'POST' });
      const data = await res.json();
      if (data.success) {
        if (addToast) addToast(data.message, "success");
        fetchVault();
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (loading || !vaultData) {
    return (
      <div className="fixed inset-0 z-50 bg-[#090d16] text-white flex flex-col items-center justify-center p-6">
        <RefreshCw className="h-8 w-8 text-sky-400 animate-spin mb-4" />
        <h2 className="text-base sm:text-lg font-display font-bold text-center">Accessing Studio Operations & AI Agent Vault...</h2>
        <p className="text-xs text-slate-400 text-center mt-1">Authenticating C-Suite AI Directors & Broadcast Ledgers</p>
      </div>
    );
  }

  const agents = vaultData.agents || [];
  const musicTracks = vaultData.musicTracks || [];
  const playlistClocks = vaultData.playlistClocks || [];
  const adCampaigns = vaultData.adCampaigns || [];
  const royalties = vaultData.royalties || [];

  const selectedAgent = agents.find((a: any) => a.id === selectedAgentId) || agents[0];

  return (
    <div className="fixed inset-0 z-50 bg-[#090d16]/98 backdrop-blur-2xl text-slate-100 flex flex-col overflow-hidden animate-fadeIn">
      {/* Top Header Bar */}
      <div className="bg-slate-950 border-b border-slate-800 px-4 sm:px-6 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0 shadow-2xl">
        <div className="flex items-center gap-3 min-w-0">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-sky-500/20 to-indigo-500/20 border border-sky-500/30 flex items-center justify-center text-sky-400 shadow-lg shrink-0">
            <Building2 className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-sm sm:text-base font-display font-bold tracking-tight text-white truncate">
                Studio Operations & AI Vault
              </h1>
              <span className="px-2 py-0.5 rounded-full text-[9px] sm:text-[10px] font-mono font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 shrink-0">
                99.999% SLA UPTIME
              </span>
            </div>
            <p className="text-[11px] sm:text-xs text-slate-400 truncate">
              Autonomous C-Suite, Music Rotations, Clocks, Ads & Royalties
            </p>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2.5 shrink-0">
          <button
            onClick={handleRunCeoAudit}
            className="px-3 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 transition shadow-lg shadow-sky-500/20 cursor-pointer"
            title="CEO Agent executes a station-wide efficiency & compliance audit"
          >
            <Sparkles className="h-3.5 w-3.5 shrink-0" />
            <span className="hidden xs:inline">Run CEO Audit</span>
            <span className="xs:hidden">Audit</span>
          </button>
          
          {onClose && (
            <button
              onClick={onClose}
              className="p-2 sm:px-3.5 sm:py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700 font-semibold text-xs flex items-center gap-1 transition cursor-pointer"
              title="Exit Vault HQ"
            >
              <X className="h-4 w-4" />
              <span className="hidden sm:inline">Exit HQ</span>
            </button>
          )}
        </div>
      </div>

      {/* Sub-Navigation Tabs */}
      <div className="bg-slate-900/90 border-b border-slate-800 px-4 sm:px-6 py-2.5 flex items-center gap-2 overflow-x-auto shrink-0 no-scrollbar">
        <button
          onClick={() => setActiveSubTab('vault_offices')}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 whitespace-nowrap shrink-0 ${
            activeSubTab === 'vault_offices'
              ? 'bg-sky-500 text-slate-950 shadow-md'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Bot className="h-4 w-4" />
          <span>🏛️ AI Offices ({agents.length})</span>
        </button>

        <button
          onClick={() => setActiveSubTab('music_rating')}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 whitespace-nowrap shrink-0 ${
            activeSubTab === 'music_rating'
              ? 'bg-sky-500 text-slate-950 shadow-md'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Disc className="h-4 w-4" />
          <span>🎵 Music & Rotation</span>
        </button>

        <button
          onClick={() => setActiveSubTab('playlist_clocks')}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 whitespace-nowrap shrink-0 ${
            activeSubTab === 'playlist_clocks'
              ? 'bg-sky-500 text-slate-950 shadow-md'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Clock className="h-4 w-4" />
          <span>🕒 Playlist Clocks</span>
        </button>

        <button
          onClick={() => setActiveSubTab('ads_traffic')}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 whitespace-nowrap shrink-0 ${
            activeSubTab === 'ads_traffic'
              ? 'bg-sky-500 text-slate-950 shadow-md'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <DollarSign className="h-4 w-4" />
          <span>📺 Ads & SCTE-35</span>
        </button>

        <button
          onClick={() => setActiveSubTab('royalties')}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 whitespace-nowrap shrink-0 ${
            activeSubTab === 'royalties'
              ? 'bg-sky-500 text-slate-950 shadow-md'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Award className="h-4 w-4" />
          <span>💸 Royalties & V4V</span>
        </button>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
        {/* ================= TAB 1: VAULT OFFICES & AI AGENTS ================= */}
        {activeSubTab === 'vault_offices' && (
          <div className="space-y-6">
            {/* Overview Banner */}
            <div className="rounded-2xl bg-gradient-to-r from-sky-950/70 via-slate-900 to-purple-950/70 border border-sky-500/30 p-4 sm:p-5 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <h2 className="text-sm sm:text-base font-display font-bold text-white flex items-center gap-2">
                  <Lock className="h-4 w-4 text-amber-400 shrink-0" />
                  <span>The Vault Office Space: Autonomous C-Suite & Department Directors</span>
                </h2>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Each AI agent has an allocated office desk inside the vault. CEO <strong>Aura</strong> oversees operations, while <strong>Aria</strong> (Music), <strong>Orion</strong> (TV), <strong>Lexi</strong> (Ads), <strong>Remus</strong> (Royalties), and <strong>Secura</strong> (Compliance) run their respective divisions. Click any agent to visit their office and chat directly.
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-xs font-mono text-sky-400 font-bold">
                  Active Agents: {agents.length}/6 Online
                </span>
              </div>
            </div>

            {/* Agent Office Desks Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
              {agents.map((agent: any) => {
                const isSelected = agent.id === selectedAgentId;
                return (
                  <div
                    key={agent.id}
                    onClick={() => setSelectedAgentId(agent.id)}
                    className={`rounded-2xl p-4 sm:p-5 border transition-all cursor-pointer flex flex-col justify-between shadow-xl ${
                      isSelected
                        ? 'bg-slate-900 border-sky-500 ring-2 ring-sky-500/30 shadow-sky-500/10'
                        : 'bg-slate-950 border-slate-800 hover:border-slate-700 hover:bg-slate-900/60'
                    }`}
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <img
                            src={agent.avatarUrl}
                            alt={agent.name}
                            className="h-11 w-11 sm:h-12 sm:w-12 rounded-xl object-cover border border-sky-500/40 shadow-md shrink-0"
                          />
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <h3 className="font-display font-bold text-white text-sm truncate">{agent.name}</h3>
                              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-ping shrink-0" />
                            </div>
                            <p className="text-[11px] text-sky-400 font-medium truncate">{agent.role}</p>
                          </div>
                        </div>
                        <span className="px-2 py-0.5 rounded text-[9px] font-mono bg-slate-900 text-slate-400 border border-slate-800 shrink-0">
                          {agent.officeLocation}
                        </span>
                      </div>

                      <div className="space-y-2 bg-slate-900/80 p-3 rounded-xl border border-slate-800/80 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="text-slate-400">Department:</span>
                          <span className="text-slate-200 font-semibold">{agent.department}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-slate-400">Efficiency:</span>
                          <span className="text-emerald-400 font-mono font-bold">{agent.efficiencyScore}%</span>
                        </div>
                        <div className="text-[11px] text-slate-300 pt-1 border-t border-slate-800 leading-normal">
                          <strong className="text-sky-300">Task:</strong> {agent.currentTask}
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-900 flex items-center justify-between gap-2 text-xs">
                      <span className="text-slate-400 text-[10px] truncate">
                        {agent.lastLog}
                      </span>
                      <span className={`px-2.5 py-1 rounded-lg font-bold text-[10px] flex items-center gap-1 shrink-0 ${
                        isSelected ? 'bg-sky-500 text-slate-950' : 'bg-slate-900 text-sky-400 border border-sky-500/30'
                      }`}>
                        <MessageSquare className="h-3 w-3" />
                        <span>{isSelected ? 'In Office' : 'Visit'}</span>
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Selected Agent Direct Communication Console (Chat Box) */}
            <div className="rounded-2xl bg-slate-950 border border-sky-500/40 p-4 sm:p-6 shadow-2xl space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-900 pb-4">
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={selectedAgent.avatarUrl}
                    alt={selectedAgent.name}
                    className="h-10 w-10 rounded-xl object-cover border border-sky-500 shrink-0"
                  />
                  <div className="min-w-0">
                    <h3 className="font-display font-bold text-white text-sm flex flex-wrap items-center gap-2">
                      <span className="truncate">Direct Office Channel: {selectedAgent.name}</span>
                      <span className="px-2 py-0.5 rounded bg-sky-500/20 text-sky-300 border border-sky-500/30 text-[10px] font-mono">
                        {selectedAgent.role}
                      </span>
                    </h3>
                    <p className="text-xs text-slate-400 truncate">{selectedAgent.officeLocation} • {selectedAgent.department}</p>
                  </div>
                </div>
                <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0">
                  <span className="text-xs font-mono text-emerald-400 font-bold bg-emerald-950/60 px-2.5 py-1 rounded border border-emerald-800/60">
                    STATUS: {selectedAgent.status.toUpperCase()}
                  </span>
                </div>
              </div>

              {/* Chat Messages Stream */}
              <div className="space-y-3 max-h-72 sm:max-h-80 overflow-y-auto pr-1 no-scrollbar">
                {selectedAgent.messages.map((msg: any) => (
                  <div
                    key={msg.id}
                    className={`flex flex-col max-w-full sm:max-w-2xl ${msg.sender === 'user' ? 'ml-auto items-end' : 'mr-auto items-start'}`}
                  >
                    <div className={`p-3.5 rounded-2xl text-xs leading-relaxed shadow-md ${
                      msg.sender === 'user'
                        ? 'bg-sky-600 text-white rounded-br-none'
                        : 'bg-slate-900 border border-slate-800 text-slate-200 rounded-bl-none'
                    }`}>
                      {msg.text}
                    </div>
                    <span className="text-[9px] font-mono text-slate-500 mt-1 px-1">{msg.timestamp}</span>
                  </div>
                ))}
              </div>

              {/* Input Form */}
              <form onSubmit={handleSendMessage} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 pt-2">
                <input
                  type="text"
                  placeholder={`Send instructions to ${selectedAgent.name}...`}
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-sky-500 shadow-inner"
                />
                <button
                  type="submit"
                  disabled={isSending || !chatInput.trim()}
                  className="px-5 py-3 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 transition disabled:opacity-50 shadow-lg shadow-sky-500/20 cursor-pointer"
                >
                  <Send className="h-4 w-4 shrink-0" />
                  <span>{isSending ? 'Sending...' : 'Send Directive'}</span>
                </button>
              </form>
            </div>
          </div>
        )}

        {/* ================= TAB 2: MUSIC RATING & ROTATIONS ================= */}
        {activeSubTab === 'music_rating' && (
          <div className="space-y-6">
            <div className="rounded-2xl bg-gradient-to-r from-slate-950 via-slate-900 to-indigo-950 border border-slate-800 p-4 sm:p-5 shadow-xl">
              <h2 className="text-sm sm:text-base font-display font-bold text-white mb-2">How Studios Rate Music & Determine Rotations</h2>
              <p className="text-xs text-slate-300 leading-relaxed">
                Music Directors and AI Curation Agents analyze continuous streaming telemetry, skip ratios (&lt;15% is elite), hook test scores (listener retention in first 5 seconds), familiarity surveys, and listener burn factors (fatigue). Songs are categorized into rigid rotation tiers:
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 mt-4 text-xs">
                <div className="p-3 rounded-xl bg-slate-900 border border-sky-500/30">
                  <div className="font-bold text-sky-400 mb-1">⚡ Power Rotation</div>
                  <p className="text-[11px] text-slate-400">Played every 2-3 hours. High familiarity & hook scores.</p>
                </div>
                <div className="p-3 rounded-xl bg-slate-900 border border-indigo-500/30">
                  <div className="font-bold text-indigo-400 mb-1">📻 Medium Rotation</div>
                  <p className="text-[11px] text-slate-400">Played every 4-6 hours. Strong recurrents & emerging hits.</p>
                </div>
                <div className="p-3 rounded-xl bg-slate-900 border border-purple-500/30">
                  <div className="font-bold text-purple-400 mb-1">🌙 Light Rotation</div>
                  <p className="text-[11px] text-slate-400">Played 1-2 times daily. Specialized or secondary tracks.</p>
                </div>
                <div className="p-3 rounded-xl bg-slate-900 border border-amber-500/30">
                  <div className="font-bold text-amber-400 mb-1">🏆 Gold / Classics</div>
                  <p className="text-[11px] text-slate-400">Timeless hits with 95%+ familiarity and zero listener burn.</p>
                </div>
                <div className="p-3 rounded-xl bg-slate-900 border border-rose-500/30 sm:col-span-2 lg:col-span-1">
                  <div className="font-bold text-rose-400 mb-1">🧪 Testing Lab</div>
                  <p className="text-[11px] text-slate-400">New tracks undergoing pilot callouts and hook test analysis.</p>
                </div>
              </div>
            </div>

            {/* Music Catalog Table */}
            <div className="rounded-2xl bg-slate-950 border border-slate-800 p-4 sm:p-5 shadow-xl">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold text-white font-display">Active Studio Music Catalog & Telemetry</h3>
                <span className="text-xs font-mono text-slate-400">{musicTracks.length} Track Database</span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs min-w-[650px]">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400 font-mono text-[10px] uppercase">
                      <th className="pb-3 px-3">Track Title & Artist</th>
                      <th className="pb-3 px-3">Rotation Tier</th>
                      <th className="pb-3 px-3">Skip Ratio</th>
                      <th className="pb-3 px-3">Hook Score</th>
                      <th className="pb-3 px-3">Familiarity</th>
                      <th className="pb-3 px-3">Burn Factor</th>
                      <th className="pb-3 px-3">Total Streams</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-900">
                    {musicTracks.map((track: any) => (
                      <tr key={track.id} className="hover:bg-slate-900/50 transition">
                        <td className="py-3 px-3">
                          <div className="font-bold text-white">{track.title}</div>
                          <div className="text-[11px] text-slate-400">{track.artist} • {track.album}</div>
                        </td>
                        <td className="py-3 px-3">
                          <span className={`px-2.5 py-1 rounded-full text-[10px] font-mono font-bold uppercase ${
                            track.rotationTier === 'power' ? 'bg-sky-500/20 text-sky-400 border border-sky-500/30' :
                            track.rotationTier === 'medium' ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30' :
                            track.rotationTier === 'gold' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' :
                            track.rotationTier === 'light' ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30' :
                            'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                          }`}>
                            {track.rotationTier}
                          </span>
                        </td>
                        <td className="py-3 px-3 font-mono font-bold text-emerald-400">{track.skipRatioPct}%</td>
                        <td className="py-3 px-3 font-mono text-sky-300">{track.hookTestScore}/100</td>
                        <td className="py-3 px-3 font-mono text-slate-200">{track.familiarityScore}%</td>
                        <td className="py-3 px-3 font-mono text-amber-400">{track.burnFactor}%</td>
                        <td className="py-3 px-3 font-mono text-slate-300">{track.streamingStreams.toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ================= TAB 3: PLAYLIST CLOCKS ================= */}
        {activeSubTab === 'playlist_clocks' && (
          <div className="space-y-6">
            <div className="rounded-2xl bg-slate-950 border border-slate-800 p-4 sm:p-5 shadow-xl">
              <h2 className="text-sm sm:text-base font-display font-bold text-white mb-2">How Studios Decide Show Playlists & Clocks</h2>
              <p className="text-xs text-slate-300 leading-relaxed">
                Broadcasters divide each hour into a precise pie chart called a <strong>Music Scheduling Clock</strong>. Clocks guarantee predictable audience flow by dictating when Power hits, Station IDs, commercial pods, and talk segments occur. Strict rules prevent artist separation (e.g. no same artist within 120 mins) and tempo collision.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {playlistClocks.map((clock: any, idx: number) => (
                <div key={idx} className="rounded-2xl bg-slate-950 border border-slate-800 p-4 sm:p-5 shadow-xl space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-900 pb-3">
                    <h3 className="text-sm font-semibold text-white font-display flex items-center gap-2">
                      <Clock className="h-4 w-4 text-sky-400 shrink-0" />
                      <span>{clock.hourName}</span>
                    </h3>
                    <span className="text-xs font-mono px-2 py-0.5 rounded bg-sky-500/10 text-sky-400 border border-sky-500/20 self-start sm:self-auto">
                      {clock.category}
                    </span>
                  </div>

                  <div className="space-y-2">
                    {clock.slots.map((slot: any, sIdx: number) => (
                      <div key={sIdx} className="flex items-center justify-between p-2.5 rounded-xl bg-slate-900 border border-slate-800/80 text-xs gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <span className="font-mono font-bold text-sky-400 w-10 shrink-0 text-right">:{slot.minute < 10 ? '0' + slot.minute : slot.minute}</span>
                          <div className="min-w-0">
                            <div className="font-semibold text-white truncate">{slot.title}</div>
                            <span className="text-[10px] font-mono uppercase text-slate-400 truncate">{slot.elementType.replace('_', ' ')}</span>
                          </div>
                        </div>
                        <span className="font-mono text-slate-400 text-xs shrink-0">{slot.durationMin} min</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ================= TAB 4: ADS, CPM & SCTE-35 SPLICING ================= */}
        {activeSubTab === 'ads_traffic' && (
          <div className="space-y-6">
            <div className="rounded-2xl bg-gradient-to-r from-sky-950 via-slate-900 to-slate-950 border border-sky-500/30 p-4 sm:p-5 shadow-xl">
              <h2 className="text-sm sm:text-base font-display font-bold text-white mb-2">How Advertisements & SCTE-35 Splicing Work in Broadcast</h2>
              <p className="text-xs text-slate-300 leading-relaxed">
                Advertisers buy spot avails calculated by <strong>CPM</strong> (Cost Per Mille / Thousand Impressions). During linear playout, automated controllers inject <strong>SCTE-35 cue tones</strong> into the transport stream. Downstream cable headends and OTT HLS/DASH packagers detect these digital markers to seamlessly splice in targeted or local commercial pods without missing a single frame.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="rounded-xl bg-slate-950 border border-slate-800 p-4 space-y-1">
                <span className="text-[10px] font-mono text-slate-400 uppercase">Average CPM Yield</span>
                <div className="text-lg sm:text-xl font-bold font-mono text-sky-400">$31.50 USD</div>
                <p className="text-[10px] text-emerald-400">+14% vs last quarter</p>
              </div>
              <div className="rounded-xl bg-slate-950 border border-slate-800 p-4 space-y-1">
                <span className="text-[10px] font-mono text-slate-400 uppercase">Ad Avails Fill Rate</span>
                <div className="text-lg sm:text-xl font-bold font-mono text-emerald-400">98.4%</div>
                <p className="text-[10px] text-slate-400">Fully monetized linear pods</p>
              </div>
              <div className="rounded-xl bg-slate-950 border border-slate-800 p-4 space-y-1">
                <span className="text-[10px] font-mono text-slate-400 uppercase">Total Ad Revenue (MTD)</span>
                <div className="text-lg sm:text-xl font-bold font-mono text-indigo-300">$46,465.00 USD</div>
                <p className="text-[10px] text-slate-400">Programmatic DAI Active</p>
              </div>
            </div>

            {/* Active Ad Campaign Table */}
            <div className="rounded-2xl bg-slate-950 border border-slate-800 p-4 sm:p-5 shadow-xl">
              <h3 className="text-sm font-semibold text-white font-display mb-4">Active Ad Campaign Contracts & SCTE-35 Cues</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs min-w-[650px]">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400 font-mono text-[10px] uppercase">
                      <th className="pb-3 px-3">Advertiser & Campaign</th>
                      <th className="pb-3 px-3">Duration</th>
                      <th className="pb-3 px-3">CPM Rate</th>
                      <th className="pb-3 px-3">Impressions</th>
                      <th className="pb-3 px-3">Total Revenue</th>
                      <th className="pb-3 px-3">SCTE-35 Trigger</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-900">
                    {adCampaigns.map((ad: any) => (
                      <tr key={ad.id} className="hover:bg-slate-900/50 transition">
                        <td className="py-3 px-3">
                          <div className="font-bold text-white">{ad.title}</div>
                          <div className="text-[11px] text-sky-400">{ad.advertiser}</div>
                        </td>
                        <td className="py-3 px-3 font-mono">{ad.durationSec}s</td>
                        <td className="py-3 px-3 font-mono text-emerald-400">${ad.cpmUsd.toFixed(2)}</td>
                        <td className="py-3 px-3 font-mono text-slate-300">{ad.impressionsDelivered.toLocaleString()}</td>
                        <td className="py-3 px-3 font-mono font-bold text-sky-300">${ad.revenueUsd.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                        <td className="py-3 px-3 font-mono text-[11px] text-amber-300">{ad.scte35CueType}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ================= TAB 5: REMUNERATION & ROYALTIES ================= */}
        {activeSubTab === 'royalties' && (
          <div className="space-y-6">
            <div className="rounded-2xl bg-gradient-to-r from-purple-950 via-slate-900 to-slate-950 border border-purple-500/30 p-4 sm:p-5 shadow-xl">
              <h2 className="text-sm sm:text-base font-display font-bold text-white mb-2">How Music Artist Remuneration & Royalties Work</h2>
              <p className="text-xs text-slate-300 leading-relaxed">
                Broadcasting music generates multiple income streams:<br/>
                1. <strong>Performance Royalties (PROs like ASCAP, BMI, SESAC)</strong> collect public performance fees from radio, TV, and streaming, paying songwriters and publishers based on broadcast As-Run logs.<br/>
                2. <strong>Digital Royalties (SoundExchange)</strong> collect fees for satellite/internet radio, paying featured artists (45%) and session musicians (5%).<br/>
                3. <strong>Value-for-Value (V4V) Lightning Splits</strong> allow instant micropayments to flow directly from listener wallets to artist and producer wallets without intermediary delays.
              </p>
            </div>

            {/* Royalty Ledger Table */}
            <div className="rounded-2xl bg-slate-950 border border-slate-800 p-4 sm:p-5 shadow-xl">
              <h3 className="text-sm font-semibold text-white font-display mb-4">Transparent Royalty & Remuneration Ledger</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs min-w-[700px]">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400 font-mono text-[10px] uppercase">
                      <th className="pb-3 px-3">Track & Artist</th>
                      <th className="pb-3 px-3">PRO / Agency</th>
                      <th className="pb-3 px-3">Total Collected</th>
                      <th className="pb-3 px-3">Artist Share (50%)</th>
                      <th className="pb-3 px-3">Songwriter Share</th>
                      <th className="pb-3 px-3">Publisher Share</th>
                      <th className="pb-3 px-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-900">
                    {royalties.map((roy: any) => (
                      <tr key={roy.id} className="hover:bg-slate-900/50 transition">
                        <td className="py-3 px-3">
                          <div className="font-bold text-white">{roy.trackTitle}</div>
                          <div className="text-[11px] text-slate-400">{roy.artistName}</div>
                        </td>
                        <td className="py-3 px-3">
                          <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-purple-500/20 text-purple-300 border border-purple-500/30">
                            {roy.proType}
                          </span>
                        </td>
                        <td className="py-3 px-3 font-mono font-bold text-sky-400">${roy.totalCollectedUsd.toFixed(2)}</td>
                        <td className="py-3 px-3 font-mono text-emerald-400">${roy.artistShareUsd.toFixed(2)}</td>
                        <td className="py-3 px-3 font-mono text-slate-300">${roy.songwriterShareUsd.toFixed(2)}</td>
                        <td className="py-3 px-3 font-mono text-slate-300">${roy.publisherShareUsd.toFixed(2)}</td>
                        <td className="py-3 px-3">
                          <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                            {roy.status.toUpperCase()}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
