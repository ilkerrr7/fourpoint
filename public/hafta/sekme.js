// Plan sayfasının sekmeleri. Her bölüm (id) bir sekmeye aittir; sayfadaki #bölüm bağlantıları doğru sekmeyi açıp oraya gider.
// sekmeler: [[ad, [bölüm id'leri]]]. Sayfada olmayan bölüm atlanır, bölümü kalmayan sekme görünmez. acilinca(ilk bölüm) her sekme açılışında çağrılır.
export function sekmeKur({ sekmeler, az, acilinca }) {
  const S = sekmeler.map(([ad, L]) => [ad, L.filter((id) => document.getElementById(id))]).filter(([, L]) => L.length), nav = document.querySelector("header.ust nav"); let acik = -1;
  nav.setAttribute("aria-label", "Sekmeler"); nav.innerHTML = S.map(([ad, L]) => `<a href="#${L[0]}">${ad}</a>`).join("");
  function git(hash, ilk) {
    const id = decodeURIComponent(hash.slice(1)), hedef = document.getElementById(id); let i = hedef ? S.findIndex(([, L]) => L.some((x) => document.getElementById(x).contains(hedef))) : 0; if (i < 0) return false;
    const yeni = i !== acik; if (yeni) {
      acik = i; S.forEach(([, L], n) => L.forEach((x) => (document.getElementById(x).hidden = n !== i)));
      [...nav.children].forEach((a, n) => (n === i ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")));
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
