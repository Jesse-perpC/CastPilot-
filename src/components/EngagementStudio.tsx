import React, { useState, useEffect, useRef } from 'react';
import { 
  Users, 
  MessageSquare, 
  Award, 
  BarChart2, 
  Tv, 
  Sliders, 
  Plus, 
  Play, 
  Trash2, 
  Heart, 
  Gift, 
  Sparkles, 
  Send, 
  Volume2, 
  Layers,
  Flame,
  CheckCircle2,
  RefreshCw,
  ExternalLink,
  Copy,
  Pin,
  ShieldAlert,
  Monitor,
  Layout,
  Settings,
  Globe,
  Disc
} from 'lucide-react';

import PlatformChatAggregator from './PlatformChatAggregator';
import LiveGuestStage from './LiveGuestStage';
import LiveStreamRecorder from './LiveStreamRecorder';

interface EngagementStudioProps {
  channelName: string;
  addToast: (message: string, type: 'success' | 'error' | 'info') => void;
}

interface ChatMessage {
  id: string;
  user: string;
  text: string;
  badge?: 'mod' | 'subscriber' | 'vip' | 'admin';
  color: string;
  timestamp: string;
  isSuperChat?: boolean;
  superChatAmount?: string;
}

interface OverlaySettings {
  theme: 'classic' | 'cyberpunk' | 'warm' | 'minimalist' | 'retro';
  position: 'top' | 'bottom';
  tickerSpeed: 'slow' | 'normal' | 'fast';
  showChatBox: boolean;
  tickerVisible: boolean;
  tickerText: string;
  activeAlert: any | null;
  pinnedMessageId: string | null;
  urgentAnnouncementActive?: boolean;
  urgentAnnouncementText?: string;
  urgentAnnouncementStyle?: string;
}

interface LivePoll {
  id: string;
  question: string;
  options: { text: string; votes: number }[];
  isActive: boolean;
  totalVotes: number;
}

interface AlertEvent {
  id: string;
  type: 'subscriber' | 'donation' | 'cheer' | 'follow';
  username: string;
  detail: string;
  durationMs: number;
}

export default function EngagementStudio({ channelName, addToast }: EngagementStudioProps) {
  // Sync state from server
  const [chatLog, setChatLog] = useState<ChatMessage[]>([]);
  const [poll, setPoll] = useState<LivePoll>({
    id: 'p-1',
    question: "Which linear block should we extend during prime hour tonight?",
    options: [
      { text: "EcoQuest Amazon Expedition", votes: 142 },
      { text: "Late Night Neon Retro Hour", votes: 118 },
      { text: "Local Independent Creator Features", votes: 65 }
    ],
    isActive: true,
    totalVotes: 325
  });

  const [settings, setSettings] = useState<OverlaySettings>({
    theme: 'classic',
    position: 'bottom',
    tickerSpeed: 'normal',
    showChatBox: true,
    tickerVisible: true,
    tickerText: "🚨 BREAKING: Dynamic Linear Channel Launch powered by CastPilot Scheduling Engines • Stay Tuned for EcoQuest premiere 🚨",
    activeAlert: null,
    pinnedMessageId: null,
    urgentAnnouncementActive: false,
    urgentAnnouncementText: "⚠️ ATTENTION VIEWERS: High-priority broadcast warning. Incoming playout segment changes scheduled shortly.",
    urgentAnnouncementStyle: "breaking_news"
  });

  const [newMessage, setNewMessage] = useState('');
  const [activeOverlayTab, setActiveOverlayTab] = useState<'ticker' | 'poll' | 'alerts' | 'themes' | 'urgent'>('themes');

  const [pollQuestionInput, setPollQuestionInput] = useState('');
  const [pollOption1Input, setPollOption1Input] = useState('');
  const [pollOption2Input, setPollOption2Input] = useState('');

  // Local controls auto chat simulator
  const [isAutoChatActive, setIsAutoChatActive] = useState(true);
  const [serverActive, setServerActive] = useState(false);
  const [mainStudioTab, setMainStudioTab] = useState<'overlays' | 'ai_overlays' | 'chat' | 'guests' | 'recorder'>('ai_overlays');

  // AI Highlights & Short-Form Clipper State (v2.0)
  const [aiClips, setAiClips] = useState([
    { id: 'clip-1', title: 'Deep Sea Eco Discovery', timestamp: '14:22 - 14:52', engagementScore: 98, durationSec: 30, platformStatus: { tiktok: 'Published', shorts: 'Published', reels: 'Queued' }, captions: 'Look at the bioluminescence in the deep trench!' },
    { id: 'clip-2', title: 'Dr. Lin Speech on Cloud AI', timestamp: '15:10 - 15:40', engagementScore: 94, durationSec: 30, platformStatus: { tiktok: 'Queued', shorts: 'Published', reels: 'Queued' }, captions: 'AI is reshaping linear playout at 100x efficiency.' },
    { id: 'clip-3', title: 'Late Night Retro Neon Reveal', timestamp: '16:05 - 16:35', engagementScore: 91, durationSec: 30, platformStatus: { tiktok: 'Draft', shorts: 'Draft', reels: 'Draft' }, captions: '1984 synthwave concept reel live on air.' }
  ]);
  const [isClippingActive, setIsClippingActive] = useState(true);

  // Dynamic DSK 2.0 AI Lower-Thirds State (v2.0)
  const [dsk2State, setDsk2State] = useState({
    autoTranscription: true,
    activeSpeaker: 'Dr. Sarah Lin',
    speakerTitle: 'Lead Cloud AI Researcher • CastPilot Labs',
    contextualTicker: 'NASDAQ: GOOGL +2.4% • AAPL +1.1% • NVDA +3.8%',
    mapOverlay: 'Amazon Basin Hydro-Station #4',
    autoRender: true
  });

  // Synthetic Virtual Presenter & Voiceover Fallback State (v2.0)
  const [syntheticAnchor, setSyntheticAnchor] = useState({
    model: 'Gemini Neural Voice Anchor (Sonia - EN)',
    activeMode: 'Off-Peak Automatic Fallback',
    nextBrief: 'Late Night News Brief (02:00 UTC)',
    weatherScript: 'Clear skies across major broadcast centers with steady humidity.',
    stationIdText: 'You are watching CastPilot Linear Network by Perp Corp Media.',
    isGeneratingBrief: false
  });

  // AI Audience Engagement Synthesizer state (v2.0)
  const [isSynthesizing, setIsSynthesizing] = useState(false);
  const [aiTopicInput, setAiTopicInput] = useState('');

  const handleSynthesizeEngagement = async (type: 'poll' | 'ticker' | 'trivia') => {
    setIsSynthesizing(true);
    if (addToast) addToast(`Synthesizing broadcast ${type} via the active AI engine...`, 'info');

    try {
      const res = await fetch('/api/ai/synthesize-engagement', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          channelName,
          type,
          currentTopic: aiTopicInput.trim() || "Live broadcast programming, viewer decisions, and breaking coverage",
          count: type === 'ticker' ? 4 : 1
        })
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to synthesize engagement items");
      }

      if (type === 'poll' && data.items && data.items.length > 0) {
        const item = data.items[0];
        setPollQuestionInput(item.question || '');
        if (item.options && item.options.length >= 2) {
          setPollOption1Input(item.options[0]);
          setPollOption2Input(item.options[1]);
        }
        if (addToast) addToast(`AI Poll synthesized: "${item.question}"`, 'success');
      } else if (type === 'ticker' && data.items && data.items.length > 0) {
        const combinedTicker = data.items.map((it: any) => it.headline || it.content).join(' • ');
        updateSettings({ tickerText: combinedTicker });
        if (addToast) addToast(`AI Tickers synthesized and deployed to live crawl!`, 'success');
      } else if (type === 'trivia' && data.items && data.items.length > 0) {
        const item = data.items[0];
        setPollQuestionInput(`TRIVIA: ${item.question}`);
        if (item.options && item.options.length >= 2) {
          setPollOption1Input(item.options[0]);
          setPollOption2Input(item.options[1]);
        }
        if (addToast) addToast(`AI Broadcast Trivia synthesized!`, 'success');
      }
    } catch (err: any) {
      console.error(err);
      if (addToast) addToast(`Engagement error: ${err.message}`, 'error');
    } finally {
      setIsSynthesizing(false);
    }
  };

  const chatContainerRef = useRef<HTMLDivElement>(null);

  // Fetch full state from server on load and periodically
  const fetchServerState = async () => {
    try {
      const res = await fetch('/api/engagement/state');
      if (res.ok) {
        const data = await res.json();
        if (data.settings) setSettings(data.settings);
        if (data.poll) setPoll(data.poll);
        if (data.chatLog) setChatLog(data.chatLog);
        setServerActive(true);
      } else {
        setServerActive(false);
      }
    } catch (err) {
      setServerActive(false);
      console.warn('Unable to reach engagement state endpoint (will retry):', err);
    }
  };

  useEffect(() => {
    fetchServerState();
    const interval = setInterval(fetchServerState, 1500);
    return () => clearInterval(interval);
  }, []);

  // Update Settings helper
  const updateSettings = async (newSettings: Partial<OverlaySettings>) => {
    // Optimistic state
    setSettings(prev => ({ ...prev, ...newSettings }));
    try {
      const res = await fetch('/api/engagement/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newSettings)
      });
      if (res.ok) {
        const data = await res.json();
        if (data.settings) setSettings(data.settings);
      }
    } catch (err) {
      console.error('Error updating settings:', err);
    }
  };

  // Auto-scroll chat to bottom
  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [chatLog]);

  // Simulate active chat influx
  useEffect(() => {
    if (!isAutoChatActive || !serverActive) return;

    const fanUsers = ['StreamKing', 'NeonHorizon', 'DellaFox', 'ByteCoder', 'PixelPioneer', 'EchoExplorer', 'CastPilotFan', 'AuraGlow'];
    const fanComments = [
      'Are there SCTE ad markers synced?',
      'Just subscribed! Love your content direction',
      'The transition from program to sponsor commercial was incredibly smooth.',
      'What program is coming up at 4:30 PM?',
      'I need to schedule my stream like this, super sleek setup.',
      'EcoQuest series is so gorgeous!',
      'Where is this broadcast operating from?',
      'Let us vote on the playlist lineup!',
    ];
    const fanBadges: ('subscriber' | 'vip' | 'mod' | 'admin' | undefined)[] = ['subscriber', 'vip', undefined, undefined, 'subscriber', undefined];
    const fanColors = ['#ec4899', '#8b5cf6', '#3b82f6', '#14b8a6', '#f59e0b', '#10b981', '#f43f5e'];

    const chatInterval = setInterval(() => {
      const randomUser = fanUsers[Math.floor(Math.random() * fanUsers.length)];
      const randomComment = fanComments[Math.floor(Math.random() * fanComments.length)];
      const randomColor = fanColors[Math.floor(Math.random() * fanColors.length)];
      const randomBadge = fanBadges[Math.floor(Math.random() * fanBadges.length)];
      
      const isSuper = Math.random() > 0.85;
      const superAmount = isSuper ? `$${[5, 10, 20, 50][Math.floor(Math.random() * 4)]}.00` : undefined;

      // POST message to server so all screens sync
      fetch('/api/engagement/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user: randomUser,
          text: isSuper ? `Supporting the show! ${randomComment}` : randomComment,
          color: randomColor,
          badge: randomBadge,
          isSuperChat: isSuper,
          superChatAmount: superAmount
        })
      }).catch(err => console.warn('Auto chat inject warning:', err));

      // Increment poll votes occasionally if poll is active
      if (poll.isActive && Math.random() > 0.4) {
        const choice = Math.floor(Math.random() * poll.options.length);
        fetch('/api/engagement/poll/vote', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ optionIndex: choice })
        }).catch(err => console.warn('Auto poll vote warning:', err));
      }

      // Simulate occasional follow or sub alerts on the screen overlay
      if (Math.random() > 0.9) {
        const triggers: ('cheer' | 'subscriber' | 'follow' | 'donation')[] = ['subscriber', 'follow', 'cheer', 'donation'];
        const trigger = triggers[Math.floor(Math.random() * triggers.length)];
        const alertsDetails = {
          subscriber: 'just subscribed for Tier 1!',
          follow: 'is now following the broadcast network!',
          cheer: 'cheered 1,000 bits on-air!',
          donation: 'donated $25.00 via CastPilot Connect!'
        };
        
        const testAlert: AlertEvent = {
          id: `alert-dyn-${Date.now()}`,
          type: trigger,
          username: randomUser,
          detail: alertsDetails[trigger],
          durationMs: 4000
        };

        triggerAlert(testAlert);
      }

    }, 4500);

    return () => clearInterval(chatInterval);
  }, [isAutoChatActive, serverActive, poll.isActive, poll.options?.length]);

  const triggerAlert = async (alert: AlertEvent) => {
    // Show locally
    try {
      await fetch('/api/engagement/alert', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ alert })
      });
      
      // Auto clear alert after duration
      setTimeout(async () => {
        await fetch('/api/engagement/alert', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ alert: null })
        });
      }, alert.durationMs);
    } catch (err) {
      console.error('Failed to trigger alert:', err);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage) return;

    try {
      const res = await fetch('/api/engagement/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user: 'Jesse Lepota (Executive Producer)',
          text: newMessage,
          color: '#0ea5e9',
          badge: 'admin'
        })
      });

      if (res.ok) {
        setNewMessage('');
        addToast("Broadcast moderator remark published to feed.", "success");
        fetchServerState();
      }
    } catch (err) {
      console.error('Error posting manual comment:', err);
    }
  };

  const handleSendMessageWithPlatform = async (text: string, platform?: string) => {
    try {
      const res = await fetch('/api/engagement/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user: platform === 'website' ? 'Jesse Lepota (Executive Producer)' : 'Broadcaster Hub',
          text: text,
          color: platform === 'youtube' ? '#ef4444' : platform === 'twitch' ? '#a855f7' : '#0ea5e9',
          badge: 'admin',
          platform: platform || 'website'
        })
      });

      if (res.ok) {
        addToast("Broadcast remark published.", "success");
        fetchServerState();
      }
    } catch (err) {
      console.error('Error posting manual comment:', err);
    }
  };

  const handleLaunchNewPoll = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pollQuestionInput || !pollOption1Input || !pollOption2Input) {
      addToast("Please fill in the poll question and options.", "error");
      return;
    }

    try {
      const res = await fetch('/api/engagement/poll', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: pollQuestionInput,
          options: [pollOption1Input, pollOption2Input]
        })
      });

      if (res.ok) {
        setPollQuestionInput('');
        setPollOption1Input('');
        setPollOption2Input('');
        addToast("Live broadcast engagement poll deployed successfully!", "success");
        fetchServerState();
      }
    } catch (err) {
      console.error('Error launching poll:', err);
    }
  };

  const handleTogglePollActive = async () => {
    try {
      const res = await fetch('/api/engagement/poll', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: !poll.isActive })
      });
      if (res.ok) {
        addToast(poll.isActive ? "Engagement poll closed." : "Engagement poll activated.", "info");
        fetchServerState();
      }
    } catch (err) {
      console.error('Error toggling poll:', err);
    }
  };

  const handlePinMessage = async (messageId: string | null) => {
    try {
      const res = await fetch('/api/engagement/chat/pin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messageId })
      });
      if (res.ok) {
        addToast(messageId ? "Message pinned to on-screen overlay." : "Message unpinned.", "success");
        fetchServerState();
      }
    } catch (err) {
      console.error('Error pinning message:', err);
    }
  };

  const handleClearChatLogs = async () => {
    try {
      const res = await fetch('/api/engagement/chat/clear', { method: 'POST' });
      if (res.ok) {
        addToast("Simulated live chat history cleared.", "info");
        fetchServerState();
      }
    } catch (err) {
      console.error('Error clearing chat:', err);
    }
  };

  // Soundboard icons / helper
  const getAlertBadgeColor = (type: string) => {
    switch (type) {
      case 'subscriber': return 'bg-purple-500 text-white';
      case 'donation': return 'bg-emerald-500 text-white';
      case 'cheer': return 'bg-amber-500 text-slate-950';
      default: return 'bg-sky-500 text-white';
    }
  };

  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'subscriber': return <Award className="h-5 w-5 animate-bounce" />;
      case 'donation': return <Gift className="h-5 w-5 animate-bounce" />;
      case 'cheer': return <Flame className="h-5 w-5 animate-bounce" />;
      default: return <Heart className="h-5 w-5 animate-bounce" />;
    }
  };

  // Preview styling based on selected theme
  const getThemePreviewStyles = () => {
    switch (settings.theme) {
      case 'cyberpunk':
        return {
          bg: 'bg-black border-2 border-fuchsia-500 shadow-[0_0_15px_rgba(217,70,239,0.25)]',
          text: 'text-yellow-400 font-mono',
          accentText: 'text-fuchsia-400',
          accentBg: 'bg-fuchsia-500',
          tickerClass: 'bg-yellow-400 text-black border-y-2 border-black font-mono font-bold',
          barColor: 'bg-fuchsia-500'
        };
      case 'warm':
        return {
          bg: 'bg-stone-900 border border-amber-800/40 rounded-xl',
          text: 'text-amber-50',
          accentText: 'text-amber-400',
          accentBg: 'bg-amber-500',
          tickerClass: 'bg-amber-600 text-stone-950 rounded-b-xl',
          barColor: 'bg-amber-500'
        };
      case 'minimalist':
        return {
          bg: 'bg-black border border-white',
          text: 'text-white font-mono uppercase tracking-wider',
          accentText: 'text-white underline',
          accentBg: 'bg-white',
          tickerClass: 'bg-white text-black font-mono uppercase tracking-widest font-bold',
          barColor: 'bg-white'
        };
      case 'retro':
        return {
          bg: 'bg-black border border-green-500 shadow-[0_0_10px_rgba(34,197,94,0.15)] font-mono',
          text: 'text-green-400',
          accentText: 'text-green-300',
          accentBg: 'bg-green-500',
          tickerClass: 'bg-green-950 text-green-400 border-y border-green-500',
          barColor: 'bg-green-500'
        };
      default: // classic
        return {
          bg: 'bg-slate-950/95 border border-slate-850',
          text: 'text-white',
          accentText: 'text-sky-400',
          accentBg: 'bg-sky-500',
          tickerClass: 'bg-sky-600 text-slate-950',
          barColor: 'bg-sky-500'
        };
    }
  };

  const previewStyle = getThemePreviewStyles();

  // Helper URLs for Standalone Integration
  const host = typeof window !== 'undefined' ? window.location.host : "localhost:3000";
  const protocol = host.includes("localhost") ? "http" : "https";
  const standaloneOverlayUrl = `${protocol}://${host}/?overlay=true`;
  const standaloneChatUrl = `${protocol}://${host}/?popout-chat=true`;

  return (
    <div className="space-y-6" id="engagement-studios-panel">
      
      {/* Intro Header */}
      <div className="rounded-xl border border-slate-800 bg-slate-950 p-6 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="flex h-2 w-2 rounded-full bg-sky-500 animate-pulse" />
            <span className="text-[10px] font-mono tracking-widest text-sky-400 font-semibold uppercase">Viewer Overlays</span>
          </div>
          <h2 className="text-lg font-bold font-display text-white tracking-tight flex items-center gap-2">
            <Users className="h-5 w-5 text-sky-400" />
            Audience Alert & Overlay Studio
          </h2>
          <p className="text-xs text-slate-400 max-w-2xl mt-1">
            Simulate and design real-time graphic overlays, crawlers, and polling containers for linear programming. Engage viewers with live broadcast interactions.
          </p>
        </div>

        <button
          onClick={() => setIsAutoChatActive(!isAutoChatActive)}
          className={`px-3 py-1.5 text-xs font-semibold rounded-lg border transition ${
            isAutoChatActive 
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' 
              : 'bg-slate-900 border-slate-800 text-slate-400'
          }`}
        >
          {isAutoChatActive ? '● Chat Influx: Simulated Active' : '○ Chat Influx: Paused'}
        </button>
      </div>

      {/* Standalone Broadcast & OBS Integration Hub */}
      <div className="rounded-xl border border-sky-900/30 bg-sky-950/15 p-5 shadow-lg space-y-4">
        <div className="flex items-center gap-2">
          <Monitor className="h-5 w-5 text-sky-400 animate-pulse" />
          <h3 className="text-sm font-bold text-white tracking-tight">OBS Studio & Multi-Screen Broadcast Hub</h3>
        </div>
        <p className="text-xs text-slate-300 leading-relaxed max-w-4xl">
          Integrate dynamic CastPilot live widgets directly inside OBS Studio, vMix, or Streamlabs. Copy the transparent-ready overlay browser link, or pop out the high-density moderation dashboard onto a secondary monitor.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          
          {/* Box 1: Standalone OBS Overlay Browser Source */}
          <div className="bg-slate-950 border border-slate-850 p-4 rounded-xl flex flex-col justify-between gap-3">
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                  <Layout className="h-4 w-4 text-sky-400" />
                  OBS Browser Source Overlay Link
                </span>
                <span className="text-[9px] font-mono text-emerald-400 bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-900/30 font-bold uppercase">
                  Transparent BG
                </span>
              </div>
              <p className="text-[11px] text-slate-400 leading-normal">
                Add this exact URL as a <strong>Browser Source</strong> in OBS to overlay tickers, active polls, and real-time chat directly onto your feed video:
              </p>
            </div>

            <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 rounded-lg p-2 font-mono text-[11px] select-all">
              <span className="text-sky-400 truncate flex-1" title={standaloneOverlayUrl}>
                {standaloneOverlayUrl}
              </span>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText(standaloneOverlayUrl);
                  addToast("Overlay Browser Source URL copied!", "success");
                }}
                className="px-2.5 py-1 bg-slate-950 hover:bg-slate-850 border border-slate-800 rounded text-[10px] font-bold text-slate-300 hover:text-white transition flex items-center gap-1 shrink-0"
              >
                <Copy className="h-3 w-3" />
                Copy
              </button>
              <a
                href={standaloneOverlayUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="p-1 bg-slate-950 hover:bg-slate-850 border border-slate-800 rounded text-slate-300 hover:text-white transition shrink-0"
                title="Launch Overlays standalone page"
              >
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>

          {/* Box 2: Standalone Moderation & Streamer Pop-out Chat */}
          <div className="bg-slate-950 border border-slate-850 p-4 rounded-xl flex flex-col justify-between gap-3">
            <div>
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                  <MessageSquare className="h-4 w-4 text-purple-400" />
                  Mod & Streamer Chat Deck (Popout)
                </span>
                <span className="text-[9px] font-mono text-purple-400 bg-purple-950/40 px-2 py-0.5 rounded border border-purple-900/30 font-bold uppercase">
                  Dual Monitor
                </span>
              </div>
              <p className="text-[11px] text-slate-400 leading-normal">
                Pop out a high-density, screen-optimized moderation panel to keep on a secondary monitor for pinning chats, timeout logs, and simulated fan triggers.
              </p>
            </div>

            <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 rounded-lg p-2 font-mono text-[11px]">
              <span className="text-purple-400 truncate flex-1" title={standaloneChatUrl}>
                {standaloneChatUrl}
              </span>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText(standaloneChatUrl);
                  addToast("Moderator Chat URL copied!", "success");
                }}
                className="px-2.5 py-1 bg-slate-950 hover:bg-slate-850 border border-slate-800 rounded text-[10px] font-bold text-slate-300 hover:text-white transition flex items-center gap-1 shrink-0"
              >
                <Copy className="h-3 w-3" />
                Copy
              </button>
              <a
                href={standaloneChatUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="p-1 bg-slate-950 hover:bg-slate-850 border border-slate-800 rounded text-slate-300 hover:text-white transition shrink-0"
                title="Pop out Mod Chat Deck"
              >
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>

        </div>
      </div>

      {/* Feature Navigation Tabs */}
      <div className="flex border-b border-slate-800 gap-1 overflow-x-auto no-scrollbar shrink-0">
        {[
          { id: 'ai_overlays', label: 'AI Production & DSK 2.0', icon: <Sparkles className="h-4 w-4 text-amber-300 animate-pulse" />, desc: 'AI Highlights Clipper, DSK 2.0 & Virtual Presenters' },
          { id: 'overlays', label: 'Overlays & Themes', icon: <Tv className="h-4 w-4" />, desc: 'Simulate and manage graphic crawlers & tickers' },
          { id: 'chat', label: 'Multiplatform Comments', icon: <MessageSquare className="h-4 w-4" />, desc: 'Show comments from YouTube, Twitch, Facebook' },
          { id: 'guests', label: 'Live Guest Studio', icon: <Users className="h-4 w-4 animate-pulse" />, desc: 'Invite multiple guests & customize overlays' },
          { id: 'recorder', label: 'Live Stream Recorder', icon: <Disc className="h-4 w-4 animate-spin" style={{ animationDuration: '6s' }} />, desc: 'Capture streams for playout & repurposing' }
        ].map(tab => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setMainStudioTab(tab.id as any)}
            className={`px-5 py-3 text-xs font-bold transition flex items-center gap-2 border-b-2 shrink-0 text-left ${
              mainStudioTab === tab.id 
                ? 'border-sky-500 text-sky-400 bg-sky-950/10' 
                : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-900/30'
            }`}
          >
            {tab.icon}
            <div>
              <span className="block leading-none font-bold">{tab.label}</span>
              <span className="block text-[8px] font-medium text-slate-500 mt-0.5 font-sans lowercase hidden sm:inline">{tab.desc}</span>
            </div>
          </button>
        ))}
      </div>

      {mainStudioTab === 'ai_overlays' && (
        <div className="space-y-8">
          {/* Section Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-gradient-to-r from-slate-950 via-slate-900 to-indigo-950 border border-indigo-500/30 shadow-xl">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-300 font-mono text-[10px] font-bold border border-amber-500/30">
                  ROADMAP PILLAR 1
                </span>
                <h3 className="font-display text-base font-bold text-white">
                  Advanced Generative Production & Real-Time AI Overlays (DSK 2.0)
                </h3>
              </div>
              <p className="text-xs text-slate-300">
                Automated short-form video clipping (9:16 vertical), transcription-driven motion graphics, and synthetic AI presenter fallbacks.
              </p>
            </div>
            <button
              onClick={() => {
                setIsClippingActive(!isClippingActive);
                addToast(isClippingActive ? "AI Clipper paused." : "AI Clipper stream monitor activated!", "info");
              }}
              className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition ${
                isClippingActive 
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                  : 'bg-slate-800 text-slate-300 border border-slate-700'
              }`}
            >
              <Sparkles className="h-4 w-4 text-amber-300" />
              {isClippingActive ? 'AI Stream Clipper: Active' : 'AI Stream Clipper: Paused'}
            </button>
          </div>

          {/* Grid Layout: 3 Cards matching Pillar 1 */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

            {/* 1. Automated AI Highlights & Short-Form Clipper */}
            <div className="rounded-2xl bg-slate-950 border border-slate-800 p-5 shadow-xl space-y-4 flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="p-2 rounded-xl bg-pink-500/10 border border-pink-500/20 text-pink-400">
                      <Flame className="h-4 w-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-white">AI Highlights & 9:16 Clipper</h4>
                      <p className="text-[10px] text-slate-400">TikTok, Shorts & Reels auto-publisher</p>
                    </div>
                  </div>
                  <span className="text-[9px] font-mono px-2 py-0.5 rounded bg-pink-950 text-pink-300 border border-pink-800 font-bold">
                    9:16 Vertical
                  </span>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed">
                  Real-time audio/visual sentiment detection extracts peak engagement moments and renders auto-captioned vertical video shorts.
                </p>

                {/* Vertical Preview Mock */}
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 space-y-3">
                  {aiClips.map(clip => (
                    <div key={clip.id} className="p-2.5 rounded-lg bg-slate-950 border border-slate-850 space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-white flex items-center gap-1.5">
                          <span className="h-2 w-2 rounded-full bg-emerald-400"></span>
                          {clip.title}
                        </span>
                        <span className="text-[10px] font-mono text-emerald-400 font-bold">
                          {clip.engagementScore}% Viral
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-300 font-serif italic bg-slate-900 p-2 rounded border border-slate-800">
                        "{clip.captions}"
                      </p>
                      <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1 border-t border-slate-900">
                        <span>{clip.timestamp} ({clip.durationSec}s)</span>
                        <div className="flex items-center gap-1.5 font-bold">
                          <button
                            onClick={() => {
                              addToast(`Published "${clip.title}" to TikTok, YouTube Shorts, & Reels!`, "success");
                            }}
                            className="px-2 py-0.5 rounded bg-pink-500/20 text-pink-300 hover:bg-pink-500/30 border border-pink-500/30 transition"
                          >
                            Sync 1-Click
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <button
                onClick={() => {
                  const newClip = {
                    id: `clip-${Date.now()}`,
                    title: 'Live Playout Moment #' + (aiClips.length + 1),
                    timestamp: '16:40 - 17:10',
                    engagementScore: 96,
                    durationSec: 30,
                    platformStatus: { tiktok: 'Published', shorts: 'Published', reels: 'Published' },
                    captions: 'High volume fan engagement detected on linear playout feed.'
                  };
                  setAiClips([newClip, ...aiClips]);
                  addToast("AI Clipper extracted new 9:16 vertical short and generated auto-captions!", "success");
                }}
                className="w-full py-2.5 rounded-xl bg-pink-500 hover:bg-pink-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 transition shadow-lg shadow-pink-500/20"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Trigger Instant AI Clip Extraction
              </button>
            </div>

            {/* 2. Dynamic AI Lower-Thirds & Motion Graphics (DSK 2.0) */}
            <div className="rounded-2xl bg-slate-950 border border-slate-800 p-5 shadow-xl space-y-4 flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="p-2 rounded-xl bg-sky-500/10 border border-sky-500/20 text-sky-400">
                      <Tv className="h-4 w-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-white">Dynamic DSK 2.0 Overlays</h4>
                      <p className="text-[10px] text-slate-400">Audio Transcription Driven Graphics</p>
                    </div>
                  </div>
                  <span className="text-[9px] font-mono px-2 py-0.5 rounded bg-sky-950 text-sky-300 border border-sky-800 font-bold">
                    DSK 2.0
                  </span>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed">
                  Real-time speech-to-text dynamically renders speaker cards, maps, and ticker updates without manual operator intervention.
                </p>

                {/* DSK Live Card Mock */}
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-3.5 space-y-3">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-mono font-bold text-slate-400 uppercase">Active Speaker Card (Auto-Detected)</label>
                    <input
                      type="text"
                      value={dsk2State.activeSpeaker}
                      onChange={e => setDsk2State({ ...dsk2State, activeSpeaker: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs text-white font-semibold focus:outline-none focus:border-sky-500"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-mono font-bold text-slate-400 uppercase">Speaker Title & Bio</label>
                    <input
                      type="text"
                      value={dsk2State.speakerTitle}
                      onChange={e => setDsk2State({ ...dsk2State, speakerTitle: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs text-slate-300 focus:outline-none focus:border-sky-500"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-mono font-bold text-slate-400 uppercase">Contextual Ticker / Data Overlay</label>
                    <input
                      type="text"
                      value={dsk2State.contextualTicker}
                      onChange={e => setDsk2State({ ...dsk2State, contextualTicker: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs font-mono text-emerald-400 focus:outline-none focus:border-sky-500"
                    />
                  </div>
                </div>
              </div>

              <button
                onClick={() => {
                  addToast(`Rendered DSK 2.0 lower-third graphics for "${dsk2State.activeSpeaker}" on air!`, "success");
                }}
                className="w-full py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 transition shadow-lg shadow-sky-500/20"
              >
                <Tv className="h-3.5 w-3.5" />
                Push DSK 2.0 Graphics to Live Stream
              </button>
            </div>

            {/* 3. Synthetic Virtual Presenters & Voiceover Fallbacks */}
            <div className="rounded-2xl bg-slate-950 border border-slate-800 p-5 shadow-xl space-y-4 flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="p-2 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400">
                      <Users className="h-4 w-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-white">Synthetic AI Presenters</h4>
                      <p className="text-[10px] text-slate-400">Voiceover & Off-Peak News Anchors</p>
                    </div>
                  </div>
                  <span className="text-[9px] font-mono px-2 py-0.5 rounded bg-purple-950 text-purple-300 border border-purple-800 font-bold">
                    TTS Neural
                  </span>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed">
                  Deploys AI synthetic anchors to deliver late-night news briefs, weather updates, and station identifications during off-peak slots.
                </p>

                <div className="bg-slate-900 border border-slate-800 rounded-xl p-3.5 space-y-3">
                  <div className="space-y-1">
                    <span className="text-[10px] font-mono font-bold text-slate-400 uppercase block">Active Neural Anchor Model</span>
                    <span className="text-xs font-bold text-purple-300 block">{syntheticAnchor.model}</span>
                  </div>

                  <div className="space-y-1">
                    <span className="text-[10px] font-mono font-bold text-slate-400 uppercase block">Late-Night Weather & Station ID Script</span>
                    <p className="text-xs text-slate-300 font-sans italic bg-slate-950 p-2.5 rounded border border-slate-800">
                      "{syntheticAnchor.stationIdText} {syntheticAnchor.weatherScript}"
                    </p>
                  </div>
                </div>
              </div>

              <button
                onClick={() => {
                  setSyntheticAnchor({ ...syntheticAnchor, isGeneratingBrief: true });
                  setTimeout(() => {
                    setSyntheticAnchor({ ...syntheticAnchor, isGeneratingBrief: false });
                    addToast("Synthetic AI Anchor generated late-night news brief & voiceover fallback audio!", "success");
                  }, 1200);
                }}
                className="w-full py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs flex items-center justify-center gap-2 transition shadow-lg shadow-purple-600/20"
              >
                <Sparkles className="h-3.5 w-3.5" />
                {syntheticAnchor.isGeneratingBrief ? 'Synthesizing Audio...' : 'Generate AI News Brief & Fallback'}
              </button>
            </div>

          </div>
        </div>
      )}

      {mainStudioTab === 'overlays' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left hand: Playout overlay monitor preview (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Overlay Monitor Box */}
          <div className="rounded-xl border border-slate-800 bg-slate-950 overflow-hidden shadow-2xl relative">
            
            {/* Top Bar Video Indicator */}
            <div className="bg-slate-900 px-4 py-2 flex items-center justify-between border-b border-slate-800">
              <span className="text-[10px] text-slate-400 font-mono flex items-center gap-1">
                <Tv className="h-3.5 w-3.5 text-sky-400" />
                Live Playout Screen Overlay Active Theme Preview: <strong className="text-sky-400 uppercase font-bold">{settings.theme}</strong>
              </span>
              <span className="h-2 w-2 rounded-full bg-red-500 animate-pulse" />
            </div>

            {/* Video Background Mock Canvas */}
            <div className="h-[365px] bg-slate-900 relative overflow-hidden flex flex-col justify-between">
              
              {/* Overlay Top Bar: Brand Watermark */}
              <div className="p-4 flex justify-between items-start z-20 pointer-events-none">
                <div className="bg-slate-950/85 border border-slate-800 rounded px-2.5 py-1 text-[10px] font-mono font-bold text-white tracking-widest uppercase flex items-center gap-1">
                  <span>CASTPILOT</span>
                  <span className="text-red-500 font-extrabold">FAST-LIVE</span>
                </div>

                <div className="bg-slate-950/85 border border-slate-800 rounded px-2 py-1 text-[10px] font-mono font-bold text-slate-400">
                  UTC: {new Date().toISOString().slice(11, 19)}
                </div>
              </div>

              {/* Urgent Announcement Preview Banner */}
              {settings.urgentAnnouncementActive && settings.urgentAnnouncementText && (
                <div className="absolute top-16 left-4 right-4 z-35 animate-fadeIn pointer-events-none">
                  <div className="p-3.5 rounded-xl border border-rose-500/50 shadow-2xl flex items-center gap-3 bg-slate-950/95">
                    <span className={`px-2.5 py-1 rounded text-[10px] font-black tracking-wide uppercase font-mono text-white shrink-0 ${
                      settings.urgentAnnouncementStyle === 'urgent_alert' ? 'bg-orange-600' :
                      settings.urgentAnnouncementStyle === 'technical_bulletin' ? 'bg-blue-600' :
                      'bg-red-600 animate-pulse'
                    }`}>
                      {settings.urgentAnnouncementStyle === 'urgent_alert' ? 'URGENT' :
                       settings.urgentAnnouncementStyle === 'technical_bulletin' ? 'TECH' :
                       'BREAKING'}
                    </span>
                    <p className="text-xs sm:text-[13px] font-extrabold text-white truncate flex-1 leading-normal">
                      {settings.urgentAnnouncementText}
                    </p>
                  </div>
                </div>
              )}

              {/* Middle Layer: Live Floating Alert Box */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-30">
                {settings.activeAlert && (
                  <div className={`p-4 rounded-xl shadow-2xl flex items-center gap-3.5 animate-bounce max-w-sm ${previewStyle.bg}`}>
                    <div className={`p-3 rounded-xl ${getAlertBadgeColor(settings.activeAlert.type)}`}>
                      {getAlertIcon(settings.activeAlert.type)}
                    </div>
                    <div>
                      <h4 className="text-[10px] uppercase tracking-wider font-mono font-bold text-sky-400">{settings.activeAlert.type} alert</h4>
                      <p className={`text-xs font-bold mt-1 ${previewStyle.text}`}>
                        <strong className="text-emerald-400">{settings.activeAlert.username}</strong> {settings.activeAlert.detail}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Lower Layer: Active overlay components */}
              <div className="p-4 space-y-3 z-20 pointer-events-none">
                
                {/* Active Poll Widget */}
                {poll.isActive && (
                  <div className={`p-3.5 rounded-xl max-w-sm space-y-2 text-xs shadow-xl animate-fadeIn ${previewStyle.bg}`}>
                    <h5 className={`font-bold leading-tight flex items-center gap-1.5 ${previewStyle.text}`}>
                      <BarChart2 className={`h-4 w-4 shrink-0 ${previewStyle.accentText}`} />
                      {poll.question}
                    </h5>
                    
                    <div className="space-y-1.5">
                      {poll.options.map((opt, i) => {
                        const percent = poll.totalVotes > 0 ? Math.round((opt.votes / poll.totalVotes) * 100) : 0;
                        return (
                          <div key={i} className="space-y-1">
                            <div className="flex justify-between text-[10px] font-mono text-slate-400">
                              <span className="truncate pr-1">{opt.text}</span>
                              <span className={`font-bold ${previewStyle.text}`}>{percent}% ({opt.votes})</span>
                            </div>
                            <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                              <div className={`h-full transition-all duration-500 ${previewStyle.barColor}`} style={{ width: `${percent}%` }} />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                    
                    <p className="text-[9px] text-slate-500 font-mono text-right">{poll.totalVotes.toLocaleString()} simulated live votes</p>
                  </div>
                )}

              </div>

              {/* Bottom Layer: Scrolling Ticker Tape Overlay */}
              {settings.tickerVisible && (
                <div className={`text-xs font-bold py-2 border-t overflow-hidden whitespace-nowrap z-25 ${previewStyle.tickerClass}`}>
                  <div className="inline-block animate-marquee tracking-wide uppercase font-mono">
                    {settings.tickerText} • {settings.tickerText}
                  </div>
                </div>
              )}

            </div>
          </div>

          {/* Config Controls for tickers, polls, crawlers */}
          <div className="rounded-xl border border-slate-800 bg-slate-950 p-5 shadow-lg">
            
            {/* Customizer Tabs */}
            <div className="flex border-b border-slate-900 pb-3 gap-4 mb-4 overflow-x-auto no-scrollbar">
              {[
                { id: 'themes', label: 'Graphic Themes & Style' },
                { id: 'ticker', label: 'News Ticker Tape' },
                { id: 'poll', label: 'Live Engagement Poll' },
                { id: 'urgent', label: '🚨 Urgent Bulletins' },
                { id: 'alerts', label: 'Simulator Alerts Triggers' }
              ].map(t => (
                <button
                  key={t.id}
                  onClick={() => setActiveOverlayTab(t.id as any)}
                  className={`text-xs font-semibold tracking-wide border-b-2 pb-1.5 transition ${
                    activeOverlayTab === t.id
                      ? 'border-sky-500 text-sky-400'
                      : 'border-transparent text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* Tab: Graphic Themes */}
            {activeOverlayTab === 'themes' && (
              <div className="space-y-4 animate-fadeIn">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                    <Sliders className="h-3.5 w-3.5 text-sky-400" />
                    Overlay Theme Customization
                  </h4>
                  <span className="text-[10px] text-slate-500 font-mono">Syncs automatically</span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                  {[
                    { id: 'classic', name: 'Classic Slate', color: 'bg-slate-900 border-sky-500 text-sky-400' },
                    { id: 'cyberpunk', name: 'Neon Cyber', color: 'bg-black border-fuchsia-500 text-fuchsia-400' },
                    { id: 'warm', name: 'Cozy Warm', color: 'bg-stone-900 border-amber-600 text-amber-500' },
                    { id: 'minimalist', name: 'Minimal Stark', color: 'bg-black border-white text-white' },
                    { id: 'retro', name: 'CRT Green', color: 'bg-black border-green-500 text-green-400' }
                  ].map(t => (
                    <button
                      key={t.id}
                      onClick={() => {
                        updateSettings({ theme: t.id as any });
                        addToast(`Visual theme updated to ${t.name}`, "success");
                      }}
                      className={`p-3.5 rounded-lg border text-left flex flex-col justify-between transition-all ${
                        settings.theme === t.id 
                          ? `${t.color} border-2` 
                          : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'
                      }`}
                    >
                      <span className="text-[11px] font-bold block">{t.name}</span>
                      <span className="text-[8px] opacity-75 font-mono uppercase mt-1">Select</span>
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-900 text-xs">
                  <div className="space-y-1.5">
                    <label className="text-slate-400 font-semibold block">Ticker Tape speed</label>
                    <div className="flex items-center gap-1 bg-slate-900 border border-slate-850 rounded-lg p-1">
                      {['slow', 'normal', 'fast'].map(s => (
                        <button
                          key={s}
                          onClick={() => updateSettings({ tickerSpeed: s as any })}
                          className={`flex-1 py-1 rounded text-[10px] font-bold uppercase transition ${
                            settings.tickerSpeed === s ? 'bg-sky-600 text-white' : 'text-slate-400 hover:text-slate-200'
                          }`}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-slate-400 font-semibold block">Floating Overlay ChatBox</label>
                    <button
                      onClick={() => updateSettings({ showChatBox: !settings.showChatBox })}
                      className={`w-full py-2 rounded-lg border text-xs font-bold transition flex items-center justify-center gap-2 ${
                        settings.showChatBox 
                          ? 'bg-sky-600/10 border-sky-500/30 text-sky-400' 
                          : 'bg-slate-900 border-slate-800 text-slate-500'
                      }`}
                    >
                      <MessageSquare className="h-4 w-4 shrink-0" />
                      {settings.showChatBox ? 'Overlay ChatBox: ENABLED' : 'Overlay ChatBox: HIDDEN'}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Tab: Ticker customizer */}
            {activeOverlayTab === 'ticker' && (
              <div className="space-y-3.5 animate-fadeIn">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-400">On-Screen Ticker Text</label>
                  <button
                    onClick={() => updateSettings({ tickerVisible: !settings.tickerVisible })}
                    className={`text-[10px] font-bold px-2 py-0.5 rounded border transition ${
                      settings.tickerVisible ? 'bg-sky-500/10 border-sky-500/30 text-sky-400' : 'bg-slate-900 border-slate-800 text-slate-500'
                    }`}
                  >
                    {settings.tickerVisible ? 'Graphic Enabled' : 'Graphic Hidden'}
                  </button>
                </div>

                {/* AI Ticker Generator Toolbar */}
                <div className="flex gap-2 items-center bg-slate-900/60 p-2 rounded-lg border border-slate-850">
                  <input
                    type="text"
                    value={aiTopicInput}
                    onChange={(e) => setAiTopicInput(e.target.value)}
                    placeholder="Context / topic for AI (e.g. Breaking news, sports, weather, sponsor)..."
                    className="flex-1 bg-slate-950 border border-slate-800 rounded px-2.5 py-1 text-xs text-white placeholder-slate-600 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => handleSynthesizeEngagement('ticker')}
                    disabled={isSynthesizing}
                    className="px-3 py-1 bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 text-white text-xs font-bold rounded flex items-center gap-1.5 transition disabled:opacity-50 shrink-0"
                  >
                    {isSynthesizing ? (
                      <>
                        <RefreshCw className="h-3 w-3 animate-spin" />
                        <span>Generating...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-3 w-3" />
                        <span>AI Synthesize Ticker</span>
                      </>
                    )}
                  </button>
                </div>

                <input
                  type="text"
                  value={settings.tickerText}
                  onChange={(e) => updateSettings({ tickerText: e.target.value })}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2.5 text-xs text-white font-mono"
                  placeholder="Insert ticker tape copy..."
                />
                <p className="text-[10px] text-slate-500 font-mono">
                  Ticker text continuously pans across the bottom layout in real-time. Broadcasters use this for tickers, announcements, and sponsor calls.
                </p>
              </div>
            )}

            {/* Tab: Poll Creator */}
            {activeOverlayTab === 'poll' && (
              <div className="space-y-4 animate-fadeIn">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-slate-300">Deploy New Live Poll</h4>
                  <button
                    onClick={handleTogglePollActive}
                    className={`text-[10px] font-bold px-2 py-0.5 rounded border transition ${
                      poll.isActive ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' : 'bg-slate-900 border-slate-800 text-slate-500'
                    }`}
                  >
                    {poll.isActive ? 'Poll Active' : 'Poll Closed'}
                  </button>
                </div>

                {/* AI Poll & Trivia Generator Toolbar */}
                <div className="flex flex-col sm:flex-row gap-2 items-stretch sm:items-center bg-slate-900/60 p-2.5 rounded-lg border border-slate-850">
                  <input
                    type="text"
                    value={aiTopicInput}
                    onChange={(e) => setAiTopicInput(e.target.value)}
                    placeholder="AI topic / question prompt (e.g. Viewer favorite scene, prime-time choice)..."
                    className="flex-1 bg-slate-950 border border-slate-800 rounded px-2.5 py-1 text-xs text-white placeholder-slate-600 focus:outline-none"
                  />
                  <div className="flex gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleSynthesizeEngagement('poll')}
                      disabled={isSynthesizing}
                      className="px-2.5 py-1 bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold rounded flex items-center gap-1 transition disabled:opacity-50"
                    >
                      <Sparkles className="h-3 w-3" />
                      AI Poll
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSynthesizeEngagement('trivia')}
                      disabled={isSynthesizing}
                      className="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded flex items-center gap-1 transition disabled:opacity-50"
                    >
                      <Award className="h-3 w-3" />
                      AI Trivia
                    </button>
                  </div>
                </div>

                <form onSubmit={handleLaunchNewPoll} className="space-y-3">
                  <div>
                    <label className="block text-[10px] text-slate-400 font-semibold mb-1">Poll Question</label>
                    <input
                      type="text"
                      placeholder="e.g. Which segment should we air next?"
                      value={pollQuestionInput}
                      onChange={(e) => setPollQuestionInput(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-xs text-white focus:outline-none"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] text-slate-400 font-semibold mb-1">Option 1</label>
                      <input
                        type="text"
                        placeholder="Option A"
                        value={pollOption1Input}
                        onChange={(e) => setPollOption1Input(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-xs text-white focus:outline-none"
                        required
                    />
                    </div>
                    <div>
                      <label className="block text-[10px] text-slate-400 font-semibold mb-1">Option 2</label>
                      <input
                        type="text"
                        placeholder="Option B"
                        value={pollOption2Input}
                        onChange={(e) => setPollOption2Input(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-xs text-white focus:outline-none"
                        required
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2 bg-sky-600 hover:bg-sky-500 text-white rounded-lg text-xs font-bold transition flex items-center justify-center gap-1 shadow-md"
                  >
                    <Plus className="h-4 w-4" />
                    Launch Interactive Poll
                  </button>
                </form>
              </div>
            )}

            {/* Tab: Urgent Bulletins */}
            {activeOverlayTab === 'urgent' && (
              <div className="space-y-4 animate-fadeIn">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5 font-display">
                    <ShieldAlert className="h-4 w-4 text-rose-500 animate-pulse" />
                    On-Air Broadcast Bulletins
                  </h4>
                  <button
                    type="button"
                    onClick={() => {
                      const updatedActive = !settings.urgentAnnouncementActive;
                      updateSettings({ urgentAnnouncementActive: updatedActive });
                      addToast(
                        updatedActive 
                          ? "🚨 Urgent broadcast announcement is now LIVE on playout monitor!" 
                          : "Urgent broadcast announcement cleared.", 
                        updatedActive ? "error" : "info"
                      );
                    }}
                    className={`text-[10px] font-bold px-3 py-1 rounded border uppercase tracking-wide transition ${
                      settings.urgentAnnouncementActive 
                        ? 'bg-rose-500/20 border-rose-500 text-rose-400 animate-pulse font-extrabold' 
                        : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    {settings.urgentAnnouncementActive ? '● ON-AIR ACTIVE' : '○ PUSH TO ON-AIR'}
                  </button>
                </div>

                <div className="space-y-3 bg-slate-900/40 p-4 rounded-lg border border-slate-850">
                  <div>
                    <label className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1.5 font-mono">Bulletin Message Text</label>
                    <textarea
                      rows={2}
                      value={settings.urgentAnnouncementText}
                      onChange={(e) => updateSettings({ urgentAnnouncementText: e.target.value })}
                      className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-white focus:ring-1 focus:ring-rose-500 focus:outline-none leading-relaxed font-sans"
                      placeholder="Type urgent announcement text here (e.g. severe weather updates, program delay notifications, breaking developments...)"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider font-mono">Alert Graphic Style</label>
                    <div className="grid grid-cols-3 gap-2 text-xs">
                      {[
                        { id: 'breaking_news', name: 'Breaking News', color: 'border-red-600/40 hover:bg-red-950/20 text-red-400' },
                        { id: 'urgent_alert', name: 'Urgent Alert', color: 'border-orange-500/40 hover:bg-orange-950/20 text-orange-400' },
                        { id: 'technical_bulletin', name: 'Tech Bulletin', color: 'border-blue-500/40 hover:bg-blue-950/20 text-blue-400' }
                      ].map(st => (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() => {
                            updateSettings({ urgentAnnouncementStyle: st.id });
                            addToast(`Bulletin style changed to: ${st.name}`, "success");
                          }}
                          className={`py-1.5 px-2 rounded-md border text-[10px] font-semibold text-center transition ${
                            settings.urgentAnnouncementStyle === st.id
                              ? 'bg-slate-800 border-slate-400 text-white font-bold shadow-md'
                              : `bg-slate-950 border-slate-850 ${st.color}`
                          }`}
                        >
                          {st.name}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
                        const utterance = new SpeechSynthesisUtterance(settings.urgentAnnouncementText || "");
                        utterance.rate = 1.0;
                        utterance.pitch = 0.95;
                        window.speechSynthesis.speak(utterance);
                        addToast("Synthesized linear TTS announcement played locally.", "success");
                      } else {
                        addToast("Speech Synthesis is not supported in this frame context.", "error");
                      }
                    }}
                    className="flex-1 py-2 bg-slate-900 hover:bg-slate-850 border border-slate-800 hover:border-slate-750 text-[11px] text-slate-300 font-bold rounded-lg transition flex items-center justify-center gap-1.5"
                  >
                    <Volume2 className="h-4 w-4 text-rose-400 animate-pulse" />
                    Trigger Voice Warning (TTS)
                  </button>
                  
                  {settings.urgentAnnouncementActive && (
                    <button
                      type="button"
                      onClick={() => {
                        updateSettings({ urgentAnnouncementActive: false });
                        addToast("Announcement taken off-air.", "info");
                      }}
                      className="px-4 py-2 bg-rose-950/30 hover:bg-rose-950/50 border border-rose-900/40 text-[11px] text-rose-400 font-bold rounded-lg transition"
                    >
                      Take Off-Air
                    </button>
                  )}
                </div>

                <p className="text-[10px] text-slate-500 font-mono leading-normal">
                  ⚠️ <strong>Broadcaster Tip:</strong> Active urgent bulletins immediately render on the primary playout monitor and any live OBS browser overlays, providing viewers real-time alerts.
                </p>
              </div>
            )}

            {/* Tab: Alerts soundboard */}
            {activeOverlayTab === 'alerts' && (
              <div className="space-y-4 animate-fadeIn">
                <h4 className="text-xs font-bold text-slate-300">Simulate Screen alert pops</h4>
                <p className="text-[11px] text-slate-400 font-mono">
                  Trigger custom animated widgets to simulate events inside the real OBS Browser Overlay.
                </p>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  <button
                    onClick={() => triggerAlert({ id: 'f-1', type: 'follow', username: 'MaxRetro', detail: 'is now following your channel!', durationMs: 4000 })}
                    className="p-3 rounded-lg bg-slate-900 hover:bg-slate-850 border border-slate-800 text-slate-300 text-xs font-semibold transition flex flex-col items-center gap-1.5"
                  >
                    <Heart className="h-4 w-4 text-rose-500 animate-pulse" />
                    New Follower
                  </button>
                  <button
                    onClick={() => triggerAlert({ id: 's-1', type: 'subscriber', username: 'SkyLineTV', detail: 'just subscribed for Tier 1!', durationMs: 4000 })}
                    className="p-3 rounded-lg bg-slate-900 hover:bg-slate-850 border border-slate-800 text-slate-300 text-xs font-semibold transition flex flex-col items-center gap-1.5"
                  >
                    <Award className="h-4 w-4 text-purple-400 animate-pulse" />
                    New Subscriber
                  </button>
                  <button
                    onClick={() => triggerAlert({ id: 'c-1', type: 'cheer', username: 'BitsMaster', detail: 'cheered 500 bits live!', durationMs: 4000 })}
                    className="p-3 rounded-lg bg-slate-900 hover:bg-slate-850 border border-slate-800 text-slate-300 text-xs font-semibold transition flex flex-col items-center gap-1.5"
                  >
                    <Flame className="h-4 w-4 text-amber-400 animate-pulse" />
                    Cheer Bits
                  </button>
                  <button
                    onClick={() => triggerAlert({ id: 'd-1', type: 'donation', username: 'AdCorp Inc', detail: 'donated $100.00 to show fund!', durationMs: 4000 })}
                    className="p-3 rounded-lg bg-slate-900 hover:bg-slate-850 border border-slate-800 text-slate-300 text-xs font-semibold transition flex flex-col items-center gap-1.5"
                  >
                    <Gift className="h-4 w-4 text-emerald-400 animate-pulse" />
                    Sponsor Donation
                  </button>
                </div>
              </div>
            )}

          </div>

        </div>

        {/* Right hand: Chat console simulator (5 cols) */}
        <div className="lg:col-span-5 flex flex-col bg-slate-950 rounded-xl border border-slate-800 h-[645px] shadow-xl overflow-hidden">
          
          {/* Chat Header */}
          <div className="p-4 border-b border-slate-900 bg-slate-950 flex items-center justify-between shrink-0">
            <h3 className="text-xs font-bold text-white flex items-center gap-2">
              <MessageSquare className="h-4 w-4 text-sky-400" />
              Live Interactive Chat Feed
            </h3>
            <div className="flex items-center gap-2">
              <button 
                onClick={handleClearChatLogs}
                className="text-[9px] text-rose-400 hover:text-rose-300 font-bold uppercase transition"
                title="Clear logs"
              >
                Clear
              </button>
              <span className="flex items-center gap-1.5 text-[10px] font-mono text-emerald-400 bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-900/40 font-bold uppercase">
                <span className="flex h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Live Sync
              </span>
            </div>
          </div>

          {/* Active pinned indicator on dashboard */}
          {settings.pinnedMessageId && (
            <div className="bg-rose-500/10 border-b border-rose-500/20 px-3 py-1.5 flex items-center justify-between text-[11px] shrink-0 animate-fadeIn">
              <div className="flex items-center gap-1.5 truncate">
                <span className="bg-rose-600 text-white font-bold text-[8px] px-1 rounded">PINNED</span>
                <span className="text-slate-300 truncate font-mono">
                  "{chatLog.find(c => c.id === settings.pinnedMessageId)?.text || "Active broadcast notice"}"
                </span>
              </div>
              <button onClick={() => handlePinMessage(null)} className="text-[10px] text-rose-400 underline font-bold hover:text-rose-300">
                Dismiss
              </button>
            </div>
          )}

          {/* Messages scroll chamber */}
          <div 
            ref={chatContainerRef}
            className="flex-1 overflow-y-auto p-4 space-y-3.5 no-scrollbar scroll-smooth"
          >
            {chatLog.map(msg => {
              const isPinned = msg.id === settings.pinnedMessageId;
              return (
                <div 
                  key={msg.id} 
                  className={`p-2.5 rounded-lg text-xs leading-normal relative group ${
                    msg.isSuperChat 
                      ? 'bg-amber-500/10 border-l-4 border-amber-500 shadow-md' 
                      : isPinned
                      ? 'bg-rose-500/15 border-l-4 border-rose-500'
                      : 'bg-slate-900/30 border border-transparent hover:border-slate-850'
                  }`}
                >
                  
                  {/* Moderator fast actions overlay on group hover */}
                  <div className="absolute right-2 top-2 hidden group-hover:flex items-center gap-1.5 bg-slate-950 border border-slate-800 p-1 rounded shadow-md z-10">
                    <button
                      onClick={() => handlePinMessage(isPinned ? null : msg.id)}
                      className={`p-1 rounded text-[9px] font-bold flex items-center gap-0.5 ${isPinned ? 'text-rose-400 bg-rose-500/15' : 'text-slate-400 hover:text-white'}`}
                      title="Pin to screen overlay"
                    >
                      <Pin className="h-3 w-3" />
                      {isPinned ? 'Unpin' : 'Pin'}
                    </button>
                    <button
                      onClick={() => {
                        fetch('/api/engagement/chat', {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({
                            user: 'BroadcasterBot',
                            text: `🚨 MOD NOTICE: Simulated timeout applied to @${msg.user}.`,
                            color: '#10b981',
                            badge: 'mod'
                          })
                        }).then(() => fetchServerState());
                      }}
                      className="p-1 text-slate-400 hover:text-rose-400 rounded text-[9px] font-bold flex items-center gap-0.5"
                      title="Mute user"
                    >
                      <ShieldAlert className="h-3 w-3" />
                      Timeout
                    </button>
                  </div>

                  <div className="flex items-center justify-between gap-2 flex-wrap mb-1">
                    <div className="flex items-center gap-1.5">
                      {msg.badge && (
                        <span className={`text-[8px] font-mono font-bold uppercase px-1 rounded ${
                          msg.badge === 'admin' 
                            ? 'bg-red-500 text-white' 
                            : msg.badge === 'mod' 
                            ? 'bg-emerald-500 text-slate-950' 
                            : msg.badge === 'vip' 
                            ? 'bg-rose-500 text-white' 
                            : 'bg-sky-500 text-slate-950'
                        }`}>
                          {msg.badge}
                        </span>
                      )}
                      <span className="font-bold font-mono" style={{ color: msg.color }}>
                        {msg.user}
                      </span>
                    </div>
                    
                    <span className="text-[9px] text-slate-500 font-mono">{msg.timestamp}</span>
                  </div>

                  {msg.isSuperChat && (
                    <div className="bg-amber-500 text-slate-950 font-bold text-[10px] px-2 py-0.5 rounded font-mono inline-block mb-1.5 uppercase">
                      Supported: {msg.superChatAmount}
                    </div>
                  )}

                  <p className={`${msg.isSuperChat ? 'text-amber-200 font-semibold' : 'text-slate-300'}`}>
                    {msg.text}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Form write panel */}
          <form onSubmit={handleSendMessage} className="p-3.5 border-t border-slate-900 bg-slate-950 shrink-0 flex items-center gap-2">
            <input
              type="text"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder="Post a moderator notice or response as Broadcaster..."
              className="flex-1 bg-slate-900 border border-slate-850 rounded-lg px-3.5 py-2 text-xs text-white focus:outline-none focus:border-sky-500 placeholder-slate-650"
            />
            <button
              type="submit"
              className="p-2 bg-sky-600 hover:bg-sky-500 text-white rounded-lg transition"
              title="Publish comment"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>

        </div>

      </div>
      )}

      {mainStudioTab === 'chat' && (
        <div className="animate-fadeIn h-[650px]">
          <PlatformChatAggregator 
            chatLog={chatLog}
            pinnedMessageId={settings.pinnedMessageId}
            onPinMessage={handlePinMessage}
            onClearChat={handleClearChatLogs}
            onSendMessage={handleSendMessageWithPlatform}
            isAutoChatActive={isAutoChatActive}
            onToggleAutoChat={() => setIsAutoChatActive(!isAutoChatActive)}
            addToast={addToast}
          />
        </div>
      )}

      {mainStudioTab === 'guests' && (
        <div className="animate-fadeIn">
          <LiveGuestStage addToast={addToast} />
        </div>
      )}

      {mainStudioTab === 'recorder' && (
        <div className="animate-fadeIn">
          <LiveStreamRecorder addToast={addToast} />
        </div>
      )}

    </div>
  );
}
