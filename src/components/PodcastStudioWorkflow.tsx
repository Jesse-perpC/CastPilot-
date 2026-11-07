import React, { useState, useEffect } from 'react';
import {
  Mic,
  FileText,
  ShieldCheck,
  Volume2,
  Share2,
  Sparkles,
  BookOpen,
  Plus,
  Trash2,
  Edit3,
  Play,
  Pause,
  RotateCcw,
  CheckCircle2,
  AlertTriangle,
  Radio,
  Rss,
  Zap,
  Globe,
  Sliders,
  Compass,
  ArrowRight,
  ExternalLink,
  ChevronDown,
  Layers,
  Terminal,
  UploadCloud,
  FileCheck,
  Check,
  Copy
} from 'lucide-react';
import {
  PodcastEpisodeData,
  PodcastSourceDocument,
  PodcastGroundedLine,
  PodcastComplianceReport,
  ScheduleItem
} from '../types';

interface PodcastStudioWorkflowProps {
  channelName: string;
  addToast: (message: string, type: 'success' | 'error' | 'info') => void;
  onSendToSchedule?: (item: Partial<ScheduleItem>) => void;
}

export default function PodcastStudioWorkflow({
  channelName,
  addToast,
  onSendToSchedule
}: PodcastStudioWorkflowProps) {
  const [episodes, setEpisodes] = useState<PodcastEpisodeData[]>([]);
  const [selectedEpId, setSelectedEpId] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);

  // Active sub-stage
  const [activeStage, setActiveStage] = useState<'sources' | 'research' | 'script' | 'compliance' | 'synthesis' | 'syndication'>('sources');

  // Stage 1: Topic Research state
  const [researchTopic, setResearchTopic] = useState<string>('');
  const [isResearching, setIsResearching] = useState<boolean>(false);
  const [researchResult, setResearchResult] = useState<any | null>(null);

  // Source upload state
  const [newDocName, setNewDocName] = useState<string>('');
  const [newDocType, setNewDocType] = useState<'article' | 'pdf' | 'notes' | 'web'>('article');
  const [newDocContent, setNewDocContent] = useState<string>('');
  const [showAddDocModal, setShowAddDocModal] = useState<boolean>(false);

  // Script Generator parameters
  const [host1Name, setHost1Name] = useState<string>('Alex (Lead Host)');
  const [host2Name, setHost2Name] = useState<string>('Morgan (Co-Host & Analyst)');
  const [scriptTone, setScriptTone] = useState<string>('conversational');
  const [targetDurationMin, setTargetDurationMin] = useState<number>(3);
  const [isGeneratingScript, setIsGeneratingScript] = useState<boolean>(false);

  // Human-in-the-loop line editor
  const [editingLineId, setEditingLineId] = useState<string | null>(null);
  const [editLineText, setEditLineText] = useState<string>('');
  const [editLineEmotion, setEditLineEmotion] = useState<'curious' | 'excited' | 'analytical' | 'humorous' | 'empathetic' | 'serious'>('curious');
  const [editLineWpm, setEditLineWpm] = useState<number>(140);

  // Compliance Audit state
  const [isAuditingCompliance, setIsAuditingCompliance] = useState<boolean>(false);

  // Voice Synthesis & Preview state
  const [isSynthesizing, setIsSynthesizing] = useState<boolean>(false);
  const [isPlayingAudio, setIsPlayingAudio] = useState<boolean>(false);
  const [currentlyPlayingLineIndex, setCurrentlyPlayingLineIndex] = useState<number>(-1);
  const [ttsEngine, setTtsEngine] = useState<'mimo' | 'gemini'>('mimo');

  // Syndication state
  const [lightningAddress, setLightningAddress] = useState<string>('castpilot@getalby.com');
  const [lightningSplit, setLightningSplit] = useState<number>(85);
  const [copiedFeed, setCopiedFeed] = useState<boolean>(false);

  // Fetch episodes on mount
  const fetchEpisodes = async () => {
    try {
      const res = await fetch('/api/podcast/episodes');
      const data = await res.json();
      if (data.episodes) {
        setEpisodes(data.episodes);
        if (data.episodes.length > 0 && !selectedEpId) {
          setSelectedEpId(data.episodes[0].id);
          setResearchTopic(data.episodes[0].topic);
        }
      }
    } catch (err) {
      console.error("Failed to fetch podcast episodes:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEpisodes();
  }, []);

  const activeEp = episodes.find(e => e.id === selectedEpId) || episodes[0];

  useEffect(() => {
    if (activeEp) {
      setResearchTopic(activeEp.topic);
      if (activeEp.lightningAddress) setLightningAddress(activeEp.lightningAddress);
      if (activeEp.lightningSplitPct) setLightningSplit(activeEp.lightningSplitPct);
    }
  }, [selectedEpId]);

  // Create new episode
  const handleCreateEpisode = async () => {
    try {
      const res = await fetch('/api/podcast/episodes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: `New Episode: ${channelName} Briefing`,
          topic: "Decentralized AI & Media Protocols",
          channelName
        })
      });
      const data = await res.json();
      if (data.success) {
        setEpisodes(prev => [data.episode, ...prev]);
        setSelectedEpId(data.episode.id);
        setActiveStage('sources');
        addToast("Created new sovereign podcast episode draft!", "success");
      }
    } catch {
      addToast("Failed to create episode", "error");
    }
  };

  // Add source document (Vozonda ingestion)
  const handleAddSourceDoc = async () => {
    if (!newDocContent.trim() || !newDocName.trim()) {
      addToast("Please provide document title and content.", "error");
      return;
    }

    try {
      const res = await fetch(`/api/podcast/episodes/${activeEp.id}/sources`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newDocName,
          type: newDocType,
          content: newDocContent
        })
      });
      const data = await res.json();
      if (data.success) {
        setEpisodes(prev => prev.map(e => e.id === activeEp.id ? data.episode : e));
        setNewDocName('');
        setNewDocContent('');
        setShowAddDocModal(false);
        addToast(`Ingested "${data.document.name}" into Vozonda source vault!`, "success");
      }
    } catch {
      addToast("Failed to upload source document", "error");
    }
  };

  // Delete source document
  const handleDeleteSourceDoc = async (docId: string) => {
    try {
      const res = await fetch(`/api/podcast/episodes/${activeEp.id}/sources/${docId}`, {
        method: 'DELETE'
      });
      const data = await res.json();
      if (data.success) {
        setEpisodes(prev => prev.map(e => e.id === activeEp.id ? data.episode : e));
        addToast("Source document removed from knowledge base.", "info");
      }
    } catch {
      addToast("Failed to delete document", "error");
    }
  };

  // STAGE 1: Topic Research (questionjie-max)
  const handleRunResearch = async () => {
    if (!researchTopic.trim()) {
      addToast("Please enter a research topic.", "error");
      return;
    }
    setIsResearching(true);
    addToast(`Dispatching research agent for "${researchTopic}"...`, "info");

    try {
      const res = await fetch('/api/podcast/research', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: researchTopic,
          channelName,
          depth: "in-depth"
        })
      });
      const data = await res.json();
      if (data.success) {
        setResearchResult(data.research);
        addToast("Research completed! Extracted key pillars, data points, and discussion angles.", "success");
      }
    } catch {
      addToast("Failed to execute topic research", "error");
    } finally {
      setIsResearching(false);
    }
  };

  // Import research findings as a new source document
  const handleAdoptResearchAsSource = async () => {
    if (!researchResult) return;
    const content = `--- TOPIC RESEARCH BRIEFING: ${researchTopic} ---\nSummary: ${researchResult.summary || ''}\n\n` +
      (researchResult.pillars || []).map((p: any) => `## ${p.title}\n${p.context}\nFacts:\n- ${p.keyFacts?.join('\n- ')}`).join('\n\n') +
      `\n\nDiscussion Angles:\n- ${researchResult.discussionAngles?.join('\n- ')}`;

    try {
      const res = await fetch(`/api/podcast/episodes/${activeEp.id}/sources`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: `Research Briefing: ${researchTopic.slice(0, 30)}`,
          type: 'notes',
          content
        })
      });
      const data = await res.json();
      if (data.success) {
        setEpisodes(prev => prev.map(e => e.id === activeEp.id ? data.episode : e));
        addToast("Research briefing saved to Vozonda Knowledge Base!", "success");
        setActiveStage('sources');
      }
    } catch {
      addToast("Failed to adopt research", "error");
    }
  };

  // STAGE 2: Generate Grounded Script (Vozonda + questionjie-max)
  const handleGenerateScript = async () => {
    if (!activeEp.sourceDocuments || activeEp.sourceDocuments.length === 0) {
      addToast("Please add at least one source document in the Knowledge Base first.", "error");
      setActiveStage('sources');
      return;
    }

    setIsGeneratingScript(true);
    addToast("Synthesizing 2-voice grounded dialogue script with source citations...", "info");

    try {
      const res = await fetch(`/api/podcast/episodes/${activeEp.id}/generate-script`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          host1Name,
          host2Name,
          tone: scriptTone,
          targetDurationMin
        })
      });
      const data = await res.json();
      if (data.success) {
        setEpisodes(prev => prev.map(e => e.id === activeEp.id ? data.episode : e));
        setActiveStage('script');
        addToast("Multi-voice grounded podcast script generated with citations!", "success");
      }
    } catch {
      addToast("Failed to generate podcast script", "error");
    } finally {
      setIsGeneratingScript(false);
    }
  };

  // Save manual line edit (Vozonda human-in-the-loop control)
  const handleSaveLineEdit = async (lineId: string) => {
    try {
      const res = await fetch(`/api/podcast/episodes/${activeEp.id}/lines/${lineId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: editLineText,
          emotion: editLineEmotion,
          pacingWpm: editLineWpm,
          durationSec: Math.max(3, Math.round(editLineText.split(/\s+/).length / (editLineWpm / 60)))
        })
      });
      const data = await res.json();
      if (data.success) {
        setEpisodes(prev => prev.map(e => e.id === activeEp.id ? data.episode : e));
        setEditingLineId(null);
        addToast("Script line updated with human-in-the-loop edits.", "success");
      }
    } catch {
      addToast("Failed to update line", "error");
    }
  };

  // STAGE 3: Compliance Review (questionjie-max)
  const handleRunComplianceReview = async () => {
    if (!activeEp.scriptLines || activeEp.scriptLines.length === 0) {
      addToast("Script is empty. Please draft or generate a script first.", "error");
      return;
    }

    setIsAuditingCompliance(true);
    addToast("Auditing script against FCC Title 47, OFCOM, Copyright, and Brand Safety...", "info");

    try {
      const res = await fetch(`/api/podcast/episodes/${activeEp.id}/compliance-review`, {
        method: 'POST'
      });
      const data = await res.json();
      if (data.success) {
        setEpisodes(prev => prev.map(e => e.id === activeEp.id ? data.episode : e));
        setActiveStage('compliance');
        addToast(`Compliance audit complete! Score: ${data.report.score}/100`, data.report.overallSafe ? "success" : "info");
      }
    } catch {
      addToast("Compliance review failed", "error");
    } finally {
      setIsAuditingCompliance(false);
    }
  };

  // STAGE 4: Voice Synthesis (Xiaomi MiMo TTS & Gemini Audio)
  const handleSynthesizeAudio = async () => {
    setIsSynthesizing(true);
    addToast(`Engaging ${ttsEngine === 'mimo' ? 'Xiaomi MiMo TTS Emotion Matching' : 'Gemini Multimodal Voice'} Engine...`, "info");

    try {
      const res = await fetch(`/api/podcast/episodes/${activeEp.id}/synthesize`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ttsEngine })
      });
      const data = await res.json();
      if (data.success) {
        setEpisodes(prev => prev.map(e => e.id === activeEp.id ? data.episode : e));
        setActiveStage('synthesis');
        addToast("Multi-voice audio synthesis complete! Mastered to -24 LUFS broadcast standard.", "success");
      }
    } catch {
      addToast("Synthesis failed", "error");
    } finally {
      setIsSynthesizing(false);
    }
  };

  // Playback speech simulation (Web Speech API + Web Audio API)
  const handlePlayScriptTurn = (index: number) => {
    if (!('speechSynthesis' in window)) {
      addToast("Speech synthesis not supported in this browser.", "error");
      return;
    }

    window.speechSynthesis.cancel();
    if (currentlyPlayingLineIndex === index && isPlayingAudio) {
      setIsPlayingAudio(false);
      setCurrentlyPlayingLineIndex(-1);
      return;
    }

    const line = activeEp.scriptLines[index];
    if (!line) return;

    const utterance = new SpeechSynthesisUtterance(line.text);
    // Emotion & Pacing adjustments
    utterance.rate = line.pacingWpm ? line.pacingWpm / 135 : 1.0;
    utterance.pitch = line.speaker === 'host1' ? 1.05 : 0.92;

    utterance.onstart = () => {
      setIsPlayingAudio(true);
      setCurrentlyPlayingLineIndex(index);
    };

    utterance.onend = () => {
      if (index + 1 < activeEp.scriptLines.length) {
        handlePlayScriptTurn(index + 1);
      } else {
        setIsPlayingAudio(false);
        setCurrentlyPlayingLineIndex(-1);
        addToast("Completed playback of podcast script.", "info");
      }
    };

    utterance.onerror = () => {
      setIsPlayingAudio(false);
      setCurrentlyPlayingLineIndex(-1);
    };

    window.speechSynthesis.speak(utterance);
  };

  const handleStopAudio = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsPlayingAudio(false);
    setCurrentlyPlayingLineIndex(-1);
  };

  // STAGE 5: Publish to RSS, Nostr & Lightning (Vozonda Syndication)
  const handlePublishPodcast = async () => {
    try {
      const res = await fetch(`/api/podcast/episodes/${activeEp.id}/publish`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lightningAddress,
          lightningSplitPct: lightningSplit
        })
      });
      const data = await res.json();
      if (data.success) {
        setEpisodes(prev => prev.map(e => e.id === activeEp.id ? data.episode : e));
        setActiveStage('syndication');
        addToast("Episode broadcast to RSS feed, Nostr relay, and Lightning splits!", "success");
      }
    } catch {
      addToast("Failed to publish podcast", "error");
    }
  };

  // Push episode directly to CastPilot Master Playout Schedule
  const handlePushToPlayoutSchedule = () => {
    if (onSendToSchedule && activeEp) {
      onSendToSchedule({
        title: activeEp.title,
        type: 'program',
        duration: Math.max(3, Math.ceil(activeEp.durationSec / 60)),
        targetAudience: "Podcast & Talk Radio Audience",
        aiRationale: `Vozonda & MiMo TTS generated sovereign podcast overview grounded on topic: "${activeEp.topic}".`
      });
      addToast(`"${activeEp.title}" queued directly into Master Linear Playout schedule!`, "success");
    }
  };

  const handleCopyRssUrl = () => {
    const host = window.location.host;
    const url = `${window.location.protocol}//${host}${activeEp.rssFeedUrl || `/api/podcast/${activeEp.id}/feed.xml`}`;
    navigator.clipboard.writeText(url);
    setCopiedFeed(true);
    addToast("Copied Podcasting 2.0 RSS Feed URL to clipboard!", "success");
    setTimeout(() => setCopiedFeed(false), 2500);
  };

  if (loading || !activeEp) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center gap-3">
        <Sparkles className="h-8 w-8 text-sky-400 animate-spin" />
        <p className="text-sm font-semibold text-white">Loading Sovereign Podcast Workflow Engine...</p>
      </div>
    );
  }

  const totalWords = activeEp.scriptLines.reduce((acc, l) => acc + (l.text.trim().split(/\s+/).length || 0), 0);
  const totalDurationMin = Math.round((activeEp.durationSec / 60) * 10) / 10;

  return (
    <div className="space-y-6 w-full max-w-full overflow-hidden">
      {/* Top Banner: Vozonda + podcast-workflow Architecture */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-purple-950/80 via-slate-900 to-sky-950/80 border border-purple-500/30 p-4 sm:p-6 shadow-2xl">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 relative z-10">
          <div className="space-y-1.5 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-400/30 font-mono text-[10px] font-bold tracking-wider uppercase">
                <Mic className="h-3 w-3 text-purple-400 animate-pulse" />
                VOZONDA &amp; PODCAST-WORKFLOW ENGINE
              </span>
              <span className="text-[10px] text-slate-400 font-mono hidden sm:inline">
                Sovereign NotebookLM Alternative • 4-Stage Multi-Voice Pipeline
              </span>
            </div>
            <h2 className="text-base sm:text-xl font-bold font-display text-white tracking-tight">
              Sovereign Multi-Voice Podcast Production Studio
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Transform articles, PDFs, and notes into dynamic, verifiable 2-voice podcast episodes. Built with 
              <strong className="text-sky-300"> Vozonda</strong>'s citation grounding, human-in-the-loop script editing, and Podcasting 2.0 / Nostr / Lightning feeds, combined with 
              <strong className="text-purple-300"> questionjie-max/podcast-workflow</strong>'s automated 4-stage pipeline (Topic Research &rarr; Script Writing &rarr; Compliance Review &rarr; Xiaomi MiMo TTS Voice Synthesis).
            </p>
          </div>

          {/* Quick Actions */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              onClick={handleCreateEpisode}
              className="px-3.5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs flex items-center gap-2 transition shadow-lg shadow-purple-600/20 cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              New Episode
            </button>
            <button
              onClick={handlePushToPlayoutSchedule}
              className="px-3.5 py-2 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs flex items-center gap-2 transition shadow-lg shadow-sky-500/20 cursor-pointer"
              title="Schedule this episode directly into CastPilot linear playout"
            >
              <Radio className="h-4 w-4" />
              Queue to Playout
            </button>
          </div>
        </div>

        {/* Episode Selector Bar */}
        <div className="mt-4 pt-4 border-t border-slate-800/80 flex flex-wrap items-center gap-3">
          <span className="text-xs font-semibold text-slate-400 flex items-center gap-1.5">
            <Layers className="h-3.5 w-3.5 text-purple-400" />
            Active Episode:
          </span>
          <select
            value={activeEp.id}
            onChange={(e) => setSelectedEpId(e.target.value)}
            className="rounded-lg bg-slate-900 border border-slate-700/80 px-3 py-1.5 text-xs text-white focus:outline-none focus:border-purple-400 font-medium max-w-md truncate"
          >
            {episodes.map(ep => (
              <option key={ep.id} value={ep.id}>
                {ep.title} ({ep.status.toUpperCase()})
              </option>
            ))}
          </select>
          <span className="text-xs text-slate-400 font-mono">
            {activeEp.sourceDocuments.length} Sources • {activeEp.scriptLines.length} Turns • {totalDurationMin} min • {totalWords} words
          </span>
        </div>
      </div>

      {/* 4-Stage Pipeline Navigation Tabs (questionjie-max & Vozonda Workflow) */}
      <div className="flex border-b border-slate-800 overflow-x-auto no-scrollbar gap-1 w-full bg-slate-950/60 p-1 rounded-xl">
        {[
          { id: 'sources', label: '1. Knowledge Base (Vozonda Sources)', icon: BookOpen, badge: activeEp.sourceDocuments.length },
          { id: 'research', label: '2. Topic Research (选题搜索)', icon: Compass },
          { id: 'script', label: '3. Grounded Script (文稿撰写)', icon: FileText, badge: activeEp.scriptLines.length },
          { id: 'compliance', label: '4. S&P Compliance (合规审查)', icon: ShieldCheck, badge: activeEp.complianceReport ? `${activeEp.complianceReport.score}%` : undefined },
          { id: 'synthesis', label: '5. MiMo Voice Synthesis (TTS合成)', icon: Volume2 },
          { id: 'syndication', label: '6. RSS / Nostr / Lightning', icon: Share2 }
        ].map(stage => {
          const Icon = stage.icon;
          const isActive = activeStage === stage.id;
          return (
            <button
              key={stage.id}
              onClick={() => setActiveStage(stage.id as any)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-semibold tracking-wide transition whitespace-nowrap cursor-pointer ${
                isActive
                  ? 'bg-purple-600/20 text-purple-300 border border-purple-500/40 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
              }`}
            >
              <Icon className={`h-4 w-4 ${isActive ? 'text-purple-400' : 'text-slate-400'}`} />
              <span>{stage.label}</span>
              {stage.badge !== undefined && (
                <span className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold ${
                  isActive ? 'bg-purple-500/30 text-purple-200' : 'bg-slate-800 text-slate-400'
                }`}>
                  {stage.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* ======================================================== */}
      {/* STAGE 1: KNOWLEDGE BASE & SOURCE INGESTION (VOZONDA)      */}
      {/* ======================================================== */}
      {activeStage === 'sources' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-slate-900/80 border border-slate-800">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-purple-400" />
                Vozonda Knowledge Base &amp; Source Grounding
              </h3>
              <p className="text-xs text-slate-400">
                Upload articles, PDFs, research notes, and transcripts. Every line in the generated podcast script will link directly to these sources.
              </p>
            </div>
            <button
              onClick={() => setShowAddDocModal(true)}
              className="px-3.5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs flex items-center gap-2 transition shrink-0 cursor-pointer"
            >
              <UploadCloud className="h-4 w-4" />
              Ingest Document
            </button>
          </div>

          {/* Add Document Modal/Drawer */}
          {showAddDocModal && (
            <div className="p-4 sm:p-5 rounded-2xl bg-slate-900 border border-purple-500/40 space-y-4 animate-fadeIn">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold uppercase tracking-wider text-purple-300 font-mono">
                  Ingest Source Material into Episode Knowledge Base
                </h4>
                <button
                  onClick={() => setShowAddDocModal(false)}
                  className="text-slate-400 hover:text-white text-xs font-mono"
                >
                  Cancel
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2 space-y-1">
                  <label className="text-[10px] font-mono text-slate-400 uppercase">Document Name / Headline</label>
                  <input
                    type="text"
                    value={newDocName}
                    onChange={(e) => setNewDocName(e.target.value)}
                    placeholder="e.g. OpenAI GPT-5 Benchmark Report or MIT Tech Review Article"
                    className="w-full rounded-lg bg-slate-950 border border-slate-800 px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-400"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-mono text-slate-400 uppercase">Format</label>
                  <select
                    value={newDocType}
                    onChange={(e) => setNewDocType(e.target.value as any)}
                    className="w-full rounded-lg bg-slate-950 border border-slate-800 px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-400"
                  >
                    <option value="article">Article / Journal</option>
                    <option value="pdf">PDF Paper Extract</option>
                    <option value="notes">Research Notes / Bullets</option>
                    <option value="web">Web Scrape</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-mono text-slate-400 uppercase">Document Text Content</label>
                <textarea
                  rows={6}
                  value={newDocContent}
                  onChange={(e) => setNewDocContent(e.target.value)}
                  placeholder="Paste raw text, paper abstract, or interview transcript here..."
                  className="w-full rounded-lg bg-slate-950 border border-slate-800 p-3 text-xs text-white focus:outline-none focus:border-purple-400 font-sans"
                />
              </div>

              <div className="flex justify-end gap-2">
                <button
                  onClick={() => setShowAddDocModal(false)}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs"
                >
                  Cancel
                </button>
                <button
                  onClick={handleAddSourceDoc}
                  className="px-4 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs flex items-center gap-2"
                >
                  <Check className="h-3.5 w-3.5" />
                  Save &amp; Ingest into Vault
                </button>
              </div>
            </div>
          )}

          {/* Sources List */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {activeEp.sourceDocuments.map((doc, idx) => (
              <div
                key={doc.id}
                className="rounded-xl bg-slate-900 border border-slate-800 p-4 space-y-3 hover:border-purple-500/40 transition flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="p-1.5 rounded-lg bg-purple-500/10 text-purple-400 border border-purple-500/20 text-xs font-mono font-bold shrink-0">
                        DOC #{idx + 1}
                      </span>
                      <h4 className="text-xs font-bold text-white truncate" title={doc.name}>
                        {doc.name}
                      </h4>
                    </div>
                    <button
                      onClick={() => handleDeleteSourceDoc(doc.id)}
                      className="p-1 text-slate-400 hover:text-rose-400 rounded transition shrink-0"
                      title="Remove source document"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <p className="text-xs text-slate-300 line-clamp-4 leading-relaxed font-sans bg-slate-950/60 p-2.5 rounded-lg border border-slate-800/80">
                    {doc.content}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-800/60 text-[10px] font-mono text-slate-400">
                  <span className="uppercase px-2 py-0.5 rounded bg-slate-800 text-purple-300">
                    {doc.type}
                  </span>
                  <span>{doc.wordCount} words</span>
                  <span>{new Date(doc.addedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                </div>
              </div>
            ))}
          </div>

          {activeEp.sourceDocuments.length > 0 && (
            <div className="flex justify-end pt-3">
              <button
                onClick={() => setActiveStage('script')}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-sky-600 hover:from-purple-500 hover:to-sky-500 text-white font-bold text-xs flex items-center gap-2 shadow-lg"
              >
                Proceed to Multi-Voice Script Generation
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* ======================================================== */}
      {/* STAGE 2: TOPIC RESEARCH (questionjie-max STAGE 1)        */}
      {/* ======================================================== */}
      {activeStage === 'research' && (
        <div className="space-y-4">
          <div className="p-4 sm:p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-4">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Compass className="h-4 w-4 text-purple-400" />
                Automated Topic Research &amp; Fact Synthesis (选题搜索)
              </h3>
              <p className="text-xs text-slate-400">
                Inspired by questionjie-max/podcast-workflow: Searches, aggregates, and organizes background pillars, verifiable data points, and dual-perspective debate angles.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                value={researchTopic}
                onChange={(e) => setResearchTopic(e.target.value)}
                placeholder="Enter topic or question, e.g. Quantum Computing Advancements or Decentralized Social Networks"
                className="flex-1 rounded-xl bg-slate-950 border border-slate-800 px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-purple-400"
              />
              <button
                onClick={handleRunResearch}
                disabled={isResearching}
                className="px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white font-bold text-xs flex items-center justify-center gap-2 transition shrink-0 cursor-pointer"
              >
                {isResearching ? (
                  <>
                    <Sparkles className="h-4 w-4 animate-spin text-purple-300" />
                    Synthesizing Research...
                  </>
                ) : (
                  <>
                    <Compass className="h-4 w-4" />
                    Execute Research Agent
                  </>
                )}
              </button>
            </div>
          </div>

          {researchResult && (
            <div className="rounded-2xl bg-slate-900 border border-purple-500/40 p-4 sm:p-6 space-y-4 animate-fadeIn">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
                <div>
                  <span className="text-[10px] font-mono text-purple-400 uppercase tracking-wider">
                    Research Briefing Dossier
                  </span>
                  <h4 className="text-sm font-bold text-white">{researchTopic}</h4>
                </div>
                <button
                  onClick={handleAdoptResearchAsSource}
                  className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-2 transition shrink-0"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Adopt as Knowledge Base Source
                </button>
              </div>

              {researchResult.summary && (
                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-300 leading-relaxed">
                  <strong className="text-purple-300 font-semibold block mb-1">Executive Summary:</strong>
                  {researchResult.summary}
                </div>
              )}

              {researchResult.pillars && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {researchResult.pillars.map((pillar: any, pIdx: number) => (
                    <div key={pIdx} className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                      <h5 className="text-xs font-bold text-sky-300 flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-sky-400"></span>
                        {pillar.title}
                      </h5>
                      <p className="text-xs text-slate-400">{pillar.context}</p>
                      {pillar.keyFacts && (
                        <ul className="text-[11px] text-slate-300 space-y-1 list-disc pl-4">
                          {pillar.keyFacts.map((fact: string, fIdx: number) => (
                            <li key={fIdx}>{fact}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {researchResult.discussionAngles && (
                <div className="p-3.5 rounded-xl bg-indigo-950/40 border border-indigo-500/30 space-y-1.5">
                  <h5 className="text-xs font-bold text-indigo-300 uppercase tracking-wider font-mono">
                    Host Discussion &amp; Counter-Perspective Angles
                  </h5>
                  <ul className="text-xs text-slate-300 space-y-1 list-disc pl-4">
                    {researchResult.discussionAngles.map((angle: string, aIdx: number) => (
                      <li key={aIdx}>{angle}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* ======================================================== */}
      {/* STAGE 3: GROUNDED SCRIPT WRITING & HUMAN-IN-THE-LOOP     */}
      {/* ======================================================== */}
      {activeStage === 'script' && (
        <div className="space-y-4">
          {/* Controls Bar */}
          <div className="p-4 sm:p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <FileText className="h-4 w-4 text-purple-400" />
                  Dual-Host Conversational Script (文稿撰写)
                </h3>
                <p className="text-xs text-slate-400">
                  Every dialogue turn is strictly grounded in your Knowledge Base. Edit lines directly before TTS synthesis.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleGenerateScript}
                  disabled={isGeneratingScript}
                  className="px-3.5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white font-bold text-xs flex items-center gap-2 transition cursor-pointer"
                >
                  {isGeneratingScript ? (
                    <>
                      <Sparkles className="h-4 w-4 animate-spin" />
                      Generating Script...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4 text-amber-300" />
                      Regenerate Grounded Script
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Persona and Parameters Config */}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 pt-2 border-t border-slate-800/80">
              <div className="space-y-1">
                <label className="text-[10px] font-mono text-slate-400 uppercase">Host 1 (Lead Persona)</label>
                <input
                  type="text"
                  value={host1Name}
                  onChange={(e) => setHost1Name(e.target.value)}
                  className="w-full rounded-lg bg-slate-950 border border-slate-800 px-2.5 py-1.5 text-xs text-white"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-mono text-slate-400 uppercase">Host 2 (Analyst Persona)</label>
                <input
                  type="text"
                  value={host2Name}
                  onChange={(e) => setHost2Name(e.target.value)}
                  className="w-full rounded-lg bg-slate-950 border border-slate-800 px-2.5 py-1.5 text-xs text-white"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-mono text-slate-400 uppercase">Tone &amp; Dynamic</label>
                <select
                  value={scriptTone}
                  onChange={(e) => setScriptTone(e.target.value)}
                  className="w-full rounded-lg bg-slate-950 border border-slate-800 px-2.5 py-1.5 text-xs text-white"
                >
                  <option value="conversational">Conversational &amp; Curious</option>
                  <option value="investigative">Investigative Journalism</option>
                  <option value="humorous">Breezy &amp; Humorous</option>
                  <option value="technical">Technical Deep-Dive</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-mono text-slate-400 uppercase">Target Length</label>
                <select
                  value={targetDurationMin}
                  onChange={(e) => setTargetDurationMin(Number(e.target.value))}
                  className="w-full rounded-lg bg-slate-950 border border-slate-800 px-2.5 py-1.5 text-xs text-white"
                >
                  <option value={2}>2 Minutes (~8 Turns)</option>
                  <option value={3}>3 Minutes (~12 Turns)</option>
                  <option value={5}>5 Minutes (~20 Turns)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Script Turn-by-Turn Feed */}
          <div className="space-y-3">
            {activeEp.scriptLines.map((line, idx) => {
              const isHost1 = line.speaker === 'host1';
              const isEditing = editingLineId === line.id;
              const isTurnPlaying = currentlyPlayingLineIndex === idx;

              return (
                <div
                  key={line.id}
                  className={`rounded-2xl border p-4 space-y-3 transition ${
                    isTurnPlaying
                      ? 'bg-purple-950/40 border-purple-400 shadow-lg shadow-purple-500/10'
                      : isHost1
                      ? 'bg-slate-900/90 border-slate-800/90 hover:border-purple-500/30'
                      : 'bg-slate-950 border-slate-800/90 hover:border-sky-500/30'
                  }`}
                >
                  {/* Speaker Header */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase ${
                        isHost1 ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30' : 'bg-sky-500/20 text-sky-300 border border-sky-500/30'
                      }`}>
                        Turn {idx + 1}: {line.speakerName}
                      </span>
                      <span className="text-[10px] font-mono text-slate-400 px-2 py-0.5 rounded bg-slate-800/60">
                        {line.emotion} • {line.pacingWpm} wpm
                      </span>
                      <span className="text-[10px] font-mono text-slate-500 hidden sm:inline">
                        Voice: {line.voiceClonePreset}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => handlePlayScriptTurn(idx)}
                        className={`p-1.5 rounded-lg text-xs transition cursor-pointer ${
                          isTurnPlaying ? 'bg-purple-600 text-white animate-pulse' : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
                        }`}
                        title="Audition this line"
                      >
                        {isTurnPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                      </button>
                      <button
                        onClick={() => {
                          if (isEditing) {
                            setEditingLineId(null);
                          } else {
                            setEditingLineId(line.id);
                            setEditLineText(line.text);
                            setEditLineEmotion(line.emotion);
                            setEditLineWpm(line.pacingWpm);
                          }
                        }}
                        className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs transition cursor-pointer"
                        title="Edit text / emotion / pacing"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Body Text */}
                  {isEditing ? (
                    <div className="space-y-3 pt-2">
                      <textarea
                        rows={3}
                        value={editLineText}
                        onChange={(e) => setEditLineText(e.target.value)}
                        className="w-full rounded-xl bg-slate-950 border border-purple-400 p-3 text-xs text-white focus:outline-none"
                      />
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                        <div>
                          <label className="text-[9px] font-mono uppercase text-slate-400">Emotion Dynamic</label>
                          <select
                            value={editLineEmotion}
                            onChange={(e) => setEditLineEmotion(e.target.value as any)}
                            className="w-full rounded bg-slate-900 border border-slate-700 px-2 py-1 text-xs text-white"
                          >
                            <option value="curious">Curious</option>
                            <option value="excited">Excited</option>
                            <option value="analytical">Analytical</option>
                            <option value="humorous">Humorous</option>
                            <option value="empathetic">Empathetic</option>
                            <option value="serious">Serious</option>
                          </select>
                        </div>
                        <div>
                          <label className="text-[9px] font-mono uppercase text-slate-400">Pacing (WPM)</label>
                          <input
                            type="number"
                            value={editLineWpm}
                            onChange={(e) => setEditLineWpm(Number(e.target.value))}
                            className="w-full rounded bg-slate-900 border border-slate-700 px-2 py-1 text-xs text-white"
                          />
                        </div>
                        <div className="col-span-2 sm:col-span-1 flex items-end justify-end gap-1.5">
                          <button
                            onClick={() => setEditingLineId(null)}
                            className="px-2.5 py-1 rounded bg-slate-800 text-slate-300 text-xs"
                          >
                            Cancel
                          </button>
                          <button
                            onClick={() => handleSaveLineEdit(line.id)}
                            className="px-3 py-1 rounded bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs"
                          >
                            Save
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <p className="text-xs sm:text-sm text-slate-200 leading-relaxed font-sans">
                      "{line.text}"
                    </p>
                  )}

                  {/* Vozonda Source Grounding Tag */}
                  {line.sourceSnippet && (
                    <div className="p-2 rounded-lg bg-slate-950/80 border border-slate-800/80 text-[11px] text-slate-400 flex items-start gap-2">
                      <Sparkles className="h-3.5 w-3.5 text-amber-400 shrink-0 mt-0.5" />
                      <div className="min-w-0">
                        <span className="font-semibold text-purple-300">Grounded in Knowledge Base: </span>
                        <span className="italic text-slate-300 truncate">"{line.sourceSnippet}"</span>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Bottom Stage Progression */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-3">
            <button
              onClick={() => {
                if (isPlayingAudio) handleStopAudio();
                else handlePlayScriptTurn(0);
              }}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs flex items-center gap-2 cursor-pointer"
            >
              {isPlayingAudio ? (
                <>
                  <Pause className="h-4 w-4 text-purple-400" />
                  Stop Multi-Voice Audition
                </>
              ) : (
                <>
                  <Play className="h-4 w-4 text-purple-400" />
                  Audition Entire Episode
                </>
              )}
            </button>

            <button
              onClick={() => {
                handleStopAudio();
                handleRunComplianceReview();
              }}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-xs flex items-center gap-2 shadow-lg cursor-pointer"
            >
              Run Compliance &amp; S&amp;P Audit (Stage 3)
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* STAGE 4: COMPLIANCE REVIEW (questionjie-max STAGE 3)     */}
      {/* ======================================================== */}
      {activeStage === 'compliance' && (
        <div className="space-y-4">
          <div className="p-4 sm:p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-emerald-400" />
                  Broadcast &amp; Legal Compliance Screening (合规审查)
                </h3>
                <p className="text-xs text-slate-400">
                  Automated scan enforcing FCC Title 47 Safe Harbor, OFCOM Due Accuracy, Copyright &amp; Fair Use, and Advertiser Brand Safety.
                </p>
              </div>

              <button
                onClick={handleRunComplianceReview}
                disabled={isAuditingCompliance}
                className="px-3.5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white font-bold text-xs flex items-center gap-2 transition cursor-pointer"
              >
                {isAuditingCompliance ? (
                  <>
                    <Sparkles className="h-4 w-4 animate-spin" />
                    Scanning Script...
                  </>
                ) : (
                  <>
                    <ShieldCheck className="h-4 w-4" />
                    Re-Run Audit
                  </>
                )}
              </button>
            </div>

            {activeEp.complianceReport && (
              <div className="space-y-4 pt-3 border-t border-slate-800">
                {/* Score and Verdict Header */}
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 text-center">
                    <span className="text-[10px] font-mono uppercase text-slate-400">Compliance Index</span>
                    <div className="text-2xl font-bold font-mono text-emerald-400">
                      {activeEp.complianceReport.score}/100
                    </div>
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 text-center">
                    <span className="text-[10px] font-mono uppercase text-slate-400">FCC Title 47</span>
                    <div className="text-sm font-bold text-white flex items-center justify-center gap-1 mt-1">
                      <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                      Passed
                    </div>
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 text-center">
                    <span className="text-[10px] font-mono uppercase text-slate-400">OFCOM Impartiality</span>
                    <div className="text-sm font-bold text-white flex items-center justify-center gap-1 mt-1">
                      <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                      Compliant
                    </div>
                  </div>
                  <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 text-center">
                    <span className="text-[10px] font-mono uppercase text-slate-400">Brand Safety</span>
                    <div className="text-sm font-bold text-white flex items-center justify-center gap-1 mt-1">
                      <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                      Safe for Air
                    </div>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-emerald-950/30 border border-emerald-500/30 text-xs text-emerald-200">
                  <strong className="font-semibold block mb-1">Executive Audit Verdict:</strong>
                  {activeEp.complianceReport.summary}
                </div>

                {/* Flags if any */}
                {activeEp.complianceReport.flags && activeEp.complianceReport.flags.length > 0 && (
                  <div className="space-y-2">
                    <h5 className="text-xs font-bold text-amber-300 uppercase tracking-wider font-mono">
                      Compliance Notices &amp; Suggestions
                    </h5>
                    {activeEp.complianceReport.flags.map((flag, idx) => (
                      <div key={idx} className="p-3 rounded-xl bg-amber-950/20 border border-amber-500/30 space-y-1 text-xs">
                        <div className="flex items-center justify-between text-[11px] font-mono">
                          <span className="text-amber-400 font-bold uppercase">{flag.category}</span>
                          <span className="text-slate-400">Severity: {flag.severity}</span>
                        </div>
                        <p className="text-slate-300 italic">"{flag.snippet}"</p>
                        <p className="text-emerald-300 text-[11px] font-sans">
                          <strong>Suggested fix:</strong> {flag.suggestedFix}
                        </p>
                      </div>
                    ))}
                  </div>
                )}

                <div className="flex justify-end pt-2">
                  <button
                    onClick={() => setActiveStage('synthesis')}
                    className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-sky-600 hover:from-emerald-500 hover:to-sky-500 text-white font-bold text-xs flex items-center gap-2 shadow-lg"
                  >
                    Proceed to Xiaomi MiMo TTS Synthesis (Stage 4)
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* STAGE 5: VOICE SYNTHESIS (questionjie-max STAGE 4)       */}
      {/* ======================================================== */}
      {activeStage === 'synthesis' && (
        <div className="space-y-4">
          <div className="p-4 sm:p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Volume2 className="h-4 w-4 text-purple-400" />
                  Xiaomi MiMo TTS &amp; Voice Synthesis (TTS语音合成)
                </h3>
                <p className="text-xs text-slate-400">
                  High-fidelity dual-voice rendering with zero-shot voice cloning, emotional cadence matching, dynamic breathing pauses, and EBU R128 (-24 LUFS) broadcast mastering.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <select
                  value={ttsEngine}
                  onChange={(e) => setTtsEngine(e.target.value as any)}
                  className="rounded-lg bg-slate-950 border border-slate-800 px-3 py-1.5 text-xs text-white focus:outline-none"
                >
                  <option value="mimo">Xiaomi MiMo TTS (Emotion-Match)</option>
                  <option value="gemini">Gemini Multimodal Voice DSP</option>
                </select>
                <button
                  onClick={handleSynthesizeAudio}
                  disabled={isSynthesizing}
                  className="px-3.5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white font-bold text-xs flex items-center gap-2 transition cursor-pointer"
                >
                  {isSynthesizing ? (
                    <>
                      <Sparkles className="h-4 w-4 animate-spin" />
                      Synthesizing Audio...
                    </>
                  ) : (
                    <>
                      <Volume2 className="h-4 w-4" />
                      Render Multi-Voice Mix
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Audio Player and Master Metering */}
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold text-purple-300">
                  {activeEp.title}
                </span>
                <span className="text-xs font-mono text-slate-400">
                  Target: -24.0 LUFS • Stereo 48kHz
                </span>
              </div>

              {/* Waveform / Visualizer Bar */}
              <div className="h-10 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-center gap-1 px-4 overflow-hidden">
                {Array.from({ length: 48 }).map((_, i) => (
                  <div
                    key={i}
                    className={`w-1 rounded-full transition-all duration-300 ${
                      isPlayingAudio
                        ? 'bg-gradient-to-t from-purple-500 to-sky-400 animate-pulse'
                        : 'bg-slate-700'
                    }`}
                    style={{
                      height: isPlayingAudio ? `${Math.max(15, (Math.sin(i * 0.4) + 1.2) * 16)}px` : '10px'
                    }}
                  />
                ))}
              </div>

              {/* Controls */}
              <div className="flex items-center justify-between pt-2">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      if (isPlayingAudio) handleStopAudio();
                      else handlePlayScriptTurn(0);
                    }}
                    className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs flex items-center gap-2 cursor-pointer shadow-lg shadow-purple-600/20"
                  >
                    {isPlayingAudio ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                    {isPlayingAudio ? "Pause Audio Preview" : "Play Master Mix"}
                  </button>
                  <button
                    onClick={handleStopAudio}
                    className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs"
                    title="Stop playback"
                  >
                    <RotateCcw className="h-4 w-4" />
                  </button>
                </div>

                <div className="text-[11px] font-mono text-slate-400">
                  Duration: {totalDurationMin} min ({activeEp.durationSec}s)
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setActiveStage('syndication')}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-sky-600 hover:from-purple-500 hover:to-sky-500 text-white font-bold text-xs flex items-center gap-2 shadow-lg"
              >
                Proceed to RSS, Nostr &amp; Lightning Syndication (Stage 6)
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* STAGE 6: RSS, NOSTR & LIGHTNING SYNDICATION (VOZONDA)    */}
      {/* ======================================================== */}
      {activeStage === 'syndication' && (
        <div className="space-y-4">
          <div className="p-4 sm:p-5 rounded-xl bg-slate-900 border border-slate-800 space-y-4">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Share2 className="h-4 w-4 text-purple-400" />
                Vozonda Open Feeds, Nostr &amp; Lightning Value-for-Value
              </h3>
              <p className="text-xs text-slate-400">
                True sovereign distribution without platform lock-in. Generates standard Podcasting 2.0 RSS feeds with chapters, native Nostr note publishing, and Lightning micropayment splits.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* RSS Feed Card */}
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-bold text-amber-400">
                    <Rss className="h-4 w-4" />
                    Podcasting 2.0 RSS Feed
                  </div>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300">
                    Active
                  </span>
                </div>
                <p className="text-xs text-slate-400">
                  Compatible with Apple Podcasts, Spotify, Pocket Casts, and Podverse.
                </p>
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 p-2 rounded-lg bg-slate-900 border border-slate-800 text-[11px] font-mono text-slate-300">
                    <span className="truncate flex-1">
                      {activeEp.rssFeedUrl || `/api/podcast/${activeEp.id}/feed.xml`}
                    </span>
                    <button
                      onClick={handleCopyRssUrl}
                      className="p-1 text-slate-400 hover:text-white rounded"
                      title="Copy feed URL"
                    >
                      {copiedFeed ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                    </button>
                  </div>
                </div>
                <a
                  href={activeEp.rssFeedUrl || `/api/podcast/${activeEp.id}/feed.xml`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs text-sky-400 hover:underline font-semibold"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  View Raw XML Feed
                </a>
              </div>

              {/* Nostr Note Card */}
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-bold text-purple-400">
                    <Globe className="h-4 w-4" />
                    Native Nostr Relay
                  </div>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-purple-500/20 text-purple-300">
                    NIP-23 / NIP-57
                  </span>
                </div>
                <p className="text-xs text-slate-400">
                  Decentralized event note broadcast across wss://relay.damus.io and nos.lol relays.
                </p>
                <div className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-[11px] font-mono text-purple-300 truncate">
                  {activeEp.nostrNoteId || 'note1z9xq7z6m3w47v8y5d2e0j1k2l3m4n5...'}
                </div>
                <span className="text-[10px] text-slate-500 block">
                  Audience can zap sats directly to episode turns via Nostr WebLN clients.
                </span>
              </div>

              {/* Lightning Split Card */}
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs font-bold text-amber-300">
                    <Zap className="h-4 w-4 text-amber-400" />
                    Value-for-Value Splits
                  </div>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-amber-500/20 text-amber-300">
                    Keysend
                  </span>
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] font-mono text-slate-400 uppercase">Creator Lightning Address</label>
                  <input
                    type="text"
                    value={lightningAddress}
                    onChange={(e) => setLightningAddress(e.target.value)}
                    placeholder="creator@getalby.com"
                    className="w-full rounded bg-slate-900 border border-slate-800 px-2.5 py-1 text-xs text-white"
                  />
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-[9px] font-mono text-slate-400">
                    <span>Host Split: {lightningSplit}%</span>
                    <span>Infra Split: {100 - lightningSplit}%</span>
                  </div>
                  <input
                    type="range"
                    min={50}
                    max={100}
                    value={lightningSplit}
                    onChange={(e) => setLightningSplit(Number(e.target.value))}
                    className="w-full accent-amber-400"
                  />
                </div>
              </div>
            </div>

            {/* Final Broadcast Action */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-800">
              <button
                onClick={handlePublishPodcast}
                className="px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs flex items-center gap-2 shadow-lg shadow-purple-600/20 cursor-pointer"
              >
                <Share2 className="h-4 w-4" />
                Publish &amp; Broadcast Syndication
              </button>

              <button
                onClick={handlePushToPlayoutSchedule}
                className="px-4 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs flex items-center gap-2 shadow-lg shadow-sky-500/20 cursor-pointer"
              >
                <Radio className="h-4 w-4" />
                Inject Directly into Linear Playout Schedule
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
