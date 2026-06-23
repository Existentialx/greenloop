import { useState, useEffect } from "react";

// ─── DESIGN TOKENS ───────────────────────────────────────────────
const C = {
  // Core greens - not the usual "eco lime" — a proper forest palette
  pine:    "#1A3C2E",
  canopy:  "#2D6A4F",
  fern:    "#52B788",
  lichen:  "#95D5B2",
  mist:    "#D8F3DC",
  // Accents
  gold:    "#F4A261",
  coral:   "#E76F51",
  sky:     "#0EA5E9",
  slate:   "#64748B",
  // Neutrals
  ink:     "#0F1C16",
  stone:   "#6B7280",
  cloud:   "#F0F7F2",
  white:   "#FFFFFF",
};

const FONT = "'Inter', system-ui, -apple-system, sans-serif";

// ─── DUMMY DATA ───────────────────────────────────────────────────
const INITIAL_USER = {
  name: "Alex Rivera",
  handle: "@alexr",
  avatar: "AR",
  level: 4,
  points: 1240,
  pointsToNext: 1500,
  streak: 7,
  co2Saved: 34.2,   // kg
  treesEq: 1.4,
  joinDate: "March 2025",
  badges: ["first_quest","streak_3","walker","recycler","cyclist"],
};

const QUESTS = [
  {
    id: "walk",
    icon: "🚶",
    category: "Transport",
    title: "Walk 5,000 steps",
    desc: "Skip the car for a short trip and walk instead.",
    points: 80,
    co2: 1.2,
    difficulty: "Easy",
    color: C.fern,
    time: "~1 hr",
    tip: "Morning walks count double for your mood!",
  },
  {
    id: "transit",
    icon: "🚌",
    category: "Transport",
    title: "Ride public transit",
    desc: "Take a bus or train instead of driving today.",
    points: 120,
    co2: 2.4,
    difficulty: "Easy",
    color: C.sky,
    time: "Any trip",
    tip: "Saves ~2.4kg CO₂ vs a solo car ride.",
  },
  {
    id: "cycle",
    icon: "🚲",
    category: "Transport",
    title: "Cycle to your destination",
    desc: "Bike to work, the store, or anywhere you'd normally drive.",
    points: 150,
    co2: 3.1,
    difficulty: "Medium",
    color: C.canopy,
    time: "Any ride",
    tip: "Even 2km counts. Every pedal stroke matters.",
  },
  {
    id: "recycle",
    icon: "♻️",
    category: "Recycling",
    title: "Recycle & QR Check-in",
    desc: "Sort your waste correctly and scan the bin QR code to log it.",
    points: 60,
    co2: 0.8,
    difficulty: "Easy",
    color: C.gold,
    time: "5 min",
    tip: "Clean containers recycle better — rinse before you bin.",
  },
  {
    id: "cleanup",
    icon: "🧹",
    category: "Community",
    title: "Join a clean-up event",
    desc: "Attend a local litter pick or park restoration session.",
    points: 300,
    co2: 0,
    difficulty: "High",
    color: C.coral,
    time: "2–3 hrs",
    tip: "Shared effort — your community XP multiplies.",
  },
  {
    id: "plant",
    icon: "🌱",
    category: "Nature",
    title: "Plant or tend a plant",
    desc: "Start a herb garden, water a houseplant, or volunteer at a nursery.",
    points: 100,
    co2: 0.5,
    difficulty: "Easy",
    color: "#52B788",
    time: "30 min",
    tip: "Urban greenery cools cities by up to 4°C.",
  },
];

const BADGES = {
  first_quest: { icon: "⭐", label: "First Steps", desc: "Completed your first quest" },
  streak_3:    { icon: "🔥", label: "On Fire",     desc: "3-day streak" },
  streak_7:    { icon: "🌟", label: "Week Warrior",desc: "7-day streak" },
  walker:      { icon: "🚶", label: "Pavement Pro",desc: "10 walking quests" },
  recycler:    { icon: "♻️", label: "Sort King",   desc: "Recycled 5 times" },
  cyclist:     { icon: "🚲", label: "Pedal Power", desc: "Cycled 5 times" },
  transit:     { icon: "🚌", label: "Bus Buddy",   desc: "10 transit trips" },
  community:   { icon: "🤝", label: "Earth Guard", desc: "Joined 3 clean-ups" },
};

const EVENTS = [
  { id:1, title:"Victoria Park Litter Pick", date:"Sat 28 Jun", time:"9:00 AM", attendees:23, distance:"0.8km", icon:"🧹", color: C.coral },
  { id:2, title:"East Side Tree Planting",   date:"Sun 29 Jun", time:"10:00 AM",attendees:41, distance:"1.2km", icon:"🌳", color: C.canopy },
  { id:3, title:"Riverside Cycle Challenge", date:"Sat 5 Jul",  time:"8:00 AM", attendees:67, distance:"2.1km", icon:"🚲", color: C.sky },
  { id:4, title:"Community Composting Day",  date:"Sun 6 Jul",  time:"11:00 AM",attendees:18, distance:"3.4km", icon:"🌱", color: C.fern },
];

const MAP_PINS = [
  { id:1, x:22, y:35, icon:"🧹", label:"Park Litter Pick",    color: C.coral },
  { id:2, x:55, y:20, icon:"♻️", label:"Recycling Hub",       color: C.gold },
  { id:3, x:70, y:55, icon:"🚲", label:"Bike Share Station",  color: C.sky },
  { id:4, x:38, y:65, icon:"🌳", label:"Tree Planting Zone",  color: C.canopy },
  { id:5, x:80, y:30, icon:"🌱", label:"Community Garden",    color: C.fern },
  { id:6, x:15, y:70, icon:"🚌", label:"Transit Hub",         color: C.slate },
];

// ─── HELPERS ─────────────────────────────────────────────────────
function Avatar({ initials, size = 40, bg = C.canopy }) {
  return (
    <div style={{
      width: size, height: size, borderRadius: "50%",
      background: `linear-gradient(135deg, ${bg}, ${C.fern})`,
      display: "flex", alignItems: "center", justifyContent: "center",
      color: "#fff", fontWeight: 800, fontSize: size * 0.32, flexShrink: 0,
      fontFamily: FONT, letterSpacing: "0.02em",
    }}>{initials}</div>
  );
}

function PointPill({ pts, small }) {
  return (
    <span style={{
      background: C.mist, color: C.canopy, borderRadius: 20,
      padding: small ? "2px 8px" : "4px 12px",
      fontSize: small ? 11 : 13, fontWeight: 800, fontFamily: FONT,
      display: "inline-flex", alignItems: "center", gap: 3,
    }}>⚡ {pts} pts</span>
  );
}

function Badge({ data, earned }) {
  return (
    <div style={{
      background: earned ? C.white : "#F5F5F5",
      border: `2px solid ${earned ? C.lichen : "#E5E5E5"}`,
      borderRadius: 14, padding: "12px 10px", textAlign: "center",
      opacity: earned ? 1 : 0.45, transition: "all 0.2s",
      minWidth: 80,
    }}>
      <div style={{ fontSize: 28, marginBottom: 4 }}>{data.icon}</div>
      <div style={{ fontSize: 11, fontWeight: 700, color: C.ink, fontFamily: FONT, lineHeight: 1.2 }}>{data.label}</div>
    </div>
  );
}

function Toast({ msg, visible }) {
  return (
    <div style={{
      position: "fixed", bottom: 90, left: "50%", transform: `translateX(-50%) translateY(${visible ? 0 : 20}px)`,
      background: C.pine, color: "#fff", borderRadius: 14, padding: "12px 22px",
      fontSize: 15, fontWeight: 700, fontFamily: FONT, zIndex: 9999,
      opacity: visible ? 1 : 0, transition: "all 0.35s cubic-bezier(.4,0,.2,1)",
      boxShadow: "0 8px 30px rgba(0,0,0,0.22)", pointerEvents: "none",
      display: "flex", alignItems: "center", gap: 10,
    }}>
      <span style={{ fontSize: 20 }}>🎉</span> {msg}
    </div>
  );
}

// ─── SCREENS ─────────────────────────────────────────────────────

function Onboarding({ onComplete }) {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({ name: "", email: "", password: "" });

  const steps = [
    {
      heading: "The planet needs a\nplayer like you.",
      sub: "GREENLOOP turns everyday eco actions into points, badges, and real impact.",
      cta: "Get started",
      visual: "🌍",
    },
    {
      heading: "Complete quests.\nEarn your streak.",
      sub: "Walk, cycle, recycle, and join community events. Every action counts toward your loop.",
      cta: "Sounds good",
      visual: "🔁",
    },
    {
      heading: "See your carbon\nfootprint shrink.",
      sub: "Track CO₂ saved, level up, and compare impact with friends.",
      cta: "Create my account",
      visual: "📉",
    },
  ];

  if (step < 3) {
    const s = steps[step];
    return (
      <div style={{ minHeight: "100vh", background: C.pine, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "space-between", padding: "60px 32px 48px", fontFamily: FONT }}>
        <div style={{ fontSize: 88, marginBottom: 16, animation: "floatUp 0.5s ease" }}>{s.visual}</div>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", textAlign: "center" }}>
          <div style={{ fontSize: 36, fontWeight: 900, color: C.white, lineHeight: 1.15, marginBottom: 16, whiteSpace: "pre-line" }}>{s.heading}</div>
          <div style={{ fontSize: 16, color: C.lichen, lineHeight: 1.6, maxWidth: 300, margin: "0 auto" }}>{s.sub}</div>
        </div>
        <div style={{ width: "100%", maxWidth: 340 }}>
          <div style={{ display: "flex", gap: 6, justifyContent: "center", marginBottom: 28 }}>
            {steps.map((_, i) => (
              <div key={i} style={{ width: i === step ? 24 : 8, height: 8, borderRadius: 4, background: i === step ? C.fern : "rgba(255,255,255,0.2)", transition: "all 0.3s" }} />
            ))}
          </div>
          <button onClick={() => setStep(step + 1)} style={{
            width: "100%", padding: "17px", background: C.fern, color: C.white,
            border: "none", borderRadius: 16, fontSize: 17, fontWeight: 800, cursor: "pointer", fontFamily: FONT,
          }}>{s.cta}</button>
          {step > 0 && <button onClick={() => setStep(step - 1)} style={{ width: "100%", marginTop: 12, padding: "12px", background: "transparent", color: C.lichen, border: "none", fontSize: 14, cursor: "pointer", fontFamily: FONT }}>Back</button>}
        </div>
      </div>
    );
  }

  // Sign-up form
  return (
    <div style={{ minHeight: "100vh", background: C.cloud, fontFamily: FONT, display: "flex", flexDirection: "column" }}>
      <div style={{ background: C.pine, padding: "40px 24px 32px" }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: C.lichen, letterSpacing: "0.12em", textTransform: "uppercase", marginBottom: 8 }}>Step 4 of 4</div>
        <div style={{ fontSize: 28, fontWeight: 900, color: C.white }}>Create your account</div>
      </div>
      <div style={{ flex: 1, padding: "32px 24px" }}>
        {[
          { key: "name",     label: "Full name",       type: "text",     placeholder: "Alex Rivera" },
          { key: "email",    label: "Email address",   type: "email",    placeholder: "alex@email.com" },
          { key: "password", label: "Password",        type: "password", placeholder: "8+ characters" },
        ].map(f => (
          <div key={f.key} style={{ marginBottom: 20 }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: C.slate, marginBottom: 6, textTransform: "uppercase", letterSpacing: "0.08em" }}>{f.label}</div>
            <input
              type={f.type} placeholder={f.placeholder} value={form[f.key]}
              onChange={e => setForm({ ...form, [f.key]: e.target.value })}
              style={{
                width: "100%", padding: "14px 16px", borderRadius: 12, fontSize: 16,
                border: `2px solid ${C.mist}`, background: C.white, fontFamily: FONT,
                outline: "none", boxSizing: "border-box", color: C.ink,
              }}
            />
          </div>
        ))}
        <div style={{ background: C.mist, borderRadius: 12, padding: "14px 16px", marginBottom: 28, display: "flex", gap: 10, alignItems: "flex-start" }}>
          <span style={{ fontSize: 18 }}>🔒</span>
          <div style={{ fontSize: 13, color: C.canopy, lineHeight: 1.5 }}>Your data is never sold. GREENLOOP is privacy-first — impact tracking stays on your device.</div>
        </div>
        <button
          onClick={() => onComplete({ ...INITIAL_USER, name: form.name || INITIAL_USER.name })}
          style={{
            width: "100%", padding: "17px", background: `linear-gradient(135deg, ${C.canopy}, ${C.fern})`,
            color: C.white, border: "none", borderRadius: 16, fontSize: 17, fontWeight: 800, cursor: "pointer", fontFamily: FONT,
          }}
        >Start my loop →</button>
        <div style={{ textAlign: "center", marginTop: 16, fontSize: 13, color: C.stone }}>
          Already have an account? <span style={{ color: C.canopy, fontWeight: 700, cursor: "pointer" }}>Sign in</span>
        </div>
      </div>
    </div>
  );
}

function HomeDashboard({ user, completedIds, onNavigate }) {
  const pct = Math.round((user.points / user.pointsToNext) * 100);
  const todayQuests = QUESTS.filter(q => completedIds.includes(q.id));
  const todayCO2 = todayQuests.reduce((s, q) => s + q.co2, 0).toFixed(1);

  return (
    <div style={{ fontFamily: FONT, paddingBottom: 20 }}>
      {/* Hero header */}
      <div style={{ background: `linear-gradient(160deg, ${C.pine} 0%, ${C.canopy} 100%)`, padding: "28px 20px 36px", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", top: -40, right: -40, width: 160, height: 160, background: C.fern, borderRadius: "50%", opacity: 0.12 }} />
        <div style={{ position: "absolute", bottom: -20, left: -20, width: 100, height: 100, background: C.lichen, borderRadius: "50%", opacity: 0.1 }} />
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24, position: "relative" }}>
          <div>
            <div style={{ fontSize: 12, fontWeight: 700, color: C.lichen, letterSpacing: "0.1em", textTransform: "uppercase", marginBottom: 4 }}>Welcome back</div>
            <div style={{ fontSize: 24, fontWeight: 900, color: C.white }}>{user.name.split(" ")[0]} 👋</div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ background: "rgba(255,255,255,0.15)", borderRadius: 12, padding: "8px 14px", textAlign: "center" }}>
              <div style={{ fontSize: 22, fontWeight: 900, color: C.gold }}>{user.streak}</div>
              <div style={{ fontSize: 10, color: C.lichen, fontWeight: 700 }}>🔥 STREAK</div>
            </div>
            <Avatar initials={user.avatar} size={44} />
          </div>
        </div>

        {/* Level + XP bar */}
        <div style={{ background: "rgba(255,255,255,0.1)", borderRadius: 16, padding: "16px", position: "relative" }}>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
            <span style={{ color: C.white, fontWeight: 800, fontSize: 14 }}>Level {user.level} · Loop Walker</span>
            <span style={{ color: C.lichen, fontSize: 13, fontWeight: 600 }}>{user.points} / {user.pointsToNext} pts</span>
          </div>
          <div style={{ background: "rgba(255,255,255,0.15)", borderRadius: 8, height: 10, overflow: "hidden" }}>
            <div style={{
              width: `${pct}%`, height: "100%", borderRadius: 8,
              background: `linear-gradient(90deg, ${C.fern}, ${C.gold})`,
              transition: "width 0.8s cubic-bezier(.4,0,.2,1)",
            }} />
          </div>
          <div style={{ textAlign: "right", fontSize: 11, color: C.lichen, marginTop: 5 }}>{user.pointsToNext - user.points} pts to Level {user.level + 1}</div>
        </div>
      </div>

      {/* Today's stats row */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10, padding: "16px 16px 0" }}>
        {[
          { label: "Done today",  val: `${todayQuests.length}/${QUESTS.length}`, icon: "✅", color: C.canopy },
          { label: "CO₂ saved",   val: `${todayCO2}kg`,        icon: "🍃", color: C.fern },
          { label: "Total CO₂",   val: `${user.co2Saved}kg`,   icon: "📉", color: C.sky },
        ].map(s => (
          <div key={s.label} style={{ background: C.white, borderRadius: 14, padding: "14px 10px", textAlign: "center", boxShadow: "0 2px 8px rgba(0,0,0,0.06)" }}>
            <div style={{ fontSize: 22, marginBottom: 4 }}>{s.icon}</div>
            <div style={{ fontSize: 17, fontWeight: 900, color: s.color }}>{s.val}</div>
            <div style={{ fontSize: 10, fontWeight: 600, color: C.stone, marginTop: 2, textTransform: "uppercase", letterSpacing: "0.06em" }}>{s.label}</div>
          </div>
        ))}
      </div>

      {/* Carbon footprint display */}
      <div style={{ margin: "16px 16px 0", background: C.white, borderRadius: 18, padding: "18px", boxShadow: "0 2px 10px rgba(0,0,0,0.07)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
          <div style={{ fontSize: 14, fontWeight: 800, color: C.ink }}>Carbon Footprint Tracker</div>
          <div style={{ fontSize: 11, color: C.stone, fontWeight: 600 }}>This month</div>
        </div>
        {[
          { label: "Transport",   saved: 18.4, total: 28,  color: C.sky },
          { label: "Recycling",   saved: 6.2,  total: 12,  color: C.gold },
          { label: "Food/Other",  saved: 9.6,  total: 22,  color: C.fern },
        ].map(bar => (
          <div key={bar.label} style={{ marginBottom: 12 }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
              <span style={{ fontSize: 13, fontWeight: 600, color: C.slate }}>{bar.label}</span>
              <span style={{ fontSize: 12, fontWeight: 700, color: bar.color }}>{bar.saved}kg saved</span>
            </div>
            <div style={{ background: C.mist, borderRadius: 6, height: 8, overflow: "hidden" }}>
              <div style={{ width: `${(bar.saved / bar.total) * 100}%`, height: "100%", background: bar.color, borderRadius: 6, transition: "width 0.8s ease" }} />
            </div>
          </div>
        ))}
        <div style={{ background: C.mist, borderRadius: 10, padding: "10px 14px", marginTop: 6, display: "flex", alignItems: "center", gap: 10 }}>
          <span style={{ fontSize: 22 }}>🌳</span>
          <div>
            <div style={{ fontSize: 13, fontWeight: 700, color: C.pine }}>Equivalent to {user.treesEq} trees planted</div>
            <div style={{ fontSize: 11, color: C.canopy }}>You've offset {user.co2Saved}kg CO₂ this month</div>
          </div>
        </div>
      </div>

      {/* Quests shortcut */}
      <div style={{ padding: "20px 16px 0" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
          <div style={{ fontSize: 15, fontWeight: 800, color: C.ink }}>Active Quests</div>
          <button onClick={() => onNavigate("quests")} style={{ background: "none", border: "none", fontSize: 13, fontWeight: 700, color: C.canopy, cursor: "pointer", fontFamily: FONT }}>See all →</button>
        </div>
        {QUESTS.slice(0, 3).map(q => {
          const done = completedIds.includes(q.id);
          return (
            <div key={q.id} onClick={() => onNavigate("quests")} style={{
              background: done ? "#F6FFF8" : C.white, borderRadius: 14, padding: "14px",
              marginBottom: 10, display: "flex", alignItems: "center", gap: 12,
              border: `1.5px solid ${done ? C.lichen : "transparent"}`,
              boxShadow: done ? "none" : "0 2px 8px rgba(0,0,0,0.07)", cursor: "pointer",
            }}>
              <div style={{ width: 44, height: 44, borderRadius: 12, background: `${q.color}18`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, flexShrink: 0 }}>
                {done ? "✅" : q.icon}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 14, fontWeight: 700, color: done ? C.stone : C.ink, textDecoration: done ? "line-through" : "none" }}>{q.title}</div>
                <div style={{ fontSize: 11, color: C.stone, marginTop: 2 }}>{q.category} · {q.time}</div>
              </div>
              <PointPill pts={q.points} small />
            </div>
          );
        })}
      </div>
    </div>
  );
}

function QuestsPage({ completedIds, onComplete }) {
  const [filter, setFilter] = useState("All");
  const categories = ["All", "Transport", "Recycling", "Community", "Nature"];
  const filtered = filter === "All" ? QUESTS : QUESTS.filter(q => q.category === filter);
  const [activeQR, setActiveQR] = useState(null);

  return (
    <div style={{ fontFamily: FONT, paddingBottom: 20 }}>
      <div style={{ background: C.pine, padding: "24px 20px 20px" }}>
        <div style={{ fontSize: 12, fontWeight: 700, color: C.lichen, letterSpacing: "0.12em", textTransform: "uppercase", marginBottom: 6 }}>Daily Quests</div>
        <div style={{ fontSize: 28, fontWeight: 900, color: C.white }}>Your Loop</div>
        <div style={{ fontSize: 14, color: C.lichen, marginTop: 4 }}>{completedIds.length} of {QUESTS.length} complete today</div>
      </div>

      {/* Filter chips */}
      <div style={{ display: "flex", gap: 8, padding: "14px 16px", overflowX: "auto", scrollbarWidth: "none" }}>
        {categories.map(cat => (
          <button key={cat} onClick={() => setFilter(cat)} style={{
            padding: "7px 16px", borderRadius: 20, border: "none", cursor: "pointer",
            background: filter === cat ? C.canopy : C.white,
            color: filter === cat ? C.white : C.slate,
            fontWeight: 700, fontSize: 13, whiteSpace: "nowrap", fontFamily: FONT,
            boxShadow: filter === cat ? `0 4px 12px ${C.canopy}44` : "0 1px 4px rgba(0,0,0,0.08)",
            transition: "all 0.2s",
          }}>{cat}</button>
        ))}
      </div>

      <div style={{ padding: "0 16px" }}>
        {filtered.map(q => {
          const done = completedIds.includes(q.id);
          const isQR = q.id === "recycle";
          return (
            <div key={q.id} style={{
              background: C.white, borderRadius: 18, marginBottom: 14,
              overflow: "hidden", boxShadow: "0 3px 14px rgba(0,0,0,0.08)",
              border: done ? `2px solid ${C.lichen}` : "2px solid transparent",
              opacity: done ? 0.8 : 1, transition: "all 0.2s",
            }}>
              <div style={{ display: "flex", alignItems: "flex-start", padding: "16px", gap: 14 }}>
                <div style={{ width: 52, height: 52, borderRadius: 16, background: `${q.color}18`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 26, flexShrink: 0 }}>
                  {done ? "✅" : q.icon}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 4 }}>
                    <div style={{ fontSize: 15, fontWeight: 800, color: done ? C.stone : C.ink, textDecoration: done ? "line-through" : "none", flex: 1, paddingRight: 8 }}>{q.title}</div>
                    <PointPill pts={q.points} small />
                  </div>
                  <div style={{ fontSize: 13, color: C.stone, lineHeight: 1.5, marginBottom: 10 }}>{q.desc}</div>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    {[`⏱ ${q.time}`, `💨 -${q.co2}kg CO₂`, q.difficulty].map(tag => (
                      <span key={tag} style={{ background: C.cloud, borderRadius: 8, padding: "3px 10px", fontSize: 11, fontWeight: 600, color: C.slate }}>{tag}</span>
                    ))}
                  </div>
                  {!done && (
                    <div style={{ background: `${q.color}10`, borderRadius: 10, padding: "9px 12px", marginTop: 12, fontSize: 12, color: C.canopy }}>
                      💡 {q.tip}
                    </div>
                  )}
                </div>
              </div>

              {/* Action area */}
              {!done && (
                <div style={{ borderTop: `1px solid ${C.mist}`, padding: "12px 16px", display: "flex", gap: 10 }}>
                  {isQR && (
                    <button onClick={() => setActiveQR(activeQR === q.id ? null : q.id)} style={{
                      flex: 1, padding: "12px", background: C.gold + "22", color: C.gold,
                      border: `1.5px solid ${C.gold}44`, borderRadius: 12, fontSize: 14, fontWeight: 700, cursor: "pointer", fontFamily: FONT,
                    }}>📷 Scan QR</button>
                  )}
                  <button onClick={() => onComplete(q)} style={{
                    flex: 1, padding: "12px", background: `linear-gradient(135deg, ${q.color}, ${C.canopy})`,
                    color: C.white, border: "none", borderRadius: 12, fontSize: 14, fontWeight: 800,
                    cursor: "pointer", fontFamily: FONT, boxShadow: `0 4px 14px ${q.color}44`,
                  }}>
                    {isQR ? "Log Recycle" : "Mark Complete ✓"}
                  </button>
                </div>
              )}

              {/* QR simulator */}
              {isQR && activeQR === q.id && !done && (
                <div style={{ margin: "0 16px 14px", background: C.ink, borderRadius: 14, padding: "20px", textAlign: "center" }}>
                  <div style={{ fontSize: 12, color: C.lichen, marginBottom: 12, fontWeight: 700, letterSpacing: "0.08em", textTransform: "uppercase" }}>QR Check-in Simulator</div>
                  <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 4, width: 140, margin: "0 auto 14px" }}>
                    {Array.from({ length: 49 }).map((_, i) => (
                      <div key={i} style={{ width: "100%", paddingBottom: "100%", background: [2,3,4,8,14,15,16,20,24,25,26,28,30,31,32,35,40,42,44,46,48].includes(i) ? C.white : "transparent", borderRadius: 2 }} />
                    ))}
                  </div>
                  <div style={{ fontSize: 12, color: C.lichen }}>Point camera at bin QR code to log</div>
                </div>
              )}

              {done && (
                <div style={{ padding: "0 16px 14px" }}>
                  <div style={{ background: C.mist, borderRadius: 10, padding: "10px 14px", fontSize: 13, color: C.canopy, fontWeight: 600, textAlign: "center" }}>
                    ✅ Completed · +{q.points} pts earned
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function MapPage({ onNavigate }) {
  const [selected, setSelected] = useState(null);
  return (
    <div style={{ fontFamily: FONT }}>
      <div style={{ background: C.pine, padding: "24px 20px 20px" }}>
        <div style={{ fontSize: 12, fontWeight: 700, color: C.lichen, letterSpacing: "0.12em", textTransform: "uppercase", marginBottom: 6 }}>Nearby</div>
        <div style={{ fontSize: 28, fontWeight: 900, color: C.white }}>Eco Map</div>
        <div style={{ fontSize: 14, color: C.lichen, marginTop: 4 }}>{MAP_PINS.length} eco spots near you</div>
      </div>

      {/* Map canvas */}
      <div style={{ position: "relative", margin: "16px", borderRadius: 20, overflow: "hidden", boxShadow: "0 4px 20px rgba(0,0,0,0.12)" }}>
        {/* Grid background */}
        <div style={{
          width: "100%", paddingBottom: "75%", background: `
            linear-gradient(rgba(149,213,178,0.15) 1px, transparent 1px),
            linear-gradient(90deg, rgba(149,213,178,0.15) 1px, transparent 1px),
            linear-gradient(135deg, #e8f5e9 0%, #c8e6c9 40%, #a5d6a7 70%, #81c784 100%)`,
          backgroundSize: "40px 40px, 40px 40px, cover",
          position: "relative",
        }}>
          {/* Road lines */}
          <div style={{ position: "absolute", inset: 0 }}>
            <div style={{ position: "absolute", top: "40%", left: 0, right: 0, height: 6, background: "rgba(255,255,255,0.45)", borderRadius: 3 }} />
            <div style={{ position: "absolute", top: 0, bottom: 0, left: "50%", width: 6, background: "rgba(255,255,255,0.45)", borderRadius: 3 }} />
            <div style={{ position: "absolute", top: "70%", left: "20%", right: 0, height: 4, background: "rgba(255,255,255,0.3)", borderRadius: 2, transform: "rotate(-8deg)" }} />
          </div>

          {/* You are here */}
          <div style={{ position: "absolute", top: "45%", left: "46%", zIndex: 5 }}>
            <div style={{ width: 20, height: 20, borderRadius: "50%", background: C.sky, border: "3px solid white", boxShadow: "0 0 0 6px rgba(14,165,233,0.25)" }} />
          </div>

          {/* Map pins */}
          {MAP_PINS.map(pin => (
            <div key={pin.id} onClick={() => setSelected(selected?.id === pin.id ? null : pin)}
              style={{
                position: "absolute", top: `${pin.y}%`, left: `${pin.x}%`,
                transform: "translate(-50%, -100%)", cursor: "pointer", zIndex: 10,
              }}>
              <div style={{
                background: selected?.id === pin.id ? pin.color : C.white,
                borderRadius: 12, padding: "8px 10px", boxShadow: "0 4px 14px rgba(0,0,0,0.18)",
                fontSize: selected?.id === pin.id ? 13 : 20,
                fontWeight: 700, color: selected?.id === pin.id ? C.white : "inherit",
                border: `2.5px solid ${pin.color}`,
                transition: "all 0.2s",
                display: "flex", alignItems: "center", gap: selected?.id === pin.id ? 6 : 0,
                whiteSpace: "nowrap",
              }}>
                <span>{pin.icon}</span>
                {selected?.id === pin.id && <span>{pin.label}</span>}
              </div>
              <div style={{ width: 8, height: 8, background: pin.color, margin: "-2px auto 0", borderRadius: "0 0 4px 4px" }} />
            </div>
          ))}
        </div>

        {/* Map legend */}
        <div style={{ background: "rgba(255,255,255,0.95)", backdropFilter: "blur(10px)", padding: "10px 14px", display: "flex", gap: 14, flexWrap: "wrap" }}>
          {[["🧹","Clean-ups"], ["♻️","Recycle"], ["🚲","Bikes"], ["🌳","Green zones"]].map(([icon, label]) => (
            <div key={label} style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 12, color: C.slate, fontWeight: 600 }}>
              <span>{icon}</span> {label}
            </div>
          ))}
          <div style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 12, color: C.sky, fontWeight: 600 }}>
            <div style={{ width: 10, height: 10, borderRadius: "50%", background: C.sky, border: "2px solid white" }} /> You
          </div>
        </div>
      </div>

      {/* Nearby list */}
      <div style={{ padding: "0 16px 20px" }}>
        <div style={{ fontSize: 14, fontWeight: 800, color: C.ink, marginBottom: 12 }}>Nearby eco spots</div>
        {MAP_PINS.map(pin => (
          <div key={pin.id} onClick={() => setSelected(selected?.id === pin.id ? null : pin)} style={{
            background: selected?.id === pin.id ? `${pin.color}12` : C.white,
            borderRadius: 14, padding: "12px 14px", marginBottom: 10,
            display: "flex", alignItems: "center", gap: 12, cursor: "pointer",
            border: `1.5px solid ${selected?.id === pin.id ? pin.color : "transparent"}`,
            boxShadow: "0 2px 8px rgba(0,0,0,0.06)", transition: "all 0.2s",
          }}>
            <div style={{ width: 40, height: 40, borderRadius: 12, background: `${pin.color}18`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 20 }}>{pin.icon}</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 14, fontWeight: 700, color: C.ink }}>{pin.label}</div>
              <div style={{ fontSize: 12, color: C.stone, marginTop: 2 }}>Tap to highlight on map</div>
            </div>
            <div style={{ fontSize: 12, fontWeight: 700, color: pin.color }}>View</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function EventsPage({ onComplete, completedIds }) {
  const [joined, setJoined] = useState([]);
  return (
    <div style={{ fontFamily: FONT, paddingBottom: 20 }}>
      <div style={{ background: C.pine, padding: "24px 20px 20px" }}>
        <div style={{ fontSize: 12, fontWeight: 700, color: C.lichen, letterSpacing: "0.12em", textTransform: "uppercase", marginBottom: 6 }}>Community</div>
        <div style={{ fontSize: 28, fontWeight: 900, color: C.white }}>Eco Events</div>
        <div style={{ fontSize: 14, color: C.lichen, marginTop: 4 }}>Join others, multiply your impact</div>
      </div>

      {/* Banner */}
      <div style={{ margin: "16px 16px 0", background: `linear-gradient(135deg, ${C.fern}, ${C.canopy})`, borderRadius: 18, padding: "18px", color: C.white }}>
        <div style={{ fontSize: 13, fontWeight: 700, opacity: 0.8, marginBottom: 4, textTransform: "uppercase", letterSpacing: "0.08em" }}>Community bonus</div>
        <div style={{ fontSize: 20, fontWeight: 900, marginBottom: 6 }}>Events earn 2× points</div>
        <div style={{ fontSize: 13, opacity: 0.85, lineHeight: 1.5 }}>Shared eco actions build collective impact. Show up, and your loop multiplies.</div>
      </div>

      <div style={{ padding: "16px 16px 0" }}>
        {EVENTS.map(ev => {
          const isJoined = joined.includes(ev.id);
          const cleanupDone = completedIds.includes("cleanup");
          return (
            <div key={ev.id} style={{
              background: C.white, borderRadius: 18, marginBottom: 14, overflow: "hidden",
              boxShadow: "0 3px 14px rgba(0,0,0,0.08)",
              border: isJoined ? `2px solid ${C.lichen}` : "2px solid transparent",
            }}>
              <div style={{ background: `${ev.color}12`, padding: "16px 16px 12px", borderBottom: `1px solid ${C.mist}` }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                  <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                    <div style={{ width: 48, height: 48, borderRadius: 14, background: ev.color + "22", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24 }}>{ev.icon}</div>
                    <div>
                      <div style={{ fontSize: 15, fontWeight: 800, color: C.ink }}>{ev.title}</div>
                      <div style={{ fontSize: 13, color: C.stone, marginTop: 3 }}>{ev.date} · {ev.time}</div>
                    </div>
                  </div>
                  {isJoined && <div style={{ background: C.mist, borderRadius: 8, padding: "4px 10px", fontSize: 11, fontWeight: 700, color: C.canopy }}>Joined ✓</div>}
                </div>
              </div>
              <div style={{ padding: "12px 16px 14px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div style={{ display: "flex", gap: 14 }}>
                  <div style={{ fontSize: 13, color: C.stone }}>👥 {ev.attendees + (isJoined ? 1 : 0)} going</div>
                  <div style={{ fontSize: 13, color: C.stone }}>📍 {ev.distance} away</div>
                </div>
                <button
                  onClick={() => {
                    if (!isJoined) {
                      setJoined([...joined, ev.id]);
                      if (!cleanupDone) onComplete(QUESTS.find(q => q.id === "cleanup"));
                    }
                  }}
                  style={{
                    padding: "9px 18px", background: isJoined ? C.mist : ev.color,
                    color: isJoined ? C.canopy : C.white, border: "none", borderRadius: 10,
                    fontSize: 13, fontWeight: 800, cursor: isJoined ? "default" : "pointer", fontFamily: FONT,
                    transition: "all 0.2s",
                  }}
                >{isJoined ? "Signed up" : "Join event"}</button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ProfilePage({ user, completedIds }) {
  const earnedBadges = user.badges;
  const pct = Math.round((user.points / user.pointsToNext) * 100);

  return (
    <div style={{ fontFamily: FONT, paddingBottom: 20 }}>
      {/* Header */}
      <div style={{ background: `linear-gradient(160deg, ${C.pine}, ${C.canopy})`, padding: "32px 20px 40px", textAlign: "center", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", top: -30, right: -30, width: 120, height: 120, background: C.fern, borderRadius: "50%", opacity: 0.12 }} />
        <Avatar initials={user.avatar} size={72} />
        <div style={{ fontSize: 22, fontWeight: 900, color: C.white, marginTop: 14 }}>{user.name}</div>
        <div style={{ fontSize: 14, color: C.lichen, marginTop: 4 }}>{user.handle} · Member since {user.joinDate}</div>
        <div style={{ display: "inline-flex", gap: 10, marginTop: 14 }}>
          <div style={{ background: "rgba(255,255,255,0.15)", borderRadius: 10, padding: "8px 16px", textAlign: "center" }}>
            <div style={{ fontSize: 20, fontWeight: 900, color: C.gold }}>{user.streak}</div>
            <div style={{ fontSize: 11, color: C.lichen }}>🔥 Streak</div>
          </div>
          <div style={{ background: "rgba(255,255,255,0.15)", borderRadius: 10, padding: "8px 16px", textAlign: "center" }}>
            <div style={{ fontSize: 20, fontWeight: 900, color: C.fern }}>{user.points}</div>
            <div style={{ fontSize: 11, color: C.lichen }}>⚡ Points</div>
          </div>
          <div style={{ background: "rgba(255,255,255,0.15)", borderRadius: 10, padding: "8px 16px", textAlign: "center" }}>
            <div style={{ fontSize: 20, fontWeight: 900, color: C.white }}>Lv {user.level}</div>
            <div style={{ fontSize: 11, color: C.lichen }}>Level</div>
          </div>
        </div>
      </div>

      {/* Progress */}
      <div style={{ margin: "16px 16px 0", background: C.white, borderRadius: 18, padding: "18px", boxShadow: "0 2px 10px rgba(0,0,0,0.06)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
          <div style={{ fontSize: 14, fontWeight: 800, color: C.ink }}>Level {user.level} Progress</div>
          <div style={{ fontSize: 13, color: C.stone }}>{pct}% to Level {user.level + 1}</div>
        </div>
        <div style={{ background: C.mist, borderRadius: 8, height: 12, overflow: "hidden" }}>
          <div style={{ width: `${pct}%`, height: "100%", background: `linear-gradient(90deg, ${C.fern}, ${C.gold})`, borderRadius: 8, transition: "width 0.8s ease" }} />
        </div>
        <div style={{ fontSize: 12, color: C.stone, marginTop: 8 }}>
          {user.pointsToNext - user.points} pts to unlock <strong style={{ color: C.canopy }}>Loop Protector</strong> title
        </div>
      </div>

      {/* Badges */}
      <div style={{ margin: "16px 16px 0", background: C.white, borderRadius: 18, padding: "18px", boxShadow: "0 2px 10px rgba(0,0,0,0.06)" }}>
        <div style={{ fontSize: 14, fontWeight: 800, color: C.ink, marginBottom: 14 }}>Badges</div>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          {Object.entries(BADGES).map(([id, data]) => (
            <Badge key={id} data={data} earned={earnedBadges.includes(id)} />
          ))}
        </div>
      </div>

      {/* Quests completed */}
      <div style={{ margin: "16px 16px 0", background: C.white, borderRadius: 18, padding: "18px", boxShadow: "0 2px 10px rgba(0,0,0,0.06)" }}>
        <div style={{ fontSize: 14, fontWeight: 800, color: C.ink, marginBottom: 14 }}>Impact this month</div>
        {[
          { label: "Quests completed",    val: completedIds.length, unit: `/ ${QUESTS.length} today`, icon: "✅" },
          { label: "CO₂ saved",           val: user.co2Saved + "kg", unit: "this month",           icon: "🍃" },
          { label: "Equivalent trees",    val: user.treesEq,         unit: "trees planted eq.",    icon: "🌳" },
          { label: "Day streak",          val: user.streak,          unit: "days in a row",        icon: "🔥" },
        ].map(s => (
          <div key={s.label} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 0", borderBottom: `1px solid ${C.mist}` }}>
            <span style={{ fontSize: 22, width: 32, textAlign: "center" }}>{s.icon}</span>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 14, fontWeight: 700, color: C.ink }}>{s.label}</div>
              <div style={{ fontSize: 12, color: C.stone }}>{s.unit}</div>
            </div>
            <div style={{ fontSize: 20, fontWeight: 900, color: C.canopy }}>{s.val}</div>
          </div>
        ))}
      </div>

      {/* Settings row */}
      <div style={{ margin: "16px 16px 0", background: C.white, borderRadius: 18, overflow: "hidden", boxShadow: "0 2px 10px rgba(0,0,0,0.06)" }}>
        {["Notification settings", "Privacy & data", "Invite a friend", "Sign out"].map((item, i, arr) => (
          <div key={item} style={{
            padding: "16px 18px", borderBottom: i < arr.length - 1 ? `1px solid ${C.mist}` : "none",
            display: "flex", justifyContent: "space-between", alignItems: "center", cursor: "pointer",
            color: item === "Sign out" ? C.coral : C.ink, fontWeight: 600, fontSize: 14,
          }}>
            {item}
            {item !== "Sign out" && <span style={{ color: C.stone }}>›</span>}
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── NAV ─────────────────────────────────────────────────────────
const NAV_TABS = [
  { id: "home",    icon: "🏠", label: "Home"    },
  { id: "quests",  icon: "⚡", label: "Quests"  },
  { id: "map",     icon: "🗺️", label: "Map"     },
  { id: "events",  icon: "📅", label: "Events"  },
  { id: "profile", icon: "👤", label: "Profile" },
];

// ─── ROOT APP ────────────────────────────────────────────────────
export default function GreenLoop() {
  const [authed, setAuthed]           = useState(false);
  const [user, setUser]               = useState(INITIAL_USER);
  const [tab, setTab]                 = useState("home");
  const [completedIds, setCompleted]  = useState([]);
  const [toast, setToast]             = useState({ visible: false, msg: "" });
  const [pointsAnim, setPointsAnim]   = useState(null);

  function showToast(msg) {
    setToast({ visible: true, msg });
    setTimeout(() => setToast({ visible: false, msg: "" }), 2600);
  }

  function handleComplete(quest) {
    if (!quest || completedIds.includes(quest.id)) return;
    setCompleted(prev => [...prev, quest.id]);
    const newPts = user.points + quest.points;
    const newCO2 = +(user.co2Saved + quest.co2).toFixed(1);
    const newLevel = Math.floor(newPts / (user.pointsToNext)) + user.level;
    setPointsAnim(`+${quest.points}`);
    setTimeout(() => setPointsAnim(null), 1400);
    setUser(u => ({ ...u, points: newPts, co2Saved: newCO2, level: newLevel }));
    showToast(`Quest complete! +${quest.points} pts · ${quest.icon} ${quest.title}`);
  }

  const scrollStyle = { overflowY: "auto", flex: 1, scrollbarWidth: "none" };

  if (!authed) return (
    <div style={{ maxWidth: 430, margin: "0 auto", minHeight: "100vh" }}>
      <Onboarding onComplete={u => { setUser(u); setAuthed(true); }} />
    </div>
  );

  return (
    <div style={{ maxWidth: 430, margin: "0 auto", height: "100vh", display: "flex", flexDirection: "column", background: C.cloud, fontFamily: FONT, position: "relative" }}>
      <style>{`
        * { box-sizing: border-box; margin: 0; padding: 0; }
        @keyframes floatUp { from{transform:translateY(16px);opacity:0} to{transform:translateY(0);opacity:1} }
        @keyframes ptsPop  { 0%{transform:translateY(0) scale(1);opacity:1} 100%{transform:translateY(-50px) scale(1.3);opacity:0} }
        ::-webkit-scrollbar { display: none; }
        input:focus { border-color: #52B788 !important; box-shadow: 0 0 0 3px rgba(82,183,136,0.2); }
        button:focus-visible { outline: 3px solid #52B788; outline-offset: 2px; }
      `}</style>

      {/* Points float */}
      {pointsAnim && (
        <div style={{
          position: "fixed", top: "15%", left: "50%", transform: "translateX(-50%)",
          fontSize: 30, fontWeight: 900, color: C.gold, zIndex: 9999,
          textShadow: "0 2px 12px rgba(0,0,0,0.25)",
          animation: "ptsPop 1.4s ease-out forwards", pointerEvents: "none",
          fontFamily: FONT,
        }}>{pointsAnim} pts ⚡</div>
      )}

      <Toast msg={toast.msg} visible={toast.visible} />

      {/* Scrollable content */}
      <div style={scrollStyle}>
        {tab === "home"    && <HomeDashboard user={user} completedIds={completedIds} onNavigate={setTab} />}
        {tab === "quests"  && <QuestsPage   completedIds={completedIds} onComplete={handleComplete} />}
        {tab === "map"     && <MapPage       onNavigate={setTab} />}
        {tab === "events"  && <EventsPage    completedIds={completedIds} onComplete={handleComplete} />}
        {tab === "profile" && <ProfilePage   user={user} completedIds={completedIds} />}
      </div>

      {/* Bottom nav */}
      <div style={{
        display: "flex", background: C.white, borderTop: `1px solid ${C.mist}`,
        padding: "8px 0 max(12px, env(safe-area-inset-bottom))", flexShrink: 0,
        boxShadow: "0 -4px 20px rgba(0,0,0,0.06)",
      }}>
        {NAV_TABS.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)} style={{
            flex: 1, background: "none", border: "none", cursor: "pointer",
            display: "flex", flexDirection: "column", alignItems: "center", gap: 2,
            padding: "4px 0", fontFamily: FONT,
          }}>
            <span style={{ fontSize: 22, filter: tab === t.id ? "none" : "grayscale(0.6) opacity(0.55)", transition: "filter 0.2s" }}>{t.icon}</span>
            <span style={{
              fontSize: 10, fontWeight: 700,
              color: tab === t.id ? C.canopy : C.stone,
              textTransform: "uppercase", letterSpacing: "0.06em", transition: "color 0.2s",
            }}>{t.label}</span>
            {tab === t.id && <div style={{ width: 18, height: 3, background: C.canopy, borderRadius: 2 }} />}
          </button>
        ))}
      </div>
    </div>
  );
}
