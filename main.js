const reduz = matchMedia("(prefers-reduced-motion: reduce)").matches;

// ---------- cortina de abertura ----------
const cortina = document.getElementById("cortina");
let aberta = false;
const abrir = () => {
  if (aberta) return; aberta = true;
  cortina.classList.add("sai"); document.body.classList.remove("carregando");
  setTimeout(() => cortina.remove(), 1200);
};
if (reduz) abrir(); else addEventListener("load", () => setTimeout(abrir, 700));
setTimeout(abrir, 3500);   // nunca prende a página

// ---------- rolagem suave (Lenis, como no Liv Sá e no Paçoca) ----------
let lenis = null;
if (!reduz && window.Lenis) {
  lenis = new Lenis({ lerp: .1 });
  const raf = t => { lenis.raf(t); requestAnimationFrame(raf); };
  requestAnimationFrame(raf);
  document.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener("click", e => {
    const alvo = document.querySelector(a.getAttribute("href"));
    if (alvo) { e.preventDefault(); lenis.scrollTo(alvo, { offset: -60 }); }
  }));
}

// ---------- fundo por seção: acende a camada da seção que está no meio da tela ----------
const camadas = Object.fromEntries([...document.querySelectorAll(".fundo-cam")].map(c => [c.dataset.f, c]));
let atual = "f0";
const io = new IntersectionObserver(es => es.forEach(en => {
  const f = en.target.dataset.fundo;
  if (!en.isIntersecting || f === atual) return;
  Object.entries(camadas).forEach(([k, c]) => { c.style.opacity = k === f ? 1 : 0; });
  atual = f;
}), { rootMargin: "-50% 0px -50% 0px" });
document.querySelectorAll("[data-fundo]").forEach(s => io.observe(s));

// ---------- mosaico: cada foto aparece de leve ao entrar (uma vez só) ----------
if (!reduz) {
  const pecas = [...document.querySelectorAll(".peca")];
  pecas.forEach(p => p.classList.add("revela"));
  const io2 = new IntersectionObserver(es => es.forEach(en => {
    if (!en.isIntersecting) return;
    en.target.style.transitionDelay = `${(pecas.indexOf(en.target) % 4) * 70}ms`;
    en.target.classList.add("visto"); io2.unobserve(en.target);
  }), { rootMargin: "0px 0px -10% 0px" });
  pecas.forEach(p => io2.observe(p));
}

// ---------- a cada quadro de rolagem: topo e títulos que engordam ----------
const topo = document.getElementById("topo");
const titulos = [...document.querySelectorAll(".morfo")];
let m = null;
const medir = () => { m = { tela: innerHeight }; };
const quadro = () => {
  const y = scrollY;
  topo.classList.toggle("solido", y > 40);
  if (!reduz) titulos.forEach(t => {                          // título engorda ao entrar na tela (Paçoca)
    const r = t.getBoundingClientRect();
    if (r.bottom < -100 || r.top > m.tela + 100) return;
    const p = Math.min(1, Math.max(0, (m.tela * .95 - r.top) / (m.tela * .45)));
    const e = 1 - Math.pow(1 - p, 3);
    t.style.setProperty("--wght", (300 + e * 200).toFixed(0));
  });
};
let pedido = false;
addEventListener("scroll", () => { if (!pedido) { pedido = true; requestAnimationFrame(() => { pedido = false; quadro(); }); } }, { passive: true });
addEventListener("resize", () => { medir(); quadro(); });
medir(); quadro();
