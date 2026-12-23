// Единая логика для всех вариантов. Сервер пока имитируется (submit ничего не отправляет).
(() => {
  const PROMO_END = Date.parse('2027-01-16T00:00:00+03:00'); // акция до 15 января 2027 включительно, МСК
  const promo = () => Date.now() < PROMO_END;
  const PACKS = [
    { lessons: 1,  regular: 1700,  promo: 1500,  weeks: null },
    { lessons: 5,  regular: 8000,  promo: 6500,  weeks: 6 },
    { lessons: 10, regular: 15000, promo: 12000, weeks: 12 },
  ];
  const rub = n => String(n).replace(/\B(?=(\d{3})+$)/g, '\u00a0') + '\u00a0₽';
  const packs = () => PACKS.map(p => {
    const price = promo() ? p.promo : p.regular;
    return { ...p, price, perLesson: price / p.lessons, isPromo: promo(), saving: p.regular - price };
  });
  // Условное расписание, часы по Москве. Константин заменит на своё.
  const HOURS = { 1: [16,17,18,19], 2: [16,17,18,19,20], 3: [16,17,18,19], 4: [16,17,18,19,20], 5: [15,16,17], 6: [11,12,13,14] };
  const MSK = 'Europe/Moscow';
  const slots = (days = 6) => {
    const out = [];
    for (let i = 1; out.length < days && i < 30; i++) {
      const iso = new Date(Date.now() + i * 864e5).toLocaleDateString('sv-SE', { timeZone: MSK });
      const noon = new Date(iso + 'T12:00:00+03:00');
      const wd = noon.getUTCDay();
      if (!HOURS[wd]) continue;
      out.push({
        iso, weekday: noon.toLocaleDateString('ru-RU', { weekday: 'short', timeZone: MSK }),
        label: noon.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', timeZone: MSK }),
        times: HOURS[wd].map(h => ({ value: `${iso}T${h}:00:00+03:00`, label: `${h}:00`,
          local: new Date(`${iso}T${h}:00:00+03:00`).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' }) })),
      });
    }
    return out;
  };
  const sameZone = () => new Date().getTimezoneOffset() === -180; // если false, показать рядом местное время (local)
  // data: {kind:'trial'|'pair'|'group'|'other-time', slot?, name, channel:'phone'|'telegram'|'vk'|'max', contact, note?, consent}
  const validate = d => {
    const e = {};
    if (d.kind === 'trial' && !d.slot) e.slot = 'Выберите день и время';
    if (!d.name || d.name.trim().length < 2) e.name = 'Напишите, как к вам обращаться';
    const c = (d.contact || '').trim();
    if (d.channel === 'phone' || d.channel === 'max') { if (c.replace(/\D/g, '').length < 10) e.contact = 'Проверьте номер: в нём не хватает цифр'; }
    else if (c.length < 3) e.contact = d.channel === 'vk' ? 'Вставьте ссылку на страницу VK' : 'Напишите ник в Telegram, например @anna';
    if (!d.consent) e.consent = 'Без согласия заявку отправить нельзя';
    return e;
  };
  const submit = async d => {
    const errors = validate(d);
    if (Object.keys(errors).length) return { ok: false, errors };
    await new Promise(r => setTimeout(r, 600));
    return { ok: true, draft: true };
  };
  window.Stan = { packs, promo, rub, slots, sameZone, validate, submit,
    pair: { price: 2000, perPerson: 1000, minutes: 75 }, group: { perPerson: 1000, minutes: 90, min: 3, max: 5 }, solo: { minutes: 60 } };
})();
