/* =========================================================
   PetVille — interações
   ⚠️ Troque pelo número real da clínica (DDI + DDD + número, só dígitos)
   ========================================================= */
const WHATSAPP = "554530255141";

document.documentElement.classList.add("js");

const abrirZap = (texto) => {
  const url = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texto)}`;
  window.open(url, "_blank", "noopener");
};

/* ---------- menu mobile ---------- */
const menuBtn = document.getElementById("menuBtn");
const nav = document.getElementById("nav");
const fecharMenu = () => {
  nav.classList.remove("aberto");
  menuBtn.setAttribute("aria-expanded", "false");
  menuBtn.setAttribute("aria-label", "Abrir menu");
};
menuBtn.addEventListener("click", () => {
  const aberto = nav.classList.toggle("aberto");
  menuBtn.setAttribute("aria-expanded", String(aberto));
  menuBtn.setAttribute("aria-label", aberto ? "Fechar menu" : "Abrir menu");
});
nav.querySelectorAll("a").forEach((a) => a.addEventListener("click", fecharMenu));
document.addEventListener("keydown", (e) => { if (e.key === "Escape") fecharMenu(); });

/* ---------- topo e botão flutuante ao rolar ---------- */
const topo = document.getElementById("topo");
const zap = document.getElementById("zapFlutuante");
const aoRolar = () => {
  const y = window.scrollY;
  topo.classList.toggle("rolou", y > 10);
  zap.classList.toggle("mostra", y > 600);
};
window.addEventListener("scroll", aoRolar, { passive: true });
aoRolar();
zap.addEventListener("click", (e) => {
  e.preventDefault();
  abrirZap("Olá! Vim pelo site da PetVille e gostaria de mais informações.");
});

/* ---------- revelação ao rolar (com pequeno escalonamento) ---------- */
const revelaveis = document.querySelectorAll(".revela");
const grupos = new Map();
revelaveis.forEach((el) => {
  const pai = el.parentElement;
  const i = grupos.get(pai) || 0;
  el.style.setProperty("--atraso", `${Math.min(i, 5) * 0.08}s`);
  grupos.set(pai, i + 1);
});
const io = new IntersectionObserver((entradas) => {
  entradas.forEach((en) => {
    if (en.isIntersecting) {
      en.target.classList.add("visivel", "desenha");
      io.unobserve(en.target);
    }
  });
}, { threshold: 0.15, rootMargin: "0px 0px -40px 0px" });
revelaveis.forEach((el) => io.observe(el));

/* traços soltos (fora de .revela) também se desenham */
document.querySelectorAll(".traco").forEach((t) => {
  if (t.closest(".revela")) return;
  const obs = new IntersectionObserver(([en]) => {
    if (en.isIntersecting) { t.classList.add("desenhado"); obs.disconnect(); }
  });
  obs.observe(t);
});

/* ---------- menu ativo conforme a seção ---------- */
const links = [...nav.querySelectorAll("a:not(.btn)")];
const secoes = links.map((a) => document.querySelector(a.getAttribute("href"))).filter(Boolean);
const ioNav = new IntersectionObserver((entradas) => {
  entradas.forEach((en) => {
    if (en.isIntersecting) {
      links.forEach((a) => a.classList.toggle("ativo", a.getAttribute("href") === `#${en.target.id}`));
    }
  });
}, { rootMargin: "-45% 0px -50% 0px" });
secoes.forEach((s) => ioNav.observe(s));

/* ---------- montador de banho & tosa ---------- */
const montador = document.getElementById("montador");
const resumoTxt = document.getElementById("resumoTxt");
const petNome = document.getElementById("petNome");

const lerPedido = () => {
  const porte = montador.querySelector('input[name="porte"]:checked').value;
  const servico = montador.querySelector('input[name="servico"]:checked').value;
  const extras = [...montador.querySelectorAll('input[name="extra"]:checked')].map((i) => i.value);
  return { porte, servico, extras };
};
const atualizarResumo = () => {
  const { porte, servico, extras } = lerPedido();
  let txt = `${servico} · porte ${porte.toLowerCase()}`;
  if (extras.length) txt += ` + ${extras.join(", ").toLowerCase()}`;
  resumoTxt.textContent = txt;
  resumoTxt.classList.remove("pulsa");
  void resumoTxt.offsetWidth; // reinicia a animação
  resumoTxt.classList.add("pulsa");
};
montador.addEventListener("change", (e) => { if (e.target.name) atualizarResumo(); });
atualizarResumo();

document.getElementById("enviarBanho").addEventListener("click", () => {
  const { porte, servico, extras } = lerPedido();
  const nome = petNome.value.trim();
  const linhas = [
    "Olá! Gostaria de agendar um banho & tosa 🐾",
    nome ? `Pet: ${nome}` : null,
    `Porte: ${porte}`,
    `Serviço: ${servico}`,
    extras.length ? `Extras: ${extras.join(", ")}` : null,
  ].filter(Boolean);
  abrirZap(linhas.join("\n"));
});

/* ---------- formulário de contato ---------- */
const form = document.getElementById("formContato");
const erro = document.getElementById("formErro");
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const d = new FormData(form);
  const faltando = ["tutor", "pet"].filter((k) => !String(d.get(k) || "").trim());
  form.querySelectorAll(".campo").forEach((c) => c.classList.remove("erro"));
  if (faltando.length) {
    faltando.forEach((k) => form.elements[k].closest(".campo").classList.add("erro"));
    erro.textContent = "Preencha seu nome e o nome do pet, por favor.";
    form.elements[faltando[0]].focus();
    return;
  }
  erro.textContent = "";
  const linhas = [
    `Olá! Meu nome é ${d.get("tutor").trim()}.`,
    `Pet: ${d.get("pet").trim()} (${d.get("especie")})`,
    `Assunto: ${d.get("motivo")}`,
    String(d.get("msg") || "").trim() ? `\n${d.get("msg").trim()}` : null,
  ].filter(Boolean);
  abrirZap(linhas.join("\n"));
});

/* ---------- ano no rodapé ---------- */
document.getElementById("ano").textContent = new Date().getFullYear();
