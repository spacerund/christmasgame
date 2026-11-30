// Flikkerende kaarsen: een warme gloed over de wazige vlammen in de Kling-video, plus een zacht schijnsel rond
// elke kandelaar dat met zijn vlammen mee ademt. Posities gemeten in rust-loop.mp4 (procenten van het beeld).
(() => {
  const KAARS = {
    vlammen: [[2.7, 37.8], [6.0, 34.5], [9.2, 38.2], [87.0, 50.7], [89.7, 47.0], [92.4, 51.0]],
    schijnsels: [[6.0, 37.0, [0, 1, 2]], [89.7, 49.5, [3, 4, 5]]],   // midden van de kandelaar + welke vlammen
    basis: 0.28, flakker: 0.42, schijnBasis: 0.55, schijnFlakker: 0.45,
  };
  // Kerstman (29 nov): kandelaar links naast de boom en de kaars rechts bij de boekenkast, gemeten in video/kerst/rust-loop.mp4
  if (window.__thema === 'kerst') Object.assign(KAARS, {
    vlammen: [[19.2, 37.1], [21.5, 41.8], [86.0, 43.8]],
    schijnsels: [[20.3, 40.5, [0, 1]], [86.0, 45.5, [2]]],
  });
  const laag = document.getElementById('kaarsen'); if (!laag) return;
  const maak = (cls, [x, y]) => { const i = document.createElement('i'); i.className = cls; i.style.left = x + '%'; i.style.top = y + '%'; laag.append(i); return i; };
  const schijn = KAARS.schijnsels.map(s => ({ el: maak('schijn', s), vlammen: s[2] }));
  const vlam = KAARS.vlammen.map(p => ({ el: maak('vlam', p), nu: 0.5, doel: 0.5, snel: 0.15, volgende: 0 }));
  // De stapjes per beeld zijn afgesteld op 60 beelden per seconde. beelden() geeft een teller die zegt hoeveel van die beelden er
  // sinds de vorige keer voorbij zijn (1 op een gewoon scherm, een half op 120 Hz), zodat het op elk scherm even snel flakkert.
  const beelden = () => { let vorige = 0; return t => { const f = Math.min(3, (t - vorige) * .06); vorige = t; return f; }; };
  const sinds = beelden();
  function stap(t) {
    const f = sinds(t);
    for (const v of vlam) {
      if (t > v.volgende) {   // nieuw doel: meestal rustig, af en toe een flakkering
        const ruk = Math.random() < 0.12;
        v.doel = ruk ? Math.random() * 0.4 : 0.55 + Math.random() * 0.45;
        v.snel = ruk ? 0.35 : 0.06 + Math.random() * 0.1;
        v.volgende = t + (ruk ? 60 : 90 + Math.random() * 260);
      }
      v.nu += (v.doel - v.nu) * (1 - Math.pow(1 - v.snel, f));
      v.el.style.opacity = (KAARS.basis + KAARS.flakker * v.nu).toFixed(3);
      v.el.style.transform = `translate(-50%, -50%) scale(${(0.92 + 0.14 * v.nu).toFixed(3)}, ${(0.9 + 0.2 * v.nu).toFixed(3)})`;
    }
    for (const s of schijn) {
      const gem = s.vlammen.reduce((a, i) => a + vlam[i].nu, 0) / s.vlammen.length;
      s.el.style.opacity = (KAARS.schijnBasis + KAARS.schijnFlakker * gem).toFixed(3);
    }
    requestAnimationFrame(stap);
  }
  requestAnimationFrame(stap);

  // Kerstboom (29 nov, Daniels idee): de lampjes fonkelen, elk in een eigen tempo. Gemeten in video/rust-loop.mp4 (lichtste
  // punten in de boom, % van het beeld). Alleen oplichten: een gloed over het lampje, nooit donkerder dan de video.
  const LAMPJES = [[4.9, 13.5], [8.9, 16.7], [4.8, 19.0], [7.7, 21.0], [10.6, 25.1], [10.2, 33.5], [1.8, 35.4], [11.8, 35.8], [3.3, 39.6],
    [12.5, 40.9], [9.1, 41.8], [7.1, 42.5], [2.5, 43.0], [11.8, 46.1], [4.8, 51.2], [2.1, 52.4], [8.0, 54.6], [3.6, 60.3],
    [7.2, 6.3], [8.5, 10.6], [7.8, 9.5], [7.8, 12.4], [11.4, 18.9], [4.6, 27.3], [11.4, 30.6], [12.6, 45.8], [14.5, 54.4]];   // tweede ronde: zwakkere lampjes
  if (window.__thema === 'kerst') {
    const lamp = LAMPJES.map(p => ({ el: maak('lampje', p), fase: Math.random() * 7, tempo: 0.6 + Math.random() * 1.4, knip: 0 }));
    const sindsLamp = beelden();
    const fonkel = t => {
      const s = t / 1000, f = sindsLamp(t);
      for (const l of lamp) {
        if (l.knip <= 0 && Math.random() < 1 - Math.pow(1 - 0.0035, f)) l.knip = 1;   // af en toe een fel knipje (Daniel: tussen de eerste en tweede versie in)
        l.knip = Math.max(0, l.knip - 0.05 * f);
        const golf = 0.5 + 0.5 * Math.sin(s * l.tempo * 2.3 + l.fase);
        l.el.style.opacity = Math.min(1, 0.08 + 0.72 * golf * golf + 0.55 * l.knip).toFixed(3);
        l.el.style.transform = `translate(-50%, -50%) scale(${(0.85 + 0.25 * golf + 0.25 * l.knip).toFixed(3)})`;
      }
      requestAnimationFrame(fonkel);
    };
    requestAnimationFrame(fonkel);
  }
})();
