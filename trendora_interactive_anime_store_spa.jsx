import React, { useEffect, useMemo, useState } from "react";
import { ShoppingCart, Minus, Plus, Trash2, CheckCircle2, Sparkles, Mail, Phone, Shield, Truck } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

/**
 * Trendora – Single-file interactive storefront
 * - Tailwind-only UI (no external UI kits)
 * - Smooth anchor navigation
 * - Add to Cart / Remove / Quantity update
 * - Cart drawer with order summary
 * - LocalStorage persistence
 * - Mock checkout flow with confirmation
 * - Real images via Unsplash "featured" endpoints so they always resolve
 */

// Helper: currency formatter for Bangladeshi Taka (TK)
const fmtTK = (n) => new Intl.NumberFormat("en-BD", { maximumFractionDigits: 0 }).format(n);

// Product catalog
const CATEGORIES = [
  { id: "tees", label: "Tees & Merch" },
  { id: "keychains", label: "Keychains & Goods" },
  { id: "kimonos", label: "Kimonos" },
  { id: "outfits", label: "Anime Outfits" },
  { id: "figures", label: "Figures" },
  { id: "offers", label: "Special Offers" },
  { id: "contact", label: "Contact" },
];

const PRODUCTS = [
  // Tees & Merch
  {
    id: "tee-naruto",
    category: "tees",
    name: "Naruto Graphic Tee",
    price: 500,
    img: "https://source.unsplash.com/featured/800x600?anime,tshirt,naruto",
    desc: "Soft cotton tee with bold Naruto print.",
  },
  {
    id: "diary-custom",
    category: "tees",
    name: "Custom Anime Diary",
    price: 600,
    img: "https://source.unsplash.com/featured/800x600?anime,notebook,stationery",
    desc: "Personalized A5 diary with anime art.",
  },

  // Keychains & Goods
  {
    id: "key-aot",
    category: "keychains",
    name: "Attack on Titan Keychain",
    price: 150,
    img: "https://source.unsplash.com/featured/800x600?metal,keychain,emblem",
    desc: "Sturdy zinc alloy Survey Corps emblem.",
  },
  {
    id: "kunai-naruto",
    category: "keychains",
    name: "Naruto Kunai",
    price: 800,
    img: "https://source.unsplash.com/featured/800x600?kunai,cosplay,prop",
    desc: "Cosplay-grade kunai replica (safe prop).",
  },

  // Kimonos
  {
    id: "kimono-nezuko",
    category: "kimonos",
    name: "Nezuko Kimono",
    price: 1200,
    img: "https://source.unsplash.com/featured/1200x800?kimono,cosplay,anime",
    desc: "Lightweight printed kimono inspired by Nezuko.",
  },

  // Outfits
  {
    id: "outfit-gojo",
    category: "outfits",
    name: "Gojo Outfit",
    price: 1500,
    img: "https://source.unsplash.com/featured/1200x800?cosplay,outfit,black",
    desc: "Minimal black set with mask & headband.",
  },

  // Figures
  {
    id: "fig-naruto",
    category: "figures",
    name: "Naruto Figure",
    price: 1200,
    img: "https://source.unsplash.com/featured/1200x800?anime,figure,collectible",
    desc: "PVC figure with premium paint and stand.",
  },
];

// LocalStorage keys
const LS_CART = "trendora_cart_v1";

function useCart() {
  const [items, setItems] = useState(() => {
    try {
      const raw = localStorage.getItem(LS_CART);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    localStorage.setItem(LS_CART, JSON.stringify(items));
  }, [items]);

  const add = (product, qty = 1) => {
    setItems((prev) => {
      const next = { ...prev };
      next[product.id] = {
        product,
        qty: (prev[product.id]?.qty || 0) + qty,
      };
      return next;
    });
  };

  const remove = (id) => setItems((p) => {
    const n = { ...p };
    delete n[id];
    return n;
  });

  const setQty = (id, qty) => setItems((p) => {
    const n = { ...p };
    if (!n[id]) return p;
    n[id] = { ...n[id], qty: Math.max(1, qty) };
    return n;
  });

  const clear = () => setItems({});

  const summary = useMemo(() => {
    const lines = Object.values(items);
    const subtotal = lines.reduce((s, it) => s + it.product.price * it.qty, 0);
    const shipping = subtotal >= 2000 || subtotal === 0 ? 0 : 120; // Free over 2000 TK
    const discount = 0; // could apply coupon logic
    const total = subtotal + shipping - discount;
    const count = lines.reduce((s, it) => s + it.qty, 0);
    return { lines, subtotal, shipping, discount, total, count };
  }, [items]);

  return { items, add, remove, setQty, clear, summary };
}

function SectionHeader({ id, children }) {
  return (
    <h2 id={id} className="scroll-mt-28 text-center text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-wide text-purple-300 drop-shadow-[0_0_10px_rgba(168,85,247,0.6)] my-8">
      {children}
    </h2>
  );
}

function ProductCard({ p, onAdd }) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      className="bg-zinc-900/70 border border-purple-900/40 rounded-2xl shadow-[0_0_30px_rgba(168,85,247,0.15)] overflow-hidden flex flex-col"
    >
      <div className="aspect-[16/10] w-full overflow-hidden">
        <img
          src={p.img}
          alt={p.name}
          className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
      </div>
      <div className="p-5 flex flex-col gap-2">
        <h3 className="text-lg font-bold text-purple-200 drop-shadow">{p.name}</h3>
        <p className="text-sm text-zinc-300/80">{p.desc}</p>
        <div className="flex items-center justify-between pt-2">
          <span className="font-extrabold text-purple-300">{fmtTK(p.price)} TK</span>
          <button
            onClick={() => onAdd(p)}
            className="inline-flex items-center gap-2 rounded-2xl px-4 py-2 bg-purple-600/80 hover:bg-purple-500 active:translate-y-[1px] transition text-white font-semibold shadow-[0_0_20px_rgba(168,85,247,0.35)]"
          >
            <ShoppingCart size={18} /> Add to Cart
          </button>
        </div>
      </div>
    </motion.div>
  );
}

function CartDrawer({ open, onClose, cart }) {
  const { lines, subtotal, shipping, discount, total } = cart.summary;
  const [placing, setPlacing] = useState(false);
  const placeOrder = async () => {
    setPlacing(true);
    await new Promise((r) => setTimeout(r, 900));
    setPlacing(false);
    cart.clear();
    onClose();
    // crude toast replacement
    const el = document.createElement("div");
    el.className = "fixed left-1/2 -translate-x-1/2 top-6 z-[100] bg-emerald-600 text-white px-5 py-3 rounded-xl shadow-lg flex items-center gap-2";
    el.innerHTML = `<span style="display:inline-flex">✅</span> Order placed successfully!`;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 2200);
  };

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            key="overlay"
            className="fixed inset-0 bg-black/60 backdrop-blur-[1px] z-40"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />
          <motion.aside
            key="drawer"
            className="fixed right-0 top-0 h-full w-[92vw] sm:w-[30rem] bg-zinc-950/95 border-l border-purple-900/40 z-50 shadow-2xl flex flex-col"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 280, damping: 30 }}
          >
            <div className="p-5 flex items-center justify-between border-b border-purple-900/30">
              <h3 className="text-xl font-bold text-purple-200">Your Cart</h3>
              <button onClick={onClose} className="text-zinc-300 hover:text-white">Close ✕</button>
            </div>
            <div className="p-4 flex-1 overflow-auto flex flex-col gap-4">
              {lines.length === 0 && (
                <div className="text-zinc-300/80 text-center py-10">Your cart is empty.</div>
              )}
              {lines.map(({ product, qty }) => (
                <div key={product.id} className="flex gap-3 items-center bg-zinc-900/60 p-3 rounded-xl border border-purple-900/30">
                  <img src={product.img} alt={product.name} className="w-20 h-16 object-cover rounded-lg" />
                  <div className="flex-1">
                    <div className="font-semibold text-purple-200">{product.name}</div>
                    <div className="text-sm text-zinc-400">{fmtTK(product.price)} TK</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      className="p-1 rounded-lg bg-zinc-800 hover:bg-zinc-700"
                      onClick={() => cart.setQty(product.id, qty - 1)}
                    >
                      <Minus size={16} />
                    </button>
                    <span className="min-w-6 text-center">{qty}</span>
                    <button
                      className="p-1 rounded-lg bg-zinc-800 hover:bg-zinc-700"
                      onClick={() => cart.setQty(product.id, qty + 1)}
                    >
                      <Plus size={16} />
                    </button>
                  </div>
                  <button
                    className="p-1 rounded-lg bg-zinc-800 hover:bg-red-600/80"
                    onClick={() => cart.remove(product.id)}
                    title="Remove"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
            <div className="p-5 border-t border-purple-900/30 space-y-2">
              <div className="flex justify-between text-zinc-300"><span>Subtotal</span><span>{fmtTK(subtotal)} TK</span></div>
              <div className="flex justify-between text-zinc-300"><span>Shipping</span><span>{shipping === 0 ? "Free" : `${fmtTK(shipping)} TK`}</span></div>
              {discount > 0 && (
                <div className="flex justify-between text-zinc-300"><span>Discount</span><span>-{fmtTK(discount)} TK</span></div>
              )}
              <div className="flex justify-between text-lg font-extrabold text-purple-200 pt-1"><span>Total</span><span>{fmtTK(total)} TK</span></div>
              <button
                disabled={lines.length === 0 || placing}
                onClick={placeOrder}
                className="w-full mt-2 inline-flex items-center justify-center gap-2 rounded-2xl px-4 py-3 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-60 text-white font-semibold"
              >
                <CheckCircle2 size={18} /> {placing ? "Placing Order…" : "Place Order"}
              </button>
              <p className="text-xs text-zinc-400 pt-1">Secure Payments – Bkash / Nagad / Card (demo).</p>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

const Nav = ({ onCart, count }) => (
  <div className="sticky top-0 z-30 backdrop-blur supports-[backdrop-filter]:bg-zinc-950/70 bg-zinc-950/90 border-b border-purple-900/40">
    <div className="max-w-6xl mx-auto px-4 py-3 flex items-center gap-6">
      <a href="#top" className="text-2xl font-black text-purple-300 drop-shadow-[0_0_12px_rgba(168,85,247,0.75)]">Trendora</a>
      <div className="hidden md:flex gap-4 text-sm text-purple-200/90">
        {CATEGORIES.map((c) => (
          <a key={c.id} href={`#${c.id}`} className="hover:text-white px-2 py-1 rounded-lg">
            {c.label}
          </a>
        ))}
      </div>
      <div className="ml-auto flex items-center gap-2">
        <button
          onClick={onCart}
          className="relative inline-flex items-center gap-2 rounded-2xl px-4 py-2 bg-purple-600/80 hover:bg-purple-500 text-white font-semibold"
        >
          <ShoppingCart size={18} /> Cart
          {count > 0 && (
            <span className="absolute -top-2 -right-2 text-xs bg-emerald-500 text-white rounded-full px-2 py-0.5 shadow-lg">{count}</span>
          )}
        </button>
      </div>
    </div>
  </div>
);

export default function TrendoraApp() {
  const cart = useCart();
  const [drawer, setDrawer] = useState(false);

  useEffect(() => {
    // Smooth scroll for same-page links
    const handler = (e) => {
      const a = e.target.closest('a[href^="#"]');
      if (!a) return;
      const id = a.getAttribute('href').slice(1);
      const el = document.getElementById(id);
      if (el) {
        e.preventDefault();
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    };
    document.addEventListener('click', handler);
    return () => document.removeEventListener('click', handler);
  }, []);

  const productsByCat = useMemo(() => {
    const m = {};
    for (const p of PRODUCTS) {
      (m[p.category] ||= []).push(p);
    }
    return m;
  }, []);

  return (
    <div id="top" className="min-h-screen bg-gradient-to-b from-black via-zinc-950 to-black text-zinc-100">
      {/* Hero */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(168,85,247,0.25),transparent_60%)]" />
        <div className="max-w-6xl mx-auto px-4 pb-20 pt-24 md:pt-28">
          <motion.h1
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center text-5xl md:text-6xl font-extrabold text-purple-200 drop-shadow-[0_0_16px_rgba(168,85,247,0.6)]"
          >
            Trendora
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.6 }}
            className="mt-4 text-center text-lg md:text-xl text-purple-100/80"
          >
            Breathtaking Anime Merchandise for Every Otaku
          </motion.p>
        </div>
      </div>

      <Nav onCart={() => setDrawer(true)} count={cart.summary.count} />

      <main className="max-w-6xl mx-auto px-4">
        {/* Tees & Merch */}
        <SectionHeader id="tees">Tees & Anime Merchandise</SectionHeader>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {productsByCat["tees"].map((p) => (
            <ProductCard key={p.id} p={p} onAdd={(x) => cart.add(x)} />
          ))}
        </div>

        {/* Keychains */}
        <SectionHeader id="keychains">Keychains & Goods</SectionHeader>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {productsByCat["keychains"].map((p) => (
            <ProductCard key={p.id} p={p} onAdd={(x) => cart.add(x)} />
          ))}
        </div>

        {/* Kimonos */}
        <SectionHeader id="kimonos">Kimonos</SectionHeader>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {productsByCat["kimonos"].map((p) => (
            <ProductCard key={p.id} p={p} onAdd={(x) => cart.add(x)} />
          ))}
        </div>

        {/* Outfits */}
        <SectionHeader id="outfits">Anime Character Outfits</SectionHeader>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {productsByCat["outfits"].map((p) => (
            <ProductCard key={p.id} p={p} onAdd={(x) => cart.add(x)} />
          ))}
        </div>

        {/* Figures */}
        <SectionHeader id="figures">Anime Figures</SectionHeader>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {productsByCat["figures"].map((p) => (
            <ProductCard key={p.id} p={p} onAdd={(x) => cart.add(x)} />
          ))}
        </div>

        {/* Offers */}
        <SectionHeader id="offers">Special Offers</SectionHeader>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pb-8">
          <div className="rounded-2xl p-6 bg-zinc-900/70 border border-purple-900/40 shadow-[0_0_25px_rgba(168,85,247,0.2)]">
            <div className="flex items-start gap-3">
              <Truck className="mt-1" />
              <div>
                <div className="font-bold text-purple-200">Free Shipping</div>
                <p className="text-sm text-zinc-300/80">on orders above 2000 TK</p>
              </div>
            </div>
          </div>
          <div className="rounded-2xl p-6 bg-zinc-900/70 border border-purple-900/40 shadow-[0_0_25px_rgba(168,85,247,0.2)]">
            <div className="flex items-start gap-3">
              <Sparkles className="mt-1" />
              <div>
                <div className="font-bold text-purple-200">10% Off First Purchase</div>
                <p className="text-sm text-zinc-300/80">Use code: OTAKU10</p>
              </div>
            </div>
          </div>
          <div className="rounded-2xl p-6 bg-zinc-900/70 border border-purple-900/40 shadow-[0_0_25px_rgba(168,85,247,0.2)]">
            <div className="flex items-start gap-3">
              <Shield className="mt-1" />
              <div>
                <div className="font-bold text-purple-200">Secure Payments</div>
                <p className="text-sm text-zinc-300/80">Bkash / Nagad / Card</p>
              </div>
            </div>
          </div>
        </div>

        {/* Contact */}
        <SectionHeader id="contact">Contact Us</SectionHeader>
        <div className="max-w-2xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-6 pb-20">
          <div className="rounded-2xl p-6 bg-zinc-900/70 border border-purple-900/40">
            <div className="flex items-start gap-3"><Phone /> <div><div className="font-bold text-purple-200">Phone</div><div className="text-zinc-300/80">01781855999</div></div></div>
          </div>
          <div className="rounded-2xl p-6 bg-zinc-900/70 border border-purple-900/40">
            <div className="flex items-start gap-3"><Mail /> <div><div className="font-bold text-purple-200">Email</div><div className="text-zinc-300/80">suptrendora@gmail.com</div></div></div>
          </div>
        </div>
      </main>

      <footer className="border-t border-purple-900/40 py-8 text-center text-sm text-zinc-400">
        © {new Date().getFullYear()} Trendora. All Rights Reserved.
      </footer>

      <CartDrawer open={drawer} onClose={() => setDrawer(false)} cart={cart} />
    </div>
  );
}
