(() => {
  const { categorie, lavori } = window.BC;
  const $ = (s) => document.querySelector(s);
  const nomeCat = Object.fromEntries(categorie.map(c => [c.id, c.nome]));

  /* Filtri e mosaico */
  const filtri = $("#filtri"), mosaico = $("#mosaico");
  const bottone = (id, nome) => `<button type="button" data-cat="${id}" aria-pressed="${id === "tutti"}">${nome}</button>`;
  filtri.innerHTML = bottone("tutti", "Tutti") + categorie.map(c => bottone(c.id, c.nome)).join("");
  mosaico.innerHTML = lavori.map((l, i) => `
    <li class="pezzo${l.grande ? " grande" : ""}" data-cat="${l.cat}">
      <button type="button" class="apri" data-i="${i}" aria-label="Ingrandisci: ${l.titolo}">
        <img src="img/${l.img}.webp" width="${l.w}" height="${l.h}" loading="lazy" alt="${l.titolo}">
      </button>
      <p><strong>${l.titolo}</strong><span>${nomeCat[l.cat]}</span></p>
    </li>`).join("");

  const filtra = (cat) => {
    filtri.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", b.dataset.cat === cat));
    mosaico.querySelectorAll(".pezzo").forEach(p => { p.hidden = cat !== "tutti" && p.dataset.cat !== cat; });
  };
  filtri.addEventListener("click", e => { const b = e.target.closest("button"); if (b) filtra(b.dataset.cat); });

  /* Vista ingrandita */
  const vista = $("#vista");
  mosaico.addEventListener("click", e => {
    const b = e.target.closest(".apri"); if (!b) return;
    const l = lavori[b.dataset.i];
    $("#vista-img").src = `img/${l.img}.webp`; $("#vista-img").alt = l.titolo;
    $("#vista-testo").textContent = `${l.titolo} · ${nomeCat[l.cat]}`;
    vista.showModal();
  });
  vista.addEventListener("click", e => { if (e.target === vista) vista.close(); });

  /* Servizi */
  $("#elenco-servizi").innerHTML = categorie.map(c => `
    <li>
      <img src="img/${c.foto}.webp" width="${c.w}" height="${c.h}" loading="lazy" alt="${c.servizio}">
      <div>
        <h3>${c.servizio}</h3>
        ${c.testo.map(t => `<p>${t}</p>`).join("")}
        ${c.elenco ? `<ul>${c.elenco.map(t => `<li>${t}</li>`).join("")}</ul>` : ""}
        ${c.dopo ? `<p>${c.dopo}</p>` : ""}
        <a href="#lavori" data-cat="${c.id}">Vedi i lavori di ${c.nome.toLowerCase()}</a>
      </div>
    </li>`).join("");
  $("#elenco-servizi").addEventListener("click", e => { const a = e.target.closest("a[data-cat]"); if (a) filtra(a.dataset.cat); });
  $("#servizio").insertAdjacentHTML("beforeend", categorie.map(c => `<option>${c.servizio}</option>`).join("") + "<option>Altro</option>");

  /* Laboratorio */
  $("#laboratorio").innerHTML = window.BC.laboratorio.map(m => `
    <li><img src="img/${m.img}.webp" width="${m.w}" height="${m.h}" loading="lazy" alt="${m.nome}"><span>${m.nome}</span></li>`).join("");

  /* Brochure */
  const pagine = Array.from({ length: 13 }, (_, i) => String(i + 1).padStart(2, "0"));
  $("#sfoglia").innerHTML = pagine.map(n => `
    <li><button type="button" class="apri-pagina" data-n="${n}" aria-label="Ingrandisci pagina ${Number(n)}">
      <img src="img/brochure/pagina-${n}.webp" width="900" height="900" loading="lazy" alt="Brochure BC Graph, pagina ${Number(n)}">
    </button></li>`).join("");
  $("#sfoglia").addEventListener("click", e => {
    const b = e.target.closest(".apri-pagina"); if (!b) return;
    $("#vista-img").src = `img/brochure/pagina-${b.dataset.n}.webp`; $("#vista-img").alt = `Brochure, pagina ${Number(b.dataset.n)}`;
    $("#vista-testo").textContent = `Brochure 2026 · pagina ${Number(b.dataset.n)} di 13`;
    vista.showModal();
  });

  /* Comparse allo scorrimento */
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add("visto"); io.unobserve(en.target); } }), { rootMargin: "0px 0px -8% 0px" });
    document.querySelectorAll(".intesta, .servizi-intro, .elenco-servizi > li, .chi-foto, .chi-testo, .laboratorio, .brochure-testo, .contatti > *").forEach(el => { el.classList.add("compare"); io.observe(el); });
  }

  /* Modulo */
  const modulo = $("#modulo"), stato = $("#stato");
  const regole = {
    nome: v => v.trim().length > 1 || "Scrivi il tuo nome.",
    email: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) || "Controlla l'indirizzo email.",
    messaggio: v => v.trim().length > 9 || "Scrivi almeno qualche parola sul progetto."
  };
  const segna = (id, msg) => { const c = $("#" + id); c.setAttribute("aria-invalid", !!msg); if (msg) c.setAttribute("aria-describedby", id + "-err"); $("#" + id + "-err").textContent = msg || ""; };
  modulo.addEventListener("submit", async e => {
    e.preventDefault();
    let primo = null;
    for (const [id, f] of Object.entries(regole)) { const r = f(modulo[id].value); segna(id, r === true ? "" : r); if (r !== true && !primo) primo = id; }
    const p = modulo.privacy.checked; segna("privacy", p ? "" : "Serve il consenso per risponderti.");
    if (!p && !primo) primo = "privacy";
    if (primo) { $("#" + primo).focus(); return; }
    const btn = modulo.querySelector("button[type=submit]");
    btn.disabled = true; stato.className = "stato"; stato.textContent = "Invio in corso…";
    try {
      const r = await fetch(modulo.action, { method: "POST", body: new FormData(modulo), headers: { Accept: "application/json" } });
      const j = await r.json().catch(() => ({}));
      if (!r.ok || !j.ok) throw new Error(j.errore || "");
      modulo.reset(); stato.className = "stato ok"; stato.textContent = "Richiesta inviata. Ti rispondiamo al più presto.";
    } catch (err) {
      stato.className = "stato ko";
      stato.textContent = (err.message || "Invio non riuscito.") + " Puoi chiamarci allo 06 92043835 o scrivere a bcgraph.snc@gmail.com.";
    } finally { btn.disabled = false; }
  });
})();
(() => { const t = document.querySelector(".testata"); const f = () => t.classList.toggle("scorsa", scrollY > 8); addEventListener("scroll", f, { passive: true }); f(); })();
