import React, { useState, useEffect, useMemo, useCallback, useRef } from "react";
import { storage } from "./storage.js";
import {
  Coffee, Wheat, Leaf, TrendingUp, TrendingDown, Plus, X, MapPin, Clock, Minus,
  Search, ArrowUpDown, Smartphone, ShieldCheck, Loader2, ChevronLeft,
  CheckCircle2, XCircle, AlertTriangle, Building2, Fish, Flame, Droplet,
  Box, Shirt, Footprints, Sprout, ShoppingBasket, Phone,
} from "lucide-react";
import { LineChart, Line, ResponsiveContainer, XAxis, YAxis, Tooltip } from "recharts";

// ---- Catalogue de produits -------------------------------------------
// Deux catégories : produits agricoles (vivres, cultures de rente, pêche)
// et "divers" (mobilier fabriqué localement, habillement).
const PRODUCTS = [
  // Agricole — prix au kg sauf mention contraire
  { id: "cacao", label: "Cacao", category: "agricole", icon: Leaf, color: "#8B5A2B", unit: "kg", range: [2600, 5400] },
  { id: "cafe", label: "Café", category: "agricole", icon: Coffee, color: "#C98A4B", unit: "kg", range: [1100, 1900] },
  { id: "mais", label: "Maïs", category: "agricole", icon: Wheat, color: "#F2C14E", unit: "kg", range: [180, 350] },
  { id: "manioc", label: "Manioc", category: "agricole", icon: Leaf, color: "#D9C9A3", unit: "kg", range: [90, 180] },
  { id: "plantain", label: "Plantain", category: "agricole", icon: Leaf, color: "#9CB33D", unit: "kg", range: [140, 300] },
  { id: "arachide", label: "Arachide", category: "agricole", icon: Leaf, color: "#C9A66B", unit: "kg", range: [650, 1000] },
  { id: "tomate", label: "Tomate", category: "agricole", icon: Leaf, color: "#D2652B", unit: "kg", range: [250, 650] },
  { id: "riz", label: "Riz local", category: "agricole", icon: Wheat, color: "#E4D9B4", unit: "kg", range: [480, 700] },
  { id: "haricots", label: "Haricots", category: "agricole", icon: Sprout, color: "#7A3B3B", unit: "kg", range: [500, 900] },
  { id: "soja", label: "Soja", category: "agricole", icon: Sprout, color: "#A9C46C", unit: "kg", range: [400, 700] },
  { id: "piment", label: "Piment", category: "agricole", icon: Flame, color: "#C1440E", unit: "kg", range: [800, 1500] },
  { id: "ananas", label: "Ananas", category: "agricole", icon: ShoppingBasket, color: "#E0A72E", unit: "unité", range: [300, 1000] },
  { id: "poisson", label: "Poisson", category: "agricole", icon: Fish, color: "#5E8AA6", unit: "kg", range: [1500, 3500] },
  { id: "huile_palme", label: "Huile de palme", category: "agricole", icon: Droplet, color: "#D9781F", unit: "litre", range: [900, 1400] },
  { id: "pomme_terre", label: "Pommes de terre", category: "agricole", icon: Sprout, color: "#C7A97A", unit: "kg", range: [400, 700] },
  { id: "patate", label: "Patate douce", category: "agricole", icon: Sprout, color: "#B85C38", unit: "kg", range: [200, 400] },
  { id: "macabo", label: "Macabo", category: "agricole", icon: Sprout, color: "#8C7355", unit: "kg", range: [200, 400] },
  { id: "taro", label: "Taro", category: "agricole", icon: Sprout, color: "#7C9473", unit: "kg", range: [200, 400] },

  // Divers — mobilier fabriqué localement et habillement, prix à l'unité
  { id: "salle_a_manger", label: "Salle à manger (fab. locale)", category: "divers", icon: Box, color: "#8B5A2B", unit: "unité", range: [80000, 250000] },
  { id: "canape", label: "Canapé (fab. locale)", category: "divers", icon: Box, color: "#6B3F2A", unit: "unité", range: [45000, 150000] },
  { id: "chaise", label: "Chaise (fab. locale)", category: "divers", icon: Box, color: "#A9744F", unit: "unité", range: [5000, 15000] },
  { id: "chaussure", label: "Chaussure", category: "divers", icon: Footprints, color: "#4A3B32", unit: "unité", range: [5000, 25000] },
  { id: "tshirt", label: "T-shirt", category: "divers", icon: Shirt, color: "#4C7EA8", unit: "unité", range: [1500, 6000] },
  { id: "pantalon", label: "Pantalon", category: "divers", icon: Shirt, color: "#3A5A78", unit: "unité", range: [3000, 10000] },
  { id: "robe", label: "Robe", category: "divers", icon: Shirt, color: "#C1477E", unit: "unité", range: [4000, 15000] },
  { id: "jupe", label: "Jupe", category: "divers", icon: Shirt, color: "#8A5AA6", unit: "unité", range: [3000, 10000] },
];

const CATEGORIES = [
  { id: "agricole", label: "Agricole" },
  { id: "divers", label: "Divers" },
];

const UNIT_LABEL = { kg: "FCFA/kg", litre: "FCFA/litre", "unité": "FCFA/unité" };

// Les 10 régions du Cameroun
const REGIONS = [
  "Adamaoua", "Centre", "Est", "Extrême-Nord", "Littoral",
  "Nord", "Nord-Ouest", "Ouest", "Sud", "Sud-Ouest",
];

// Utilisé uniquement pour générer des données de démonstration réalistes —
// la personne qui publie un prix saisit désormais librement sa ville et son lieu.
const SEED_VILLE_MARKETS = {
  "Douala": { region: "Littoral", markets: ["Marché Sandaga", "Marché Congo", "Marché de Ndokoti", "Marché New Bell"] },
  "Yaoundé": { region: "Centre", markets: ["Marché Mokolo", "Marché Mfoundi", "Marché Nkoabang", "Marché Etoudi"] },
  "Bafoussam": { region: "Ouest", markets: ["Marché A", "Marché Central", "Marché des Légumes"] },
  "Bamenda": { region: "Nord-Ouest", markets: ["Bamenda Main Market", "Nkwen Market", "Food Market"] },
  "Garoua": { region: "Nord", markets: ["Marché Central Garoua", "Marché Foulbéré"] },
  "Maroua": { region: "Extrême-Nord", markets: ["Marché Central Maroua", "Marché Domayo"] },
  "Buea": { region: "Sud-Ouest", markets: ["Buea Main Market", "Molyko Market"] },
  "Ngaoundéré": { region: "Adamaoua", markets: ["Marché Central Ngaoundéré", "Marché Dang"] },
};
const SEED_VILLES = Object.keys(SEED_VILLE_MARKETS);

const REPORT_FEE = 1000;
const STORAGE_KEY = "marche237:reports:v2";

const PAYMENT_METHODS = [
  { id: "orange", label: "Orange Money", color: "#FF7900" },
  { id: "mtn", label: "MTN MoMo", color: "#FFCB05" },
];

const FAIL_REASONS = ["Solde insuffisant", "Transaction annulée sur le téléphone", "Code PIN incorrect"];

function uid() {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * ---- Couche paiement (simulation) --------------------------------------
 * Imite la mécanique réelle d'un paiement Mobile Money : flux asynchrone
 * en deux temps (initiation, puis attente/vérification du statut), comme
 * l'API MTN MoMo Collection ou Orange Money Web Payment. En production,
 * seules ces deux fonctions changent — elles appelleraient VOTRE backend,
 * qui lui-même appelle Orange/MTN avec vos identifiants marchand.
 * -------------------------------------------------------------------------
 */
async function initiatePayment({ method, phone, amount }) {
  await delay(700 + Math.random() * 600);
  return { transactionId: "TX-" + uid().slice(0, 8).toUpperCase(), status: "PENDING" };
}

async function checkPaymentStatus(transactionId, attempt) {
  await delay(1700 + Math.random() * 500);
  const decideAt = checkPaymentStatus._decideAt.get(transactionId);
  if (attempt < decideAt) return "PENDING";
  const r = Math.random();
  if (r < 0.8) return "SUCCESSFUL";
  if (r < 0.93) return "FAILED";
  return "EXPIRED";
}
checkPaymentStatus._decideAt = new Map();

function seedReports() {
  const out = [];
  const now = Date.now();
  PRODUCTS.forEach((product) => {
    const [lo, hi] = product.range;
    const villes = [...SEED_VILLES].sort(() => Math.random() - 0.5).slice(0, 5);
    villes.forEach((ville, vi) => {
      const { region, markets } = SEED_VILLE_MARKETS[ville];
      const count = 2 + Math.floor(Math.random() * 2);
      for (let i = 0; i < count; i++) {
        const daysAgo = Math.floor(Math.random() * 12);
        const bias = 0.85 + vi * 0.08 + Math.random() * 0.15;
        const price = Math.round((lo + (hi - lo) * bias * Math.random() + lo * 0.3) / 5) * 5;
        out.push({
          id: uid(),
          crop: product.id,
          region,
          ville,
          lieu: markets[Math.floor(Math.random() * markets.length)],
          prix: Math.max(lo, Math.min(hi + Math.round(hi * 0.15), price)),
          auteur: "Communauté",
          telephone: "6" + Math.floor(10000000 + Math.random() * 89999999),
          societe: "",
          date: now - daysAgo * 86400000 - Math.floor(Math.random() * 43200000),
        });
      }
    });
  });
  return out.sort((a, b) => b.date - a.date);
}

function timeAgo(ts) {
  const diff = Math.max(0, Date.now() - ts);
  const h = Math.floor(diff / 3600000);
  if (h < 1) return "à l'instant";
  if (h < 24) return `il y a ${h} h`;
  const d = Math.floor(h / 24);
  return `il y a ${d} j`;
}

function fmt(n) {
  return Math.round(n).toLocaleString("fr-FR");
}

const emptyForm = { region: REGIONS[0], ville: "", lieu: "", prix: "", auteur: "", telephone: "", societe: "" };
const emptyPayment = { method: null, phone: "" };

export default function MarcheApp() {
  const [reports, setReports] = useState(null);
  const [category, setCategory] = useState("agricole");
  const [selectedCrop, setSelectedCrop] = useState("cacao");
  const [showForm, setShowForm] = useState(false);
  const [modalStep, setModalStep] = useState("payment"); // 'payment' | 'details'
  const [payment, setPayment] = useState(emptyPayment);

  // payState machine: idle | initiating | pending | success | failed | expired
  const [payState, setPayState] = useState("idle");
  const [transactionId, setTransactionId] = useState(null);
  const [pollTick, setPollTick] = useState(0);
  const [failReason, setFailReason] = useState("");
  const abortRef = useRef(false);

  const [paidRef, setPaidRef] = useState(null);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [storageOk, setStorageOk] = useState(true);
  const [locFilter, setLocFilter] = useState("all");
  const [sortMode, setSortMode] = useState("buy");

  useEffect(() => {
    (async () => {
      try {
        const res = await storage.get(STORAGE_KEY);
        const data = res ? JSON.parse(res.value) : null;
        if (data && Array.isArray(data)) {
          setReports(data);
        } else {
          setReports([]);
          await storage.set(STORAGE_KEY, JSON.stringify([]));
        }
      } catch (e) {
        setStorageOk(false);
        setReports([]);
      }
    })();
  }, []);

  const persist = useCallback(async (next) => {
    setReports(next);
    if (!storageOk) return;
    try {
      await storage.set(STORAGE_KEY, JSON.stringify(next));
    } catch (e) {
      setStorageOk(false);
    }
  }, [storageOk]);

  const categoryProducts = useMemo(() => PRODUCTS.filter((p) => p.category === category), [category]);

  const changeCategory = (cat) => {
    setCategory(cat);
    const first = PRODUCTS.find((p) => p.category === cat);
    if (first) setSelectedCrop(first.id);
    setLocFilter("all");
  };

  const crop = PRODUCTS.find((c) => c.id === selectedCrop) || PRODUCTS[0];
  const unitLabel = UNIT_LABEL[crop.unit] || "FCFA";

  const cropReports = useMemo(() => {
    if (!reports) return [];
    return reports.filter((r) => r.crop === selectedCrop).sort((a, b) => b.date - a.date);
  }, [reports, selectedCrop]);

  // Les villes affichées dans le filtre sont désormais celles réellement
  // saisies par les contributeurs (la ville n'est plus une liste fermée).
  const knownVilles = useMemo(() => {
    return Array.from(new Set(cropReports.map((r) => r.ville).filter(Boolean))).sort((a, b) => a.localeCompare(b, "fr"));
  }, [cropReports]);

  const stats = useMemo(() => {
    if (!cropReports.length) return null;
    const now = Date.now();
    const last7 = cropReports.filter((r) => now - r.date < 7 * 86400000);
    const prev7 = cropReports.filter((r) => now - r.date >= 7 * 86400000 && now - r.date < 14 * 86400000);
    const avg = (arr) => (arr.length ? arr.reduce((s, r) => s + r.prix, 0) / arr.length : null);
    const avgNow = avg(last7) ?? avg(cropReports);
    const avgPrev = avg(prev7);
    const change = avgPrev ? ((avgNow - avgPrev) / avgPrev) * 100 : 0;

    const villeAvgs = {};
    cropReports.forEach((r) => {
      if (!villeAvgs[r.ville]) villeAvgs[r.ville] = [];
      villeAvgs[r.ville].push(r.prix);
    });
    const villeCount = Object.keys(villeAvgs).length;

    const byDay = {};
    cropReports.forEach((r) => {
      const d = new Date(r.date);
      const key = `${d.getDate()}/${d.getMonth() + 1}`;
      if (!byDay[key]) byDay[key] = { sum: 0, n: 0, t: r.date };
      byDay[key].sum += r.prix;
      byDay[key].n += 1;
    });
    const chartData = Object.entries(byDay)
      .map(([day, v]) => ({ day, price: Math.round(v.sum / v.n), t: v.t }))
      .sort((a, b) => a.t - b.t)
      .slice(-10);

    const sortedByPrice = [...cropReports].sort((a, b) => a.prix - b.prix);
    const cheapest = sortedByPrice[0];
    const priciest = sortedByPrice[sortedByPrice.length - 1];

    return { avgNow, change, chartData, villeCount, cheapest, priciest };
  }, [cropReports]);

  const locatorList = useMemo(() => {
    let list = locFilter === "all" ? cropReports : cropReports.filter((r) => r.ville === locFilter);
    list = [...list].sort((a, b) => (sortMode === "buy" ? a.prix - b.prix : b.prix - a.prix));
    return list.slice(0, 20);
  }, [cropReports, locFilter, sortMode]);

  const resetModal = () => {
    abortRef.current = true;
    setShowForm(false);
    setModalStep("payment");
    setPayment(emptyPayment);
    setPayState("idle");
    setTransactionId(null);
    setPollTick(0);
    setFailReason("");
    setPaidRef(null);
    setForm(emptyForm);
  };

  const phoneValid = /^6\d{8}$/.test(payment.phone.replace(/\s+/g, ""));

  const runPayment = async () => {
    if (!payment.method || !phoneValid || payState === "initiating" || payState === "pending") return;
    abortRef.current = false;
    setFailReason("");
    setPayState("initiating");
    try {
      const { transactionId: txId } = await initiatePayment({
        method: payment.method,
        phone: payment.phone,
        amount: REPORT_FEE,
      });
      if (abortRef.current) return;
      checkPaymentStatus._decideAt.set(txId, 2 + Math.floor(Math.random() * 4));
      setTransactionId(txId);
      setPollTick(0);
      setPayState("pending");

      let attempt = 0;
      let outcome = "PENDING";
      while (outcome === "PENDING") {
        if (abortRef.current) return;
        attempt += 1;
        outcome = await checkPaymentStatus(txId, attempt);
        if (abortRef.current) return;
        setPollTick(attempt);
      }

      if (outcome === "SUCCESSFUL") {
        setPayState("success");
        setPaidRef(txId);
        setForm((f) => ({ ...f, telephone: f.telephone || payment.phone }));
        setTimeout(() => {
          if (!abortRef.current) setModalStep("details");
        }, 900);
      } else if (outcome === "FAILED") {
        setFailReason(FAIL_REASONS[Math.floor(Math.random() * FAIL_REASONS.length)]);
        setPayState("failed");
      } else {
        setPayState("expired");
      }
    } catch (e) {
      setFailReason("Erreur réseau, réessayez.");
      setPayState("failed");
    }
  };

  const cancelPending = () => {
    abortRef.current = true;
    setPayState("idle");
    setTransactionId(null);
    setPollTick(0);
  };

  const telephoneValid = /^6\d{8}$/.test(form.telephone.replace(/\s+/g, ""));
  const canSubmit = !!form.prix && parseFloat(form.prix) > 0 && form.ville.trim().length > 0 && telephoneValid;

  const submitReport = async () => {
    if (!canSubmit || !paidRef) return;
    setSaving(true);
    const entry = {
      id: uid(),
      crop: selectedCrop,
      region: form.region,
      ville: form.ville.trim(),
      lieu: form.lieu.trim() || `Marché de ${form.ville.trim()}`,
      prix: parseFloat(form.prix),
      auteur: form.auteur.trim() || "Anonyme",
      telephone: form.telephone.replace(/\s+/g, ""),
      societe: form.societe.trim(),
      date: Date.now(),
      paidRef,
      paidVia: payment.method,
    };
    const next = [entry, ...(reports || [])];
    await persist(next);
    setSaving(false);
    resetModal();
    setToast("Prix publié — paiement confirmé, merci !");
    setTimeout(() => setToast(""), 3000);
  };

  const Icon = crop.icon;
  const methodMeta = PAYMENT_METHODS.find((m) => m.id === payment.method);

  return (
    <div
      className="min-h-screen w-full"
      style={{
        background: "#1F2B1E",
        fontFamily: "'IBM Plex Sans', sans-serif",
        color: "#F4F1E8",
      }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Archivo+Black&family=IBM+Plex+Sans:wght@400;500;600&family=IBM+Plex+Mono:wght@400;600&display=swap');
        .chalk { font-family: 'Archivo Black', sans-serif; letter-spacing: 0.02em; }
        .mono { font-family: 'IBM Plex Mono', monospace; }
        .texture {
          background-image: radial-gradient(circle at 20% 30%, rgba(244,241,232,0.035) 0, transparent 40%),
            radial-gradient(circle at 80% 70%, rgba(244,241,232,0.03) 0, transparent 45%);
        }
        .chip-scroll::-webkit-scrollbar { display: none; }
        .spin { animation: spin 1s linear infinite; }
        .pulse-dot { animation: pulse 1.4s ease-in-out infinite; }
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @keyframes pulse { 0%, 100% { opacity: 0.35; } 50% { opacity: 1; } }
        @media (prefers-reduced-motion: reduce) {
          * { transition: none !important; animation: none !important; }
        }
      `}</style>

      <div className="max-w-md mx-auto pb-28">
        {/* Header */}
        <div className="texture px-5 pt-6 pb-5" style={{ borderBottom: "2px dashed rgba(244,241,232,0.15)" }}>
          <div className="flex items-center justify-between mono text-xs" style={{ color: "#C9C2AE" }}>
            <span>MARCHÉ · 237</span>
            <span>{new Date().toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "short" })}</span>
          </div>
          <h1 className="chalk text-2xl mt-2" style={{ color: "#F2C14E" }}>
            Prix du marché
          </h1>
          <p className="text-sm mt-1" style={{ color: "#C9C2AE" }}>
            Produits agricoles et articles divers — comparez les prix et trouvez le point de vente exact.
          </p>
        </div>

        {/* Category toggle */}
        <div className="px-5 pt-4 flex gap-2">
          {CATEGORIES.map((c) => {
            const active = c.id === category;
            return (
              <button
                key={c.id}
                onClick={() => changeCategory(c.id)}
                className="flex-1 py-2 rounded-lg text-sm chalk"
                style={{
                  background: active ? "#F2C14E" : "rgba(244,241,232,0.06)",
                  color: active ? "#1F2B1E" : "#C9C2AE",
                  border: active ? "1px solid #F2C14E" : "1px solid rgba(244,241,232,0.1)",
                }}
              >
                {c.label.toUpperCase()}
              </button>
            );
          })}
        </div>

        {/* Product chips */}
        <div className="chip-scroll flex gap-2 px-5 py-4 overflow-x-auto">
          {categoryProducts.map((c) => {
            const CIcon = c.icon;
            const active = c.id === selectedCrop;
            return (
              <button
                key={c.id}
                onClick={() => setSelectedCrop(c.id)}
                className="flex flex-col items-center justify-center gap-1 shrink-0 rounded-xl px-3.5 py-2.5 focus:outline-none focus-visible:ring-2"
                style={{
                  background: active ? "rgba(242,193,78,0.14)" : "rgba(244,241,232,0.04)",
                  border: active ? "1px solid #F2C14E" : "1px solid rgba(244,241,232,0.1)",
                  outlineColor: "#F2C14E",
                  width: 84,
                }}
              >
                <span
                  className="w-8 h-8 rounded-full flex items-center justify-center"
                  style={{ background: c.color + "33", border: `1px solid ${c.color}` }}
                >
                  <CIcon size={16} color={c.color} />
                </span>
                <span className="text-[10.5px] text-center leading-tight" style={{ color: active ? "#F2C14E" : "#C9C2AE" }}>
                  {c.label}
                </span>
              </button>
            );
          })}
        </div>

        {reports === null ? (
          <div className="px-5 py-10 text-center text-sm" style={{ color: "#C9C2AE" }}>
            Chargement du tableau des prix…
          </div>
        ) : (
          <>
            {/* Price panel */}
            <div className="mx-5 rounded-2xl texture p-5" style={{ background: "#283824", border: "1px solid rgba(244,241,232,0.08)" }}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-9 h-9 rounded-full flex items-center justify-center" style={{ background: crop.color + "33", border: `1px solid ${crop.color}` }}>
                    <Icon size={18} color={crop.color} />
                  </span>
                  <span className="chalk text-base" style={{ color: "#F4F1E8" }}>{crop.label.toUpperCase()}</span>
                </div>
                {stats && (
                  <span
                    className="flex items-center gap-1 text-xs px-2 py-1 rounded-full mono"
                    style={{
                      color: stats.change > 0.5 ? "#7FA650" : stats.change < -0.5 ? "#D2652B" : "#C9C2AE",
                      background: "rgba(244,241,232,0.06)",
                    }}
                  >
                    {stats.change > 0.5 ? <TrendingUp size={12} /> : stats.change < -0.5 ? <TrendingDown size={12} /> : <Minus size={12} />}
                    {Math.abs(stats.change).toFixed(0)}%
                  </span>
                )}
              </div>

              {stats ? (
                <>
                  <div className="mono mt-3" style={{ fontSize: "2.1rem", lineHeight: 1, color: "#F2C14E" }}>
                    {fmt(stats.avgNow)} <span className="text-base" style={{ color: "#C9C2AE" }}>{unitLabel}</span>
                  </div>
                  <div className="text-xs mt-1" style={{ color: "#C9C2AE" }}>
                    Moyenne sur {stats.villeCount} ville{stats.villeCount > 1 ? "s" : ""} · {cropReports.length} prix signalés
                  </div>

                  {stats.chartData.length > 1 && (
                    <div className="mt-4 -mx-1" style={{ height: 90 }}>
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={stats.chartData}>
                          <XAxis dataKey="day" tick={{ fill: "#C9C2AE", fontSize: 10 }} axisLine={false} tickLine={false} />
                          <YAxis hide domain={["dataMin - 50", "dataMax + 50"]} />
                          <Tooltip
                            contentStyle={{ background: "#1F2B1E", border: "1px solid rgba(244,241,232,0.2)", borderRadius: 8, fontSize: 12 }}
                            labelStyle={{ color: "#C9C2AE" }}
                            formatter={(v) => [`${fmt(v)} ${unitLabel}`, "Prix moyen"]}
                          />
                          <Line type="monotone" dataKey="price" stroke="#F2C14E" strokeWidth={2} dot={{ r: 2, fill: "#F2C14E" }} />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  )}
                </>
              ) : (
                <div className="text-sm mt-4" style={{ color: "#C9C2AE" }}>
                  Pas encore de prix signalés pour {crop.label.toLowerCase()}. Soyez le premier.
                </div>
              )}
            </div>

            {/* Best sell / buy — with exact location */}
            {stats && stats.cheapest && stats.priciest && (
              <div className="grid grid-cols-2 gap-3 px-5 mt-4">
                <div className="rounded-xl p-3.5" style={{ background: "rgba(210,101,43,0.1)", border: "1px solid rgba(210,101,43,0.35)" }}>
                  <div className="text-[11px] mono" style={{ color: "#D2652B" }}>MEILLEUR POUR ACHETER</div>
                  <div className="flex items-center gap-1 mt-1.5">
                    <MapPin size={13} color="#D2652B" />
                    <span className="text-sm font-medium">{stats.cheapest.ville}</span>
                  </div>
                  <div className="text-xs mt-0.5" style={{ color: "#C9C2AE" }}>{stats.cheapest.lieu}{stats.cheapest.region ? ` · ${stats.cheapest.region}` : ""}</div>
                  <div className="mono text-lg mt-1" style={{ color: "#D2652B" }}>{fmt(stats.cheapest.prix)} F</div>
                </div>
                <div className="rounded-xl p-3.5" style={{ background: "rgba(127,166,80,0.1)", border: "1px solid rgba(127,166,80,0.35)" }}>
                  <div className="text-[11px] mono" style={{ color: "#7FA650" }}>MEILLEUR POUR VENDRE</div>
                  <div className="flex items-center gap-1 mt-1.5">
                    <MapPin size={13} color="#7FA650" />
                    <span className="text-sm font-medium">{stats.priciest.ville}</span>
                  </div>
                  <div className="text-xs mt-0.5" style={{ color: "#C9C2AE" }}>{stats.priciest.lieu}{stats.priciest.region ? ` · ${stats.priciest.region}` : ""}</div>
                  <div className="mono text-lg mt-1" style={{ color: "#7FA650" }}>{fmt(stats.priciest.prix)} F</div>
                </div>
              </div>
            )}

            {/* Locator */}
            <div className="px-5 mt-6">
              <div className="flex items-center justify-between mb-3">
                <span className="chalk text-sm" style={{ color: "#C9C2AE" }}>TROUVER UN POINT DE VENTE</span>
                <button
                  onClick={() => setSortMode(sortMode === "buy" ? "sell" : "buy")}
                  className="flex items-center gap-1 text-[11px] mono px-2 py-1 rounded-full"
                  style={{ background: "rgba(244,241,232,0.06)", color: "#F2C14E" }}
                >
                  <ArrowUpDown size={11} />
                  {sortMode === "buy" ? "Moins cher d'abord" : "Plus cher d'abord"}
                </button>
              </div>

              <div className="flex items-center gap-2 mb-3 rounded-lg px-3 py-2" style={{ background: "rgba(244,241,232,0.04)", border: "1px solid rgba(244,241,232,0.08)" }}>
                <Search size={14} color="#8B8B7A" />
                <select
                  value={locFilter}
                  onChange={(e) => setLocFilter(e.target.value)}
                  className="flex-1 bg-transparent text-sm focus:outline-none"
                  style={{ color: "#F4F1E8" }}
                >
                  <option value="all" style={{ color: "#1F2B1E" }}>Toutes les villes</option>
                  {knownVilles.map((v) => (
                    <option key={v} value={v} style={{ color: "#1F2B1E" }}>{v}</option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-2">
                {locatorList.map((r) => (
                  <div key={r.id} className="flex items-center justify-between rounded-lg px-3.5 py-2.5" style={{ background: "rgba(244,241,232,0.04)", border: "1px solid rgba(244,241,232,0.07)" }}>
                    <div className="flex items-start gap-2">
                      <MapPin size={14} color="#F2C14E" className="mt-0.5" />
                      <div>
                        <div className="text-sm font-medium">{r.lieu}</div>
                        <div className="text-[11px]" style={{ color: "#8B8B7A" }}>
                          {r.ville}{r.region ? ` · ${r.region}` : ""} · signalé par {r.auteur}{r.societe ? ` (${r.societe})` : ""}
                        </div>
                        {r.telephone && (
                          <div className="flex items-center gap-1 text-[11px] mt-0.5" style={{ color: "#7FA650" }}>
                            <Phone size={10} /> {r.telephone}
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-0.5">
                      <span className="mono text-sm" style={{ color: "#F2C14E" }}>{fmt(r.prix)} F</span>
                      <span className="flex items-center gap-1 text-[11px]" style={{ color: "#8B8B7A" }}>
                        <Clock size={10} /> {timeAgo(r.date)}
                      </span>
                    </div>
                  </div>
                ))}
                {locatorList.length === 0 && (
                  <div className="text-sm text-center py-4" style={{ color: "#8B8B7A" }}>
                    Aucun point de vente signalé {locFilter !== "all" ? `à ${locFilter}` : ""} pour l'instant.
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>

      {/* Floating action button */}
      <button
        onClick={() => setShowForm(true)}
        className="fixed bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-2 px-5 py-3 rounded-full chalk text-sm focus:outline-none focus-visible:ring-2"
        style={{ background: "#F2C14E", color: "#1F2B1E", boxShadow: "0 6px 20px rgba(0,0,0,0.35)", outlineColor: "#F4F1E8" }}
      >
        <Plus size={16} /> SIGNALER UN PRIX
      </button>

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-24 left-1/2 -translate-x-1/2 px-4 py-2 rounded-lg text-xs mono" style={{ background: "#7FA650", color: "#1F2B1E" }}>
          {toast}
        </div>
      )}

      {/* Modal */}
      {showForm && (
        <div className="fixed inset-0 z-20 flex items-end justify-center" style={{ background: "rgba(0,0,0,0.55)" }} onClick={payState === "pending" ? undefined : resetModal}>
          <div
            className="w-full max-w-md rounded-t-2xl p-5 texture overflow-y-auto"
            style={{ background: "#283824", border: "1px solid rgba(244,241,232,0.1)", maxHeight: "90vh" }}
            onClick={(e) => e.stopPropagation()}
          >
            {modalStep === "payment" ? (
              <>
                <div className="flex items-center justify-between mb-1">
                  <span className="chalk text-base" style={{ color: "#F2C14E" }}>PUBLIER UN PRIX</span>
                  {payState !== "pending" && payState !== "initiating" && (
                    <button onClick={resetModal} aria-label="Fermer" className="p-1">
                      <X size={18} color="#C9C2AE" />
                    </button>
                  )}
                </div>

                {(payState === "idle") && (
                  <>
                    <p className="text-xs mb-4" style={{ color: "#C9C2AE" }}>
                      Une contribution de <span className="mono" style={{ color: "#F2C14E" }}>{fmt(REPORT_FEE)} FCFA</span> par Mobile Money maintient des prix fiables et décourage les fausses annonces.
                    </p>

                    <label className="text-xs" style={{ color: "#C9C2AE" }}>Moyen de paiement</label>
                    <div className="grid grid-cols-2 gap-2 mt-1 mb-3">
                      {PAYMENT_METHODS.map((m) => {
                        const active = payment.method === m.id;
                        return (
                          <button
                            key={m.id}
                            onClick={() => setPayment({ ...payment, method: m.id })}
                            className="flex items-center gap-2 rounded-lg px-3 py-2.5"
                            style={{
                              background: active ? m.color + "22" : "rgba(244,241,232,0.04)",
                              border: active ? `1px solid ${m.color}` : "1px solid rgba(244,241,232,0.12)",
                            }}
                          >
                            <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: m.color }} />
                            <span className="text-sm">{m.label}</span>
                          </button>
                        );
                      })}
                    </div>

                    <label className="text-xs" style={{ color: "#C9C2AE" }}>Numéro Mobile Money</label>
                    <div className="flex items-center gap-2 mt-1 mb-1 rounded-lg px-3 py-2.5" style={{ background: "#1F2B1E", border: "1px solid rgba(244,241,232,0.15)" }}>
                      <Smartphone size={15} color="#8B8B7A" />
                      <input
                        type="tel"
                        inputMode="numeric"
                        placeholder="6XX XXX XXX"
                        value={payment.phone}
                        onChange={(e) => setPayment({ ...payment, phone: e.target.value })}
                        className="flex-1 bg-transparent text-sm mono focus:outline-none"
                        style={{ color: "#F4F1E8" }}
                      />
                    </div>
                    {payment.phone && !phoneValid && (
                      <p className="text-[11px] mb-2" style={{ color: "#D2652B" }}>Format attendu : 9 chiffres commençant par 6.</p>
                    )}

                    <button
                      onClick={runPayment}
                      disabled={!payment.method || !phoneValid}
                      className="w-full mt-3 py-3 rounded-lg chalk text-sm disabled:opacity-40"
                      style={{ background: "#F2C14E", color: "#1F2B1E" }}
                    >
                      PAYER {fmt(REPORT_FEE)} FCFA
                    </button>
                    <p className="text-[10px] mt-3 text-center" style={{ color: "#8B8B7A" }}>
                      Démo — simule le flux asynchrone réel (demande envoyée à l'opérateur, puis attente de confirmation). Aucun montant n'est réellement prélevé ici.
                    </p>
                  </>
                )}

                {payState === "initiating" && (
                  <div className="py-8 flex flex-col items-center text-center">
                    <Loader2 size={28} className="spin" color="#F2C14E" />
                    <p className="text-sm mt-4">Connexion à {methodMeta?.label}…</p>
                    <p className="text-xs mt-1" style={{ color: "#8B8B7A" }}>Envoi de la demande de paiement</p>
                  </div>
                )}

                {payState === "pending" && (
                  <div className="py-6 flex flex-col items-center text-center">
                    <div className="relative flex items-center justify-center mb-4">
                      <Loader2 size={40} className="spin" color="#F2C14E" />
                    </div>
                    <p className="text-sm font-medium">Confirmez sur votre téléphone</p>
                    <p className="text-xs mt-1 px-4" style={{ color: "#C9C2AE" }}>
                      Une notification {methodMeta?.label} a été envoyée au {payment.phone}. Validez avec votre code secret pour continuer.
                    </p>
                    <p className="mono text-[11px] mt-3" style={{ color: "#8B8B7A" }}>
                      Réf. {transactionId} <span className="pulse-dot">· en attente ({pollTick})</span>
                    </p>
                    <button onClick={cancelPending} className="text-xs mt-4 underline" style={{ color: "#C9C2AE" }}>
                      Annuler le paiement
                    </button>
                  </div>
                )}

                {payState === "success" && (
                  <div className="py-8 flex flex-col items-center text-center">
                    <CheckCircle2 size={36} color="#7FA650" />
                    <p className="text-sm font-medium mt-3" style={{ color: "#7FA650" }}>Paiement confirmé</p>
                    <p className="mono text-[11px] mt-1" style={{ color: "#8B8B7A" }}>Réf. {transactionId}</p>
                  </div>
                )}

                {(payState === "failed" || payState === "expired") && (
                  <div className="py-8 flex flex-col items-center text-center">
                    {payState === "failed" ? (
                      <XCircle size={32} color="#D2652B" />
                    ) : (
                      <AlertTriangle size={32} color="#D2652B" />
                    )}
                    <p className="text-sm font-medium mt-3" style={{ color: "#D2652B" }}>
                      {payState === "failed" ? "Paiement refusé" : "Délai d'attente dépassé"}
                    </p>
                    <p className="text-xs mt-1" style={{ color: "#C9C2AE" }}>
                      {payState === "failed" ? failReason : "L'opérateur n'a pas répondu à temps."}
                    </p>
                    <div className="flex gap-2 mt-5">
                      <button onClick={() => setPayState("idle")} className="text-xs px-3 py-2 rounded-lg" style={{ background: "rgba(244,241,232,0.08)", color: "#F4F1E8" }}>
                        Changer de numéro
                      </button>
                      <button onClick={runPayment} className="text-xs px-3 py-2 rounded-lg chalk" style={{ background: "#F2C14E", color: "#1F2B1E" }}>
                        Réessayer
                      </button>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <>
                <div className="flex items-center justify-between mb-1">
                  <button onClick={() => setModalStep("payment")} className="p-1 -ml-1" aria-label="Retour">
                    <ChevronLeft size={18} color="#C9C2AE" />
                  </button>
                  <span className="chalk text-base" style={{ color: "#F2C14E" }}>DÉTAILS DU PRIX</span>
                  <button onClick={resetModal} aria-label="Fermer" className="p-1">
                    <X size={18} color="#C9C2AE" />
                  </button>
                </div>

                <div className="flex items-center gap-2 mb-4 rounded-lg px-3 py-2" style={{ background: "rgba(127,166,80,0.12)", border: "1px solid rgba(127,166,80,0.35)" }}>
                  <ShieldCheck size={15} color="#7FA650" />
                  <span className="text-xs" style={{ color: "#7FA650" }}>
                    Paiement confirmé · Réf. {paidRef}
                  </span>
                </div>

                <div className="flex items-center gap-2 mb-4 rounded-lg px-3 py-2" style={{ background: "rgba(244,241,232,0.05)" }}>
                  <Icon size={16} color={crop.color} />
                  <span className="text-sm">{crop.label} — prix en {unitLabel}</span>
                </div>

                <label className="text-xs" style={{ color: "#C9C2AE" }}>Région</label>
                <select
                  value={form.region}
                  onChange={(e) => setForm({ ...form, region: e.target.value })}
                  className="w-full mt-1 mb-3 rounded-lg px-3 py-2.5 text-sm focus:outline-none"
                  style={{ background: "#1F2B1E", color: "#F4F1E8", border: "1px solid rgba(244,241,232,0.15)" }}
                >
                  {REGIONS.map((r) => <option key={r} value={r}>{r}</option>)}
                </select>

                <label className="text-xs" style={{ color: "#C9C2AE" }}>Ville</label>
                <input
                  type="text"
                  placeholder="Écrivez votre ville…"
                  value={form.ville}
                  onChange={(e) => setForm({ ...form, ville: e.target.value })}
                  className="w-full mt-1 mb-3 rounded-lg px-3 py-2.5 text-sm focus:outline-none"
                  style={{ background: "#1F2B1E", color: "#F4F1E8", border: "1px solid rgba(244,241,232,0.15)" }}
                />

                <label className="text-xs" style={{ color: "#C9C2AE" }}>Lieu exact (marché, quartier…)</label>
                <input
                  type="text"
                  placeholder="Écrivez le lieu exact…"
                  value={form.lieu}
                  onChange={(e) => setForm({ ...form, lieu: e.target.value })}
                  className="w-full mt-1 mb-3 rounded-lg px-3 py-2.5 text-sm focus:outline-none"
                  style={{ background: "#1F2B1E", color: "#F4F1E8", border: "1px solid rgba(244,241,232,0.15)" }}
                />

                <label className="text-xs" style={{ color: "#C9C2AE" }}>Prix ({unitLabel}) *</label>
                <input
                  type="number"
                  inputMode="numeric"
                  placeholder={crop.unit === "unité" ? "ex : 8000" : "ex : 2500"}
                  value={form.prix}
                  onChange={(e) => setForm({ ...form, prix: e.target.value })}
                  className="w-full mt-1 mb-3 rounded-lg px-3 py-2.5 text-sm mono focus:outline-none"
                  style={{ background: "#1F2B1E", color: "#F4F1E8", border: "1px solid rgba(244,241,232,0.15)" }}
                />

                <label className="text-xs" style={{ color: "#C9C2AE" }}>Votre nom (optionnel)</label>
                <input
                  type="text"
                  placeholder="Anonyme"
                  value={form.auteur}
                  onChange={(e) => setForm({ ...form, auteur: e.target.value })}
                  className="w-full mt-1 mb-3 rounded-lg px-3 py-2.5 text-sm focus:outline-none"
                  style={{ background: "#1F2B1E", color: "#F4F1E8", border: "1px solid rgba(244,241,232,0.15)" }}
                />

                <label className="text-xs flex items-center gap-1" style={{ color: "#C9C2AE" }}>
                  <Phone size={12} /> Numéro de téléphone *
                </label>
                <input
                  type="tel"
                  inputMode="numeric"
                  placeholder="6XX XXX XXX"
                  value={form.telephone}
                  onChange={(e) => setForm({ ...form, telephone: e.target.value })}
                  className="w-full mt-1 mb-1 rounded-lg px-3 py-2.5 text-sm mono focus:outline-none"
                  style={{ background: "#1F2B1E", color: "#F4F1E8", border: "1px solid rgba(244,241,232,0.15)" }}
                />
                {form.telephone && !telephoneValid && (
                  <p className="text-[11px] mb-2" style={{ color: "#D2652B" }}>Format attendu : 9 chiffres commençant par 6.</p>
                )}
                <p className="text-[10px] mb-3" style={{ color: "#8B8B7A" }}>
                  Pour permettre aux acheteurs/vendeurs de vous contacter directement.
                </p>

                <label className="text-xs flex items-center gap-1" style={{ color: "#C9C2AE" }}>
                  <Building2 size={12} /> Société (optionnel)
                </label>
                <input
                  type="text"
                  placeholder="Nom de votre société, si applicable"
                  value={form.societe}
                  onChange={(e) => setForm({ ...form, societe: e.target.value })}
                  className="w-full mt-1 mb-5 rounded-lg px-3 py-2.5 text-sm focus:outline-none"
                  style={{ background: "#1F2B1E", color: "#F4F1E8", border: "1px solid rgba(244,241,232,0.15)" }}
                />

                <button
                  onClick={submitReport}
                  disabled={saving || !canSubmit}
                  className="w-full py-3 rounded-lg chalk text-sm disabled:opacity-40"
                  style={{ background: "#F2C14E", color: "#1F2B1E" }}
                >
                  {saving ? "PUBLICATION…" : "PUBLIER LE PRIX"}
                </button>
                {!canSubmit && (
                  <p className="text-[11px] mt-2 text-center" style={{ color: "#8B8B7A" }}>
                    Le prix, la ville et un numéro de téléphone valide sont nécessaires pour publier.
                  </p>
                )}
                {!storageOk && (
                  <p className="text-[11px] mt-2 text-center" style={{ color: "#C9C2AE" }}>
                    Mode hors-ligne : ce prix reste visible dans cette session.
                  </p>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
