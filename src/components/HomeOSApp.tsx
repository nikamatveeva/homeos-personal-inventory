"use client";

import { FormEvent, useEffect, useMemo, useState, type CSSProperties } from "react";
import type { Session } from "@supabase/supabase-js";
import { categoryMeta, demoItems } from "@/lib/demo-data";
import { dataMode, getSupabase } from "@/lib/supabase";
import { CATEGORIES, type Category, type InventoryItem, type NewInventoryItem } from "@/lib/types";

type View = "home" | "catalog" | "locations" | "setup";
type Notice = { tone: "success" | "error"; text: string } | null;

const DEMO_STORAGE_KEY = "homeos-public-demo-items-v1";

function SearchIcon() {
  return <svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/></svg>;
}

function PlusIcon() {
  return <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>;
}

function HomeMark() {
  return (
    <svg aria-hidden="true" className="home-mark" viewBox="0 0 48 48">
      <path d="M7 22 24 7l17 15v19H7Z" />
      <path d="M16 41V27h16v14M7 22h34" />
    </svg>
  );
}

function loadDemoItems(): InventoryItem[] {
  try {
    const saved = window.localStorage.getItem(DEMO_STORAGE_KEY);
    return saved ? (JSON.parse(saved) as InventoryItem[]) : demoItems;
  } catch {
    return demoItems;
  }
}

export default function HomeOSApp() {
  const supabase = getSupabase();
  const [view, setView] = useState<View>("home");
  const [items, setItems] = useState<InventoryItem[]>(demoItems);
  const [session, setSession] = useState<Session | null>(null);
  const [authReady, setAuthReady] = useState(dataMode === "demo");
  const [loading, setLoading] = useState(dataMode === "supabase");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<Category | "all">("all");
  const [showAdd, setShowAdd] = useState(false);
  const [notice, setNotice] = useState<Notice>(null);

  useEffect(() => {
    if (dataMode === "demo") {
      // localStorage is an external browser store; hydrate it only after mount.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setItems(loadDemoItems());
      return;
    }
    if (!supabase) {
      setAuthReady(true);
      setLoading(false);
      return;
    }

    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setAuthReady(true);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, next) => {
      setSession(next);
      setAuthReady(true);
    });
    return () => listener.subscription.unsubscribe();
  }, [supabase]);

  useEffect(() => {
    if (dataMode !== "supabase" || !supabase || !session) return;
    supabase
      .from("items")
      .select("id,user_id,name,category,location,details,quantity,accent,created_at")
      .order("created_at", { ascending: false })
      .then(({ data, error }) => {
        if (error) setNotice({ tone: "error", text: error.message });
        else setItems((data ?? []) as InventoryItem[]);
        setLoading(false);
      });
  }, [session, supabase]);

  const counts = useMemo(() => Object.fromEntries(CATEGORIES.map((id) => [id, items.filter((item) => item.category === id).length])) as Record<Category, number>, [items]);
  const locations = useMemo(() => {
    const grouped = new Map<string, InventoryItem[]>();
    items.forEach((item) => grouped.set(item.location, [...(grouped.get(item.location) ?? []), item]));
    return Array.from(grouped.entries()).sort((a, b) => b[1].length - a[1].length);
  }, [items]);
  const visibleItems = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return items.filter((item) => {
      const matchesCategory = category === "all" || item.category === category;
      const matchesText = !needle || `${item.name} ${item.location} ${item.details ?? ""}`.toLowerCase().includes(needle);
      return matchesCategory && matchesText;
    });
  }, [items, query, category]);

  function navigate(next: View, nextCategory: Category | "all" = "all") {
    setView(next);
    setCategory(nextCategory);
    setQuery("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function addItem(input: NewInventoryItem) {
    setNotice(null);
    if (dataMode === "demo") {
      const next: InventoryItem = { ...input, id: crypto.randomUUID(), created_at: new Date().toISOString() };
      const updated = [next, ...items];
      setItems(updated);
      window.localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(updated));
      setNotice({ tone: "success", text: "Item added to this browser's demo inventory." });
      setShowAdd(false);
      return;
    }
    if (!supabase || !session) return;
    const { data, error } = await supabase
      .from("items")
      .insert({ ...input, user_id: session.user.id })
      .select("id,user_id,name,category,location,details,quantity,accent,created_at")
      .single();
    if (error) setNotice({ tone: "error", text: error.message });
    else {
      setItems([(data as InventoryItem), ...items]);
      setNotice({ tone: "success", text: "Item saved to your inventory." });
      setShowAdd(false);
    }
  }

  async function deleteItem(item: InventoryItem) {
    if (!window.confirm(`Remove “${item.name}” from the inventory?`)) return;
    if (dataMode === "demo") {
      const updated = items.filter((candidate) => candidate.id !== item.id);
      setItems(updated);
      window.localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(updated));
      return;
    }
    if (!supabase) return;
    const { error } = await supabase.from("items").delete().eq("id", item.id);
    if (error) setNotice({ tone: "error", text: error.message });
    else setItems(items.filter((candidate) => candidate.id !== item.id));
  }

  function resetDemo() {
    window.localStorage.removeItem(DEMO_STORAGE_KEY);
    setItems(demoItems);
    setNotice({ tone: "success", text: "Synthetic demo inventory restored." });
  }

  if (!authReady) return <div className="boot-screen"><HomeMark /><span>Opening your home index…</span></div>;
  if (dataMode === "supabase" && !supabase) return <ConfigurationError />;
  if (dataMode === "supabase" && !session) return <LoginScreen />;

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <button className="brand" onClick={() => navigate("home")} aria-label="HomeOS dashboard">
          <HomeMark />
          <span>HomeOS</span>
        </button>
        <nav aria-label="Primary navigation">
          <NavButton active={view === "home"} label="Overview" glyph="⌂" onClick={() => navigate("home")} />
          <NavButton active={view === "catalog"} label="Inventory" glyph="▦" onClick={() => navigate("catalog")} />
          <NavButton active={view === "locations"} label="Locations" glyph="⌖" onClick={() => navigate("locations")} />
          <NavButton active={view === "setup"} label="System" glyph="◎" onClick={() => navigate("setup")} />
        </nav>
        <div className="sidebar-foot">
          <span className={`mode-dot ${dataMode}`} />
          <div><b>{dataMode === "demo" ? "Demo mode" : "Private database"}</b><small>{dataMode === "demo" ? "Synthetic data only" : session?.user.email}</small></div>
        </div>
      </aside>

      <main className="main-shell">
        <header className="topbar">
          <button className="mobile-brand" onClick={() => navigate("home")}><HomeMark /><span>HomeOS</span></button>
          <div className="global-search">
            <SearchIcon />
            <input aria-label="Search inventory" value={query} onFocus={() => view === "home" && setView("catalog")} onChange={(event) => setQuery(event.target.value)} placeholder="Find any object or location" />
            <kbd>⌘ K</kbd>
          </div>
          <button className="add-button" onClick={() => setShowAdd(true)}><PlusIcon /><span>Add item</span></button>
        </header>

        {notice && <div className={`notice ${notice.tone}`} role="status"><span>{notice.text}</span><button onClick={() => setNotice(null)} aria-label="Dismiss">×</button></div>}
        {loading ? <div className="loading-line" /> : null}

        {view === "home" && <Dashboard items={items} counts={counts} locations={locations} onCategory={(id) => navigate("catalog", id)} onInventory={() => navigate("catalog")} onAdd={() => setShowAdd(true)} />}
        {view === "catalog" && <Catalog items={visibleItems} category={category} query={query} onCategory={setCategory} onQuery={setQuery} onDelete={deleteItem} onAdd={() => setShowAdd(true)} />}
        {view === "locations" && <Locations locations={locations} />}
        {view === "setup" && <SystemPanel email={session?.user.email} onReset={resetDemo} onSignOut={() => supabase?.auth.signOut()} />}
      </main>

      <nav className="mobile-nav" aria-label="Mobile navigation">
        <NavButton active={view === "home"} label="Home" glyph="⌂" onClick={() => navigate("home")} />
        <NavButton active={view === "catalog"} label="Inventory" glyph="▦" onClick={() => navigate("catalog")} />
        <NavButton active={view === "locations"} label="Places" glyph="⌖" onClick={() => navigate("locations")} />
        <NavButton active={view === "setup"} label="System" glyph="◎" onClick={() => navigate("setup")} />
      </nav>

      {showAdd && <AddItemDialog onClose={() => setShowAdd(false)} onSave={addItem} />}
    </div>
  );
}

function NavButton({ active, label, glyph, onClick }: { active: boolean; label: string; glyph: string; onClick: () => void }) {
  return <button className={active ? "nav-button active" : "nav-button"} onClick={onClick}><span>{glyph}</span><b>{label}</b></button>;
}

function Dashboard({ items, counts, locations, onCategory, onInventory, onAdd }: { items: InventoryItem[]; counts: Record<Category, number>; locations: [string, InventoryItem[]][]; onCategory: (id: Category) => void; onInventory: () => void; onAdd: () => void }) {
  const recent = [...items].sort((a, b) => b.created_at.localeCompare(a.created_at)).slice(0, 5);
  return (
    <div className="content dashboard">
      <div className="page-intro">
        <div><p className="eyebrow">Personal spatial index</p><h1>Everything you own,<br /><em>exactly where it lives.</em></h1></div>
        <p className="intro-copy">A quiet, searchable map of your home. Find an object in seconds, keep every category together, and run it on infrastructure you control.</p>
      </div>

      <section className="overview-grid">
        <div className="floor-card">
          <div className="section-title"><div><span className="kicker">Live map</span><h2>Your most-used places</h2></div><span className="item-total">{items.length}<small>items indexed</small></span></div>
          <div className="floorplan" aria-label="Stylized location overview">
            {locations.slice(0, 6).map(([location, locationItems], index) => {
              const [room, zone] = location.split(" · ");
              return <div className={`room room-${index + 1}`} key={location}><span>{String(index + 1).padStart(2, "0")}</span><b>{room}</b><small>{zone ?? "General"}</small><i>{locationItems.length}</i></div>;
            })}
            {locations.length === 0 && <button className="empty-map" onClick={onAdd}>Add the first object to map your home</button>}
          </div>
        </div>

        <div className="pulse-card">
          <span className="kicker">Inventory pulse</span>
          <div className="pulse-number">{items.length}</div>
          <p>objects across <b>{locations.length}</b> precise locations</p>
          <div className="category-rings" aria-hidden="true">
            {categoryMeta.map((meta, index) => <span key={meta.id} style={{ width: `${94 - index * 10}%`, borderColor: meta.color }} />)}
          </div>
          <div className="pulse-foot"><span><i />Indexed</span><b>100%</b></div>
        </div>
      </section>

      <section className="category-section">
        <div className="section-heading"><div><span className="kicker">Six collections</span><h2>Move through your home by category</h2></div></div>
        <div className="category-grid">
          {categoryMeta.map((meta) => (
            <button className="category-card" key={meta.id} onClick={() => onCategory(meta.id)} style={{ "--cat-color": meta.color, "--cat-surface": meta.surface } as CSSProperties}>
              <span className="category-glyph">{meta.glyph}</span><span><b>{meta.label}</b><small>{counts[meta.id]} {counts[meta.id] === 1 ? meta.singular : `${meta.singular}s`}</small></span><i>↗</i>
            </button>
          ))}
        </div>
      </section>

      <section className="recent-section">
        <div className="section-heading"><div><span className="kicker">Recently indexed</span><h2>The last things you put away</h2></div><button onClick={onInventory}>View inventory</button></div>
        <div className="recent-list">
          {recent.map((item) => <ItemRow key={item.id} item={item} />)}
        </div>
      </section>
    </div>
  );
}

function Catalog({ items, category, query, onCategory, onQuery, onDelete, onAdd }: { items: InventoryItem[]; category: Category | "all"; query: string; onCategory: (value: Category | "all") => void; onQuery: (value: string) => void; onDelete: (item: InventoryItem) => void; onAdd: () => void }) {
  return (
    <div className="content catalog-page">
      <div className="compact-intro"><div><p className="eyebrow">Inventory</p><h1>Every object has an address.</h1></div><p>Search across names, notes, and precise storage locations.</p></div>
      <div className="catalog-tools">
        <div className="catalog-search"><SearchIcon /><input value={query} onChange={(event) => onQuery(event.target.value)} placeholder="Search by object, room, shelf…" /></div>
        <div className="filter-row">
          <button className={category === "all" ? "selected" : ""} onClick={() => onCategory("all")}>All</button>
          {categoryMeta.map((meta) => <button key={meta.id} className={category === meta.id ? "selected" : ""} onClick={() => onCategory(meta.id)}>{meta.label}</button>)}
        </div>
      </div>
      <div className="catalog-meta"><span>{items.length} results</span><span>Location-aware index</span></div>
      {items.length ? <div className="inventory-grid">{items.map((item) => <InventoryCard key={item.id} item={item} onDelete={() => onDelete(item)} />)}</div> : <div className="empty-state"><span>⌕</span><h2>No objects match this view.</h2><p>Change the filters or add a new item with a precise location.</p><button onClick={onAdd}>Add item</button></div>}
    </div>
  );
}

function Locations({ locations }: { locations: [string, InventoryItem[]][] }) {
  return (
    <div className="content locations-page">
      <div className="compact-intro"><div><p className="eyebrow">Locations</p><h1>Your home, translated into coordinates.</h1></div><p>Each address stays readable: room → furniture → shelf or container.</p></div>
      <div className="location-list">
        {locations.map(([location, items], index) => (
          <article key={location} className="location-row">
            <div className="location-index">{String(index + 1).padStart(2, "0")}</div>
            <div className="location-address"><b>{location.split(" · ")[0]}</b><span>{location.split(" · ").slice(1).join(" · ") || "General area"}</span></div>
            <div className="location-items">{items.slice(0, 4).map((item) => <span key={item.id}>{item.name}</span>)}{items.length > 4 && <span>+{items.length - 4}</span>}</div>
            <strong>{items.length}</strong>
          </article>
        ))}
      </div>
    </div>
  );
}

function SystemPanel({ email, onReset, onSignOut }: { email?: string; onReset: () => void; onSignOut: () => void }) {
  return (
    <div className="content system-page">
      <div className="compact-intro"><div><p className="eyebrow">System</p><h1>Private by construction.</h1></div><p>HomeOS can run as a browser-only demo or against a Supabase project you own.</p></div>
      <div className="system-grid">
        <article><span className={`mode-dot ${dataMode}`} /><div><small>Current data mode</small><h2>{dataMode === "demo" ? "Local synthetic demo" : "User-owned Supabase"}</h2><p>{dataMode === "demo" ? "Changes stay in this browser. No account or remote database is used." : `Authenticated as ${email ?? "a private user"}. Row-level security isolates every record.`}</p></div></article>
        <article><span className="system-icon">RLS</span><div><small>Database policy</small><h2>Owner-only rows</h2><p>The included SQL migration enforces `auth.uid() = user_id` for reads and writes.</p></div></article>
        <article><span className="system-icon">ENV</span><div><small>Deployment</small><h2>Three environment values</h2><p>Switch the data mode and provide your Supabase URL and anonymous public key.</p></div></article>
      </div>
      <div className="system-actions">{dataMode === "demo" ? <button onClick={onReset}>Restore synthetic demo</button> : <button onClick={onSignOut}>Sign out</button>}</div>
    </div>
  );
}

function ItemRow({ item }: { item: InventoryItem }) {
  const meta = categoryMeta.find((entry) => entry.id === item.category)!;
  return <div className="item-row"><span className="item-swatch" style={{ background: item.accent ?? meta.color }}>{meta.glyph}</span><div><b>{item.name}</b><small>{item.location}</small></div><span className="item-category">{meta.label}</span><strong>{item.quantity > 1 ? `×${item.quantity}` : "Stored"}</strong></div>;
}

function InventoryCard({ item, onDelete }: { item: InventoryItem; onDelete: () => void }) {
  const meta = categoryMeta.find((entry) => entry.id === item.category)!;
  return <article className="inventory-card"><div className="object-visual" style={{ "--object": item.accent ?? meta.color, "--surface": meta.surface } as CSSProperties}><span>{meta.glyph}</span><i /><i /></div><div className="object-copy"><div><span>{meta.label}</span><button onClick={onDelete} aria-label={`Delete ${item.name}`}>×</button></div><h2>{item.name}</h2><p>{item.details || "No additional notes"}</p><footer><span>⌖</span>{item.location}<b>{item.quantity > 1 ? `×${item.quantity}` : ""}</b></footer></div></article>;
}

function AddItemDialog({ onClose, onSave }: { onClose: () => void; onSave: (item: NewInventoryItem) => void }) {
  const [name, setName] = useState("");
  const [category, setCategory] = useState<Category>("other");
  const [location, setLocation] = useState("");
  const [details, setDetails] = useState("");
  const [quantity, setQuantity] = useState(1);

  function submit(event: FormEvent) {
    event.preventDefault();
    onSave({ name: name.trim(), category, location: location.trim(), details: details.trim() || null, quantity, accent: categoryMeta.find((entry) => entry.id === category)?.color });
  }

  return (
    <div className="dialog-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <div className="dialog" role="dialog" aria-modal="true" aria-labelledby="add-item-title">
        <div className="dialog-head"><div><span className="kicker">New coordinate</span><h2 id="add-item-title">Add an item</h2></div><button onClick={onClose} aria-label="Close">×</button></div>
        <form onSubmit={submit}>
          <label>Object name<input required autoFocus value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. Travel adapter" /></label>
          <label>Collection<select value={category} onChange={(event) => setCategory(event.target.value as Category)}>{categoryMeta.map((meta) => <option key={meta.id} value={meta.id}>{meta.label}</option>)}</select></label>
          <label className="wide">Precise location<input required value={location} onChange={(event) => setLocation(event.target.value)} placeholder="Room · Furniture · Shelf or container" /><small>Use the same separator to keep locations grouped.</small></label>
          <label className="wide">Notes<input value={details} onChange={(event) => setDetails(event.target.value)} placeholder="Size, condition, expiry, or other useful context" /></label>
          <label>Quantity<input type="number" min="1" max="9999" value={quantity} onChange={(event) => setQuantity(Number(event.target.value))} /></label>
          <div className="dialog-actions"><button type="button" onClick={onClose}>Cancel</button><button type="submit">Save item</button></div>
        </form>
      </div>
    </div>
  );
}

function LoginScreen() {
  const supabase = getSupabase();
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState("");
  async function submit(event: FormEvent) {
    event.preventDefault();
    const { error } = await supabase!.auth.signInWithOtp({ email, options: { emailRedirectTo: window.location.origin } });
    setStatus(error ? error.message : "Check your inbox for the secure sign-in link.");
  }
  return <div className="auth-screen"><div className="auth-card"><div className="auth-brand"><HomeMark /><span>HomeOS</span></div><p className="eyebrow">Private inventory</p><h1>Open your home index.</h1><p>Sign in with a one-time link. HomeOS never stores a password.</p><form onSubmit={submit}><label>Email address<input type="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" /></label><button>Send secure link</button></form>{status && <div className="auth-status">{status}</div>}</div></div>;
}

function ConfigurationError() {
  return <div className="auth-screen"><div className="auth-card"><div className="auth-brand"><HomeMark /><span>HomeOS</span></div><p className="eyebrow">Configuration needed</p><h1>Supabase is not connected.</h1><p>Add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`, or switch `NEXT_PUBLIC_DATA_MODE` back to `demo`.</p></div></div>;
}
