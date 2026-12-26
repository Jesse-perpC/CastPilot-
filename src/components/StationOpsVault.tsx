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
  X,
  FileText,
  Upload,
  Search,
  Check,
  FolderOpen
} from 'lucide-react';

interface StationOpsVaultProps {
  addToast?: (message: string, type?: 'success' | 'info' | 'error') => void;
  onClose?: () => void;
}

export default function StationOpsVault({ addToast, onClose }: StationOpsVaultProps) {
  const [vaultState, setVaultState] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [activeOfficeId, setActiveOfficeId] = useState<string>('agent-ceo');
  const [chatInput, setChatInput] = useState<string>('');
  const [isSending, setIsSending] = useState<boolean>(false);
  const [editingPersona, setEditingPersona] = useState<boolean>(false);
  const [personaContent, setPersonaContent] = useState<string>('');

  // MAM & Artist Portal state
  const [activeSubTab, setActiveSubTab] = useState<'offices' | 'mam_catalog' | 'artist_portal' | 'requests'>('offices');
  const [catalogSearch, setCatalogSearch] = useState<string>('');
  
  // Independent artist upload form state
  const [artistTitle, setArtistTitle] = useState<string>('');
  const [artistName, setArtistName] = useState<string>('');
  const [artistAlbum, setArtistAlbum] = useState<string>('');
  const [artistGenre, setArtistGenre] = useState<string>('Indie');
  const [artistExplicit, setArtistExplicit] = useState<boolean>(false);
  const [waiverSigned, setWaiverSigned] = useState<boolean>(false);
  const [uploading, setUploading] = useState<boolean>(false);

  // Listener Request Test state
  const [requestQuery, setRequestQuery] = useState<string>('');
  const [listenerName, setListenerName] = useState<string>('');
  const [listenerShoutout, setListenerShoutout] = useState<string>('');
  const [requestResult, setRequestResult] = useState<any>(null);
  const [submittingReq, setSubmittingReq] = useState<boolean>(false);

  const fetchVaultState = async () => {
    try {
      const res = await fetch('/api/vault/state');
      const data = await res.json();
      if (data.success) {
        setVaultState(data);
        const current = data.agents.find((a: any) => a.id === activeOfficeId);
        if (current) setPersonaContent(current.persona);
      }
    } catch (err) {
      console.error(err);
      if (addToast) addToast("Failed to fetch Station Ops Vault state", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVaultState();
  }, []);

  const agents = vaultState?.agents || [];
  const catalog = vaultState?.catalog || [];
  const wishlist = vaultState?.wishlist || [];

  const activeAgent = agents.find((a: any) => a.id === activeOfficeId) || agents[0];

  useEffect(() => {
    if (activeAgent) {
      setPersonaContent(activeAgent.persona);
    }
  }, [activeOfficeId]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || isSending) return;

    const message = chatInput.trim();
    setChatInput('');
    setIsSending(true);

    try {
      const res = await fetch('/api/vault/agents/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ agentId: activeOfficeId, message })
      });
      const data = await res.json();
      if (data.success) {
        setVaultState((prev: any) => ({
          ...prev,
          agents: prev.agents.map((a: any) => a.id === data.agent.id ? data.agent : a)
        }));
        if (addToast) addToast(`Message processed by ${data.agent.name}`, "success");
      }
    } catch (err) {
      console.error(err);
      if (addToast) addToast("Failed to communicate with office agent", "error");
    } finally {
      setIsSending(false);
    }
  };

  const handleSavePersona = async () => {
    try {
      const res = await fetch('/api/vault/agents/persona', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ agentId: activeOfficeId, persona: personaContent })
      });
      const data = await res.json();
      if (data.success) {
        setVaultState((prev: any) => ({
          ...prev,
          agents: prev.agents.map((a: any) => a.id === data.agent.id ? data.agent : a)
        }));
        setEditingPersona(false);
        if (addToast) addToast(`Updated persona.md for ${activeAgent.name}`, "success");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleScanLocal = async () => {
    try {
      const res = await fetch('/api/vault/mam/scan-local', { method: 'POST' });
      const data = await res.json();
      if (data.success) {
        setVaultState((prev: any) => ({ ...prev, catalog: data.catalog }));
        if (addToast) addToast(`Scanned local host directory. Added "${data.addedTrack.title}"!`, "success");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleArtistUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!artistTitle || !artistName || !waiverSigned) {
      if (addToast) addToast("Please enter title, artist name, and sign the broadcast waiver.", "error");
      return;
    }

    setUploading(true);
    try {
      const res = await fetch('/api/vault/mam/artist-upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: artistTitle,
          artist: artistName,
          album: artistAlbum,
          genre: artistGenre,
          explicit: artistExplicit,
          waiverSigned
        })
      });
      const data = await res.json();
      if (data.success) {
        setVaultState((prev: any) => ({ ...prev, catalog: data.catalog }));
        setArtistTitle('');
        setArtistName('');
        setArtistAlbum('');
        setWaiverSigned(false);
        if (addToast) addToast(data.message, "success");
        setActiveSubTab('mam_catalog');
      } else {
        if (addToast) addToast(data.error || "Upload failed", "error");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setUploading(false);
    }
  };

  const handleSubmitRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!requestQuery.trim()) return;

    setSubmittingReq(true);
    setRequestResult(null);

    try {
      const res = await fetch('/api/vault/requests/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: requestQuery.trim(),
          listenerName: listenerName.trim() || 'Anonymous Listener',
          shoutout: listenerShoutout.trim()
        })
      });
      const data = await res.json();
      setRequestResult(data);
      if (data.success && data.injected) {
        if (addToast) addToast("Song request verified and injected into live playout rundown!", "success");
        fetchVaultState();
      } else {
        if (addToast) addToast(data.message || "Request evaluated by agents", "info");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSubmittingReq(false);
    }
  };

  if (loading || !vaultState) {
    return (
      <div className="fixed inset-0 z-50 bg-[#090d16] text-white flex flex-col items-center justify-center p-6">
        <RefreshCw className="h-8 w-8 text-sky-400 animate-spin mb-4" />
        <h2 className="text-base sm:text-lg font-display font-bold text-center">Loading Station Operations Vault & MAM...</h2>
        <p className="text-xs text-slate-400 text-center mt-1">Initializing 6 C-Suite Agent Offices & Local Drive Vault</p>
      </div>
    );
  }

  const filteredCatalog = catalog.filter((t: any) =>
    t.title.toLowerCase().includes(catalogSearch.toLowerCase()) ||
    t.artist.toLowerCase().includes(catalogSearch.toLowerCase()) ||
    t.genre.toLowerCase().includes(catalogSearch.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 bg-[#090d16]/98 backdrop-blur-2xl text-slate-100 flex flex-col overflow-hidden animate-fadeIn">
      {/* Top Header Bar */}
      <div className="bg-slate-950 border-b border-slate-800 px-4 sm:px-6 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0 shadow-2xl">
        <div className="flex items-center gap-3 min-w-0">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-purple-500/20 to-indigo-500/20 border border-purple-500/30 flex items-center justify-center text-purple-400 shadow-lg shrink-0">
            <Building2 className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-sm sm:text-base font-display font-bold tracking-tight text-white truncate">
                Station Operations Vault & Hybrid MAM HQ
              </h1>
              <span className="px-2 py-0.5 rounded-full text-[9px] sm:text-[10px] font-mono font-bold bg-purple-500/20 text-purple-300 border border-purple-500/30 shrink-0">
                MULTI-AGENT HIERARCHY ACTIVE
              </span>
            </div>
            <p className="text-[11px] sm:text-xs text-slate-400 truncate">
              CEO Aura, Program Director, Music Supervisor, Ad Traffic, Royalties & Compliance Offices
            </p>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2.5 shrink-0">
          <button
            onClick={fetchVaultState}
            className="px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700 font-semibold text-xs flex items-center gap-1.5 transition cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5 text-sky-400" />
            <span>Sync Vault</span>
          </button>

          {onClose && (
            <button
              onClick={onClose}
              className="p-2 sm:px-3.5 sm:py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700 font-semibold text-xs flex items-center gap-1 transition cursor-pointer"
            >
              <X className="h-4 w-4" />
              <span className="hidden sm:inline">Close Vault</span>
            </button>
          )}
        </div>
      </div>

      {/* Primary Sub-Navigation Tabs */}
      <div className="bg-slate-900/90 border-b border-slate-800 px-4 sm:px-6 py-2.5 flex items-center gap-2 overflow-x-auto shrink-0 no-scrollbar">
        <button
          onClick={() => setActiveSubTab('offices')}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 whitespace-nowrap shrink-0 ${
            activeSubTab === 'offices'
              ? 'bg-purple-600 text-white shadow-md'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Bot className="h-4 w-4" />
          <span>🏢 6 Virtual Agent Offices</span>
        </button>

        <button
          onClick={() => setActiveSubTab('mam_catalog')}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 whitespace-nowrap shrink-0 ${
            activeSubTab === 'mam_catalog'
              ? 'bg-purple-600 text-white shadow-md'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Disc className="h-4 w-4" />
          <span>💿 Hybrid MAM Catalog ({catalog.length})</span>
        </button>

        <button
          onClick={() => setActiveSubTab('artist_portal')}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 whitespace-nowrap shrink-0 ${
            activeSubTab === 'artist_portal'
              ? 'bg-purple-600 text-white shadow-md'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Upload className="h-4 w-4" />
          <span>🎤 Independent Artist Portal</span>
        </button>

        <button
          onClick={() => setActiveSubTab('requests')}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 whitespace-nowrap shrink-0 ${
            activeSubTab === 'requests'
              ? 'bg-purple-600 text-white shadow-md'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Radio className="h-4 w-4" />
          <span>📻 Live Listener Request Engine</span>
        </button>
      </div>

      {/* Main Vault Workspace */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
        {/* ================= TAB 1: 6 VIRTUAL AGENT OFFICES ================= */}
        {activeSubTab === 'offices' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Sidebar: Office Floorplan (6 Offices) */}
            <div className="lg:col-span-4 space-y-3">
              <div className="px-1 flex items-center justify-between">
                <span className="text-xs font-mono uppercase text-slate-400 font-bold">Office Floorplan ({agents.length})</span>
                <span className="text-[10px] text-emerald-400 font-mono">ALL SYSTEMS ONLINE</span>
              </div>

              <div className="space-y-2.5">
                {agents.map((agent: any) => {
                  const isActive = agent.id === activeOfficeId;
                  return (
                    <div
                      key={agent.id}
                      onClick={() => setActiveOfficeId(agent.id)}
                      className={`rounded-xl p-3.5 border transition-all cursor-pointer flex items-center gap-3 shadow-lg ${
                        isActive
                          ? 'bg-purple-950/60 border-purple-500 ring-2 ring-purple-500/30'
                          : 'bg-slate-950 border-slate-800 hover:bg-slate-900/60'
                      }`}
                    >
                      <img
                        src={agent.avatarUrl}
                        alt={agent.name}
                        className="h-10 w-10 rounded-xl object-cover border border-purple-500/50 shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1">
                          <h4 className="font-display font-bold text-white text-xs truncate">{agent.name}</h4>
                          <span className="text-[10px] font-mono text-emerald-400">{agent.efficiencyScore}%</span>
                        </div>
                        <p className="text-[11px] text-purple-300 font-medium truncate">{agent.role}</p>
                        <p className="text-[10px] text-slate-400 truncate mt-0.5">{agent.department}</p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* CEO Briefing & Quick Station Actions */}
              <div className="rounded-xl bg-slate-950 border border-slate-800 p-4 space-y-3">
                <div className="flex items-center gap-2 text-purple-300 font-bold text-xs">
                  <Sparkles className="h-4 w-4" />
                  <span>CEO Autonomous Heartbeat</span>
                </div>
                <p className="text-xs text-slate-400 leading-relaxed">
                  CEO Aura periodically monitors master station metrics (`/api/standards/status`), validates unrated tracks, and synchronizes cross-department tasks.
                </p>
                <button
                  onClick={async () => {
                    const res = await fetch('/api/studio/ceo-audit', { method: 'POST' });
                    const d = await res.json();
                    if (d.success && addToast) addToast(d.message, "success");
                    fetchVaultState();
                  }}
                  className="w-full py-2 bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs rounded-lg transition shadow-md shadow-purple-600/20 cursor-pointer"
                >
                  Trigger CEO Station Audit
                </button>
              </div>
            </div>

            {/* Main Split Workspace: 1-on-1 Chat + persona.md Editor */}
            <div className="lg:col-span-8 space-y-5">
              {/* Top Active Office Header */}
              <div className="rounded-2xl bg-slate-950 border border-purple-500/40 p-5 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3.5 min-w-0">
                  <img
                    src={activeAgent.avatarUrl}
                    alt={activeAgent.name}
                    className="h-12 w-12 rounded-xl object-cover border-2 border-purple-500 shrink-0 shadow-lg"
                  />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-display font-bold text-white text-sm sm:text-base truncate">{activeAgent.name}</h3>
                      <span className="px-2 py-0.5 rounded bg-purple-950 text-purple-300 border border-purple-700 text-[10px] font-mono font-semibold">
                        {activeAgent.officeLocation}
                      </span>
                    </div>
                    <p className="text-xs text-purple-400 font-medium truncate">{activeAgent.role} • {activeAgent.department}</p>
                    <p className="text-[11px] text-slate-400 truncate mt-1">Current Task: {activeAgent.currentTask}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => setEditingPersona(!editingPersona)}
                    className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-purple-300 border border-purple-700/60 font-semibold text-xs flex items-center gap-1.5 transition cursor-pointer"
                  >
                    <FileText className="h-3.5 w-3.5" />
                    <span>{editingPersona ? 'Close persona.md' : 'Edit persona.md'}</span>
                  </button>
                </div>
              </div>

              {/* Editable persona.md System Prompt Drawer */}
              {editingPersona && (
                <div className="rounded-2xl bg-slate-950 border border-purple-500/60 p-5 shadow-2xl space-y-3 animate-fadeIn">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-bold text-purple-300 uppercase tracking-wider">
                      System Instructions (`{activeAgent.officeLocation}persona.md`)
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono">Live In-Memory Override</span>
                  </div>
                  <textarea
                    rows={4}
                    value={personaContent}
                    onChange={(e) => setPersonaContent(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl p-3 text-xs text-slate-200 font-mono focus:outline-none focus:border-purple-500"
                  />
                  <div className="flex justify-end gap-2">
                    <button
                      onClick={() => setEditingPersona(false)}
                      className="px-3 py-1.5 rounded-lg bg-slate-900 text-slate-400 text-xs font-semibold"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleSavePersona}
                      className="px-4 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold"
                    >
                      Save & Apply Persona
                    </button>
                  </div>
                </div>
              )}

              {/* 1-on-1 Chat Stream */}
              <div className="rounded-2xl bg-slate-950 border border-slate-800 p-5 shadow-2xl space-y-4">
                <div className="flex items-center justify-between border-b border-slate-900 pb-3">
                  <span className="text-xs font-mono text-slate-400 uppercase font-bold">Secure Office Channel • {activeAgent.name}</span>
                  <span className="text-[10px] font-mono text-emerald-400 font-bold">Encrypted P2P Session</span>
                </div>

                <div className="space-y-3 max-h-80 overflow-y-auto pr-1 no-scrollbar">
                  {activeAgent.messages.map((msg: any) => (
                    <div
                      key={msg.id}
                      className={`flex flex-col max-w-full sm:max-w-2xl ${msg.sender === 'user' ? 'ml-auto items-end' : 'mr-auto items-start'}`}
                    >
                      <div className={`p-3.5 rounded-2xl text-xs leading-relaxed shadow-md ${
                        msg.sender === 'user'
                          ? 'bg-purple-600 text-white rounded-br-none'
                          : 'bg-slate-900 border border-slate-800 text-slate-200 rounded-bl-none'
                      }`}>
                        {msg.text}
                      </div>
                      <span className="text-[9px] font-mono text-slate-500 mt-1 px-1">{msg.timestamp}</span>
                    </div>
                  ))}
                </div>

                <form onSubmit={handleSendMessage} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 pt-2">
                  <input
                    type="text"
                    placeholder={`Give instructions or ask ${activeAgent.name} for departmental reports...`}
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-4 py-3 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-purple-500 shadow-inner"
                  />
                  <button
                    type="submit"
                    disabled={isSending || !chatInput.trim()}
                    className="px-5 py-3 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs flex items-center justify-center gap-2 transition disabled:opacity-50 shadow-lg shadow-purple-600/20 cursor-pointer"
                  >
                    <Send className="h-4 w-4 shrink-0" />
                    <span>{isSending ? 'Transmitting...' : 'Dispatch Order'}</span>
                  </button>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* ================= TAB 2: HYBRID MAM CATALOG ================= */}
        {activeSubTab === 'mam_catalog' && (
          <div className="space-y-6">
            <div className="rounded-2xl bg-gradient-to-r from-slate-950 via-slate-900 to-purple-950 border border-slate-800 p-5 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <h2 className="text-sm sm:text-base font-display font-bold text-white flex items-center gap-2">
                  <Disc className="h-4 w-4 text-purple-400 shrink-0" />
                  <span>Hybrid MAM Media Asset Vault (`/vault/media/catalog.json`)</span>
                </h2>
                <p className="text-xs text-slate-300">
                  Zero-cost, offline-capable catalog storing local audio files, ISRC tags, EBU R128 loudness metrics, and rights statuses (`Artist_Waiver`, `Blanket_CMO`, `Royalty_Free`).
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={handleScanLocal}
                  className="px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs flex items-center gap-2 transition shadow-lg shadow-purple-600/20 cursor-pointer"
                >
                  <FolderOpen className="h-4 w-4" />
                  <span>Scan Local Directory (`/hot/`)</span>
                </button>
              </div>
            </div>

            {/* Catalog Table */}
            <div className="rounded-2xl bg-slate-950 border border-slate-800 p-5 shadow-2xl space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="relative flex-1 max-w-md">
                  <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-500" />
                  <input
                    type="text"
                    placeholder="Search catalog by title, artist, or genre..."
                    value={catalogSearch}
                    onChange={(e) => setCatalogSearch(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl pl-10 pr-4 py-2 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-purple-500"
                  />
                </div>
                <span className="text-xs font-mono text-slate-400">{filteredCatalog.length} Catalog Records</span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs min-w-[700px]">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400 font-mono text-[10px] uppercase">
                      <th className="pb-3 px-3">Title & Artist</th>
                      <th className="pb-3 px-3">ISRC / Genre</th>
                      <th className="pb-3 px-3">Duration / LUFS</th>
                      <th className="pb-3 px-3">Rights Status</th>
                      <th className="pb-3 px-3">Rating</th>
                      <th className="pb-3 px-3">Plays / Requests</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-900">
                    {filteredCatalog.map((track: any) => (
                      <tr key={track.id} className="hover:bg-slate-900/50 transition">
                        <td className="py-3 px-3">
                          <div className="font-bold text-white">{track.title}</div>
                          <div className="text-[11px] text-slate-400">{track.artist} • {track.album}</div>
                        </td>
                        <td className="py-3 px-3">
                          <div className="font-mono text-slate-300 text-[11px]">{track.isrc}</div>
                          <div className="text-[10px] text-purple-400 font-medium">{track.genre}</div>
                        </td>
                        <td className="py-3 px-3 font-mono">
                          <div>{Math.floor(track.durationSec / 60)}:{(track.durationSec % 60).toString().padStart(2, '0')}</div>
                          <div className="text-[10px] text-slate-500">{track.lufs} LUFS</div>
                        </td>
                        <td className="py-3 px-3">
                          <span className={`px-2.5 py-0.5 rounded text-[10px] font-mono font-bold ${
                            track.rightsStatus === 'Artist_Waiver' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' :
                            track.rightsStatus === 'Blanket_CMO' ? 'bg-sky-500/20 text-sky-300 border border-sky-500/30' :
                            'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                          }`}>
                            {track.rightsStatus}
                          </span>
                        </td>
                        <td className="py-3 px-3 font-mono text-amber-400 font-bold">{track.ratingScore}/100</td>
                        <td className="py-3 px-3 font-mono text-slate-300">{track.playCount} plays ({track.requestCount} req)</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ================= TAB 3: INDEPENDENT ARTIST PORTAL ================= */}
        {activeSubTab === 'artist_portal' && (
          <div className="max-w-3xl mx-auto space-y-6">
            <div className="rounded-2xl bg-gradient-to-r from-purple-950 via-slate-900 to-slate-950 border border-purple-500/40 p-6 shadow-2xl">
              <h2 className="text-base font-display font-bold text-white mb-1 flex items-center gap-2">
                <Upload className="h-5 w-5 text-purple-400" />
                <span>Independent Artist Direct Submission Portal</span>
              </h2>
              <p className="text-xs text-slate-300 leading-relaxed">
                Submit audio tracks directly into CastPilot's Hybrid MAM Vault. By signing the <strong>Promotional Broadcast Waiver</strong>, you grant CastPilot blanket clearance to broadcast your track across our linear 24/7 channels and stream syndication nodes.
              </p>
            </div>

            <form onSubmit={handleArtistUpload} className="rounded-2xl bg-slate-950 border border-slate-800 p-6 shadow-2xl space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300">Track Title *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Neon Horizon"
                    value={artistTitle}
                    onChange={(e) => setArtistTitle(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-100 focus:outline-none focus:border-purple-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300">Artist / Band Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Synthia"
                    value={artistName}
                    onChange={(e) => setArtistName(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-100 focus:outline-none focus:border-purple-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300">Album / EP Title</label>
                  <input
                    type="text"
                    placeholder="e.g. Future Memories"
                    value={artistAlbum}
                    onChange={(e) => setArtistAlbum(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-100 focus:outline-none focus:border-purple-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300">Genre</label>
                  <select
                    value={artistGenre}
                    onChange={(e) => setArtistGenre(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-100 focus:outline-none focus:border-purple-500"
                  >
                    <option value="Electronic">Electronic</option>
                    <option value="Synthwave">Synthwave</option>
                    <option value="Indie">Indie Rock</option>
                    <option value="Hip Hop">Hip Hop</option>
                    <option value="Ambient">Ambient</option>
                    <option value="Classical">Classical</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <input
                  type="checkbox"
                  id="explicitCheck"
                  checked={artistExplicit}
                  onChange={(e) => setArtistExplicit(e.target.checked)}
                  className="rounded border-slate-700 bg-slate-900 text-purple-600 focus:ring-purple-500 h-4 w-4"
                />
                <label htmlFor="explicitCheck" className="text-xs text-slate-300 cursor-pointer">
                  Contains explicit lyrics (subject to watershed time restrictions: 09:00 PM - 06:00 AM)
                </label>
              </div>

              {/* Promotional Broadcast Waiver */}
              <div className="rounded-xl bg-purple-950/40 border border-purple-500/30 p-4 space-y-3">
                <div className="flex items-center gap-2 text-purple-300 font-bold text-xs">
                  <ShieldCheck className="h-4 w-4" />
                  <span>Promotional Broadcast Waiver Agreement</span>
                </div>
                <p className="text-[11px] text-slate-300 leading-relaxed">
                  By checking the box below, I warrant that I own or control all copyright and performing rights necessary for the broadcast of this audio file, and I grant CastPilot a royalty-free promotional broadcast waiver to distribute this track across linear and digital syndication nodes.
                </p>
                <div className="flex items-center gap-3 pt-1">
                  <input
                    type="checkbox"
                    id="waiverCheck"
                    required
                    checked={waiverSigned}
                    onChange={(e) => setWaiverSigned(e.target.checked)}
                    className="rounded border-slate-700 bg-slate-900 text-purple-600 focus:ring-purple-500 h-4 w-4"
                  />
                  <label htmlFor="waiverCheck" className="text-xs font-bold text-white cursor-pointer">
                    I have read and signed the Promotional Broadcast Waiver *
                  </label>
                </div>
              </div>

              <button
                type="submit"
                disabled={uploading || !waiverSigned}
                className="w-full py-3 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs flex items-center justify-center gap-2 transition disabled:opacity-50 shadow-lg shadow-purple-600/20 cursor-pointer"
              >
                <Upload className="h-4 w-4" />
                <span>{uploading ? 'Ingesting Audio & Normalizing LUFS...' : 'Submit Track to Vault Catalog'}</span>
              </button>
            </form>
          </div>
        )}

        {/* ================= TAB 4: LIVE LISTENER REQUEST ENGINE ================= */}
        {activeSubTab === 'requests' && (
          <div className="max-w-3xl mx-auto space-y-6">
            <div className="rounded-2xl bg-gradient-to-r from-slate-950 via-slate-900 to-purple-950 border border-slate-800 p-6 shadow-2xl space-y-3">
              <h2 className="text-base font-display font-bold text-white flex items-center gap-2">
                <Radio className="h-5 w-5 text-purple-400" />
                <span>Live Listener Request Engine (4-Step Agent Verification Pipeline)</span>
              </h2>
              <p className="text-xs text-slate-300 leading-relaxed">
                Test the listener request workflow. When a listener submits a song via chat (`!request`) or the public widget (`/?view=request`), our 4-step pipeline executes automatically:
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5 pt-2 text-xs font-mono">
                <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                  <div className="font-bold text-purple-400 mb-1">Step 1</div>
                  <div className="text-[11px] text-slate-300">Catalog Match / MusicBrainz Lookup</div>
                </div>
                <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                  <div className="font-bold text-purple-400 mb-1">Step 2</div>
                  <div className="text-[11px] text-slate-300">S&P Compliance (Watershed Filter)</div>
                </div>
                <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                  <div className="font-bold text-purple-400 mb-1">Step 3</div>
                  <div className="text-[11px] text-slate-300">Rights Verification (Waiver/CMO)</div>
                </div>
                <div className="p-3 rounded-xl bg-slate-900 border border-slate-800">
                  <div className="font-bold text-purple-400 mb-1">Step 4</div>
                  <div className="text-[11px] text-slate-300">Playout Injection & Shoutout</div>
                </div>
              </div>
            </div>

            {/* Request Submission Simulation Card */}
            <form onSubmit={handleSubmitRequest} className="rounded-2xl bg-slate-950 border border-slate-800 p-6 shadow-2xl space-y-4">
              <h3 className="text-sm font-semibold text-white font-display">Simulate Listener Song Request</h3>
              
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-300">Song Title or Artist Search Query *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Quantum Anthem or Unknown Track"
                  value={requestQuery}
                  onChange={(e) => setRequestQuery(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-100 focus:outline-none focus:border-purple-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300">Listener Name</label>
                  <input
                    type="text"
                    placeholder="e.g. Sarah J."
                    value={listenerName}
                    onChange={(e) => setListenerName(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-100 focus:outline-none focus:border-purple-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-300">On-Air Shoutout Message</label>
                  <input
                    type="text"
                    placeholder="e.g. Happy birthday to my brother!"
                    value={listenerShoutout}
                    onChange={(e) => setListenerShoutout(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-slate-100 focus:outline-none focus:border-purple-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submittingReq || !requestQuery.trim()}
                className="w-full py-3 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs flex items-center justify-center gap-2 transition disabled:opacity-50 shadow-lg shadow-purple-600/20 cursor-pointer"
              >
                <Radio className="h-4 w-4" />
                <span>{submittingReq ? 'Running 4-Step Agent Pipeline...' : 'Submit Request Through Agent Pipeline'}</span>
              </button>
            </form>

            {/* Request Pipeline Result Card */}
            {requestResult && (
              <div className={`rounded-2xl border p-5 shadow-2xl space-y-3 animate-fadeIn ${
                requestResult.success && requestResult.injected
                  ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-300'
                  : 'bg-amber-950/60 border-amber-500/40 text-amber-300'
              }`}>
                <div className="flex items-center gap-2 font-display font-bold text-sm">
                  {requestResult.success && requestResult.injected ? (
                    <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
                  ) : (
                    <AlertTriangle className="h-5 w-5 text-amber-400 shrink-0" />
                  )}
                  <span>Pipeline Result: Step {requestResult.step} Verified</span>
                </div>
                <p className="text-xs leading-relaxed">{requestResult.message || requestResult.shoutoutMessage}</p>
                {requestResult.shoutoutMessage && (
                  <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-800 font-mono text-xs text-sky-300">
                    {requestResult.shoutoutMessage}
                  </div>
                )}
              </div>
            )}

            {/* Wishlist Queue */}
            {wishlist.length > 0 && (
              <div className="rounded-2xl bg-slate-950 border border-slate-800 p-5 shadow-xl space-y-3">
                <h3 className="text-sm font-semibold text-white font-display">Listener Wishlist Queue (Missing Tracks)</h3>
                <div className="space-y-2">
                  {wishlist.map((w: any) => (
                    <div key={w.id} className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-xs flex items-center justify-between">
                      <div>
                        <div className="font-bold text-white">"{w.query}"</div>
                        <div className="text-[10px] text-slate-400">Requested by {w.listenerName} • {new Date(w.timestamp).toLocaleTimeString()}</div>
                      </div>
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-purple-950 text-purple-300 border border-purple-800">
                        {w.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
