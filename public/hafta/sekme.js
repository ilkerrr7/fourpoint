// Plan sayfasının sekmeleri. Her bölüm (id) bir sekmeye aittir; sayfadaki #bölüm bağlantıları doğru sekmeyi açıp oraya gider.
// sekmeler: [[ad, [bölüm id'leri]]]. Sayfada olmayan bölüm atlanır, bölümü kalmayan sekme görünmez. acilinca(ilk bölüm) her sekme açılışında çağrılır.
export function sekmeKur({ sekmeler, az, acilinca }) {
  const S = sekmeler.map(([ad, L]) => [ad, L.filter((id) => document.getElementById(id))]).filter(([, L]) => L.length), nav = document.querySelector("header.ust nav"); let acik = -1;
  nav.setAttribute("aria-label", "Sekmeler"); nav.innerHTML = S.map(([ad, L]) => `<a href="#${L[0]}">${ad}</a>`).join("");
  // Her sekmenin sonunda sıradaki sekme önerilir, son sekme başa döner.
  const sonra = document.createElement("a"); sonra.className = "snr"; document.querySelector("main").after(sonra);
  function git(hash, ilk) {
    const id = decodeURIComponent(hash.slice(1)), hedef = document.getElementById(id); let i = hedef ? S.findIndex(([, L]) => L.some((x) => document.getElementById(x).contains(hedef))) : 0; if (i < 0) return false;
    const yeni = i !== acik; if (yeni) {
      acik = i; S.forEach(([, L], n) => L.forEach((x) => (document.getElementById(x).hidden = n !== i)));
      [...nav.children].forEach((a, n) => (n === i ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")));
      const n = (i + 1) % S.length; sonra.hidden = S.length < 2; sonra.setAttribute("href", `#${S[n][1][0]}`); sonra.innerHTML = `<span class="w"><small>${n ? "Sıradaki bölüm" : "Başa dönün"}</small><b>${S[n][0]}</b></span>`;
      const a = nav.children[i]; nav.scrollTo({ left: a.offsetLeft - nav.offsetLeft - nav.clientWidth / 2 + a.offsetWidth / 2, behavior: ilk || az.matches ? "auto" : "smooth" }); acilinca?.(S[i][1][0]);
    }
    if (ilk && !hedef) return true;
    if (!hedef || id === S[i][1][0]) scrollTo({ top: 0, behavior: yeni || az.matches ? "instant" : "smooth" }); else hedef.scrollIntoView({ behavior: yeni || az.matches ? "instant" : "smooth" });
    return true;
  }
  document.addEventListener("click", (e) => { const a = e.target.closest('a[href^="#"]'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey || a.hash.length < 2) return; if (git(a.hash)) { e.preventDefault(); if (location.hash !== a.hash) history.pushState(null, "", a.hash); } });
  addEventListener("popstate", () => git(location.hash || `#${S[0][1][0]}`)); git(location.hash || "#", true);
  return { git };
}

/** Alt bilgideki küçük işaret: sırayla dönüşür. Ağır cihazda ya da 3B yoksa yalnız yazı kalır. */
export function altLogo(FP) {
  const k = document.querySelector("#alt-logo"); k.innerHTML = `<i></i><span>4point</span>`;
  FP.mount(k.firstChild, { bicim: "logo", dizi: ["logo", "oynat", "grafik", "mesaj"], bekle: 2.6, renk: "koyu", golge: false, boy: 0.9, egim: [-0.12, 0.3] });
}
