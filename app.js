const { U, AMAC, GUN, KAT, WA } = JSON.parse(document.getElementById('veri').textContent);
const tl = n => n.toLocaleString('tr-TR') + ' TL';
const img = id => `img/urun/${id}.jpg`;
const ikon = n => `<svg aria-hidden="true"><use href="#i-${n}"/></svg>`;
const az = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = s => document.querySelector(s);

const sonuc = $('.sonuc');
const amaclar = $('.amaclar');
let amac = amaclar.querySelector('[aria-pressed="true"]').dataset.amac;

function ciz(sec) {
  const [, ls, cip, ton] = AMAC[amac];
  const id = ls[sec];
  const [ad] = U[id];
  sonuc.innerHTML = `<div class="yelpaze" data-ton="${ton}" data-sec="${sec}">${ls.map((x, n) =>
    `<button type="button" class="yaprak y${n}" data-sec="${n}" aria-label="${U[x][0]}, ${tl(U[x][1])}"${n === sec ? ' aria-current="true"' : ''}><img src="${img(x)}" alt="${U[x][0]}" width="540" height="720" decoding="async"></button>`).join('')}</div>
    <div class="ray" role="radiogroup" aria-label="Bütçe">${ls.map((x, n) =>
    `<button type="button" role="radio" aria-checked="${n === sec}" data-sec="${n}"><b>${(ton ? ['Sade', 'Orta', 'Büyük'] : ['Uygun', 'Önerilen', 'Gösterişli'])[n]}</b><span>${tl(U[x][1])}</span></button>`).join('')}</div>
    <h3 class="oneri-ad">${ad}</h3>
    ${cip ? `<p class="cip">${cip}</p>` : ''}
    <button type="button" class="dugme" data-gonder="${id}">${ikon('shopping-bag')}<span>${ton ? 'Çelengi seç' : 'Bunu gönder'}</span></button>
    <a class="wp-sor" href="https://wa.me/${WA}?text=${encodeURIComponent(ad + ' hakkında bilgi almak istiyorum')}" rel="noopener">WhatsApp'tan sor</a>`;
}

// Yalnız seçim değişince yelpazeyi döndür; içerik yeniden çizilmez, kartlar yerinde döner.
function sec(n) {
  const y = sonuc.querySelector('.yelpaze');
  const [, ls] = AMAC[amac];
  y.dataset.sec = n;
  y.querySelectorAll('.yaprak').forEach(b => b.toggleAttribute('aria-current', +b.dataset.sec === n));
  sonuc.querySelectorAll('.ray [data-sec]').forEach(b => b.setAttribute('aria-checked', +b.dataset.sec === n));
  const id = ls[n];
  sonuc.querySelector('.oneri-ad').textContent = U[id][0];
  sonuc.querySelector('[data-gonder]').dataset.gonder = id;
  sonuc.querySelector('.wp-sor').href = `https://wa.me/${WA}?text=${encodeURIComponent(U[id][0] + ' hakkında bilgi almak istiyorum')}`;
}

amaclar.addEventListener('click', e => {
  const f = e.target.closest('.fazla');
  if (f) {
    const ac = f.getAttribute('aria-expanded') !== 'true';
    amaclar.querySelectorAll('[data-fazla]').forEach(li => li.hidden = !ac && !li.querySelector('[aria-pressed="true"]'));
    f.setAttribute('aria-expanded', ac);
    f.textContent = ac ? 'Daha az' : 'Daha fazla';
    return;
  }
  const b = e.target.closest('[data-amac]');
  if (!b) return;
  amac = b.dataset.amac;
  amaclar.querySelectorAll('[data-amac]').forEach(x => x.setAttribute('aria-pressed', x === b));
  ciz(1);
  const d = sonuc.querySelector('.dugme').getBoundingClientRect();
  if (d.bottom > innerHeight - 80) scrollBy({ top: d.bottom - innerHeight + 110, behavior: az ? 'auto' : 'smooth' });
});

sonuc.addEventListener('click', e => {
  const b = e.target.closest('[data-sec]');
  if (b) sec(+b.dataset.sec);
});

const raf = $('.raf');
const kart = (id, n) => `<li class="kart k${n % 5}"><span class="kart-foto"><img src="${img(id)}" alt="${U[id][0]}" width="540" height="720" loading="lazy" decoding="async"></span>
  <h3>${U[id][0]}</h3><p>${tl(U[id][1])}</p>
  <button type="button" class="kart-ekle" data-gonder="${id}" aria-label="${U[id][0]}: bunu gönder">Bunu gönder</button></li>`;
$('.gun-ray').addEventListener('click', e => {
  const b = e.target.closest('[data-gun]');
  if (!b) return;
  raf.innerHTML = GUN[b.dataset.gun].map(kart).join('');
  document.querySelectorAll('[data-gun]').forEach(x => x.setAttribute('aria-selected', x === b));
});

// aksan katlama + ürünü taşıyan amaç adları: "gul", "celenk", "sevgili" de bulunur
const katla = s => s.toLocaleLowerCase('tr').replace(/[çğıöşüâî]/g, c => 'cgiosuai'['çğıöşüâî'.indexOf(c)]);
const ara_metni = Object.fromEntries(Object.keys(U).map(id => [id, katla([U[id][0], ...Object.values(AMAC).filter(a => a[1].includes(id)).map(a => a[0]), id.includes('cenaze') || id.includes('duvak') ? 'celenk' : ''].join(' '))]));
document.addEventListener('click', e => {
  const k = e.target.closest('[data-kat]');
  if (!k) return;
  raf.innerHTML = KAT[k.dataset.kat].map(kart).join('');
  document.querySelectorAll('[data-gun]').forEach(x => x.setAttribute('aria-selected', false));
});

$('.ara').addEventListener('submit', e => {
  e.preventDefault();
  const q = e.target.q.value.trim();
  if (!q) return;
  const bul = Object.keys(U).filter(id => ara_metni[id].includes(katla(q)));
  raf.innerHTML = bul.length ? bul.map(kart).join('')
    : `<li class="bos">“${e.target.q.value}” için hazır ürün göremedik. <a href="https://wa.me/${WA}?text=${encodeURIComponent(e.target.q.value + ' var mı?')}">WhatsApp'tan sorun</a>, dükkânda varsa hazırlayalım.</li>`;
  document.querySelectorAll('[data-gun]').forEach(x => x.setAttribute('aria-selected', false));
  $('#gunler').scrollIntoView({ behavior: az ? 'auto' : 'smooth' });
  e.target.q.blur();
});

const dlg = $('#siparis');
const form = dlg.querySelector('form');
let secili = null;
document.addEventListener('click', e => {
  const b = e.target.closest('[data-gonder]');
  if (!b) return;
  secili = b.dataset.gonder;
  const [ad, fiyat] = U[secili];
  dlg.querySelector('.sip-urun img').src = img(secili);
  dlg.querySelector('#sip-b').textContent = ad;
  dlg.querySelector('.sip-urun p').textContent = tl(fiyat);
  const d = new Date(); form.gun.min = new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
  const kurdele = /cenaze|duvak|marginata|yukka|pakira/.test(secili);
  dlg.querySelector('.not-etiket').textContent = kurdele ? 'Kurdele yazısı' : 'Kart notu';
  form.not.required = kurdele;
  dlg.querySelector('.sip-durum').hidden = true;
  form.querySelector('.dugme-wp span').textContent = 'Siparişi WhatsApp\'tan gönder';
  dlg.showModal();
});
dlg.addEventListener('click', e => { if (e.target === dlg || e.target.closest('.kapat')) dlg.close(); });
form.addEventListener('submit', e => {
  e.preventDefault();
  if (!form.reportValidity()) return;
  const f = form.elements;
  const [ad, fiyat] = U[secili];
  const metin = [`Sipariş: ${ad} (${tl(fiyat)})`, `Gönderen: ${f.gonderen.value}`, `Teslim: ${f.gun.value.split('-').reverse().join('.')}, ${f.ilce.value}`, `Alıcı: ${f.alici.value}, ${f.tel.value}`, `Adres: ${f.adres.value}`, f.not.value && `${dlg.querySelector('.not-etiket').textContent}: ${f.not.value}`].filter(Boolean).join('\n');
  window.open(`https://wa.me/${WA}?text=${encodeURIComponent(metin)}`, '_blank', 'noopener');
  dlg.querySelector('.sip-durum').hidden = false;
  form.querySelector('.dugme-wp span').textContent = 'WhatsApp\'ı yeniden aç';
});

const araBtn = $('.ara-ac');
araBtn.addEventListener('click', () => {
  const ac = araBtn.getAttribute('aria-expanded') !== 'true';
  araBtn.setAttribute('aria-expanded', ac);
  $('.ust').classList.toggle('ara-acik', ac);
  if (ac) $('#ara').focus();
});
const menuBtn = $('.menu-ac');
menuBtn.addEventListener('click', () => {
  const ac = menuBtn.getAttribute('aria-expanded') !== 'true';
  menuBtn.setAttribute('aria-expanded', ac);
  $('#menu').classList.toggle('acik', ac);
});
$('#menu').addEventListener('click', e => { if (e.target.closest('a') && menuBtn.getAttribute('aria-expanded') === 'true') menuBtn.click(); });

for (const [k, v] of Object.entries(AMAC)) console.assert(v[1].length === 3 && v[1].every(id => U[id]), 'amaç eksik ürün', k);
