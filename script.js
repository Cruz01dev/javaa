'use strict';

/* ---------- Ano no rodapé ---------- */
var anoEl = document.getElementById('ano');
if (anoEl) anoEl.textContent = new Date().getFullYear();

/* ---------- Tema claro/escuro ---------- */
var temaBtn = document.querySelector('.tema-btn');
function aplicarTema(tema) {
  document.documentElement.setAttribute('data-tema', tema);
  if (temaBtn) {
    var escuro = tema === 'escuro';
    temaBtn.setAttribute('aria-pressed', String(escuro));
    temaBtn.textContent = escuro ? 'Modo claro' : 'Modo escuro';
  }
}
if (temaBtn) {
  aplicarTema(document.documentElement.getAttribute('data-tema') || 'claro');
  temaBtn.addEventListener('click', function () {
    var novo = document.documentElement.getAttribute('data-tema') === 'escuro' ? 'claro' : 'escuro';
    aplicarTema(novo);
    try { localStorage.setItem('tema', novo); } catch (e) {}
  });
}

/* ---------- Menu responsivo ---------- */
var menuBtn = document.querySelector('.menu-btn');
var menu = document.getElementById('menu');
var mq = window.matchMedia('(max-width: 44rem)');
function ajustarMenu() {
  if (!menuBtn || !menu) return;
  if (mq.matches) {
    menu.hidden = true;
    menuBtn.setAttribute('aria-expanded', 'false');
  } else {
    menu.hidden = false;
    menuBtn.setAttribute('aria-expanded', 'false');
  }
}
if (menuBtn && menu) {
  ajustarMenu();
  mq.addEventListener('change', ajustarMenu);
  menuBtn.addEventListener('click', function () {
    var aberto = menuBtn.getAttribute('aria-expanded') === 'true';
    menuBtn.setAttribute('aria-expanded', String(!aberto));
    menu.hidden = aberto;
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && mq.matches && menuBtn.getAttribute('aria-expanded') === 'true') {
      menuBtn.setAttribute('aria-expanded', 'false');
      menu.hidden = true;
      menuBtn.focus();
    }
  });
}

/* ---------- Calendário: busca de time ---------- */
var busca = document.getElementById('busca');
var tabelaJogos = document.getElementById('jogos');
var aviso = document.getElementById('aviso');
if (busca && tabelaJogos) {
  var linhas = tabelaJogos.querySelectorAll('tbody tr');
  var normalizar = function (t) {
    return t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  };
  busca.addEventListener('input', function () {
    var termo = normalizar(busca.value.trim());
    var achados = 0;
    linhas.forEach(function (tr) {
      var jogo = normalizar(tr.cells[2].textContent);
      var mostrar = jogo.indexOf(termo) !== -1;
      tr.hidden = !mostrar;
      if (mostrar) achados++;
    });
    if (!termo) aviso.textContent = '';
    else if (achados === 0) aviso.textContent = 'Nenhum jogo encontrado. Tente outro nome de time.';
    else aviso.textContent = achados + (achados === 1 ? ' jogo encontrado.' : ' jogos encontrados.');
  });
}

/* ---------- Times: cards, filtros e dialog ---------- */
var listaTimes = document.getElementById('lista-times');
if (listaTimes) {
  var statusTimes = document.getElementById('status-times');
  var dialogo = document.getElementById('detalhe');
  var times = [];
  var nomeCategoria = { adulto: 'Adulto', veterano: 'Veterano', feminino: 'Feminino' };

  var criarCard = function (t) {
    var card = document.createElement('article');
    card.className = 'card';
    card.dataset.id = t.id;
    card.dataset.categoria = t.categoria;

    var img = document.createElement('img');
    img.src = t.escudo;
    img.width = 80;
    img.height = 96;
    img.alt = 'Escudo do ' + t.nome;
    img.loading = 'lazy';

    var h3 = document.createElement('h3');
    h3.textContent = t.nome;

    var selo = document.createElement('span');
    selo.className = 'selo';
    selo.textContent = nomeCategoria[t.categoria] || t.categoria;

    var p = document.createElement('p');
    p.textContent = t.bairro + ' · ' + t.campo;

    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn';
    btn.textContent = 'Ver detalhes';
    btn.setAttribute('aria-label', 'Ver detalhes do ' + t.nome);
    btn.addEventListener('click', function () { abrirDetalhe(t.id); });

    card.append(img, h3, selo, p, btn);
    return card;
  };

  var renderizar = function (filtro) {
    listaTimes.replaceChildren();
    var lista = times.filter(function (t) { return filtro === 'todos' || t.categoria === filtro; });
    lista.forEach(function (t) { listaTimes.appendChild(criarCard(t)); });
    statusTimes.textContent = lista.length
      ? lista.length + (lista.length === 1 ? ' time exibido.' : ' times exibidos.')
      : 'Nenhum time nesta categoria.';
  };

  var abrirDetalhe = function (id) {
    var t = times.find(function (x) { return x.id === id; });
    if (!t) return;
    var img = document.getElementById('detalhe-img');
    img.setAttribute('src', t.escudo);
    img.setAttribute('alt', 'Escudo do ' + t.nome);
    document.getElementById('detalhe-nome').textContent = t.nome;
    document.getElementById('detalhe-bairro').textContent = t.bairro;
    document.getElementById('detalhe-categoria').textContent = nomeCategoria[t.categoria] || t.categoria;
    document.getElementById('detalhe-fundacao').textContent = t.fundacao;
    document.getElementById('detalhe-campo').textContent = t.campo;
    document.getElementById('detalhe-descricao').textContent = t.descricao;
    if (typeof dialogo.showModal === 'function') dialogo.showModal();
    else dialogo.setAttribute('open', '');
  };

  document.getElementById('fechar').addEventListener('click', function () { dialogo.close(); });
  dialogo.addEventListener('click', function (e) { if (e.target === dialogo) dialogo.close(); });

  document.querySelectorAll('.filtro-btn').forEach(function (b) {
    b.addEventListener('click', function () {
      document.querySelectorAll('.filtro-btn').forEach(function (o) {
        var ativo = o === b;
        o.classList.toggle('ativo', ativo);
        o.setAttribute('aria-pressed', String(ativo));
      });
      renderizar(b.dataset.filtro);
    });
  });

  fetch('times.json')
    .then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    })
    .then(function (dados) { times = dados; renderizar('todos'); })
    .catch(function () {
      statusTimes.textContent = 'Não foi possível carregar os times. Se abriu o arquivo direto, use um servidor local (ex.: Live Server).';
    });
}

/* ---------- Inscrição: validação ---------- */
var form = document.getElementById('form-inscricao');
if (form) {
  var statusForm = document.getElementById('form-status');
  var campos = form.querySelectorAll('input, select');

  var mensagem = function (c) {
    var v = c.validity;
    if (v.valueMissing) return c.type === 'checkbox' ? 'É preciso aceitar o regulamento.' : 'Preencha este campo.';
    if (v.tooShort) return 'Digite pelo menos ' + c.minLength + ' caracteres.';
    if (v.typeMismatch) return 'Informe um e-mail válido, como nome@exemplo.com.';
    if (v.patternMismatch) return c.dataset.msg || 'Formato inválido.';
    if (v.rangeUnderflow) return 'O mínimo é ' + c.min + '.';
    if (v.rangeOverflow) return 'O máximo é ' + c.max + '.';
    if (v.badInput) return 'Valor inválido.';
    return 'Valor inválido.';
  };

  var validar = function (c) {
    var erroEl = document.getElementById(c.id + '-erro');
    var ok = c.checkValidity();
    c.setAttribute('aria-invalid', String(!ok));
    if (erroEl) erroEl.textContent = ok ? '' : mensagem(c);
    return ok;
  };

  campos.forEach(function (c) {
    c.addEventListener('blur', function () { validar(c); });
    c.addEventListener('input', function () {
      if (c.getAttribute('aria-invalid') === 'true') validar(c);
    });
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var primeiroInvalido = null;
    campos.forEach(function (c) {
      if (!validar(c) && !primeiroInvalido) primeiroInvalido = c;
    });
    statusForm.classList.remove('ok');
    if (primeiroInvalido) {
      statusForm.textContent = 'Corrija os campos destacados e envie novamente.';
      primeiroInvalido.focus();
      return;
    }
    statusForm.classList.add('ok');
    statusForm.textContent = 'Inscrição de "' + form.time.value.trim() + '" enviada com sucesso! (simulação)';
    form.reset();
    campos.forEach(function (c) { c.setAttribute('aria-invalid', 'false'); });
  });
}
