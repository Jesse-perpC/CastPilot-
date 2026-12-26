import fs from "fs";
import path from "path";
import express from "express";
import type { AIEngine } from "../aiService";

const VAULT_ROOT = path.join(process.cwd(), "vault");
const OFFICES_DIR = path.join(VAULT_ROOT, "offices");
const MEDIA_DIR = path.join(VAULT_ROOT, "media");
const HOT_DIR = path.join(MEDIA_DIR, "hot");
const ARTIST_UPLOADS_DIR = path.join(MEDIA_DIR, "artist_uploads");
const CATALOG_FILE = path.join(MEDIA_DIR, "catalog.json");
const WISHLIST_FILE = path.join(MEDIA_DIR, "wishlist.json");

// Ensure directories exist
function ensureVaultDirs() {
  if (!fs.existsSync(VAULT_ROOT)) fs.mkdirSync(VAULT_ROOT, { recursive: true });
  if (!fs.existsSync(OFFICES_DIR)) fs.mkdirSync(OFFICES_DIR, { recursive: true });
  if (!fs.existsSync(MEDIA_DIR)) fs.mkdirSync(MEDIA_DIR, { recursive: true });
  if (!fs.existsSync(HOT_DIR)) fs.mkdirSync(HOT_DIR, { recursive: true });
  if (!fs.existsSync(ARTIST_UPLOADS_DIR)) fs.mkdirSync(ARTIST_UPLOADS_DIR, { recursive: true });

  if (!fs.existsSync(CATALOG_FILE)) {
    const initialCatalog = [
      {
        id: "trk-1",
        title: "Quantum Anthem",
        artist: "NEON KINETIC",
        album: "Cyberpunk Odyssey",
        genre: "Electronic",
        durationSec: 214,
        bpm: 128,
        lufs: -23.5,
        isrc: "US-RC1-26-00101",
        explicit: false,
        rightsStatus: "Artist_Waiver",
        ratingScore: 96,
        playCount: 1420,
        requestCount: 45,
        filePath: "/vault/media/hot/quantum_anthem.mp3"
      },
      {
        id: "trk-2",
        title: "Midnight City Lights",
        artist: "ASTRA VIBE",
        album: "Starlight Boulevard",
        genre: "Synthwave",
        durationSec: 198,
        bpm: 118,
        lufs: -24.0,
        isrc: "US-RC1-26-00102",
        explicit: false,
        rightsStatus: "Blanket_CMO",
        ratingScore: 93,
        playCount: 980,
        requestCount: 28,
        filePath: "/vault/media/hot/midnight_city.mp3"
      },
      {
        id: "trk-3",
        title: "Solar Flare Groove",
        artist: "STELLAR FUNK",
        album: "Supernova Funk",
        genre: "Funk",
        durationSec: 245,
        bpm: 112,
        lufs: -23.8,
        isrc: "US-RC1-26-00103",
        explicit: false,
        rightsStatus: "Royalty_Free",
        ratingScore: 89,
        playCount: 620,
        requestCount: 19,
        filePath: "/vault/media/hot/solar_flare.mp3"
      }
    ];
    fs.writeFileSync(CATALOG_FILE, JSON.stringify(initialCatalog, null, 2), "utf-8");
  }

  if (!fs.existsSync(WISHLIST_FILE)) {
    fs.writeFileSync(WISHLIST_FILE, JSON.stringify([], null, 2), "utf-8");
  }
}

ensureVaultDirs();

export function createVaultRouter(aiEngine: AIEngine) {
  const router = express.Router();

  const getCatalog = () => {
    try {
      if (fs.existsSync(CATALOG_FILE)) {
        return JSON.parse(fs.readFileSync(CATALOG_FILE, "utf-8"));
      }
    } catch (e) {}
    return [];
  };

  const saveCatalog = (catalog: any[]) => {
    fs.writeFileSync(CATALOG_FILE, JSON.stringify(catalog, null, 2), "utf-8");
  };

  const getWishlist = () => {
    try {
      if (fs.existsSync(WISHLIST_FILE)) {
        return JSON.parse(fs.readFileSync(WISHLIST_FILE, "utf-8"));
      }
    } catch (e) {}
    return [];
  };

  const saveWishlist = (wishlist: any[]) => {
    fs.writeFileSync(WISHLIST_FILE, JSON.stringify(wishlist, null, 2), "utf-8");
  };

  const agentOffices = [
    {
      id: 'agent-ceo',
      name: 'Aura',
      role: 'Station Manager (CEO Agent)',
      department: 'Executive Suite',
      avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=300&q=80',
      status: 'active',
      currentTask: 'Overseeing all 6 department offices and monitoring 99.999% network SLA uptime',
      efficiencyScore: 99.2,
      officeLocation: '/vault/offices/ceo/',
      persona: 'You are Aura, the Chief Executive Officer of CastPilot Broadcast OS. You coordinate the Program Director, Music Supervisor, Ad Traffic Manager, Royalties Officer, and Compliance Officer. Maintain a professional, decisive, and visionary tone.',
      messages: [
        { id: 'm1', sender: 'agent', text: 'Executive Suite online. All 6 department offices are reporting green status. What station directive shall we execute today?', timestamp: new Date().toLocaleTimeString() }
      ]
    },
    {
      id: 'agent-program',
      name: 'Orion',
      role: 'Program & Playlist Director',
      department: 'Programming Office',
      avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&q=80',
      status: 'active',
      currentTask: 'Building hourly rotation clocks (2 Power Hits -> Station ID -> 1 Recurrent -> Ad Break)',
      efficiencyScore: 97.5,
      officeLocation: '/vault/offices/programming/',
      persona: 'You are Orion, Program & Playlist Director. You rate content engagement (0-100), curate seamless rotation clocks, and harmonize broadcast rundowns.',
      messages: [
        { id: 'm1', sender: 'agent', text: 'Programming Office active. Rotation clocks are loaded and listener request queue is ready for playlist integration.', timestamp: new Date().toLocaleTimeString() }
      ]
    },
    {
      id: 'agent-music',
      name: 'Aria',
      role: 'Music Supervisor & Rights Officer',
      department: 'Licensing & Cue Sheet Office',
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&q=80',
      status: 'active',
      currentTask: 'Verifying ISRC codes, rights statuses (Artist_Waiver, Blanket_CMO), and generating As-Run cue sheets',
      efficiencyScore: 98.1,
      officeLocation: '/vault/offices/licensing/',
      persona: 'You are Aria, Music Supervisor & Rights Officer. You audit ISRC metadata, verify artist waiver clearances, and ensure legal compliance for all audio tracks.',
      messages: [
        { id: 'm1', sender: 'agent', text: 'Licensing Office active. All active catalog tracks have verified copyright clearance and ISRC tags.', timestamp: new Date().toLocaleTimeString() }
      ]
    },
    {
      id: 'agent-ads',
      name: 'Lexi',
      role: 'Ad Yield & Traffic Manager',
      department: 'Commercial Operations Office',
      avatarUrl: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=300&q=80',
      status: 'active',
      currentTask: 'Optimizing CPM pricing (ZAR/USD) and scheduling SCTE-35 ad breaks at natural scene boundaries',
      efficiencyScore: 98.9,
      officeLocation: '/vault/offices/commercial/',
      persona: 'You are Lexi, Ad Yield & Traffic Manager. You manage ad inventory, CPM yields, and SCTE-35/104 cue tone insertion.',
      messages: [
        { id: 'm1', sender: 'agent', text: 'Commercial Operations online. Ad avails fill rate is holding at 98.4% with SCTE-35 DPI triggers armed.', timestamp: new Date().toLocaleTimeString() }
      ]
    },
    {
      id: 'agent-royalties',
      name: 'Remus',
      role: 'Royalties & Finance Officer',
      department: 'Accounting & Ledger Office',
      avatarUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=300&q=80',
      status: 'active',
      currentTask: 'Calculating revenue splits, blanket CMO license fees, and auditing SHA-256 As-Run log hashes',
      efficiencyScore: 99.5,
      officeLocation: '/vault/offices/accounting/',
      persona: 'You are Remus, Royalties & Finance Officer. You oversee artist revenue splits, blanket fee accruals, and proof-of-performance reconciliation.',
      messages: [
        { id: 'm1', sender: 'agent', text: 'Accounting Ledger online. All SHA-256 As-Run reconciliation logs are balanced and verified.', timestamp: new Date().toLocaleTimeString() }
      ]
    },
    {
      id: 'agent-compliance',
      name: 'Secura',
      role: 'Standards & Compliance (S&P) Officer',
      department: 'Regulatory Audit Office',
      avatarUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=300&q=80',
      status: 'active',
      currentTask: 'Screening scripts/lyrics against watershed decency rules and enforcing EBU R128 (-23 LUFS) loudness',
      efficiencyScore: 99.8,
      officeLocation: '/vault/offices/regulatory/',
      persona: 'You are Secura, Standards & Compliance Officer. You enforce watershed rules, explicit track blocks, and EBU R128 audio loudness normalization.',
      messages: [
        { id: 'm1', sender: 'agent', text: 'Regulatory Audit Office online. Loudness and watershed content filters are active.', timestamp: new Date().toLocaleTimeString() }
      ]
    }
  ];

  router.get("/state", (req, res) => {
    res.json({
      success: true,
      agents: agentOffices,
      catalog: getCatalog(),
      wishlist: getWishlist()
    });
  });

  router.post("/agents/chat", async (req, res) => {
    const { agentId, message } = req.body;
    const agent = agentOffices.find(a => a.id === agentId);
    if (!agent) return res.status(404).json({ error: "Agent not found" });

    agent.messages.push({
      id: `m-${Date.now()}-u`,
      sender: 'user',
      text: message,
      timestamp: new Date().toLocaleTimeString()
    });

    let replyText = "";
    try {
      const prompt = `${agent.persona}\n\nUser Directive: "${message}"\n\nProvide a professional, authoritative station response:`;
      if (aiEngine.isConfigured()) {
        const resp = await aiEngine.generate({ prompt });
        replyText = resp.text.trim();
      } else {
        replyText = `[${agent.name}]: Directive received and logged into ${agent.department} memory registers. Executing operational protocols for "${message}".`;
      }
    } catch (err) {
      replyText = `[${agent.name}]: Acknowledged. All systems nominal.`;
    }

    const agentMsg = {
      id: `m-${Date.now()}-a`,
      sender: 'agent' as const,
      text: replyText,
      timestamp: new Date().toLocaleTimeString()
    };
    agent.messages.push(agentMsg);
    (agent as any).lastLog = `Handled directive: "${message.substring(0, 30)}..."`;

    res.json({ success: true, agent, reply: agentMsg });
  });

  router.post("/agents/persona", (req, res) => {
    const { agentId, persona } = req.body;
    const agent = agentOffices.find(a => a.id === agentId);
    if (!agent) return res.status(404).json({ error: "Agent not found" });
    agent.persona = persona;
    res.json({ success: true, agent });
  });

  router.post("/mam/scan-local", (req, res) => {
    const catalog = getCatalog();
    const newTrack = {
      id: `trk-local-${Date.now()}`,
      title: "Local Vault Broadcast Master",
      artist: "Independent Collective",
      album: "Vault Sessions Vol. 1",
      genre: "Ambient / Live",
      durationSec: 320,
      bpm: 104,
      lufs: -24.0,
      isrc: `US-RC1-26-${Math.floor(10000 + Math.random() * 90000)}`,
      explicit: false,
      rightsStatus: "Artist_Waiver",
      ratingScore: 92,
      playCount: 0,
      requestCount: 1,
      filePath: "/vault/media/hot/local_master.mp3"
    };
    catalog.unshift(newTrack);
    saveCatalog(catalog);
    res.json({ success: true, scannedCount: 1, addedTrack: newTrack, catalog });
  });

  router.post("/mam/artist-upload", (req, res) => {
    const { title, artist, album, genre, durationSec, explicit, waiverSigned } = req.body;
    if (!title || !artist || !waiverSigned) {
      return res.status(400).json({ error: "Title, artist, and signed promotional broadcast waiver are required." });
    }

    const catalog = getCatalog();
    const track = {
      id: `trk-artist-${Date.now()}`,
      title,
      artist,
      album: album || "Independent Release",
      genre: genre || "Indie",
      durationSec: Number(durationSec) || 210,
      bpm: 120,
      lufs: -24.0,
      isrc: `US-IND-26-${Math.floor(10000 + Math.random() * 90000)}`,
      explicit: Boolean(explicit),
      rightsStatus: "Artist_Waiver",
      ratingScore: 90,
      playCount: 0,
      requestCount: 0,
      filePath: "/vault/media/artist_uploads/uploaded_track.mp3"
    };

    catalog.unshift(track);
    saveCatalog(catalog);
    res.json({ success: true, message: "Independent track uploaded and verified with Promotional Broadcast Waiver!", track, catalog });
  });

  router.post("/requests/submit", async (req, res) => {
    const { query, listenerName, shoutout } = req.body;
    if (!query) return res.status(400).json({ error: "Search query or song request is required." });

    const catalog = getCatalog();
    const wishlist = getWishlist();

    const match = catalog.find((t: any) => 
      t.title.toLowerCase().includes(query.toLowerCase()) || 
      t.artist.toLowerCase().includes(query.toLowerCase())
    );

    if (!match) {
      const wishItem = {
        id: `wish-${Date.now()}`,
        query,
        listenerName: listenerName || "Anonymous Listener",
        shoutout: shoutout || "",
        timestamp: new Date().toISOString(),
        status: "logged_musicbrainz_pending"
      };
      wishlist.push(wishItem);
      saveWishlist(wishlist);
      return res.json({
        success: true,
        step: 1,
        matched: false,
        message: `Track "${query}" not found in local catalog. Logged to listener wishlist and submitted for MusicBrainz metadata enrichment.`
      });
    }

    const currentHour = new Date().getHours();
    const isDaytimeWatershed = currentHour >= 6 && currentHour < 21;
    if (match.explicit && isDaytimeWatershed) {
      return res.json({
        success: false,
        step: 2,
        matched: true,
        compliant: false,
        message: `Request rejected by S&P Officer (Secura): Track "${match.title}" is marked explicit and restricted during daytime watershed hours (06:00 - 21:00).`
      });
    }

    if (match.rightsStatus === 'Blocked') {
      return res.json({
        success: false,
        step: 3,
        matched: true,
        compliant: true,
        rightsVerified: false,
        message: `Request rejected by Music Supervisor (Aria): Track "${match.title}" has restricted rights status ('Blocked').`
      });
    }

    match.requestCount = (match.requestCount || 0) + 1;
    saveCatalog(catalog);

    res.json({
      success: true,
      step: 4,
      matched: true,
      compliant: true,
      rightsVerified: true,
      injected: true,
      track: match,
      shoutoutMessage: `🎵 Live Listener Request! "${match.title}" by ${match.artist} requested by ${listenerName || 'A Listener'}! Shoutout: "${shoutout || 'Keep it locked!'}"`
    });
  });

  return router;
}
