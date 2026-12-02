tailwind.config = { darkMode: 'class' };
const $ = (s, r = document) => r.querySelector(s);
const money = n => n + ' ₴';
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

// ---- Тема (Dark/Light) із збереженням у localStorage ----
function storedTheme() { try { return localStorage.getItem('theme'); } catch (e) { return null; } }
function applyTheme(t) {
  document.documentElement.classList.toggle('dark', t === 'dark');
  try { localStorage.setItem('theme', t); } catch (e) {}
  const b = $('#theme-btn'); if (b) b.textContent = t === 'dark' ? '☀️' : '🌙';
}
(storedTheme() === 'dark' || (!storedTheme() && matchMedia('(prefers-color-scheme: dark)').matches))
  && document.documentElement.classList.add('dark');

// ---- Завантаження mock-даних ----
async function loadData() {
  try {
    const r = await fetch('data.json');
    if (!r.ok) throw new Error(r.status);
    return await r.json();
  } catch (e) {
    document.querySelectorAll('[data-needs-data]').forEach(el => {
      el.innerHTML = '<p role="alert" class="rounded-xl bg-red-100 p-4 text-red-800">Не вдалося завантажити дані. Запустіть сайт через локальний сервер (Live Server) або оновіть сторінку.</p>';
    });
    return null;
  }
}

// ---- Спільні компоненти: шапка та підвал ----
function layout() {
  const page = document.body.dataset.page;
  const links = [['index.html','Головна','home'],['menu.html','Меню','menu'],['builder.html','Конструктор','builder'],['contacts.html','Контакти','contacts']];
  const nav = links.map(([h, t, k]) =>
    `<a href="${h}" ${k === page ? 'aria-current="page"' : ''} class="rounded-lg px-3 py-2 hover:bg-amber-200 dark:hover:bg-stone-700 ${k === page ? 'font-bold text-amber-800 dark:text-amber-300' : ''}">${t}</a>`).join('');
  $('#site-header').innerHTML = `
  <div class="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
   <a href="index.html" class="flex items-center gap-2 text-xl font-extrabold text-amber-800 dark:text-amber-300"><img src="images/logo.svg" alt="" width="40" height="40" class="h-10 w-10 object-contain"><span>Кава<span class="text-stone-900 dark:text-white">Lab</span></span></a>
    <nav aria-label="Основна навігація" class="hidden items-center gap-1 md:flex">${nav}</nav>
    <div class="flex items-center gap-2">
      <button id="theme-btn" type="button" aria-label="Перемкнути тему" class="rounded-lg border border-amber-300 px-3 py-2 dark:border-stone-600"></button>
      <button id="burger" type="button" aria-label="Меню" aria-expanded="false" class="rounded-lg border border-amber-300 px-3 py-2 md:hidden dark:border-stone-600">☰</button>
    </div>
  </div>
  <nav id="mobile-nav" aria-label="Мобільна навігація" class="hidden flex-col px-4 pb-3 md:hidden">${nav}</nav>`;
  $('#site-footer').innerHTML = `<div class="mx-auto max-w-6xl px-4 py-6 text-center text-sm">© 2026 КаваLab · Навчальний проєкт · Київ, вул. Кавова, 1</div>`;
  applyTheme(document.documentElement.classList.contains('dark') ? 'dark' : 'light');
  $('#theme-btn').onclick = () => applyTheme(document.documentElement.classList.contains('dark') ? 'light' : 'dark');
  $('#burger').onclick = e => {
    const m = $('#mobile-nav'); const open = m.classList.toggle('hidden') === false;
    m.classList.toggle('flex', open); e.currentTarget.setAttribute('aria-expanded', open);
  };
}

// ---- Головна: слайдер пропозицій (Swiper через CDN) ----
function initHome(d) {
  $('#offers').innerHTML = d.offers.map(o => `
    <div class="swiper-slide h-auto"><article class="h-full rounded-2xl bg-white p-6 shadow dark:bg-stone-800">
      <span class="rounded-full bg-amber-700 px-3 py-1 text-sm font-bold text-white">${esc(o.tag)}</span>
      <h3 class="mt-3 text-lg font-bold">${esc(o.title)}</h3><p class="mt-1">${esc(o.text)}</p></article></div>`).join('');
  if (typeof Swiper === 'undefined') return;
  new Swiper('#offers-slider', { slidesPerView: 1, spaceBetween: 16, autoplay: { delay: 4000, disableOnInteraction: true },
    pagination: { el: '.swiper-pagination', clickable: true }, breakpoints: { 768: { slidesPerView: 2 }, 1024: { slidesPerView: 3 } } });
}

// ---- Меню: фільтр за категоріями ----
function initMenu(d) {
  const cats = ['Усі', ...new Set(d.drinks.map(x => x.cat))];
  const f = $('#filters'), list = $('#menu-list');
  const draw = c => {
    list.innerHTML = d.drinks.filter(x => c === 'Усі' || x.cat === c).map(x => `
      <article class="flex flex-col rounded-2xl bg-white p-5 shadow dark:bg-stone-800">
        <img src="images/${x.id}.webp" alt="${esc(x.name)}" width="400" height="400" loading="lazy" class="aspect-square w-full rounded-xl object-cover">
        <h3 class="mt-2 text-lg font-bold">${esc(x.name)}</h3>
        <p class="grow text-sm">${esc(x.desc)}</p>
        <div class="mt-3 flex items-center justify-between"><strong>від ${money(x.price)}</strong>
        <a href="builder.html?drink=${x.id}" class="rounded-lg bg-amber-700 px-3 py-2 text-sm text-white hover:bg-amber-800">Зібрати</a></div>
      </article>`).join('');
  };
  f.innerHTML = cats.map((c, i) => `<button type="button" aria-pressed="${i === 0}" class="rounded-full border border-amber-700 px-4 py-2 aria-pressed:bg-amber-700 aria-pressed:text-white">${c}</button>`).join('');
  f.onclick = e => {
    const b = e.target.closest('button'); if (!b) return;
    f.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b));
    draw(b.textContent);
  };
  draw('Усі');
}

// ---- Конструктор напою ----
function initBuilder(d) {
  const B = d.builder;
  const st = { drink: d.drinks.find(x => x.id === new URLSearchParams(location.search).get('drink')) || d.drinks[3],
               size: 'm', milk: 'cow', syrups: new Set(), extras: new Set(), qty: 1 };
  if (st.drink.cat === 'Класика') st.milk = 'none';
  const pill = 'cursor-pointer rounded-full border border-amber-700 px-4 py-2 text-sm has-[:checked]:bg-amber-700 has-[:checked]:text-white has-[:focus-visible]:ring-2 has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-40';
  const group = (name, type, items, checked) => items.map(i => `
    <label class="${pill}"><input class="sr-only" type="${type}" name="${name}" value="${i.id}" ${checked(i) ? 'checked' : ''}>
    ${esc(i.name)}${i.ml ? ' · ' + i.ml + ' мл' : ''}${i.price ? ' (+' + i.price + ' ₴)' : ''}</label>`).join('');

  $('#opt-drink').innerHTML = d.drinks.map(x => `<option value="${x.id}" ${x.id === st.drink.id ? 'selected' : ''}>${esc(x.name)} — ${money(x.price)}</option>`).join('');
  $('#opt-size').innerHTML = group('size', 'radio', B.sizes, i => i.id === st.size);
  $('#opt-milk').innerHTML = group('milk', 'radio', B.milks, i => i.id === st.milk);
  $('#opt-syrup').innerHTML = group('syrup', 'checkbox', B.syrups, () => false);
  $('#opt-extra').innerHTML = group('extra', 'checkbox', B.extras, () => false);
  const find = (arr, id) => arr.find(x => x.id === id);

  function calc() {
    const items = [[st.drink.name, st.drink.price], ['Об\'єм ' + find(B.sizes, st.size).ml + ' мл', find(B.sizes, st.size).price],
      ['Молоко: ' + find(B.milks, st.milk).name, find(B.milks, st.milk).price]];
    st.syrups.forEach(id => items.push(['Сироп: ' + find(B.syrups, id).name, find(B.syrups, id).price]));
    st.extras.forEach(id => items.push([find(B.extras, id).name, find(B.extras, id).price]));
    const unit = items.reduce((s, i) => s + i[1], 0);
    return { items, unit, total: unit * st.qty };
  }
  function render() {
    const r = calc();
    $('#lines').innerHTML = r.items.map(([n, p]) => `<li class="flex justify-between"><span>${esc(n)}</span><span>${p ? '+' : ''}${money(p)}</span></li>`).join('');
    $('#unit').textContent = money(r.unit);
    $('#total').textContent = money(r.total);
    $('#qty').textContent = st.qty;
    $('#minus').disabled = st.qty <= 1; $('#plus').disabled = st.qty >= B.maxQty;
    const full = st.syrups.size >= B.maxSyrups;
    document.querySelectorAll('#opt-syrup input').forEach(i => i.disabled = full && !i.checked);
    $('#syrup-hint').textContent = `Обрано ${st.syrups.size} з ${B.maxSyrups}` + (full ? ' — ліміт досягнуто' : '');
  }
  $('#opt-drink').onchange = e => { st.drink = find(d.drinks, e.target.value); render(); };
  $('#opt-size').onchange = e => { st.size = e.target.value; render(); };
  $('#opt-milk').onchange = e => { st.milk = e.target.value; render(); };
  const toggle = (set, box) => e => { e.target.checked ? set.add(e.target.value) : set.delete(e.target.value); render(); };
  $('#opt-syrup').onchange = toggle(st.syrups);
  $('#opt-extra').onchange = toggle(st.extras);
  $('#minus').onclick = () => { if (st.qty > 1) { st.qty--; render(); } };
  $('#plus').onclick = () => { if (st.qty < B.maxQty) { st.qty++; render(); } };
  $('#reset').onclick = () => location.href = 'builder.html';
  $('#order').onclick = () => {
    const r = calc();
    $('#dlg-body').innerHTML = `<p class="mb-2">Кількість: <b>${st.qty}</b></p><ul class="space-y-1">${r.items.map(([n, p]) => `<li>• ${esc(n)}</li>`).join('')}</ul>
      <p class="mt-3 text-xl font-bold">До сплати: ${money(r.total)}</p><p class="mt-2 text-xs opacity-70">Це демонстраційне замовлення, дані нікуди не надсилаються.</p>`;
    $('#dlg').showModal();
  };
  $('#dlg-close').onclick = () => $('#dlg').close();
  render();
}

// ---- Контакти: форма з валідацією через RegEx ----
function maskPhone(v) {
  let x = v.replace(/\D/g, '');
  if (x.startsWith('380')) x = x.slice(3); else if (x.startsWith('0')) x = x.slice(1);
  x = x.slice(0, 9); let o = '+380';
  if (x.length) o += ' (' + x.slice(0, 2); if (x.length >= 2) o += ')';
  if (x.length > 2) o += ' ' + x.slice(2, 5); if (x.length > 5) o += '-' + x.slice(5, 7); if (x.length > 7) o += '-' + x.slice(7, 9);
  return o;
}
function initContacts() {
  const rules = {
    name: [/^[A-Za-zА-Яа-яІіЇїЄєҐґ'’\- ]{2,40}$/, 'Вкажіть імʼя (2–40 літер, без цифр).'],
    email: [/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/, 'Введіть коректний email, наприклад name@mail.com.'],
    phone: [/^\+380 \(\d{2}\) \d{3}-\d{2}-\d{2}$/, 'Формат телефону: +380 (XX) XXX-XX-XX.'],
    message: [/^[\s\S]{10,500}$/, 'Повідомлення має містити від 10 до 500 символів.']
  };
  const form = $('#contact-form');
  const check = el => {
    const [re, msg] = rules[el.name]; const ok = re.test(el.value.trim());
    el.setAttribute('aria-invalid', !ok);
    $('#err-' + el.name).textContent = ok ? '' : msg;
    return ok;
  };
  form.phone.addEventListener('input', e => { e.target.value = maskPhone(e.target.value); });
  form.querySelectorAll('input,textarea').forEach(el => el.addEventListener('blur', () => check(el)));
    // Якщо поле позначене помилковим, перевіряємо його під час набору
  form.querySelectorAll('input,textarea').forEach(el => el.addEventListener('input', () => {
    if (el.getAttribute('aria-invalid') === 'true') check(el);
  }));
  form.addEventListener('submit', e => {
    e.preventDefault();
    const ok = [...form.querySelectorAll('input,textarea')].map(check).every(Boolean);
    const s = $('#form-status');
    if (!ok) { s.className = 'mt-3 rounded-lg bg-red-100 p-3 text-red-800'; s.textContent = 'Виправте помилки у формі.'; form.querySelector('[aria-invalid="true"]').focus(); return; }
    s.className = 'mt-3 rounded-lg bg-green-100 p-3 text-green-800'; s.textContent = 'Дякуємо! Повідомлення прийнято (демо — дані нікуди не надсилаються).';
    form.reset();
  });
}

document.addEventListener('DOMContentLoaded', async () => {
  layout();
  const p = document.body.dataset.page;
  if (p === 'contacts') return initContacts();
  const d = await loadData(); if (!d) return;
  ({ home: initHome, menu: initMenu, builder: initBuilder })[p](d);
});
