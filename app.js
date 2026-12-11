(() => {
  document.documentElement.classList.add('js');
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Barra some ao descer, volta ao subir
  const nav = document.getElementById('nav');
  let antes = 0;
  addEventListener('scroll', () => {
    const y = scrollY;
    if (Math.abs(y - antes) < 6) return;
    nav.classList.toggle('some', y > antes && y > 120);
    antes = y;
  }, { passive: true });

  // Flor de lótus da marca que "respira"
  const petala = (r, w) => `M0 0C${w} ${-r * .35} ${w * .7} ${-r * .8} 0 ${-r}C${-w * .7} ${-r * .8} ${-w} ${-r * .35} 0 0Z`;
  [['.p1', 8, 82, 28, 0], ['.p2', 8, 112, 34, 22.5], ['.p3', 16, 148, 26, 11.25]].forEach(([sel, n, r, w, giro]) => {
    document.querySelector(sel).innerHTML = Array.from({ length: n }, (_, i) =>
      `<g transform="rotate(${giro + i * 360 / n})"><path d="${petala(r, w)}"/></g>`).join('');
  });
  const respiro = document.getElementById('respiro');
  const guia = document.getElementById('guia');
  let ciclo;
  const respira = () => {
    const cheio = respiro.classList.toggle('cheio');
    guia.textContent = cheio ? 'Inspire' : 'Solte';
  };
  if (calmo) respiro.classList.add('cheio');
  else new IntersectionObserver(([e]) => {
    clearInterval(ciclo);
    if (e.isIntersecting) { respira(); ciclo = setInterval(respira, 4000); }
  }, { threshold: .3 }).observe(respiro);

  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('vis'); io.unobserve(e.target); }
  }), { threshold: .12 });
  document.querySelectorAll('.rev').forEach(el => io.observe(el));

  // Simulador sem preços
  const escolha = {};
  const grupos = document.querySelectorAll('fieldset[data-k]');
  const noite = document.getElementById('noite');
  const atualiza = () => {
    const { cuidado, foco, dia, periodo } = escolha;
    let msg = 'Oi, Mary! Quero agendar um horário.';
    if (cuidado) msg += `\nCuidado: ${cuidado}`;
    if (foco) msg += `\nBusco: ${foco.toLowerCase()}`;
    if (dia || periodo) msg += `\nMelhor horário: ${[dia, periodo && periodo.toLowerCase()].filter(Boolean).join(', ')}`;
    document.getElementById('previa').innerText = msg;
    document.getElementById('enviar').href = 'https://wa.me/5519983145003?text=' + encodeURIComponent(msg);
  };
  const marca = botao => {
    const grupo = botao.closest('fieldset');
    const ligar = botao.getAttribute('aria-pressed') !== 'true';
    grupo.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', 'false'));
    botao.setAttribute('aria-pressed', String(ligar));
    escolha[grupo.dataset.k] = ligar ? botao.textContent : '';
    // sábado fecha às 16h: não existe "fim do dia"
    noite.disabled = escolha.dia === 'Sábado';
    if (noite.disabled && escolha.periodo === noite.textContent) {
      noite.setAttribute('aria-pressed', 'false');
      escolha.periodo = '';
    }
    atualiza();
  };
  grupos.forEach(g => g.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (b) marca(b);
  }));
  document.querySelectorAll('[data-s]').forEach(b => b.addEventListener('click', () => {
    const alvo = [...grupos[0].querySelectorAll('button')].find(x => x.textContent === b.dataset.s);
    if (alvo.getAttribute('aria-pressed') !== 'true') marca(alvo);
    document.getElementById('monte').scrollIntoView();
  }));
  atualiza();
})();
