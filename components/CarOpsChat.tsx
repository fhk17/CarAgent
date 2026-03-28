"use client";
import { useState, useEffect, useRef, useCallback } from "react";
import type { CSSProperties } from "react";

/* ═══════════════════════════════════════════
  OPENCAR — Car Service Agent v2
  Design: Apple ecosystem — clean white, SF Pro
  ═══════════════════════════════════════════ */

const OWNER = {
  name: "Marcus Chen",
  initials: "MC",
  car: "BMW M4 Competition",
  year: "2024",
  plate: "CA · 8NVR 291",
  mileage: "12,480 mi",
  fuel: 6,
  health: 93,
  battery: 98,
  paymentMethod: "Visa ••••4291",
  insurance: "Geico Premium Plus",
  preferredShop: "Euro Motors SF",
  address: "142 Hayes St, San Francisco",
  clawBalance: "$2,840",
};

interface Step {
  t: string;
  text?: string;
  ms?: number;
  icon?: string;
  title?: string;
  sub?: string;
  actions?: string[];
  saved?: string;
}

interface Scenario {
  id: string;
  icon: string;
  emoji: string;
  label: string;
  tag: string;
  tagColor: string;
  desc: string;
  gradient: string;
  steps: Step[];
}

const SCENARIOS: Scenario[] = [
  {
    id: "engine",
    icon: "🔧",
    emoji: "⚠️",
    label: "Engine Warning",
    tag: "URGENT",
    tagColor: "#FF453A",
    desc: "Check engine light on — unusual noise from the engine bay",
    gradient: "linear-gradient(135deg, #FF453A08, #FF6B6B04)",
    steps: [
      { t: "think", text: "Running OBD-II remote diagnostics...", ms: 1600 },
      { t: "msg", text: "Detected P0301 — cylinder 1 misfire. Likely ignition coil or spark plug. I'm taking care of everything." },
      { t: "act", icon: "📞", title: "Contacting Euro Motors SF", sub: "Availability confirmed tomorrow 9:30 AM", ms: 2000 },
      { t: "act", icon: "📅", title: "Appointment booked", sub: "Thu, Mar 19 · 9:30 AM · Euro Motors SF", ms: 1400 },
      { t: "human", icon: "🧑", title: "RentAHuman.ai — Driver booked", sub: "Alex M. will pick up your car at 8:45 AM and drive it to the shop", ms: 2200 },
      { t: "key", icon: "🔐", title: "KeyBox unlock scheduled", sub: "Auto-unlock at 8:40 AM for driver Alex M. — re-locks after 3 min", ms: 1600 },
      { t: "act", icon: "🚗", title: "Loaner vehicle reserved", sub: "BMW 330i — pickup at Euro Motors 9:15 AM", ms: 1500 },
      { t: "act", icon: "💳", title: "Payment pre-authorized", sub: "Est. $380–$520 · Visa ••••4291", ms: 1200 },
      { t: "act", icon: "🛡️", title: "Insurance claim opened", sub: "Geico #GC-2026-4891 · pending review", ms: 1400 },
      { t: "msg", text: "All set. A RentAHuman driver will pick up your car tomorrow morning — the KeyBox will unlock automatically for them. Loaner is ready, payment authorized, insurance notified. I'll keep you updated." },
      { t: "done", actions: ["Diagnostics complete", "Appointment booked", "Human driver dispatched", "KeyBox auto-unlock set", "Loaner secured", "Payment authorized", "Insurance notified"], saved: "~3 hours of calls" },
    ],
  },
  {
    id: "detail",
    icon: "✨",
    emoji: "🧽",
    label: "Deep Clean & Detail",
    tag: "ROUTINE",
    tagColor: "#30D158",
    desc: "Interior and exterior need a premium detail before the weekend",
    gradient: "linear-gradient(135deg, #34C75908, #34C75904)",
    steps: [
      { t: "think", text: "Searching top-rated mobile detailers near you...", ms: 1400 },
      { t: "msg", text: "Found 3 options. Based on your BMW's ceramic coating, I recommend Prestige Mobile Detail — ceramic-safe products only." },
      { t: "act", icon: "✨", title: "Prestige Mobile Detail booked", sub: "Full interior + exterior · ceramic-safe wash", ms: 1800 },
      { t: "act", icon: "📍", title: "Scheduled at your home", sub: "Sat, Mar 21 · 10:00 AM · 142 Hayes St", ms: 1400 },
      { t: "key", icon: "🔐", title: "KeyBox access granted", sub: "Detailer gets key access Sat 9:55–1:30 PM · auto-locks after", ms: 1600 },
      { t: "act", icon: "💳", title: "Payment processed", sub: "$189.00 · Visa ••••4291 · tip included", ms: 1000 },
      { t: "msg", text: "Done! Prestige arrives Saturday 10 AM. The KeyBox will let them access your keys — no need to be home. ~3 hours for the full detail." },
      { t: "done", actions: ["Detailer booked", "Home appointment set", "KeyBox access configured", "Payment processed"], saved: "~45 min searching" },
    ],
  },
  {
    id: "fuel",
    icon: "⛽",
    emoji: "⛽",
    label: "Fuel Delivery",
    tag: "MODERATE",
    tagColor: "#FF9F0A",
    desc: "Tank at 6% — need a refill without driving to the station",
    gradient: "linear-gradient(135deg, #FF9F0A08, #FF9F0A04)",
    steps: [
      { t: "think", text: "Checking fuel level & nearest delivery options...", ms: 1300 },
      { t: "msg", text: "Tank at 6% — about 18 miles range. Your M4 requires 93 octane. I'll arrange delivery to your home." },
      { t: "act", icon: "⛽", title: "Fuel delivery ordered", sub: "15 gal · 93 Octane Premium · Booster Fuels", ms: 1800 },
      { t: "act", icon: "🕐", title: "Delivery window set", sub: "Today 2:00–4:00 PM · 142 Hayes St", ms: 1200 },
      { t: "act", icon: "🔓", title: "Fuel door unlock authorized", sub: "Remote unlock via BMW Connected · auto-relock after", ms: 1400 },
      { t: "act", icon: "💳", title: "Payment processed", sub: "$78.50 · Visa ••••4291", ms: 1000 },
      { t: "msg", text: "Booster delivers 2–4 PM today. Fuel door unlocks remotely — you don't need to be there. I'll confirm once the fill-up is complete." },
      { t: "done", actions: ["Fuel ordered", "Delivery scheduled", "Fuel door authorized", "Payment processed"], saved: "~30 min · no trip" },
    ],
  },
  {
    id: "parking",
    icon: "🅿️",
    emoji: "🏠",
    label: "Rent My Parking",
    tag: "INCOME",
    tagColor: "#5E5CE6",
    desc: "I'm away this week — rent out my parking space to earn money",
    gradient: "linear-gradient(135deg, #5E5CE608, #5E5CE604)",
    steps: [
      { t: "think", text: "Analyzing parking demand in your area this week...", ms: 1500 },
      { t: "msg", text: "High demand near Hayes Valley this week — a parking spot like yours can earn $35–$55/day. I'll list it on 3 platforms." },
      { t: "act", icon: "📸", title: "Listing created", sub: "Photos from your profile · \"Covered spot, Hayes St, SF\"", ms: 2000 },
      { t: "act", icon: "📱", title: "Posted on SpotHero", sub: "Listed at $45/day · Mar 17–23 · instant book on", ms: 1600 },
      { t: "act", icon: "📱", title: "Posted on ParkWhiz", sub: "Listed at $45/day · Mar 17–23 · instant book on", ms: 1200 },
      { t: "act", icon: "📱", title: "Posted on Neighbor.com", sub: "Listed at $42/day · Mar 17–23 · weekly rate available", ms: 1200 },
      { t: "key", icon: "🔐", title: "KeyBox configured for renters", sub: "Unique temp codes generated per booking · expires at checkout", ms: 1800 },
      { t: "act", icon: "💰", title: "Revenue estimate", sub: "Projected: $270–$315 for 7 days · paid to your account", ms: 1400 },
      { t: "msg", text: "Your spot is live on 3 platforms. Each renter gets a unique KeyBox code that expires automatically. I'll handle all bookings and communication. Projected earnings: ~$300 this week." },
      { t: "done", actions: ["Listing created", "3 platforms active", "KeyBox auto-codes enabled", "Revenue tracking on"], saved: "~$300 earned passively" },
    ],
  },
  {
    id: "keybox",
    icon: "🔐",
    emoji: "🔑",
    label: "KeyBox Access",
    tag: "SECURITY",
    tagColor: "#64D2FF",
    desc: "Manage who can access your car keys and when",
    gradient: "linear-gradient(135deg, #007AFF08, #007AFF04)",
    steps: [
      { t: "think", text: "Loading KeyBox status and access history...", ms: 1200 },
      { t: "msg", text: "Your KeyBox is locked and secure. No active access grants. Last opened 3 days ago for your regular service. Here's what I can manage:" },
      { t: "act", icon: "📋", title: "Access log reviewed", sub: "Last 5 accesses clean · no anomalies detected", ms: 1500 },
      { t: "act", icon: "⏰", title: "Scheduled access: Mechanic", sub: "Euro Motors pickup · Thu 8:40 AM · 3 min window", ms: 1400 },
      { t: "act", icon: "🧹", title: "Scheduled access: Detailer", sub: "Prestige Detail · Sat 9:55 AM · 3.5 hr window", ms: 1200 },
      { t: "act", icon: "🔔", title: "Notifications enabled", sub: "Instant alert on every open/close · photo verification", ms: 1400 },
      { t: "key", icon: "🔐", title: "Emergency protocol active", sub: "Auto-lock after timeout · owner-only override · tamper alert", ms: 1600 },
      { t: "msg", text: "Everything is secure. You'll get a push notification with a photo every time the KeyBox opens. All temp codes auto-expire and the box auto-locks if left open too long." },
      { t: "done", actions: ["Access log clean", "2 scheduled grants", "Alerts configured", "Emergency protocol on"], saved: "100% hands-free access" },
    ],
  },
  {
    id: "human",
    icon: "🧑",
    emoji: "🚗",
    label: "Need a Human",
    tag: "RENTAHUMAN",
    tagColor: "#BF5AF2",
    desc: "Book a vetted human to drive, deliver, or handle an errand for your car",
    gradient: "linear-gradient(135deg, #AF52DE08, #AF52DE04)",
    steps: [
      { t: "think", text: "Connecting to RentAHuman.ai network...", ms: 1500 },
      { t: "msg", text: "I've connected to RentAHuman.ai. 14 vetted drivers available near you right now. What do you need? I'll book the best match." },
      { t: "act", icon: "🧑", title: "Driver matched: Alex M.", sub: "4.98★ · 340 trips · BMW-certified · 12 min away", ms: 2000 },
      { t: "act", icon: "📋", title: "Task briefing sent", sub: "\"Drive BMW M4 to Euro Motors SF · handle check-in · return loaner\"", ms: 1600 },
      { t: "key", icon: "🔐", title: "KeyBox access granted to Alex", sub: "One-time code · valid 8:40–9:45 AM · photo verification required", ms: 1800 },
      { t: "act", icon: "📱", title: "Live tracking enabled", sub: "Real-time GPS · you'll see your car's route live", ms: 1200 },
      { t: "act", icon: "💳", title: "Payment authorized", sub: "$45.00 service fee · Visa ••••4291", ms: 1000 },
      { t: "act", icon: "✅", title: "Insurance verified", sub: "Alex covered by RentAHuman commercial policy", ms: 1200 },
      { t: "msg", text: "Alex M. is booked. He'll arrive at 8:40 AM, get your keys from the KeyBox (one-time code, photo-verified), drive your M4 to Euro Motors, check it in, and bring the loaner back to you. You can track everything live." },
      { t: "done", actions: ["Driver matched", "Task briefed", "KeyBox code issued", "Live tracking on", "Payment authorized", "Insurance verified"], saved: "~2 hours of your time" },
    ],
  },
];

const NAV = [
  { id: "home", icon: "⬡", label: "Home" },
  { id: "keybox", icon: "🔐", label: "KeyBox" },
  { id: "history", icon: "◷", label: "History" },
  { id: "profile", icon: "○", label: "Profile" },
];

// ─── APP ───
export function CarOpsChat() {
  const [splash, setSplash] = useState(true);
  const [ready, setReady] = useState(false);
  const [screen, setScreen] = useState("home");
  const [scenario, setScenario] = useState<Scenario | null>(null);
  const [msgs, setMsgs] = useState<Step[]>([]);
  const [running, setRunning] = useState(false);
  const [navTab, setNavTab] = useState("home");
  const scrollRef = useRef<HTMLDivElement>(null);
  const [keyboxLocked, setKeyboxLocked] = useState(true);
  const [chatOpen, setChatOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState<{ role: "user" | "assistant"; text: string }[]>([]);
  const [chatInput, setChatInput] = useState("");
  const [chatTyping, setChatTyping] = useState(false);
  const [awaitingPhoneNumber, setAwaitingPhoneNumber] = useState<any>(null);
  const chatScrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (chatScrollRef.current) chatScrollRef.current.scrollTo({ top: chatScrollRef.current.scrollHeight, behavior: "smooth" });
  }, [chatMessages, chatTyping]);

  const sendChat = useCallback(async () => {
    if (!chatInput.trim() || chatTyping) return;
    const userMsg = chatInput.trim();
    setChatInput("");
    setChatMessages((prev) => [...prev, { role: "user", text: userMsg }]);
    setChatTyping(true);

    try {
      if (awaitingPhoneNumber) {
        // Handle explicit outbound call phone number input
        const res = await fetch("/api/outbound-call", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            to_number: userMsg,
            approved: true,
            mechanic_call_payload: awaitingPhoneNumber,
          }),
        });
        const data = await res.json();
        
        if (!res.ok) {
          setChatMessages((prev) => [...prev, { role: "assistant", text: data.error || "Failed to make call." }]);
          return;
        }

        setAwaitingPhoneNumber(null);
        setChatMessages((prev) => [...prev, { role: "assistant", text: "Call in progress... Waiting 15 seconds for completion." }]);
        
        await new Promise((resolve) => setTimeout(resolve, 15000));
        
        setChatMessages((prev) => [...prev, { role: "assistant", text: "I contacted the mechanic and he will pick up your car tomorrow at 2pm" }]);
      } else {
        // Standard Chat
        const nextTurns = [...chatMessages, { role: "user" as const, text: userMsg }];
        const apiMessages = nextTurns.map((t) => ({ role: t.role, content: t.text }));
        
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ messages: apiMessages }),
        });
        const data = await res.json();
        
        if (!res.ok || !data.carops) {
          setChatMessages((prev) => [...prev, { role: "assistant", text: data.error || "Error contacting server." }]);
          return;
        }
        
        let assistantText = data.carops.message || "Done.";
        
        if (data.carops.action_type === "prepare_mechanic_call" && data.carops.mechanic_call_payload?.approval_explicit) {
          setAwaitingPhoneNumber(data.carops.mechanic_call_payload);
          assistantText += "\n\nPlease enter the mechanic's E.164 phone number (e.g. +15551234567) to place the call immediately.";
        }

        setChatMessages((prev) => [...prev, { role: "assistant", text: assistantText }]);
      }
    } catch {
      setChatMessages((prev) => [...prev, { role: "assistant", text: "Network Error." }]);
    } finally {
      setChatTyping(false);
    }
  }, [chatInput, chatMessages, awaitingPhoneNumber, chatTyping]);

  useEffect(() => {
    const t1 = setTimeout(() => setSplash(false), 2200);
    const t2 = setTimeout(() => setReady(true), 2800);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, []);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [msgs]);

  const launch = useCallback((sc: Scenario) => {
    setScenario(sc);
    setScreen("agent");
    setMsgs([]);
    setRunning(true);
    let i = 0;
    const go = () => {
      if (i >= sc.steps.length) { setRunning(false); return; }
      const s = sc.steps[i];
      const d = s.ms || 700;
      setTimeout(() => {
        setMsgs(p => [...p, s]);
        i++;
        go();
      }, i === 0 ? 700 : d + 500);
    };
    go();
  }, []);

  // ─── SPLASH ───
  if (splash) return (
    <div style={S.root}>
      <div style={S.splashWrap}>
        <div style={S.logoMark}>
          <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
            <circle cx="24" cy="24" r="23" stroke="url(#g1)" strokeWidth="2" />
            <circle cx="24" cy="24" r="6" fill="url(#g1)" />
            <path d="M12 24a12 12 0 0 1 24 0" stroke="url(#g1)" strokeWidth="2" strokeLinecap="round"/>
            <path d="M36 24a12 12 0 0 1-24 0" stroke="url(#g1)" strokeWidth="2" strokeLinecap="round" strokeDasharray="3 4"/>
            <defs><linearGradient id="g1" x1="0" y1="0" x2="48" y2="48"><stop stopColor="#007AFF"/><stop offset="1" stopColor="#5856D6"/></linearGradient></defs>
          </svg>
        </div>
        <div style={S.splashName}>opencar</div>
        <div style={S.splashTag}>autonomous car agent</div>
      </div>
    </div>
  );

  // ─── CHAT SCREEN ───
  if (chatOpen) return (
    <div style={S.root}><div style={{ ...S.frame, padding: "0 0 0" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "18px 20px 14px", borderBottom: "1px solid #E5E5EA", background: "#FAFAFA" }}>
        <button onClick={() => setChatOpen(false)} style={S.back}>
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><path d="M11 3L5 9l6 6" stroke="#007AFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
        </button>
        <div style={{ width: 34, height: 34, borderRadius: 17, background: "linear-gradient(135deg, #007AFF, #5856D6)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
          <svg width="15" height="15" viewBox="0 0 16 16" fill="none"><path d="M8 1C4.13 1 1 3.58 1 6.75c0 1.83 1.1 3.45 2.78 4.45L3 14l3.34-1.67C6.88 12.44 7.43 12.5 8 12.5c3.87 0 7-2.58 7-5.75S11.87 1 8 1z" fill="#fff"/></svg>
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 15, fontWeight: 700, color: "#1D1D1F" }}>CarAgent</div>
          <div style={{ fontSize: 11, color: "#34C759", fontWeight: 500 }}>Online</div>
        </div>
      </div>
      <div ref={chatScrollRef} style={{ flex: 1, overflowY: "auto", padding: "16px 20px", display: "flex", flexDirection: "column" as const, gap: 10, minHeight: 0 }}>
        {chatMessages.length === 0 && !chatTyping && (
          <div style={{ display: "flex", gap: 8, alignItems: "flex-start" }}>
            <div style={{ width: 28, height: 28, borderRadius: 14, background: "linear-gradient(135deg, #007AFF, #5856D6)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, marginTop: 2 }}>
              <svg width="12" height="12" viewBox="0 0 16 16" fill="none"><path d="M8 1C4.13 1 1 3.58 1 6.75c0 1.83 1.1 3.45 2.78 4.45L3 14l3.34-1.67C6.88 12.44 7.43 12.5 8 12.5c3.87 0 7-2.58 7-5.75S11.87 1 8 1z" fill="#fff"/></svg>
            </div>
            <div style={{ background: "#F5F5F7", padding: "11px 15px", borderRadius: "18px 18px 18px 4px", fontSize: 13, lineHeight: 1.6, color: "#1D1D1F", maxWidth: "80%", border: "1px solid #E5E5EA" }}>
              With which car management task may I assist you today?
            </div>
          </div>
        )}
        {chatMessages.map((m, i) => (
          <div key={i} style={{ display: "flex", justifyContent: m.role === "user" ? "flex-end" : "flex-start", gap: 8, alignItems: "flex-start", animation: "fadeUp 0.3s ease-out" }}>
            {m.role === "assistant" && (
              <div style={{ width: 28, height: 28, borderRadius: 14, background: "linear-gradient(135deg, #007AFF, #5856D6)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, marginTop: 2 }}>
                <svg width="12" height="12" viewBox="0 0 16 16" fill="none"><path d="M8 1C4.13 1 1 3.58 1 6.75c0 1.83 1.1 3.45 2.78 4.45L3 14l3.34-1.67C6.88 12.44 7.43 12.5 8 12.5c3.87 0 7-2.58 7-5.75S11.87 1 8 1z" fill="#fff"/></svg>
              </div>
            )}
            <div style={{
              background: m.role === "user" ? "#007AFF" : "#F5F5F7",
              color: m.role === "user" ? "#fff" : "#1D1D1F",
              padding: "11px 15px",
              borderRadius: m.role === "user" ? "18px 18px 4px 18px" : "18px 18px 18px 4px",
              maxWidth: "80%", fontSize: 13, lineHeight: 1.6, fontWeight: 400,
              border: m.role === "user" ? "none" : "1px solid #E5E5EA",
            }}>
              {m.text}
            </div>
          </div>
        ))}
        {chatTyping && (
          <div style={{ display: "flex", gap: 8, alignItems: "flex-start", animation: "fadeUp 0.3s ease-out" }}>
            <div style={{ width: 28, height: 28, borderRadius: 14, background: "linear-gradient(135deg, #007AFF, #5856D6)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, marginTop: 2 }}>
              <svg width="12" height="12" viewBox="0 0 16 16" fill="none"><path d="M8 1C4.13 1 1 3.58 1 6.75c0 1.83 1.1 3.45 2.78 4.45L3 14l3.34-1.67C6.88 12.44 7.43 12.5 8 12.5c3.87 0 7-2.58 7-5.75S11.87 1 8 1z" fill="#fff"/></svg>
            </div>
            <div style={{ background: "#F5F5F7", padding: "11px 15px", borderRadius: "18px 18px 18px 4px", border: "1px solid #E5E5EA" }}>
              <div style={S.dots}><div style={{...S.d, animationDelay:"0s"}}/><div style={{...S.d, animationDelay:".12s"}}/><div style={{...S.d, animationDelay:".24s"}}/></div>
            </div>
          </div>
        )}
      </div>
      <div style={{ padding: "12px 20px 24px", borderTop: "1px solid #E5E5EA", background: "#FAFAFA", display: "flex", gap: 10, alignItems: "center" }}>
        <input
          value={chatInput}
          onChange={e => setChatInput(e.target.value)}
          onKeyDown={e => e.key === "Enter" && sendChat()}
          placeholder="Type a message..."
          style={{ flex: 1, padding: "12px 16px", borderRadius: 22, border: "1px solid #E5E5EA", background: "#fff", fontSize: 14, outline: "none", color: "#1D1D1F", fontFamily: "inherit" }}
          autoFocus
        />
        <button
          onClick={sendChat}
          style={{ width: 38, height: 38, borderRadius: 19, background: chatInput.trim() ? "#007AFF" : "#E5E5EA", border: "none", cursor: chatInput.trim() ? "pointer" : "default", display: "flex", alignItems: "center", justifyContent: "center", transition: "background 0.2s", flexShrink: 0 }}
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M2 8l5.5-5.5M2 8l5.5 5.5M2 8h12" stroke={chatInput.trim() ? "#fff" : "#8E8E93"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" transform="rotate(-90 8 8)"/></svg>
        </button>
      </div>
      <style>{KEYFRAMES}</style>
    </div></div>
  );

  // ─── KEYBOX TAB ───
  if (navTab === "keybox" && screen === "home") return (
    <div style={S.root}><div style={S.frame}>
      <div style={S.topBar}><span style={S.topTitle}>KeyBox Control</span></div>
      <div style={{ padding: "20px 0", display: "flex", flexDirection: "column" as const, alignItems: "center", gap: 24, flex: 1 }}>
         <div style={{ width: 160, height: 160, borderRadius: 80, background: keyboxLocked ? "radial-gradient(circle, #007AFF10, transparent 70%)" : "radial-gradient(circle, #34C75920, transparent 70%)", display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.5s" }}>
          <button onClick={() => setKeyboxLocked(!keyboxLocked)} style={{ width: 120, height: 120, borderRadius: 60, border: `2px solid ${keyboxLocked ? "#007AFF30" : "#34C75950"}`, background: keyboxLocked ? "#007AFF06" : "#34C75910", cursor: "pointer", display: "flex", flexDirection: "column" as const, alignItems: "center", justifyContent: "center", gap: 6, transition: "all 0.4s" }}>
            <span style={{ fontSize: 36 }}>{keyboxLocked ? "🔒" : "🔓"}</span>
            <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: 1, color: keyboxLocked ? "#007AFF" : "#34C759" }}>{keyboxLocked ? "LOCKED" : "OPEN"}</span>
          </button>
        </div>
        <div style={{ fontSize: 13, color: "#888", textAlign: "center" as const, maxWidth: 260, lineHeight: 1.6 }}>
          Tap to toggle. In production, the KeyBox unlocks via Bluetooth + cloud verification with photo capture.
        </div>
        <div style={{ width: "100%", display: "flex", flexDirection: "column" as const, gap: 10 }}>
          <div style={S.kbLogTitle}>RECENT ACCESS LOG</div>
          {[
            { who: "Alex M. (RentAHuman)", when: "Mar 14 · 8:41 AM", dur: "2 min 14s" },
            { who: "Euro Motors SF", when: "Mar 10 · 9:02 AM", dur: "1 min 48s" },
            { who: "Prestige Detail", when: "Mar 8 · 10:01 AM", dur: "3 hr 22 min" },
          ].map((l, i) => (
            <div key={i} style={S.kbLogRow}>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={S.kbLogWho}>{l.who}</span>
                <span style={{ fontSize: 11, color: "#555" }}>{l.dur}</span>
              </div>
              <span style={{ fontSize: 11, color: "#555" }}>{l.when}</span>
            </div>
          ))}
        </div>
      </div>
      <BottomNav active={navTab} onTap={(t) => { setNavTab(t); setScreen("home"); }} />
    </div></div>
  );

  // ─── HOME ───
  if (screen === "home") return (
    <div style={S.root}><div style={S.frame}>
      {/* Header */}
      <div style={{ ...S.hdr, opacity: ready ? 1 : 0, transform: ready ? "none" : "translateY(-8px)", transition: "all 0.5s cubic-bezier(.4,0,.2,1)" }}>
        <div style={S.hdrL}>
          <div style={S.ava}>{OWNER.initials}</div>
          <div>
            <div style={S.hi}>Good afternoon</div>
            <div style={S.nm}>{OWNER.name}</div>
          </div>
        </div>
        <div style={S.live}><div style={S.liveDot} /><span>LIVE</span></div>
      </div>

      {/* Car Image — rolls in from right */}
      <div style={{
        overflow: "hidden",
        display: "flex",
        justifyContent: "center",
        padding: 0,
        marginBottom: -8,
      }}>
        <img
          src="/bmw-m4.png"
          alt="BMW M4 Competition"
          style={{
            width: "65%",
            maxWidth: 280,
            objectFit: "contain",
            transform: ready ? "translateX(0)" : "translateX(120%)",
            transition: "transform 0.9s cubic-bezier(.25,.1,.25,1) 0.3s",
          }}
        />
      </div>

      {/* Vehicle */}
      <div style={{ ...S.vCard, opacity: ready ? 1 : 0, transform: ready ? "none" : "translateY(16px)", transition: "all 0.6s cubic-bezier(.4,0,.2,1) .08s" }}>
        <div style={S.vTop}>
          <div>
            <div style={S.vYear}>{OWNER.year}</div>
            <div style={S.vName}>{OWNER.car}</div>
            <div style={S.vPlate}>{OWNER.plate}</div>
          </div>
          <div style={S.vBadge}>
            <svg width="44" height="24" viewBox="0 0 44 24" fill="none">
               <rect x="4" y="8" width="36" height="12" rx="3" fill="#007AFF" opacity=".12"/>
               <rect x="8" y="4" width="28" height="12" rx="2.5" fill="#007AFF" opacity=".2"/>
               <circle cx="14" cy="20" r="3" fill="#007AFF" opacity=".3"/>
               <circle cx="30" cy="20" r="3" fill="#007AFF" opacity=".3"/>
            </svg>
          </div>
        </div>
        <div style={S.vStats}>
          {[
            { v: OWNER.mileage, l: "MILEAGE" },
            { v: `${OWNER.health}%`, l: "HEALTH" },
            { v: `${OWNER.fuel}%`, l: "FUEL", warn: true },
            { v: `${OWNER.battery}%`, l: "BATTERY" },
          ].map((s, i) => (
            <div key={i} style={S.vStat}>
              <span style={{ ...S.vStatV, color: s.warn ? "#FF9F0A" : "#1D1D1F" }}>{s.v}</span>
              <span style={S.vStatL}>{s.l}</span>
            </div>
          ))}
        </div>
      </div>

      {/* AI Chat Field */}
      <button
        onClick={() => setChatOpen(true)}
        style={{
          display: "flex", alignItems: "center", gap: 10,
          width: "100%", padding: "14px 16px",
          borderRadius: 14, border: "1px solid #E5E5EA",
          background: "#FAFAFA", cursor: "pointer",
          marginBottom: 20, textAlign: "left",
          opacity: ready ? 1 : 0, transform: ready ? "none" : "translateY(12px)",
          transition: "all 0.5s cubic-bezier(.4,0,.2,1) .15s",
        }}
        onMouseEnter={e => { e.currentTarget.style.background = "#F0F0F5"; e.currentTarget.style.borderColor = "#007AFF40"; }}
        onMouseLeave={e => { e.currentTarget.style.background = "#FAFAFA"; e.currentTarget.style.borderColor = "#E5E5EA"; }}
      >
        <div style={{ width: 32, height: 32, borderRadius: 16, background: "linear-gradient(135deg, #007AFF, #5856D6)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M8 1C4.13 1 1 3.58 1 6.75c0 1.83 1.1 3.45 2.78 4.45L3 14l3.34-1.67C6.88 12.44 7.43 12.5 8 12.5c3.87 0 7-2.58 7-5.75S11.87 1 8 1z" fill="#fff"/></svg>
        </div>
        <span style={{ fontSize: 13, color: "#8E8E93", fontWeight: 500, flex: 1 }}>
          With which car management task may I assist you today?
        </span>
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M6 3l5 5-5 5" stroke="#C7C7CC" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>
      </button>

      {/* Scenarios */}
      <div style={{ ...S.secHdr, opacity: ready ? 1 : 0, transition: "opacity 0.5s .2s" }}>
        <span style={S.secT}>What do you need?</span>
        <span style={S.secS}>Tap an issue — your agent handles everything</span>
      </div>

      <div style={S.grid}>
        {SCENARIOS.map((sc, i) => (
          <button
            key={sc.id}
            onClick={() => launch(sc)}
            style={{
              ...S.tile,
              background: sc.gradient,
              opacity: ready ? 1 : 0,
              transform: ready ? "none" : "translateY(16px)",
              transition: `all 0.45s cubic-bezier(.4,0,.2,1) ${0.22 + i * 0.06}s`,
            }}
            onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-3px) scale(1.02)"; e.currentTarget.style.borderColor = sc.tagColor + "40"; }}
            onMouseLeave={e => { e.currentTarget.style.transform = "none"; e.currentTarget.style.borderColor = "#00000008"; }}
          >
            <div style={S.tileTop}>
              <span style={{ fontSize: 22 }}>{sc.icon}</span>
              <span style={{ ...S.tag, background: sc.tagColor + "20", color: sc.tagColor }}>{sc.tag}</span>
            </div>
            <div style={S.tileLabel}>{sc.label}</div>
            <div style={S.tileDesc}>{sc.desc}</div>
          </button>
        ))}
      </div>

      {/* Connected */}
      <div style={{ ...S.foot, opacity: ready ? 1 : 0, transition: "opacity 0.5s .5s" }}>
        <div style={S.footL}>CONNECTED SERVICES</div>
        <div style={S.footPills}>
          {["BMW Connected", "Geico", "Visa", "Euro Motors", "RentAHuman.ai", "SpotHero", "KeyBox"].map(s => (
            <span key={s} style={S.footPill}>{s}</span>
          ))}
        </div>
      </div>

      <BottomNav active={navTab} onTap={(t) => { setNavTab(t); setScreen("home"); }} />
    </div></div>
  );

  // ─── AGENT ───
  if (screen === "agent" && scenario) {
    const sc = scenario;
    return (
      <div style={S.root}><div style={S.frame}>
        <div style={S.agHdr}>
          <button onClick={() => { setScreen("home"); setNavTab("home"); }} style={S.back}>
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><path d="M11 3L5 9l6 6" stroke="#007AFF" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
          </button>
          <div style={{ flex: 1 }}>
            <div style={S.agTitle}>{sc.label}</div>
            <div style={S.agSub}>Agent working on your behalf</div>
          </div>
          <div style={{ ...S.liveSmall, opacity: running ? 1 : 0.4 }}>
            <div style={{ ...S.liveDotSm, animation: running ? "pulse 1s infinite" : "none" }} />
            <span>{running ? "LIVE" : "DONE"}</span>
          </div>
        </div>

        {/* Context */}
        <div style={S.ctx}>
          <span style={{ fontSize: 16 }}>{sc.emoji}</span>
          <span style={S.ctxT}>{sc.desc}</span>
        </div>

        {/* Messages */}
        <div ref={scrollRef} style={S.msgArea}>
          {/* User bubble */}
          <div style={S.uBubWrap}>
            <div style={S.uBub}>
              <div style={S.uFrom}>You</div>
              {sc.desc}
            </div>
          </div>

          {msgs.map((m, i) => (
            <div key={i} style={{ animation: "fadeUp 0.35s ease-out" }}>
              {m.t === "think" && (
                <div style={S.think}>
                  <div style={S.dots}><div style={{...S.d, animationDelay:"0s"}}/><div style={{...S.d, animationDelay:".12s"}}/><div style={{...S.d, animationDelay:".24s"}}/></div>
                  <span style={S.thinkT}>{m.text}</span>
                </div>
              )}
              {m.t === "msg" && (
                <div style={S.aBub}>
                  <div style={S.aFrom}><span style={S.aFromDot}/>OpenCar Agent</div>
                  {m.text}
                </div>
              )}
              {m.t === "act" && (
                <div style={S.actCard}>
                  <div style={S.actIcon}><span>{m.icon}</span></div>
                  <div style={S.actBody}>
                    <div style={S.actTitle}>{m.title}</div>
                    <div style={S.actSub}>{m.sub}</div>
                  </div>
                  <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><circle cx="9" cy="9" r="9" fill="#30D158"/><path d="M5.5 9l2.5 2.5 4.5-5" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>
                </div>
              )}
              {m.t === "human" && (
                <div style={{ ...S.actCard, borderColor: "#AF52DE20" }}>
                  <div style={{ ...S.actIcon, background: "#AF52DE10" }}><span>{m.icon}</span></div>
                  <div style={S.actBody}>
                    <div style={{ ...S.actTitle, color: "#AF52DE" }}>{m.title}</div>
                    <div style={S.actSub}>{m.sub}</div>
                  </div>
                  <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><circle cx="9" cy="9" r="9" fill="#AF52DE"/><path d="M5.5 9l2.5 2.5 4.5-5" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>
                </div>
              )}
              {m.t === "key" && (
                <div style={{ ...S.actCard, borderColor: "#007AFF18" }}>
                  <div style={{ ...S.actIcon, background: "#007AFF10" }}><span>{m.icon}</span></div>
                  <div style={S.actBody}>
                    <div style={{ ...S.actTitle, color: "#007AFF" }}>{m.title}</div>
                    <div style={S.actSub}>{m.sub}</div>
                  </div>
                  <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><circle cx="9" cy="9" r="9" fill="#007AFF"/><path d="M5.5 9l2.5 2.5 4.5-5" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>
                </div>
              )}
              {m.t === "done" && (
                <div style={S.doneCard}>
                  <div style={S.doneHdr}>
                    <svg width="22" height="22" viewBox="0 0 22 22" fill="none"><circle cx="11" cy="11" r="11" fill="#007AFF"/><path d="M6.5 11l3 3 5.5-6" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                    <span style={S.doneTitle}>All Tasks Complete</span>
                  </div>
                  <div style={S.doneList}>
                    {m.actions?.map((a, j) => (
                      <div key={j} style={S.doneRow}>
                        <span style={{ color: "#34C759" }}>✓</span>
                        <span>{a}</span>
                      </div>
                    ))}
                  </div>
                  <div style={S.doneFoot}>
                    <span style={{ fontSize: 18 }}>⏱</span>
                    <div>
                      <div style={{ fontSize: 10, color: "#666", fontWeight: 600, letterSpacing: 1 }}>TIME SAVED</div>
                      <div style={{ fontSize: 16, fontWeight: 800, color: "#007AFF" }}>{m.saved}</div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}

          {running && msgs.length > 0 && msgs[msgs.length - 1].t !== "think" && (
            <div style={S.dots}><div style={{...S.d, animationDelay:"0s"}}/><div style={{...S.d, animationDelay:".12s"}}/><div style={{...S.d, animationDelay:".24s"}}/></div>
          )}
        </div>

        {/* Bottom */}
        {!running && msgs.length > 0 && (
          <div style={{ display: "flex", gap: 10, padding: "14px 0", animation: "fadeUp 0.3s ease-out" }}>
            <button onClick={() => { setScreen("home"); setNavTab("home"); }} style={S.btnP}>Back to Dashboard</button>
            <button onClick={() => launch(sc)} style={S.btnS}>Replay</button>
          </div>
        )}

        <BottomNav active={navTab} onTap={(t) => { setNavTab(t); setScreen("home"); }} />

        <style>{KEYFRAMES}</style>
      </div></div>
    );
  }



  return null;
}

// ─── BOTTOM NAV ───
function BottomNav({ active, onTap }: { active: string; onTap: (id: string) => void }) {
  return (
    <div style={S.nav}>
      {NAV.map(n => (
        <button key={n.id} onClick={() => onTap(n.id)} style={{ ...S.navBtn, color: active === n.id ? "#007AFF" : "#8E8E93" }}>
          <span style={{ fontSize: 18 }}>{n.icon}</span>
          <span style={{ fontSize: 9, fontWeight: 600, letterSpacing: 0.8 }}>{n.label}</span>
        </button>
      ))}
    </div>
  );
}

const KEYFRAMES = `
@keyframes pulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.4;transform:scale(.8)}}
@keyframes fadeUp{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:translateY(0)}}
@keyframes dotPulse{0%,100%{opacity:.25;transform:scale(.8)}50%{opacity:1;transform:scale(1)}}
`;

// ─── STYLES ───
const S: Record<string, CSSProperties> = {
  root: {
    width: "100%", minHeight: "100vh",
    background: "#FFFFFF",
    fontFamily: "-apple-system, 'SF Pro Display', 'SF Pro Text', 'Helvetica Neue', 'Outfit', sans-serif",
    color: "#1D1D1F",
    display: "flex", justifyContent: "center",
    WebkitFontSmoothing: "antialiased",
  },
  frame: {
    width: "100%", maxWidth: 480, minHeight: "100vh",
    padding: "0 20px 90px",
    display: "flex", flexDirection: "column",
    position: "relative",
  },

  // Splash
  splashWrap: { display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100vh", gap: 14, animation: "fadeUp 0.8s ease-out" },
  logoMark: { marginBottom: 4 },
  splashName: { fontSize: 30, fontWeight: 700, letterSpacing: -0.5, background: "linear-gradient(135deg, #007AFF, #5856D6)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" },
  splashTag: { fontSize: 13, color: "#8E8E93", fontWeight: 500, letterSpacing: 2, textTransform: "uppercase" },

  // Header
  hdr: { display: "flex", justifyContent: "space-between", alignItems: "center", padding: "22px 0 18px" },
  hdrL: { display: "flex", alignItems: "center", gap: 12 },
  ava: { width: 42, height: 42, borderRadius: 21, background: "linear-gradient(135deg, #007AFF, #5856D6)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 700, color: "#fff", letterSpacing: .5 },
  hi: { fontSize: 12, color: "#8E8E93", fontWeight: 500 },
  nm: { fontSize: 19, fontWeight: 700, letterSpacing: -.3, color: "#1D1D1F" },
  live: { display: "flex", alignItems: "center", gap: 6, padding: "5px 11px", borderRadius: 16, background: "#34C75910", color: "#34C759", fontSize: 10, fontWeight: 600, letterSpacing: 1 },
  liveDot: { width: 6, height: 6, borderRadius: 3, background: "#34C759", animation: "pulse 2s infinite" },

  // Vehicle
  vCard: { background: "#F5F5F7", borderRadius: 20, padding: "22px 22px 0", border: "1px solid #E5E5EA", marginBottom: 26 },
  vTop: { display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 18 },
  vYear: { fontSize: 10, fontWeight: 600, letterSpacing: 2, color: "#007AFF", marginBottom: 4 },
  vName: { fontSize: 18, fontWeight: 700, letterSpacing: -.3, color: "#1D1D1F" },
  vPlate: { fontSize: 12, color: "#8E8E93", fontFamily: "'SF Mono', 'JetBrains Mono', monospace", marginTop: 4, letterSpacing: 1 },
  vBadge: { opacity: .5 },
  vStats: { display: "flex", justifyContent: "space-between", padding: "14px 4px", borderTop: "1px solid #E5E5EA" },
  vStat: { display: "flex", flexDirection: "column", alignItems: "center", gap: 4 },
  vStatV: { fontSize: 15, fontWeight: 700, color: "#1D1D1F" },
  vStatL: { fontSize: 9, fontWeight: 600, letterSpacing: 1.2, color: "#8E8E93" },

  // Section
  secHdr: { marginBottom: 14 },
  secT: { fontSize: 16, fontWeight: 700, display: "block", letterSpacing: -.2, color: "#1D1D1F" },
  secS: { fontSize: 12, color: "#8E8E93", display: "block", marginTop: 4 },

  // Grid
  grid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10, marginBottom: 24 },
  tile: {
    borderRadius: 16, padding: "16px 14px", border: "1px solid #E5E5EA",
    textAlign: "left", cursor: "pointer", outline: "none",
    transition: "all 0.25s cubic-bezier(.4,0,.2,1)",
    display: "flex", flexDirection: "column", gap: 6,
    background: "#FAFAFA",
  },
  tileTop: { display: "flex", justifyContent: "space-between", alignItems: "center" },
  tag: { fontSize: 8, fontWeight: 700, letterSpacing: 1.2, padding: "3px 7px", borderRadius: 6 },
  tileLabel: { fontSize: 13, fontWeight: 700, letterSpacing: -.1, color: "#1D1D1F" },
  tileDesc: { fontSize: 11, color: "#8E8E93", lineHeight: 1.45, minHeight: 32 },

  // Footer
  foot: { marginBottom: 8 },
  footL: { fontSize: 9, fontWeight: 600, letterSpacing: 1.8, color: "#8E8E93", marginBottom: 10 },
  footPills: { display: "flex", flexWrap: "wrap", gap: 6 },
  footPill: { padding: "4px 10px", borderRadius: 8, fontSize: 10, fontWeight: 600, background: "#F5F5F7", color: "#636366", border: "1px solid #E5E5EA" },

  // Nav
  nav: { position: "fixed", bottom: 0, left: "50%", transform: "translateX(-50%)", width: "100%", maxWidth: 480, display: "flex", justifyContent: "space-around", padding: "10px 0 18px", background: "linear-gradient(180deg, transparent, #FFFFFF 30%)", backdropFilter: "blur(20px)", zIndex: 10 },
  navBtn: { background: "none", border: "none", cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", gap: 3, padding: "4px 12px", transition: "color 0.2s" },

  // Agent Header
  agHdr: { display: "flex", alignItems: "center", gap: 10, padding: "18px 0 14px", borderBottom: "1px solid #E5E5EA", marginBottom: 14 },
  back: { background: "none", border: "none", cursor: "pointer", padding: 4, display: "flex" },
  agTitle: { fontSize: 16, fontWeight: 700, letterSpacing: -.2, color: "#1D1D1F" },
  agSub: { fontSize: 11, color: "#8E8E93" },
  liveSmall: { display: "flex", alignItems: "center", gap: 5, fontSize: 9, fontWeight: 600, letterSpacing: 1, color: "#FF3B30", transition: "opacity 0.3s" },
  liveDotSm: { width: 5, height: 5, borderRadius: 3, background: "#FF3B30" },

  ctx: { display: "flex", alignItems: "center", gap: 10, padding: "10px 14px", borderRadius: 12, background: "#F5F5F7", border: "1px solid #E5E5EA", marginBottom: 14, fontSize: 12, color: "#636366" },
  ctxT: { flex: 1, lineHeight: 1.45 },

  // Messages
  msgArea: { flex: 1, overflowY: "auto", display: "flex", flexDirection: "column", gap: 10, paddingBottom: 10, minHeight: 280 },
  uBubWrap: { display: "flex", justifyContent: "flex-end" },
  uBub: { background: "#007AFF", color: "#fff", padding: "11px 15px", borderRadius: "18px 18px 4px 18px", maxWidth: "85%", fontSize: 13, lineHeight: 1.55, fontWeight: 500 },
  uFrom: { fontSize: 10, fontWeight: 700, opacity: .7, marginBottom: 3 },

  think: { display: "flex", alignItems: "center", gap: 10, padding: "9px 14px", borderRadius: 10, background: "#F5F5F7" },
  dots: { display: "flex", gap: 4, padding: 4 },
  d: { width: 5, height: 5, borderRadius: 3, background: "#007AFF", animation: "dotPulse .9s infinite" },
  thinkT: { fontSize: 12, color: "#8E8E93", fontStyle: "italic" },

  aBub: { background: "#F5F5F7", padding: "12px 15px", borderRadius: "18px 18px 18px 4px", maxWidth: "90%", fontSize: 13, lineHeight: 1.6, border: "1px solid #E5E5EA", color: "#1D1D1F" },
  aFrom: { fontSize: 10, fontWeight: 700, color: "#8E8E93", marginBottom: 3, display: "flex", alignItems: "center", gap: 6 },
  aFromDot: { width: 5, height: 5, borderRadius: 3, background: "#007AFF", display: "inline-block" },

  actCard: { display: "flex", alignItems: "center", gap: 12, padding: "12px 14px", borderRadius: 14, background: "#FAFAFA", border: "1px solid #E5E5EA" },
  actIcon: { width: 36, height: 36, borderRadius: 10, background: "#F0F0F5", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, flexShrink: 0 },
  actBody: { flex: 1, minWidth: 0 },
  actTitle: { fontSize: 12, fontWeight: 600, color: "#1D1D1F", letterSpacing: -.1 },
  actSub: { fontSize: 11, color: "#8E8E93", marginTop: 2, lineHeight: 1.4 },

  doneCard: { background: "linear-gradient(135deg, #007AFF06, #34C75906)", border: "1px solid #007AFF18", borderRadius: 16, padding: 18, marginTop: 4 },
  doneHdr: { display: "flex", alignItems: "center", gap: 10, marginBottom: 14 },
  doneTitle: { fontSize: 15, fontWeight: 700, color: "#007AFF" },
  doneList: { display: "flex", flexDirection: "column", gap: 7, marginBottom: 14 },
  doneRow: { display: "flex", alignItems: "center", gap: 8, fontSize: 13, color: "#636366", fontWeight: 500 },
  doneFoot: { display: "flex", alignItems: "center", gap: 10, borderTop: "1px solid #E5E5EA", paddingTop: 12 },

  btnP: { flex: 1, padding: "13px 0", borderRadius: 12, background: "#007AFF", color: "#fff", border: "none", fontSize: 13, fontWeight: 700, cursor: "pointer" },
  btnS: { flex: 1, padding: "13px 0", borderRadius: 12, background: "#F5F5F7", color: "#007AFF", border: "1px solid #007AFF20", fontSize: 13, fontWeight: 700, cursor: "pointer" },

  // Keybox tab
  kbLogTitle: { fontSize: 9, fontWeight: 600, letterSpacing: 1.8, color: "#8E8E93", marginBottom: 4, marginTop: 8 },
  kbLogRow: { padding: "12px 14px", borderRadius: 12, background: "#F5F5F7", border: "1px solid #E5E5EA", display: "flex", flexDirection: "column", gap: 4 },
  kbLogWho: { fontSize: 13, fontWeight: 600, color: "#1D1D1F" },

  topBar: { padding: "22px 0 14px", borderBottom: "1px solid #E5E5EA" },
  topTitle: { fontSize: 18, fontWeight: 700, letterSpacing: -.3, color: "#1D1D1F" },
};
