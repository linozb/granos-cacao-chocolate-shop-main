import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Menu, ShoppingBag, Plus, Minus, Trash2, Phone, Mail, Facebook, Gift, MessageCircle, ChevronLeft, ChevronRight } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger, SheetClose } from "@/components/ui/sheet";
import { cartTotal, whatsappOrderUrl, WHATSAPP_NUMBER, CHRISTMAS_COMBO,TRIO_NAVIDENO, type CartLine } from "@/lib/cart";

import cafe from "../assets/products/gragea-cafe.png.asset.json";
import mani from "../assets/products/gragea-mani.png.asset.json";
import almendra from "../assets/products/gragea-almendra.png.asset.json";
import arandano from "../assets/products/gragea-arandano.png.asset.json";
import aguaymanto from "../assets/products/gragea-aguaymanto.png.asset.json";
import tableta200 from "../assets/products/tableta-200.png.asset.json";
import tableta100 from "../assets/products/tableta-100.png.asset.json";
import polvo from "../assets/products/polvo-cacao.png.asset.json";
import mix from "../assets/products/mix-grageas.png.asset.json";
import nibs from "../assets/products/nibs-nuevo.png.asset.json";
import cafe500 from "../assets/products/cafe-molido-500-v2.png.asset.json";
import cafe200 from "../assets/products/cafe-molido-nuevo.png.asset.json";
import miel500 from "../assets/products/miel-500.png.asset.json";
import logo from "../assets/incaicos-logo.png.asset.json";
import cacaoHero from "../assets/cacao-hero.jpg.asset.json";
import mazorca from "../assets/tocache-4.png.asset.json";
import granos from "../assets/tocache-5.png.asset.json";
import cacaoArbol from "../assets/tocache-6.png.asset.json";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Incaico's — Verdadero chocolate peruano" },
      { name: "description", content: "Grageas bañadas en chocolate 60% cacao, tabletas para taza 100% cacao criollo orgánico y polvo de cacao natural. Pide por WhatsApp." },
      { property: "og:title", content: "Incaico's — Verdadero chocolate peruano" },
      { property: "og:description", content: "Del campo a tu mesa. Pide por WhatsApp." },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://foodsgranosincaicos.vercel.app/" },
      { property: "og:image", content: "https://foodsgranosincaicos.vercel.app/incaicos-logo.png" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: "https://foodsgranosincaicos.vercel.app/incaicos-logo.png" },
    ],
  }),
  component: Index,
});

type Group = "grageas" | "taza" | "cafe" | "miel";
type Product = { name: string; content: string; detail: string; price: number | null; img: string; tag?: string; group: Group };

const products: Product[] = [
  { name: "Grageas de Maní", content: "50 g", detail: "Maní tostado bañado con chocolate al 60% de cacao", price: 5.5, img: mani.url, group: "grageas" },
  { name: "Grageas de Almendras", content: "50 g", detail: "Almendras tostadas enteras bañadas con chocolate al 60% de cacao", price: 5.90, img: almendra.url, group: "grageas" },
  { name: "Grageas de Café", content: "50 g", detail: "Granos de café tostado bañados con chocolate al 60% de cacao", price: 5.90, img: cafe.url, group: "grageas" },
  { name: "Grageas de Aguaymanto", content: "50 g", detail: "Aguaymanto deshidratado bañado con chocolate al 60% de cacao", price: 5.90, img: aguaymanto.url, group: "grageas" },
  { name: "Grageas de Arándanos", content: "50 g", detail: "Arándanos deshidratados bañados con chocolate al 60% de cacao", price: 5.90, img: arandano.url, group: "grageas" },
  { name: "Grageas de Nibs", content: "50 g", detail: "Nibs de cacao tostado bañados con chocolate al 60% de cacao", price: 6.50, img: nibs.url, group: "grageas" },
  { name: "Grageas Mix ", content: "100 g", detail: "Selección surtida de maní, almendras, aguaymanto y arándanos bañados con chocolate al 60% de cacao.", price: 11.50, img: mix.url, tag: "IDEAL PARA REGALAR", group: "grageas" },
  { name: "Tableta Familiar", content: "100 g", detail: "Chocolate puro 100% cacao para taza, ideal para compartir", price: 10.90, img: "/images/tableta-100.jpeg", tag: "SIN AZÚCAR", group: "taza" },
  { name: "Tableta Extra Familiar", content: "200 g", detail: "Chocolate puro 100% cacao para taza, ideal para compartir", price: 21.90, img: "/images/tableta-200.jpeg", tag: "SIN AZÚCAR", group: "taza" },
  { name: "Café Tostado Molido", content: "250 g", detail: "Café tostado y molido de aroma intenso, ideal para pasar 100% café arábica", price: 15.90, img: cafe200.url, tag: "AROMA INTENSO", group: "cafe" },
  { name: "Café Tostado Molido", content: "500 g", detail: "Café tostado y molido de aroma intenso, ideal para pasar 100% café arábica", price: 30.90, img: cafe500.url,tag: "AROMA INTENSO", group: "cafe" },
  { name: "Polvo de Cacao", content: "180 g", detail: "100 %  Cacao puro natural en polvo", price: 17.90, img: polvo.url, tag: "SIN ADITIVOS", group: "taza" },
  { name: "Miel de Abeja", content: "500 g", detail: "Miel de abeja 100 % pura o cruda", price: 25.90, img: miel500.url, tag: " 100 % PURA", group: "miel" },
];

const productKey = (p: Product) => `${p.name} ${p.content}`;

const categories: { id: "todos" | Group; label: string }[] = [
  { id: "todos", label: "Todos" },
  { id: "grageas", label: "Grageas" },
  { id: "taza", label: "Chocolate para taza" },
  { id: "cafe", label: "Café" },
  { id: "miel", label: "Miel" },
];
const SHOW_PROMOS = false;
const navLinks = [
  { href: "#productos", label: "Productos" },
  //{ href: "#navidad", label: "Navidad" },
  //{ href: "#promociones", label: "Promociones" },
  { href: "#nosotros", label: "Nosotros" },
  { href: "#contacto", label: "Contáctanos" },
];

const money = (n: number) => `S/ ${n.toFixed(2)}`;

function Frame({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`relative border border-primary/70 ${className}`}>
      {["-left-1 -top-1", "-right-1 -top-1", "-left-1 -bottom-1", "-right-1 -bottom-1"].map((c) => (
        <span key={c} className={`absolute ${c} h-2 w-2 rotate-45 bg-primary`} />
      ))}
      {children}
    </div>
  );
}

function ProductCard({ p, qty, index, onAdd }: { p: Product; qty: number; index: number; onAdd: () => void }) {
  return (
    <article className="photo-reveal group flex w-[15rem] shrink-0 snap-start flex-col text-center sm:w-[16.5rem]" style={{ transitionDelay: `${Math.min(index, 5) * 90}ms` }} aria-label={productKey(p)}>
      <div className="lattice relative aspect-[4/5] overflow-hidden transition-shadow duration-500 motion-safe:group-hover:shadow-xl">
        <img src={p.img} alt={p.name} loading="lazy" className="ease-[cubic-bezier(0.2,0.7,0.2,1)] h-full w-full object-cover transition-transform duration-700 motion-safe:group-hover:scale-105" />
        <span aria-hidden className="absolute inset-x-0 bottom-0 h-0.5 origin-left scale-x-0 bg-primary transition-transform duration-500 group-hover:scale-x-100" />
        {p.tag && <span className="absolute left-3 top-3 bg-chocolate px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-primary">{p.tag}</span>}
      </div>
      <h3 className="mt-4 flex min-h-[3.25rem] items-center justify-center font-serif text-lg font-semibold uppercase leading-tight tracking-wide text-secondary">{p.name}</h3>
      <p className="mt-2 text-sm font-medium tracking-wide text-secondary/75">{p.content}</p>
      <p className="mx-auto mt-2 min-h-[3.75rem] max-w-xs text-xs leading-relaxed text-muted-foreground">{p.detail}</p>
      <div className="mt-auto">
        <p className="mt-3 font-display text-xl font-semibold tracking-wide text-primary">{p.price === null ? "Consultar" : money(p.price)}</p>
        <button onClick={onAdd} aria-label={`Agregar ${productKey(p)}`} className="mx-auto mt-4 inline-flex items-center gap-2 border border-secondary px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.25em] text-secondary transition-colors hover:bg-secondary hover:text-secondary-foreground">
          <Plus className="h-3.5 w-3.5" /> {qty > 0 ? `En pedido (${qty})` : "Agregar"}
        </button>
      </div>
    </article>
  );
}

function Eyebrow({ children }: { children: ReactNode }) {
  return <p className="text-xs font-medium uppercase tracking-[0.5em] text-primary">{children}</p>;
}

function Feature({ id, eyebrow, title, text, items, img, reverse, onAdd }: { id: string; eyebrow: string; title: string; text: string; items: Product[]; img: string; reverse?: boolean; onAdd: (p: Product) => void }) {
  return (
    <section id={id} className="scroll-mt-24 px-5 py-16 md:py-24">
      <div className={`mx-auto grid max-w-6xl items-center md:grid-cols-2 ${reverse ? "md:[&>*:first-child]:order-2" : ""}`}>
        <div className="photo-reveal group relative z-10 mx-auto w-full md:max-w-sm">
          <img src={img} alt={title} loading="lazy" className={`ease-[cubic-bezier(0.2,0.7,0.2,1)] mx-auto aspect-[3/4] max-h-[30rem] w-full object-contain shadow-xl transition-[scale,rotate,translate,box-shadow] duration-700 motion-safe:group-hover:-translate-y-2 motion-safe:group-hover:scale-[1.04] motion-safe:group-hover:shadow-2xl ${reverse ? "motion-safe:group-hover:rotate-1" : "motion-safe:group-hover:-rotate-1"}`} />
        </div>
        <div className={`lattice md:py-12 ${reverse ? "md:-mr-12" : "md:-ml-12"}`}>
          <Frame className={`m-6 p-8 md:p-12 ${reverse ? "md:mr-20" : "md:ml-20"}`}>
            <Eyebrow>{eyebrow}</Eyebrow>
            <h2 className="mt-4 font-serif text-5xl font-semibold uppercase leading-[0.95] text-secondary md:text-6xl">{title}</h2>
            <p className="mt-5 text-muted-foreground">{text}</p>
            <ul className="mt-8 divide-y divide-primary/30 border-y border-primary/30">
              {items.map((p) => (
                <li key={productKey(p)} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 py-4">
                  <div className="min-w-0"><p className="font-serif text-lg font-semibold text-secondary">{p.name}</p><p className="mt-1 text-sm font-medium text-secondary/75">{p.content}</p><p className="mt-1 text-xs leading-relaxed text-muted-foreground">{p.detail}</p><p className="mt-2 font-display text-lg font-semibold text-primary">{p.price === null ? "Consultar" : money(p.price)}</p></div>
                  <button onClick={() => onAdd(p)} aria-label={`Agregar ${productKey(p)}`} className="gold-btn shrink-0 px-5 py-2.5 text-xs font-bold uppercase tracking-[0.25em]">Agregar</button>
                </li>
              ))}
            </ul>
          </Frame>
        </div>
      </div>
    </section>
  );
}

const featuredNames = ["Grageas Mix ", "Tableta Extra Familiar", "Polvo de Cacao", "Miel de Abeja"];
function Index() {
  const [cat, setCat] = useState<"todos" | Group>("todos");
  const [cart, setCart] = useState<CartLine[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const count = cart.reduce((s, l) => s + l.qty, 0);
  const shown = cat === "todos" ? products : products.filter((p) => p.group === cat);
  const featured = products.filter((p) => featuredNames.includes(p.name));
  
  const change = (name: string, price: number | null, delta: number, img?: string) =>
  setCart((c) => {
    const found = c.find((l) => l.name === name);
    if (!found) return delta > 0 ? [...c, { name, price, qty: delta, img }] : c;
    return c.map((l) => (l.name === name ? { ...l, qty: l.qty + delta } : l)).filter((l) => l.qty > 0);
  });
  const track = useRef<HTMLDivElement>(null);
  const slide = (d: number) => track.current?.scrollBy({ left: d * track.current.clientWidth * 0.8, behavior: "smooth" });
  const add = (p: Product) => change(productKey(p), p.price, 1, p.img);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-revealed");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });
    document.querySelectorAll(".photo-reveal").forEach((element) => {
      element.classList.add("reveal-ready");
      observer.observe(element);
    });
    return () => observer.disconnect();
  }, [cat]);
  const half = Math.ceil(navLinks.length / 2);
  const navCls = "text-sm font-medium uppercase tracking-[0.15em] text-secondary hover:text-primary";

  return (
    <div className="min-h-screen bg-cream font-sans text-foreground">
      <div className="bg-chocolate px-4 py-2 text-center text-[11px] uppercase tracking-[0.3em] text-primary">
        SABORES DEL PERÚ · Pedidos al +51 960 818 311
      </div>

      <header className="sticky top-0 z-30 border-b border-primary/30 bg-cream/95 backdrop-blur">
        <div className="mx-auto grid max-w-6xl grid-cols-[auto_1fr_auto] items-center gap-3 px-4 py-3 lg:grid-cols-[1fr_auto_1fr]">
          <div className="flex items-center gap-8">
            <Sheet>
              <SheetTrigger aria-label="Abrir menú" className="p-2 text-secondary lg:hidden"><Menu className="h-6 w-6" /></SheetTrigger>
              <SheetContent side="left" className="bg-cream">
                <SheetHeader><SheetTitle className="font-serif text-3xl text-secondary">INCAICO'S</SheetTitle></SheetHeader>
                <nav className="mt-6 flex flex-col gap-1 px-4">
                  {navLinks.map((l) => (
                    <SheetClose asChild key={l.href}><a href={l.href} className="border-b border-primary/20 py-4 font-serif text-xl uppercase text-secondary">{l.label}</a></SheetClose>
                  ))}
                </nav>
                <div className="mt-auto space-y-2 p-4 text-sm text-muted-foreground">
                  <p className="flex items-center gap-2"><Phone className="h-4 w-4" /> +51 960 818 311</p>
                  <p className="flex items-center gap-2"><Mail className="h-4 w-4" /> ventasincaicos@gmail.com</p>
                </div>
              </SheetContent>
            </Sheet>
            {navLinks.slice(0, half).map((l) => <a key={l.href} href={l.href} className={`hidden lg:inline ${navCls}`}>{l.label}</a>)}
          </div>
          <a href="#inicio" aria-label="Incaico's inicio" className="mx-auto"><img src={logo.url} alt="Incaico's" className="h-16 w-16 rounded-full object-cover ring-2 ring-primary" /></a>
          <div className="flex items-center justify-end gap-8">
            {navLinks.slice(half).map((l) => <a key={l.href} href={l.href} className={`hidden lg:inline ${navCls}`}>{l.label}</a>)}
            <Sheet open={cartOpen} onOpenChange={setCartOpen}>
              <SheetTrigger aria-label="Ver carrito" className="relative p-2 text-secondary">
                <ShoppingBag className="h-6 w-6" />
                {count > 0 && <span className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-primary px-1 text-xs font-bold text-primary-foreground">{count}</span>}
              </SheetTrigger>
              <SheetContent side="right" className="flex flex-col bg-cream">
                <SheetHeader><SheetTitle className="font-serif text-2xl uppercase text-secondary">Tu pedido</SheetTitle></SheetHeader>
                {cart.length === 0 ? (
                  <p className="px-4 text-muted-foreground">Aún no agregas productos.</p>
                ) : (
                  <ul className="flex-1 space-y-4 overflow-y-auto px-4">
                    {cart.map((l) => (
                      <li key={l.name} className="flex items-center gap-4 border-b border-primary/30 pb-4">
                        <div className="h-20 w-20 shrink-0 overflow-hidden bg-white/50">
                          {l.img && <img src={l.img} alt="" className="h-full w-full object-contain p-1" />}
                        </div>
                        <div className="min-w-0 flex-1">
                            <p className="line-clamp-2 font-serif text-base font-semibold leading-snug text-secondary">{l.name}</p>
                            <p className="mt-1 text-sm text-muted-foreground">{l.price === null ? "Precio a consultar" : money(l.price * l.qty)}</p>
                          <div className="mt-2 flex items-center gap-1">
                          <button aria-label="Quitar uno" onClick={() => change(l.name, l.price, -1)} className="rounded-full border border-border p-1.5">{l.qty === 1 ? <Trash2 className="h-4 w-4" /> : <Minus className="h-4 w-4" />}</button>
                            <span className="w-6 text-center font-semibold">{l.qty}</span>
                          <button aria-label="Agregar uno" onClick={() => change(l.name, l.price, 1)} className="rounded-full border border-border p-1.5"><Plus className="h-4 w-4" /></button>
                          </div>
                        </div>
                    </li>
                    ))}
                  </ul>
                )}
                <div className="mt-auto border-t border-primary/30 p-4">
                  <div className="flex justify-between font-display text-xl font-semibold text-secondary"><span>Total</span><span>{money(cartTotal(cart))}</span></div>
                  <a href={cart.length ? whatsappOrderUrl(cart) : undefined} target="_blank" rel="noreferrer" aria-disabled={cart.length === 0}
                    className={`mt-4 flex items-center justify-center gap-2 bg-accent py-3.5 text-sm font-semibold uppercase tracking-widest text-accent-foreground ${cart.length === 0 ? "pointer-events-none opacity-50" : "hover:opacity-90"}`}>
                    <MessageCircle className="h-5 w-5" /> Enviar pedido por WhatsApp
                  </a>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header> 

      <section id="inicio" className="relative overflow-hidden bg-logo px-5 py-16 text-center md:py-24">
        <img src={cacaoHero.url} alt="" aria-hidden className="hero-parallax absolute inset-0 h-full w-full object-cover opacity-60" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_38%,var(--logo)_0,var(--logo)_22%,transparent_70%)]" />
        <div className="relative mx-auto flex max-w-3xl flex-col items-center">
          <img src={logo.url} alt="Logo Incaico's" fetchPriority="high" className="mt-4 w-56 mix-blend-lighten md:w-72" />
          <p className="mt-6 flex items-center gap-4 font-serif text-2xl italic text-primary md:text-3xl"><span className="h-px w-12 bg-primary" />Desde <span className="not-italic font-semibold tracking-[0.15em]">2023</span><span className="h-px w-12 bg-primary" /></p>
          <h1 className="mt-6 font-serif text-4xl font-semibold uppercase leading-[0.95] text-chocolate-foreground md:text-5xl">Verdadero chocolate peruano</h1>
          <p className="mt-5 max-w-lg text-chocolate-foreground/75">De nuestras tierras a tu mesa: cacao criollo 100%, grageas bañadas con chocolate al 60% cacao, café molido 100% arábica, polvo de cacao 100% natural y miel de abeja pura o cruda 100% natural.</p>
          <div className="mt-9 flex flex-wrap justify-center gap-3">
            <a href="#productos" className="gold-btn px-10 py-4 text-sm font-bold uppercase tracking-[0.35em]">Ver productos</a>
          </div>
        </div>
      </section>
      <section id="destacados" className="scroll-mt-24 px-5 py-20 md:py-28">
        <div className="mx-auto max-w-6xl text-center">
          <Eyebrow>Los favoritos</Eyebrow>
          <h2 className="mt-5 font-serif text-4xl font-semibold uppercase leading-[1] text-secondary sm:text-5xl md:text-6xl">Productos destacados</h2>
          <div className="mt-12 grid grid-cols-2 justify-items-center gap-x-4 gap-y-10 md:grid-cols-4 [&_article]:w-full">
            {featured.map((p, i) => <ProductCard key={productKey(p)} p={p} index={i} qty={cart.find((l) => l.name === productKey(p))?.qty ?? 0} onAdd={() => add(p)} />)}
          </div>
        </div>
      </section>

      <section id="productos" className="scroll-mt-24 px-5 py-20">
        <div className="mx-auto max-w-6xl text-center">
          <Eyebrow>Descubre</Eyebrow>
          <h2 className="mt-4 font-serif text-5xl font-semibold uppercase text-secondary md:text-6xl">Nuestros productos</h2>
          <div className="mt-8 flex justify-start gap-2 overflow-x-auto pb-2 sm:justify-center">
            {categories.map((c) => (
              <button key={c.id} onClick={() => setCat(c.id)} className={`shrink-0 border px-5 py-2 text-xs font-semibold uppercase tracking-[0.2em] transition-colors ${cat === c.id ? "border-secondary bg-secondary text-secondary-foreground" : "border-primary/50 text-secondary hover:border-secondary"}`}>
                {c.label}
              </button>
            ))}
          </div>
          <div className="relative mt-12">
            <button aria-label="Anterior" onClick={() => slide(-1)} className="absolute -left-2 top-1/3 z-10 hidden h-11 w-11 place-items-center rounded-full border border-primary bg-background text-secondary shadow-md hover:bg-primary md:grid"><ChevronLeft className="h-5 w-5" /></button>
            <div ref={track} className="flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-smooth pb-4 text-left [scrollbar-width:thin]">
              {shown.map((p, i) => <ProductCard key={productKey(p)} p={p} index={i} qty={cart.find((l) => l.name === productKey(p))?.qty ?? 0} onAdd={() => add(p)} />)}
            </div>
            <button aria-label="Siguiente" onClick={() => slide(1)} className="absolute -right-2 top-1/3 z-10 hidden h-11 w-11 place-items-center rounded-full border border-primary bg-background text-secondary shadow-md hover:bg-primary md:grid"><ChevronRight className="h-5 w-5" /></button>
          </div>
        </div>
      </section>

{SHOW_PROMOS && (
   <section id="navidad" className="xmas-bg scroll-mt-24 px-5 py-20 md:py-28">
    <div className="mx-auto mb-14 max-w-6xl text-center">
          <h2 className="font-serif text-4xl font-semibold uppercase leading-none text-secondary sm:text-5xl md:text-6xl">Navidad</h2>
          <span aria-hidden className="mx-auto mt-5 block h-px w-24 bg-primary" />
        </div>
  <div className="mx-auto grid max-w-6xl items-center gap-10 md:grid-cols-2">
    <img src="/images/promocion-navidad.jpeg" alt="Combo Navidad" loading="lazy" className="promo-float h-auto w-full" />
    <Frame className="photo-reveal bg-cream p-8 md:p-12">
      <Eyebrow>Especial Navidad</Eyebrow>
      <h2 className="mt-5 font-serif text-4xl font-semibold uppercase leading-[1] text-secondary md:text-4xl xl:text-5xl">Una chocolatada para toda la familia</h2>
      <p className="mt-6 leading-relaxed text-muted-foreground"> ¡Llévate Tableta Extra Familiar de 200 g + 1 Gragea Mix de 100 g para regalar!</p>
      <div className="mt-6">
        <p className="flex items-baseline gap-3 font-display text-3xl font-semibold tracking-wide text-primary">
          {money(CHRISTMAS_COMBO.price)}
          <span className="text-lg font-normal text-muted-foreground line-through">{money(CHRISTMAS_COMBO.regularPrice)}</span>
        </p>
        <span className="mt-2 inline-block bg-yellow-300 px-3 py-1 font-display text-lg font-bold text-black">Descuento {money(CHRISTMAS_COMBO.regularPrice - CHRISTMAS_COMBO.price)}</span>
        <p className="mt-2 text-sm text-muted-foreground">{Math.round((1 - CHRISTMAS_COMBO.price / CHRISTMAS_COMBO.regularPrice) * 100)}% de descuento · Precio regular {money(CHRISTMAS_COMBO.regularPrice)}</p>
      </div>
      <button onClick={() => { change(CHRISTMAS_COMBO.name, CHRISTMAS_COMBO.price, 1, "/images/promocion-navidad.jpeg"); setCartOpen(true); }} className="gold-btn mt-8 px-10 py-4 text-sm font-bold uppercase tracking-[0.3em]">
        Agregar combo
      </button>
    </Frame>
  </div>
</section>
)}
    {SHOW_PROMOS && (
      <section id="promociones" className="xmas-bg scroll-mt-24 px-5 py-20 md:py-28">
        <div className="mx-auto mb-14 max-w-6xl text-center">
          <h2 className="font-serif text-4xl font-semibold uppercase leading-none text-secondary sm:text-5xl md:text-6xl">Promociones</h2>
          <span aria-hidden className="mx-auto mt-5 block h-px w-24 bg-primary" />
        </div>
        <div className="mx-auto grid max-w-6xl items-center gap-10 md:grid-cols-2">
          <img src="/images/promocion-trio.jpeg" alt="Trío chocolatero navideño" loading="lazy" className="promo-float h-auto w-full" />
          <Frame className="photo-reveal bg-cream p-8 md:p-12">
            <Eyebrow>Promoción navideña</Eyebrow>
            <h2 className="mt-5 font-serif text-4xl font-semibold uppercase leading-[1] text-secondary md:text-4xl xl:text-5xl">Trío chocolatero navideño</h2>
            <p className="mt-6 leading-relaxed text-muted-foreground">
              ¡Llévate 1 Tableta Familiar 100&nbsp;g + 2 Grageas de Nibs de 50&nbsp;g para regalar!
            </p>
            <div className="mt-6">
              <p className="flex items-baseline gap-3 font-display text-3xl font-semibold tracking-wide text-primary">
                {money(TRIO_NAVIDENO.price)}
                <span className="text-lg font-normal text-muted-foreground line-through">{money(TRIO_NAVIDENO.regularPrice)}</span>
              </p>
              <span className="mt-2 inline-block bg-yellow-300 px-3 py-1 font-display text-lg font-bold text-black">Descuento {money(TRIO_NAVIDENO.regularPrice - TRIO_NAVIDENO.price)}</span>
              <p className="mt-2 text-sm text-muted-foreground">Más del 10% de descuento · Precio regular {money(TRIO_NAVIDENO.regularPrice)}</p>
            </div>
            <button onClick={() => { change(TRIO_NAVIDENO.name, TRIO_NAVIDENO.price, 1, "/images/promocion-trio.jpeg"); setCartOpen(true); }} className="gold-btn mt-8 px-10 py-4 text-sm font-bold uppercase tracking-[0.3em]">
              Agregar promoción
            </button>
          </Frame>
        </div>
      </section>)}

      <section id="nosotros" className="lattice scroll-mt-24 px-5 py-20 text-center">
        <Eyebrow>Nuestro origen</Eyebrow>
        <h2 className="mt-4 font-serif text-5xl font-semibold uppercase text-secondary">Desde Tocache</h2>
        <p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-muted-foreground">Nuestro cacao  de tipo criollo nace en Tocache, San Martín. Compartimos nuestros productos de nuestras tierras a la mesa de cada familia: verdadero chocolate y sus derivados, desde 2023.</p>
        <div className="mx-auto mt-12 grid max-w-5xl grid-cols-1 gap-5 sm:grid-cols-3">
          {[
            { img: cacaoArbol.url, t: "La mazorca en el árbol" },
            { img: mazorca.url, t: "El grano fresco" },
            { img: granos.url, t: "Granos fermentados y tostados" },
          ].map(({ img, t }, i) => (
            <figure key={t} className="photo-reveal group sm:even:pt-12" style={{ transitionDelay: `${i * 140}ms` }}>
              <Frame className="p-2"><div className="overflow-hidden"><img src={img} alt={`${t} — cacao de Tocache`} loading="lazy" className="ease-[cubic-bezier(0.2,0.7,0.2,1)] aspect-[3/4] w-full object-cover transition-transform duration-[1200ms] motion-safe:group-hover:scale-110" /></div></Frame>
              <figcaption className="mt-4 font-serif text-lg font-semibold uppercase tracking-wide text-secondary">{t}</figcaption>
            </figure>
          ))}
        </div>
        <div className="mx-auto mt-16 max-w-5xl bg-chocolate p-5 md:p-8">
  <div className="grid gap-px border border-primary bg-primary md:grid-cols-3">
    {[
      { top: "Desde el", big: "2023", bottom: "Del campo a tu mesa" },
      { top: "Con", big: "1.5K", bottom: "Clientes satisfechos" },
      { top: "Más de", big: "12K", bottom: "Grageas bañadas con chocolate al 60% cacao vendidas" },
    ].map((s) => (
      <div key={s.big} className="bg-cream px-6 py-10 text-center">
        <p className="text-sm tracking-[0.3em] text-secondary/80">{s.top}</p>
        <p className="mt-3 font-serif text-6xl font-semibold leading-none text-secondary">{s.big}</p>
        <p className="mt-4 text-xs font-semibold uppercase tracking-[0.25em] text-secondary/80">{s.bottom}</p>
      </div>
    ))}
  </div>
</div>
      </section>

      <section id="contacto" className="mx-auto max-w-6xl scroll-mt-24 px-5 py-20 text-center">
        <Eyebrow>Hablemos</Eyebrow>
        <h2 className="mt-4 font-serif text-5xl font-semibold uppercase text-secondary">Contáctanos</h2>
        <div className="mt-10 grid gap-4 text-left sm:grid-cols-3">
          {[
            { icon: Phone, t: "WhatsApp / Teléfono", v: "+51 960 818 311", href: `https://wa.me/${WHATSAPP_NUMBER}` },
            { icon: Mail, t: "Correo", v: "ventasincaicos@gmail.com", href: "mailto:ventasincaicos@gmail.com" },
            { icon: Facebook, t: "Facebook", v: "facebook.com/INCANOR", href: "https://www.facebook.com/INCANOR" },
          ].map(({ icon: Icon, t, v, href }) => (
            <a key={t} href={href} target="_blank" rel="noreferrer" className="flex items-center gap-4 border border-primary/40 p-5 transition-colors hover:border-secondary">
              <Icon className="h-6 w-6 shrink-0 text-primary" />
              <div className="min-w-0"><p className="text-xs uppercase tracking-widest text-muted-foreground">{t}</p><p className="truncate font-semibold text-secondary">{v}</p></div>
            </a>
          ))}
        </div>
      </section>

      <footer className="bg-chocolate py-10 text-center text-xs uppercase tracking-[0.3em] text-primary/80">
        © {new Date().getFullYear()} Granos Incaico's · #VerdaderoChocolate
      </footer>

      <a href={`https://wa.me/${WHATSAPP_NUMBER}`} target="_blank" rel="noreferrer" aria-label="Escríbenos por WhatsApp" className="fixed bottom-5 right-5 z-40 grid h-14 w-14 place-items-center rounded-full bg-accent text-accent-foreground shadow-xl transition-transform hover:scale-110">
        <MessageCircle className="h-7 w-7" />
      </a>
    </div>
  );
}
