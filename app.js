const models = [
  {
    id: 'kichik', name: 'Kichik', area: 36, rooms: '1 xona, oshxona, hammom', price: 189e6, img: 'kichik.jpg',
    text: 'Dam olish kunlari uchun. Ikki kishi yoki yosh bolali oila uchun yetadi.', prod: '6–8 hafta', build: '5 kun'
  },
  {
    id: 'oilaviy', name: 'Oilaviy', area: 72, rooms: '2 yotoqxona, mehmonxona, hammom', price: 349e6, img: 'oilaviy.jpg',
    text: 'Eng koʻp buyurtma qilinadigan model. Yozda butun oila bilan yashasa boʻladi.', prod: '8–10 hafta', build: '7 kun'
  },
  {
    id: 'katta', name: 'Ikki qavatli', area: 120, rooms: '3 yotoqxona, 2 hammom, ayvon', price: 549e6, img: 'katta.jpg',
    text: 'Yil boʻyi yashash uchun. Ikkinchi qavatda balkonli yotoqxona.', prod: '10–12 hafta', build: '10 kun'
  }
];

const extras = {
  terrace: { 0: 0, 12: 18e6, 24: 33e6 },
  heat: { elektr: 0, pech: 9e6, pol: 21e6 },
  solar: { 0: 0, 3: 32e6, 5: 48e6 },
  region: { toshkent: 0, samarqand: 12e6, vodiy: 14e6, boshqa: 20e6 }
};

const labels = {
  heat: { elektr: 'Elektr konvektorlar', pech: 'Oʻtin pechi', pol: 'Issiq pol' },
  region: { toshkent: 'Toshkent viloyati', samarqand: 'Samarqand, Jizzax', vodiy: 'Fargʻona vodiysi', boshqa: 'Boshqa viloyatlar' }
};

const $ = (s) => document.querySelector(s);
const $$ = (s) => document.querySelectorAll(s);
const som = (n) => Math.round(n).toLocaleString('ru-RU').replace(/\u00a0/g, ' ') + ' soʻm';
const mln = (n) => (n / 1e6).toLocaleString('ru-RU', { maximumFractionDigits: 1 }) + ' mln soʻm';

let toastTimer;
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 3400);
}

function renderModels() {
  $('#models').innerHTML = models.map((m) => `
    <article class="model">
      <img src="img/${m.img}" alt="${m.name} model" loading="lazy" width="960" height="640">
      <div class="model-head">
        <h3>${m.name}</h3>
        <span class="area">${m.area} m²</span>
      </div>
      <p class="rooms">${m.rooms}</p>
      <p>${m.text}</p>
      <div class="model-foot">
        <span>${mln(m.price)}dan</span>
        <button class="link" data-pick="${m.id}">Shu modelni hisoblash <i class="fa-solid fa-arrow-down"></i></button>
      </div>
    </article>`).join('');

  $('#optModel').innerHTML = models.map((m, i) => `
    <label class="opt"><input type="radio" name="model" value="${m.id}" ${i === 1 ? 'checked' : ''}><span>${m.name}, ${m.area} m²</span></label>`).join('');
}

let current = {};
function recalc() {
  const f = $('#config');
  const v = (n) => f.querySelector(`input[name="${n}"]:checked`).value;
  const model = models.find((m) => m.id === v('model'));
  const terrace = v('terrace');
  const heat = v('heat');
  const solar = v('solar');
  const region = f.elements.region.value;

  const lines = [
    [`${model.name} uy, ${model.area} m²`, model.price],
    terrace !== '0' && [`Terassa ${terrace} m²`, extras.terrace[terrace]],
    heat !== 'elektr' && [labels.heat[heat], extras.heat[heat]],
    solar !== '0' && [`Quyosh panellari ${solar} kVt`, extras.solar[solar]],
    [`Yetkazish: ${labels.region[region]}`, extras.region[region]]
  ].filter(Boolean);

  const total = lines.reduce((s, [, p]) => s + p, 0);
  current = { model, total, lines };

  $('#total').textContent = som(total);
  $('#lines').innerHTML = lines.map(([n, p]) => `<li><span>${n}</span><span>${p ? mln(p) : 'bepul'}</span></li>`).join('');
  $('#tProd').textContent = model.prod;
  $('#tBuild').textContent = model.build;
}

function openModal(open) {
  $('#modal').classList.toggle('open', open);
  $('#modal').setAttribute('aria-hidden', String(!open));
}

document.addEventListener('DOMContentLoaded', () => {
  renderModels();
  recalc();
  $('#config').addEventListener('change', recalc);

  $('#models').addEventListener('click', (e) => {
    const b = e.target.closest('[data-pick]');
    if (!b) return;
    $(`input[name="model"][value="${b.dataset.pick}"]`).checked = true;
    recalc();
    $('#hisob').scrollIntoView({ behavior: 'smooth' });
  });

  $('#sendCalc').addEventListener('click', () => {
    $('#modalSummary').textContent = `${current.model.name} uy, jami taxminan ${som(current.total)}. Menejer qoʻngʻiroq qilib, uchastkani koʻrish vaqtini kelishadi.`;
    openModal(true);
  });
  $('#modalClose').addEventListener('click', () => openModal(false));
  $('#modal').addEventListener('click', (e) => { if (e.target.id === 'modal') openModal(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') openModal(false); });

  $('#leadForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const f = e.target;
    const name = f.elements.name.value.trim();
    const digits = f.elements.phone.value.replace(/\D/g, '');
    const err = f.querySelector('.form-error');
    if (name.length < 2) { err.textContent = 'Ismingizni yozing.'; f.elements.name.focus(); return; }
    if (!(digits.length === 9 || (digits.length === 12 && digits.startsWith('998')))) {
      err.textContent = 'Telefon raqam toʻliq emas. Masalan: +998 90 123 45 67';
      f.elements.phone.focus();
      return;
    }
    err.textContent = '';
    f.reset();
    openModal(false);
    toast(`Rahmat, ${name}! Menejer bugun yoki ertaga qoʻngʻiroq qiladi.`);
  });

  const menuBtn = $('#menuBtn');
  const setMenu = (o) => {
    $('#nav').classList.toggle('open', o);
    menuBtn.setAttribute('aria-expanded', String(o));
    menuBtn.innerHTML = `<i class="fa-solid fa-${o ? 'xmark' : 'bars'}"></i>`;
  };
  menuBtn.addEventListener('click', () => setMenu(!$('#nav').classList.contains('open')));
  $$('#nav a').forEach((a) => a.addEventListener('click', () => setMenu(false)));

  $('#creditsOpen').addEventListener('click', (e) => { e.preventDefault(); $('#credits').hidden = !$('#credits').hidden; });
});
