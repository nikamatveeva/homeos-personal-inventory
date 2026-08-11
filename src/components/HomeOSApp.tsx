"use client";

import { FormEvent, useEffect, useMemo, useState, type CSSProperties, type ReactNode } from "react";
import type { Session } from "@supabase/supabase-js";
import { categoryMeta, demoItems } from "@/lib/demo-data";
import { dataMode, getSupabase } from "@/lib/supabase";
import { CATEGORIES, type Category, type InventoryItem, type NewInventoryItem } from "@/lib/types";

type View = "home" | "search" | Category;
type Notice = { tone: "success" | "error"; text: string } | null;
const STORAGE_KEY = "homeos-public-demo-v2";

const iconPaths: Record<string, ReactNode> = {
  home: <><path d="m4 10 8-6 8 6v9H4z"/><path d="M9 19v-6h6v6"/></>,
  book: <><path d="M5 4h9a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M8 17h9M8 4v13"/></>,
  shirt: <><path d="m8 4-5 3 2 4 3-1v10h8V10l3 1 2-4-5-3a4 4 0 0 1-8 0Z"/></>,
  pill: <><path d="M8.2 17.8a4.2 4.2 0 0 1-6-6l7.6-7.6a4.2 4.2 0 0 1 6 6Z"/><path d="m6.5 7.5 6 6"/></>,
  file: <><path d="M6 3h8l4 4v14H6z"/><path d="M14 3v5h5M9 13h6M9 17h5"/></>,
  sparkle: <><path d="m12 3 1.3 4.1L17 9l-3.7 1.9L12 15l-1.3-4.1L7 9l3.7-1.9z"/><path d="m18 15 .8 2.2L21 18l-2.2.8L18 21l-.8-2.2L15 18l2.2-.8z"/></>,
  box: <><path d="m4 7 8-4 8 4-8 4z"/><path d="M4 7v10l8 4 8-4V7M12 11v10"/></>,
  search: <><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></>,
  moon: <path d="M20 15.2A8 8 0 0 1 8.8 4a8 8 0 1 0 11.2 11.2Z"/>,
  sun: <><circle cx="12" cy="12" r="3.5"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></>,
  plus: <path d="M12 5v14M5 12h14"/>,
  message: <><path d="M5 18 3 21v-6a8 8 0 1 1 4 4.9"/><path d="M8 12h.01M12 12h.01M16 12h.01"/></>,
};

function Icon({ name, size = 18 }: { name: string; size?: number }) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" width={size} height={size}>{iconPaths[name]}</svg>;
}

function readDemo(): InventoryItem[] {
  try { return JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "null") ?? demoItems; }
  catch { return demoItems; }
}

export default function HomeOSApp() {
  const supabase = getSupabase();
  const [view, setView] = useState<View>("home");
  const [items, setItems] = useState<InventoryItem[]>(demoItems);
  const [session, setSession] = useState<Session | null>(null);
  const [authReady, setAuthReady] = useState(dataMode === "demo");
  const [loading, setLoading] = useState(dataMode === "supabase");
  const [dark, setDark] = useState(false);
  const [query, setQuery] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [selected, setSelected] = useState<InventoryItem | null>(null);
  const [notice, setNotice] = useState<Notice>(null);
  const [chatOpen, setChatOpen] = useState(false);

  useEffect(() => {
    if (dataMode === "demo") {
      // Sync with the browser-only demo store after hydration.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setItems(readDemo());
      setDark(window.localStorage.getItem("homeos-theme") === "dark");
      return;
    }
    if (!supabase) { setAuthReady(true); setLoading(false); return; }
    supabase.auth.getSession().then(({ data }) => { setSession(data.session); setAuthReady(true); });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, next) => { setSession(next); setAuthReady(true); });
    return () => listener.subscription.unsubscribe();
  }, [supabase]);

  useEffect(() => {
    if (dataMode !== "supabase" || !supabase || !session) return;
    supabase.from("items").select("id,user_id,name,category,subtitle,location,details,tags,quantity,accent,created_at").order("created_at", { ascending: false }).then(({ data, error }) => {
      if (error) setNotice({ tone: "error", text: error.message });
      else setItems((data ?? []) as InventoryItem[]);
      setLoading(false);
    });
  }, [session, supabase]);

  const counts = useMemo(() => Object.fromEntries(CATEGORIES.map((id) => [id, items.filter((item) => item.category === id).length])) as Record<Category, number>, [items]);
  const currentMeta = view !== "home" && view !== "search" ? categoryMeta.find((meta) => meta.id === view)! : null;
  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return items.filter((item) => (!currentMeta || item.category === currentMeta.id) && (!needle || `${item.name} ${item.subtitle ?? ""} ${item.location} ${item.details ?? ""} ${item.tags.join(" ")}`.toLowerCase().includes(needle)));
  }, [currentMeta, items, query]);

  function go(next: View) { setView(next); setQuery(""); setSelected(null); window.scrollTo({ top: 0, behavior: "smooth" }); }
  function toggleTheme() { const next = !dark; setDark(next); window.localStorage.setItem("homeos-theme", next ? "dark" : "light"); }

  async function addItem(input: NewInventoryItem) {
    if (dataMode === "demo") {
      const next = { ...input, id: crypto.randomUUID(), created_at: new Date().toISOString() };
      const updated = [next, ...items]; setItems(updated); window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      setNotice({ tone: "success", text: "Item added to the browser demo." }); setShowAdd(false); return;
    }
    if (!supabase || !session) return;
    const { data, error } = await supabase.from("items").insert({ ...input, user_id: session.user.id }).select("id,user_id,name,category,subtitle,location,details,tags,quantity,accent,created_at").single();
    if (error) setNotice({ tone: "error", text: error.message });
    else { setItems([data as InventoryItem, ...items]); setShowAdd(false); }
  }

  async function deleteItem(item: InventoryItem) {
    if (!window.confirm(`Remove “${item.name}”?`)) return;
    if (dataMode === "demo") { const next = items.filter((x) => x.id !== item.id); setItems(next); window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); setSelected(null); return; }
    if (!supabase) return;
    const { error } = await supabase.from("items").delete().eq("id", item.id);
    if (error) setNotice({ tone: "error", text: error.message }); else { setItems(items.filter((x) => x.id !== item.id)); setSelected(null); }
  }

  if (!authReady) return <div className="boot"><b>Home OS ·</b><span>Opening your home…</span></div>;
  if (dataMode === "supabase" && !supabase) return <ConfigError />;
  if (dataMode === "supabase" && !session) return <Login />;

  return (
    <div className={dark ? "homeos dark" : "homeos"}>
      <div className="ambient" aria-hidden="true"><i/><i/><i/></div>
      <Header view={view} dark={dark} onGo={go} onTheme={toggleTheme} />
      <main>
        {notice && <div className={`notice ${notice.tone}`}>{notice.text}<button onClick={() => setNotice(null)}>×</button></div>}
        {loading && <div className="loading" />}
        {view === "home" && <Home items={items} counts={counts} onGo={go} onSelect={setSelected} />}
        {currentMeta && <Collection meta={currentMeta} items={filtered} query={query} onQuery={setQuery} onAdd={() => setShowAdd(true)} onSelect={setSelected} />}
        {view === "search" && <Search items={filtered} query={query} onQuery={setQuery} onSelect={setSelected} />}
      </main>
      <MobileNav view={view} onGo={go} />
      <button className="chat-launch" onClick={() => setChatOpen(!chatOpen)} aria-label="Open HomeOS assistant"><Icon name={chatOpen ? "plus" : "message"} size={23}/></button>
      {chatOpen && <Chat items={items} onClose={() => setChatOpen(false)} />}
      {showAdd && <AddDialog initial={currentMeta?.id ?? "other"} onClose={() => setShowAdd(false)} onSave={addItem} />}
      {selected && <Detail item={selected} onClose={() => setSelected(null)} onDelete={() => deleteItem(selected)} />}
    </div>
  );
}

function Header({ view, dark, onGo, onTheme }: { view: View; dark: boolean; onGo: (v: View) => void; onTheme: () => void }) {
  return <><header className="desktop-header"><div className="nav-wrap"><button className="logo" onClick={() => onGo("home")}>Home OS <b>·</b></button><nav><Nav active={view === "home"} label="Home" icon="home" onClick={() => onGo("home")}/>{categoryMeta.map((m) => <Nav key={m.id} active={view === m.id} label={m.navLabel} icon={m.glyph} onClick={() => onGo(m.id)}/>)}</nav><div className="header-actions"><button className={view === "search" ? "icon-button active" : "icon-button"} onClick={() => onGo("search")} aria-label="Search"><Icon name="search"/></button><button className="icon-button" onClick={onTheme} aria-label="Toggle theme"><Icon name={dark ? "sun" : "moon"}/></button></div></div></header><header className="mobile-header"><button className="logo" onClick={() => onGo("home")}>Home OS <b>·</b></button><div><button className="icon-button" onClick={() => onGo("search")}><Icon name="search"/></button><button className="icon-button" onClick={onTheme}><Icon name={dark ? "sun" : "moon"}/></button></div></header></>;
}

function MobileNav({ view, onGo }: { view: View; onGo: (v: View) => void }) {
  return <nav className="mobile-nav"><Nav active={view === "home"} label="Home" icon="home" onClick={() => onGo("home")}/>{categoryMeta.map((m) => <Nav key={m.id} active={view === m.id} label={m.navLabel} icon={m.glyph} onClick={() => onGo(m.id)}/>)}</nav>;
}

function Nav({ active, label, icon, onClick }: { active: boolean; label: string; icon: string; onClick: () => void }) {
  return <button className={active ? "nav-item active" : "nav-item"} onClick={onClick}><Icon name={icon}/><span>{label}</span></button>;
}

function Home({ items, counts, onGo, onSelect }: { items: InventoryItem[]; counts: Record<Category, number>; onGo: (v: View) => void; onSelect: (item: InventoryItem) => void }) {
  const recent = (cat: Category) => items.filter((x) => x.category === cat).sort((a,b) => b.created_at.localeCompare(a.created_at)).slice(0,3);
  return <div className="page home-page"><section className="welcome"><h1>Welcome home <span>✦</span></h1><p><i/>{items.length} objects · {new Set(items.map((x) => x.location)).size} storage locations</p></section><section className="module-grid">{categoryMeta.map((m) => <button className="module" key={m.id} onClick={() => onGo(m.id)} style={{ "--gradient": m.gradient } as CSSProperties}><Icon name={m.glyph} size={31}/><strong>{counts[m.id]}</strong><small>{counts[m.id] === 1 ? m.singular : `${m.singular}s`}</small><b>{m.label}</b></button>)}</section><section className="preview-grid"><Preview title="Recent books" icon="book" meta={categoryMeta[0]} items={recent("library")} onOpen={() => onGo("library")} onSelect={onSelect}/><Preview title="Medicine cabinet" icon="pill" meta={categoryMeta[2]} items={recent("medicine")} onOpen={() => onGo("medicine")} onSelect={onSelect}/></section><section className="other-preview glass-card"><h2><span style={{ background: categoryMeta[5].gradient }}><Icon name="box"/></span>Other items</h2><div>{recent("other").map((item) => <button key={item.id} onClick={() => onSelect(item)}><Icon name="box" size={13}/>{item.name}</button>)}</div><button className="text-link" onClick={() => onGo("other")}>All objects →</button></section><section className="agent-hint"><b><Icon name="message" size={15}/> Ask the assistant:</b><span>“Where are my spare keys?”, “Do I own Clean Architecture?”, “Where is the rain jacket?”</span></section></div>;
}

function Preview({ title, icon, meta, items, onOpen, onSelect }: { title: string; icon: string; meta: (typeof categoryMeta)[number]; items: InventoryItem[]; onOpen: () => void; onSelect: (i: InventoryItem) => void }) {
  return <article className="glass-card preview"><h2><span style={{ background: meta.gradient }}><Icon name={icon}/></span>{title}</h2><div>{items.map((item) => <button className="preview-row" key={item.id} onClick={() => onSelect(item)}><ItemThumb item={item} meta={meta}/><span><b>{item.name}</b><small>{item.subtitle}</small></span><i>›</i></button>)}</div><button className="text-link" style={{ color: meta.color }} onClick={onOpen}>View all →</button></article>;
}

function Collection({ meta, items, query, onQuery, onAdd, onSelect }: { meta: (typeof categoryMeta)[number]; items: InventoryItem[]; query: string; onQuery: (q:string)=>void; onAdd:()=>void; onSelect:(i:InventoryItem)=>void }) {
  const tags = Array.from(new Set(items.flatMap((x) => x.tags))).slice(0,8);
  return <div className="page collection-page"><section className="collection-head"><div><h1><span style={{ background: meta.gradient }}><Icon name={meta.glyph} size={22}/></span>{meta.label}</h1><p>{items.length} {items.length === 1 ? meta.singular : `${meta.singular}s`} in your home</p></div><button className="add" style={{ background: meta.gradient }} onClick={onAdd}><Icon name="plus"/>Add {meta.singular}</button></section><div className="collection-search"><Icon name="search"/><input value={query} onChange={(e)=>onQuery(e.target.value)} placeholder={`Search ${meta.label.toLowerCase()}…`}/>{query && <button onClick={()=>onQuery("")}>×</button>}</div>{tags.length > 1 && <div className="chips">{tags.map((tag)=><button key={tag} onClick={()=>onQuery(query===tag?"":tag)} className={query===tag?"active":""}>{tag}</button>)}</div>}<div className="item-grid">{items.map((item)=><button className="item-card glass-card" key={item.id} onClick={()=>onSelect(item)}><ItemThumb item={item} meta={meta}/><span><b>{item.name}</b><small>{item.subtitle || item.details}</small><em>⌖ {item.location}</em></span></button>)}</div>{!items.length && <div className="empty"><Icon name="search" size={34}/><h2>No matching items</h2><p>Try another search or add a new object.</p></div>}</div>;
}

function Search({ items, query, onQuery, onSelect }: { items: InventoryItem[]; query: string; onQuery:(q:string)=>void; onSelect:(i:InventoryItem)=>void }) {
  return <div className="page search-page"><h1><Icon name="search" size={28}/>Find anything</h1><p>Search every HomeOS module by name, note, tag, or location.</p><div className="big-search"><Icon name="search"/><input autoFocus value={query} onChange={(e)=>onQuery(e.target.value)} placeholder="For example: keys, jacket, thermometer…"/></div>{query && <div className="search-results"><small>{items.length} results</small>{items.map((item)=>{const meta=categoryMeta.find((m)=>m.id===item.category)!;return <button className="glass-card" key={item.id} onClick={()=>onSelect(item)}><ItemThumb item={item} meta={meta}/><span><b>{item.name}</b><small>{meta.label} · {item.location}</small></span><i>›</i></button>})}</div>}</div>;
}

function ItemThumb({ item, meta }: { item: InventoryItem; meta: (typeof categoryMeta)[number] }) {
  return <span className="thumb" style={{ background: item.accent ?? meta.gradient }}><Icon name={meta.glyph} size={18}/></span>;
}

function Detail({ item, onClose, onDelete }: { item: InventoryItem; onClose:()=>void; onDelete:()=>void }) {
  const meta=categoryMeta.find((m)=>m.id===item.category)!;
  return <div className="backdrop" onMouseDown={(e)=>e.target===e.currentTarget&&onClose()}><article className="detail glass-card"><header><h2>{meta.singular[0].toUpperCase()+meta.singular.slice(1)}</h2><button onClick={onClose}>×</button></header><div className="detail-hero" style={{background:meta.soft}}><ItemThumb item={item} meta={meta}/><div><h3>{item.name}</h3><p>{item.subtitle}</p></div></div><dl><div><dt>Location</dt><dd>⌖ {item.location}</dd></div>{item.details&&<div><dt>Notes</dt><dd>{item.details}</dd></div>}<div><dt>Tags</dt><dd>{item.tags.join(" · ") || "—"}</dd></div>{item.quantity>1&&<div><dt>Quantity</dt><dd>{item.quantity}</dd></div>}</dl><footer><button className="danger" onClick={onDelete}>Remove</button><button style={{background:meta.gradient}} onClick={onClose}>Done</button></footer></article></div>;
}

function AddDialog({ initial, onClose, onSave }: { initial: Category; onClose:()=>void; onSave:(i:NewInventoryItem)=>void }) {
  const [name,setName]=useState(""); const [category,setCategory]=useState<Category>(initial); const [subtitle,setSubtitle]=useState(""); const [location,setLocation]=useState(""); const [details,setDetails]=useState(""); const [tags,setTags]=useState(""); const [quantity,setQuantity]=useState(1);
  function submit(e:FormEvent){e.preventDefault();const meta=categoryMeta.find((m)=>m.id===category)!;onSave({name:name.trim(),category,subtitle:subtitle.trim()||null,location:location.trim(),details:details.trim()||null,tags:tags.split(",").map((x)=>x.trim()).filter(Boolean),quantity,accent:meta.color});}
  return <div className="backdrop" onMouseDown={(e)=>e.target===e.currentTarget&&onClose()}><article className="dialog"><header><div><small>New HomeOS record</small><h2>Add an item</h2></div><button onClick={onClose}>×</button></header><form onSubmit={submit}><label>Name<input required autoFocus value={name} onChange={(e)=>setName(e.target.value)} placeholder="Object name"/></label><label>Module<select value={category} onChange={(e)=>setCategory(e.target.value as Category)}>{categoryMeta.map((m)=><option key={m.id} value={m.id}>{m.label}</option>)}</select></label><label>Author, brand, or type<input value={subtitle} onChange={(e)=>setSubtitle(e.target.value)} placeholder="Optional"/></label><label>Quantity<input type="number" min="1" value={quantity} onChange={(e)=>setQuantity(Number(e.target.value))}/></label><label className="wide">Location<input required value={location} onChange={(e)=>setLocation(e.target.value)} placeholder="Room / Furniture / Shelf"/></label><label className="wide">Notes<input value={details} onChange={(e)=>setDetails(e.target.value)} placeholder="Useful context"/></label><label className="wide">Tags<input value={tags} onChange={(e)=>setTags(e.target.value)} placeholder="Separate with commas"/></label><footer><button type="button" onClick={onClose}>Cancel</button><button type="submit">Save item</button></footer></form></article></div>;
}

function Chat({ items, onClose }: { items:InventoryItem[]; onClose:()=>void }) {
  const [query,setQuery]=useState(""); const [messages,setMessages]=useState<string[]>(["Hi! Ask me where something is stored."]);
  function submit(e:FormEvent){e.preventDefault();if(!query.trim())return;const needle=query.toLowerCase();const match=items.find((x)=>needle.includes(x.name.toLowerCase())||x.name.toLowerCase().split(" ").some((w)=>w.length>3&&needle.includes(w)));setMessages((m)=>[...m,query,match?`${match.name} is stored at: ${match.location}.`:"I couldn't find that in the demo inventory."]);setQuery("");}
  return <aside className="chat"><header><span><Icon name="sparkle"/>HomeOS assistant</span><button onClick={onClose}>×</button></header><div className="messages">{messages.map((m,i)=><p key={i} className={i%2?"user":"agent"}>{m}</p>)}</div><form onSubmit={submit}><input value={query} onChange={(e)=>setQuery(e.target.value)} placeholder="Ask me anything…"/><button>↑</button></form></aside>;
}

function Login(){const supabase=getSupabase();const[email,setEmail]=useState("");const[status,setStatus]=useState("");async function submit(e:FormEvent){e.preventDefault();const{error}=await supabase!.auth.signInWithOtp({email,options:{emailRedirectTo:window.location.origin}});setStatus(error?error.message:"Check your inbox for the secure sign-in link.");}return <div className="auth"><article><h1>Home OS <b>·</b></h1><small>Private home catalog</small><h2>Open your home.</h2><p>Sign in with a one-time email link. HomeOS never stores a password.</p><form onSubmit={submit}><input type="email" required value={email} onChange={(e)=>setEmail(e.target.value)} placeholder="you@example.com"/><button>Send secure link</button></form>{status&&<p>{status}</p>}</article></div>}
function ConfigError(){return <div className="auth"><article><h1>Home OS <b>·</b></h1><h2>Connect Supabase.</h2><p>Add the public project URL and anonymous key, or switch back to demo mode.</p></article></div>}
