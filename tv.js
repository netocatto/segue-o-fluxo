(function () {
  var R = FLUXO, $ = function (i) { return document.getElementById(i); }, VEL = window.__veloz || 1, CH = 'sf_tv', VERSAO = '1';
  var TODAS = FLUXO_CATS.map(function (c) { return c[0]; }), NOMES_BOT = ['Robô Zé', 'Robô Bia', 'Robô Tião', 'Robô Lia', 'Robô Nino', 'Robô Cris', 'Robô Duda', 'Robô Gil'];
  var E = { et: 'sala', cfg: { rod: 10, tempo: 60, cats: TODAS.filter(function (c) { return c !== 'turma'; }), quem: 'vez' }, js: [], P: null, sub: '', ate: 0, em: 0 };      // js = { u, b, nm, on, joga, bot, w vitórias }
  var desde = Date.now(), some = {}, saindo = false, T, botQuando = {}, tic = -1, vistos = 0, mesaK = '';
  function guarda() { E.em = Date.now(); E.cod = T.cod; try { sessionStorage.setItem(CH, JSON.stringify(E)); } catch (e) { } }
  function acha(u) { return E.js.filter(function (j) { return j.u === u; })[0]; }
  function nome(u) { var j = acha(u); return j ? j.nm : '?'; }
  function ativos() { return E.js.filter(function (j) { return j.on; }); }
  function gente() { return ativos().filter(function (j) { return !j.bot; }); }
  function bots() { return E.js.filter(function (j) { return j.bot; }); }
  function adm() { return gente()[0] || null; }
  function pres() { return ativos().map(function (j) { return j.u; }); }
  function dt() { return (Date.now() - desde) * VEL; }

  // ---------- o que cada celular vê
  function visao(j) {
    var P = E.P, a = adm() === j, v = { req: j.req, e: E.et, adm: a ? 1 : 0, on: ativos().length, quem: adm() ? adm().nm : '', b: j.b, cfg: E.cfg, bots: bots().length };
    if (E.et === 'sala' || !P) return v;
    v.joga = P.ids.indexOf(j.u) >= 0 ? 1 : 0; v.f = P.f; v.n = P.n; v.r = P.r; v.total = P.total; v.pts = P.pts[j.u] || 0; v.mico = P.mico === j.u ? 1 : 0;
    if (E.et === 'fim') { v.ganhou = P.fim.ganhou.map(nome); v.eu = P.fim.ganhou.indexOf(j.u) >= 0 ? 1 : 0; v.pos = R.placar(P).indexOf(j.u) + 1; return v; }
    v.vez = nome(R.daVez(P)); v.minha = R.daVez(P) === j.u ? 1 : 0;
    if (P.f === 'escolhe' && v.minha) { v.ops = P.ops.map(function (id) { var q = R.perg(id); return [id, q.t, catDe(q.c)[1]]; }); v.ate = E.ate; }
    if (P.q) { v.q = P.q.t; v.cat = catDe(P.q.c)[1]; }
    if (P.f === 'responde') { v.ate = E.ate; v.resp = P.resp[j.u] || ''; v.faltam = R.faltam(P, pres()).length; }
    if (P.f === 'revela') {
      v.sub = E.sub; v.resp = P.resp[j.u] || '';
      if (E.sub === 'grupos') { var U = P.ult, g = U.g.filter(function (x) { return x.us.indexOf(j.u) >= 0; })[0]; v.ganhei = U.ganha.indexOf(j.u) >= 0 ? 1 : 0; v.contra = U.mico === j.u ? 1 : 0; v.emp = U.empate ? 1 : 0; v.junto = g ? g.us.length : 0; v.rot = U.ganha.length ? U.g[0].rot : ''; v.micoDe = U.mico ? nome(U.mico) : ''; }
    }
    return v;
  }
  function manda() { E.js.forEach(function (j) { if (j.on && !j.bot) T.envia(j.u, visao(j)); }); }
  function vistas() { var v = null; try { v = JSON.parse(localStorage.getItem('sf_vistas')); } catch (e) { } return v && v.cod === Sessao.curto(T.cod) ? v.ids : []; }       // perguntas já feitas nesta sessão (mesmo código da TV)
  function marcaVista() { var q = E.P && E.P.q; if (!q || !q.id || !T.cod) return; var l = vistas(); if (l.indexOf(q.id) >= 0) return; l.push(q.id); try { localStorage.setItem('sf_vistas', JSON.stringify({ cod: Sessao.curto(T.cod), ids: l.slice(-2000) })); } catch (e) { } }
  function mudou() { marcaVista();  if (E.P && E.P.f === 'fim' && E.et === 'jogo') { E.et = 'fim'; E.P.fim.ganhou.forEach(function (u) { var g = acha(u); if (g) g.w++; }); SOM.sfx('fim'); } guarda(); desenha(); manda(); }

  // ---------- entrar e sair
  function ordena() { E.js.sort(function (a, c) { return (a.bot ? 1000 + a.k : Sessao.ordem(a.u)) - (c.bot ? 1000 + c.k : Sessao.ordem(c.u)); }); }
  function livreB(oc, quer) { var bo = ELENCO.map(function (x) { return x[0]; }), livre = function (x) { return !oc.some(function (o) { return o.b === x; }); }; return livre(quer) && bo.indexOf(quer) >= 0 ? quer : bo.filter(livre)[0] || bo[0]; }
  function entra(u, b) {
    var j = acha(u), nm = Sessao.limpaNome(b.nm) || 'Jogador', oc = E.js.filter(function (x) { return x.u !== u; }), erro = '';
    if (!j && E.js.length >= R.MAX) erro = 'A sala já tem ' + R.MAX + ' pessoas.'; else if (oc.some(function (x) { return x.nm.toLowerCase() === nm.toLowerCase(); })) erro = 'Já tem alguém com o nome ' + nm + '. Escolha outro.';
    if (erro) return T.envia(u, { req: b.req, erro: erro }, true);
    if (!j) { j = { u: u, w: 0, joga: false }; E.js.push(j); } j.b = livreB(oc, b.b); j.nm = nm; j.req = b.req; j.on = true; clearTimeout(some[u]); Sessao.ordem(u); ordena(); mudou();
  }
  function poeBot() { if (E.js.length >= R.MAX) return; var k = 1; while (acha('robo' + k)) k++; E.js.push({ u: 'robo' + k, k: k, bot: true, on: true, joga: false, w: 0, nm: NOMES_BOT[(k - 1) % NOMES_BOT.length], b: livreB(E.js, ['bip', 'zuzu', 'capi', 'coruja'][k % 4]) }); ordena(); }
  function tiraBot() { var b = bots().pop(); if (b) E.js.splice(E.js.indexOf(b), 1); }
  function presenca(u, sim) { var j = acha(u); if (!j || j.bot) return; clearTimeout(some[u]); if (sim) { j.on = true; return; } some[u] = setTimeout(function () { j.on = false; if (E.et !== 'jogo') E.js = E.js.filter(function (x) { return x.on; }); mudou(); }, 4000); }
  function sala() { E.js = ativos(); E.js.forEach(function (j) { j.joga = false; }); E.et = 'sala'; E.P = null; E.sub = ''; }
  function comeca() {
    E.js = ativos(); if (E.js.length < R.MIN) return; E.js.forEach(function (j) { j.joga = true; });
    E.P = R.nova(E.js.map(function (j) { return j.u; }), { rodadas: E.cfg.rod, tempo: E.cfg.tempo, cats: E.cfg.cats, quem: E.cfg.quem, fora: vistas() }); E.et = 'jogo'; nova();
  }
  function nova() {        // próxima rodada: quem chegou no meio entra agora
    var P = E.P; ativos().forEach(function (j) { if (!j.joga) { R.poe(P, j.u); j.joga = true; } });
    R.segue(P, pres()); fase();
  }
  function fase() { var P = E.P; desde = Date.now(); E.sub = ''; botQuando = {}; tic = -1; if (P.f === 'escolhe') { E.ate = Date.now() + 40000 / VEL; SOM.sfx('vez'); } if (P.f === 'responde') comecaResp(); }
  function comecaResp() { var P = E.P; E.ate = Date.now() + P.tempo * 1000 / VEL; desde = Date.now(); bots().forEach(function (b) { botQuando[b.u] = (2500 + Math.random() * 9000) / VEL; }); }
  function apura() { R.apura(E.P); E.sub = 'cartas'; desde = Date.now(); vistos = 0; }
  function menu() { if (saindo) return; saindo = true; try { sessionStorage.removeItem(CH); } catch (e) { } T.fecha().then(function () { location.href = '../'; }); }

  // ---------- mensagens dos celulares
  function msg(u, b) {
    if (b.a === 'entra') return entra(u, b); var j = acha(u), P = E.P, a = j && adm() === j, jogo = E.et === 'jogo'; if (!j) return;
    if (b.a === 'esc') { if (!jogo || P.f !== 'escolhe' || !R.escolhe(P, u, b.t ? { t: b.t } : { i: b.i })) return; comecaResp(); SOM.sfx('vez'); }
    else if (b.a === 'outras') { if (!jogo || P.f !== 'escolhe' || R.daVez(P) !== u) return; R.trocaOps(P); }
    else if (b.a === 'r') { if (!jogo || !R.responde(P, u, b.t)) return; SOM.sfx('resp'); }
    else if (!a) return;
    else if (b.a === 'comeca' && !jogo) comeca();
    else if (b.a === 'cfg' && !jogo) { var c = E.cfg; if (b.k === 'rod' && R.RODADAS.indexOf(+b.v) >= 0) c.rod = +b.v; else if (b.k === 'tempo' && R.TEMPOS.indexOf(+b.v) >= 0) c.tempo = +b.v; else if (b.k === 'quem') c.quem = b.v === 'tv' ? 'tv' : 'vez'; else if (b.k === 'cat' && TODAS.indexOf(b.v) >= 0) { var i = c.cats.indexOf(b.v); if (i >= 0) { if (c.cats.length > 1) c.cats.splice(i, 1); } else c.cats.push(b.v); } else return; if (E.et === 'fim') sala(); }
    else if (b.a === 'bot' && !jogo) { if (b.v === '+') poeBot(); else tiraBot(); if (E.et === 'fim') sala(); }
    else if (b.a === 'pula' && jogo) { if (P.f === 'responde') { if (!Object.keys(P.resp).length) return; apura(); } else if (P.f === 'revela') nova(); else return; }
    else if (b.a === 'para') sala();
    else if (b.a === 'menu') return menu(); else return;
    mudou();
  }

  // ---------- o relógio da partida
  setInterval(function () {
    if (!T.cod || E.et !== 'jogo') return; var P = E.P, d = dt(), resta = E.ate - Date.now();
    if (P.f === 'escolhe') {
      var v = acha(R.daVez(P)), auto = (v && v.bot && d > 2600) || ((!v || !v.on) && d > 3000) || resta <= 0;
      if (auto) { R.escolhe(P, R.daVez(P), { i: P.ops[Math.floor(Math.random() * P.ops.length)] }); comecaResp(); mudou(); }
      return;
    }
    if (P.f === 'responde') {
      var mexe = false; bots().forEach(function (b) { if (P.ids.indexOf(b.u) >= 0 && !P.resp[b.u] && botQuando[b.u] != null && d > botQuando[b.u]) { R.responde(P, b.u, R.robo(P, b.u, E.js.map(function (x) { return x.nm; }))); mexe = true; } });
      var s = Math.ceil(resta / 1000 * VEL); if (s <= 5 && s > 0 && s !== tic) { tic = s; SOM.sfx('tic'); }
      relogio(resta); if (resta <= 0 || (!R.faltam(P, pres()).length && Object.keys(P.resp).length && !mexe && d > 1200)) { apura(); return mudou(); }
      if (mexe) mudou(); return;
    }
    if (P.f === 'revela') {
      var n = P.ids.filter(function (u) { return P.resp[u]; }).length, tc = 1400 + 750 * n;
      if (E.sub === 'cartas') { var k = Math.min(n, Math.floor((d - 600) / 750) + 1); if (k > vistos) { vistos = k; SOM.sfx('bolha'); cartas(); } if (d > tc) { E.sub = 'grupos'; desde = Date.now(); var U = P.ult; SOM.sfx(U.ganha.length ? 'maioria' : 'empate'); if (U.mico) setTimeout(function () { SOM.sfx('contra'); }, 1300 / VEL); mudou(); } return; }
      if (d > (P.ult.mico ? 11000 : 9000)) { nova(); mudou(); }
    }
  }, 200);
  function relogio(resta) { var P = E.P, tot = P.tempo * 1000 / VEL, k = Math.max(0, Math.min(1, resta / tot)), s = Math.max(0, Math.ceil(resta / 1000 * VEL)); $('arco').style.strokeDashoffset = (276.5 * (1 - k)).toFixed(1); $('seg').textContent = s; $('relogio').className = s <= 10 ? 'pouco' : ''; }

  // ---------- desenho
  function cor(id) { return catDe(id)[2]; }
  function desenha() {
    var P = E.P, jogo = E.et === 'jogo' || E.et === 'fim', a = adm();
    $('entra').hidden = E.et !== 'sala'; $('jogo').hidden = E.et !== 'jogo'; $('fim').hidden = E.et !== 'fim'; $('menu').hidden = E.et === 'jogo';
    if (E.et === 'sala') {
      var n = ativos().length, c = E.cfg; $('txt').textContent = !n ? 'Aponte a câmera do celular para o código.' : n < R.MIN ? 'Precisa de pelo menos ' + R.MIN + ' pessoas (faltam ' + (R.MIN - n) + ').' : a ? a.nm + ' começa pelo celular.' : 'Pronto para começar.';
      $('conf').textContent = c.rod + ' rodadas · ' + c.tempo + ' s para responder · ' + (c.quem === 'tv' ? 'a TV sorteia a pergunta' : 'cada um escolhe a pergunta na sua vez') + ' · ' + c.cats.map(function (x) { return catDe(x)[1]; }).join(', ');
      $('turma').innerHTML = E.js.map(function (j) { return '<div>' + rosto(j.b) + '<span>' + esc(j.nm) + (j.w ? ' <small>' + j.w + (j.w > 1 ? ' vitórias' : ' vitória') + '</small>' : '') + '</span></div>'; }).join(''); return;
    }
    placar();
    if (E.et === 'fim') return fim();
    $('rod').textContent = 'Rodada ' + P.r + ' de ' + P.total;
    var q = P.q, ct = q ? catDe(q.c) : null; $('cat').hidden = !ct; if (ct) { $('cat').textContent = q.c === 'livre' ? 'Pergunta de ' + nome(q.de) : ct[1]; $('cat').style.background = ct[2]; }
    $('relogio').hidden = P.f !== 'responde'; if (P.f === 'responde') relogio(E.ate - Date.now());
    var vz = nome(R.daVez(P));
    if (P.f === 'escolhe') { pergunta('<small>Vez de ' + esc(vz) + '</small>' + esc(vz) + ' está escolhendo a pergunta…'); $('sub').textContent = 'Daqui a pouco todo mundo responde no celular.'; }
    else { pergunta(esc(q.t)); }
    if (P.f === 'responde') { var f = R.faltam(P, pres()).length, r = Object.keys(P.resp).length; $('sub').textContent = 'Responda no celular, pensando igual à turma. ' + r + (r === 1 ? ' respondeu' : ' responderam') + (f ? ', faltam ' + f + '.' : '.'); }
    if (P.f === 'revela') $('sub').textContent = E.sub === 'cartas' ? 'As respostas…' : '';
    mesa();
  }
  function pergunta(h) { if ($('perg').innerHTML === h) return; $('perg').innerHTML = h; $('perg').className = h.length > 70 ? 'g' : ''; }
  function placar() {
    var P = E.P, U = P.ult, lis = R.placar(P), resp = P.f === 'responde', mais = P.f === 'revela' && E.sub === 'grupos' && U ? U.ganha : [];
    $('lista').className = lis.length > 9 ? 'm' : '';
    $('lista').innerHTML = lis.map(function (u) {
      var j = acha(u) || {}, vez = P.f === 'escolhe' && R.daVez(P) === u, mico = (P.f === 'revela' && E.sub === 'cartas' && U ? U.antes : P.mico) === u;
      return '<li class="' + (vez ? 'vez ' : '') + (j.on ? '' : 'off ') + (mais.indexOf(u) >= 0 ? 'mais' : '') + '">' + rosto(j.b) + '<span>' + esc(j.nm) + '</span>' + (mico ? peixe(CONTRA) : '') + (resp ? (P.resp[u] ? '<i class="ok">✓</i>' : '<i class="es"></i>') : '') + '<b>' + P.pts[u] + '</b></li>';
    }).join('');
  }
  function mesa() {
    var P = E.P, k = P.f + E.sub + P.n + (P.f === 'responde' ? Object.keys(P.resp).sort().join() + pres().join() : ''); if (k === mesaK) return; mesaK = k; var h = '';
    if (P.f === 'escolhe') h = '<div class="bolhas">' + P.ids.map(function (u) { var j = acha(u) || {}; return '<div class="' + (u === R.daVez(P) ? 'esc' : 'nao') + '">' + rosto(j.b) + '<span>' + esc(j.nm) + '</span></div>'; }).join('') + '</div>';
    else if (P.f === 'responde') h = '<div class="bolhas">' + P.ids.map(function (u) { var j = acha(u) || {}; return '<div class="' + (P.resp[u] ? 'sim' : j.on ? '' : 'nao') + '">' + rosto(j.b) + '<span>' + esc(j.nm) + '</span></div>'; }).join('') + '</div>';
    else if (P.f === 'revela' && E.sub === 'cartas') { var l = P.ids.filter(function (u) { return P.resp[u]; }); h = '<div class="cartas' + (l.length > 9 ? ' c4' : '') + '">' + l.map(function (u) { var j = acha(u) || {}; return '<div>' + rosto(j.b) + '<p><small>' + esc(j.nm) + '</small><b>' + esc(R.bonito(P.resp[u])) + '</b></p></div>'; }).join('') + '</div>'; }
    else if (P.f === 'revela') {
      var U = P.ult; h = '<div class="grupos">' + U.g.map(function (g, i) {
        var top = U.ganha.length && i === 0, emp = U.empate && g.us.length === U.g[0].us.length, so = g.us.length === 1, contra = so && U.mico === g.us[0];
        return '<div class="' + (top ? 'top' : emp ? 'emp' : contra ? 'so contra' : so ? 'so' : '') + '" style="animation-delay:' + (i * .12).toFixed(2) + 's"><h4>' + esc(g.rot) + '</h4><span class="n">' + g.us.length + (g.us.length > 1 ? ' pessoas' : ' pessoa') + '</span><div class="q">' + g.us.map(function (u) { return rosto((acha(u) || {}).b); }).join('') + '</div>' + (top ? '<i class="selo">+1 ponto</i>' : emp ? '<i class="selo">empate</i>' : contra ? '<i class="selo">do contra</i>' : '') + '</div>';
      }).join('') + '</div>';
      var av = U.ganha.length ? 'Seguiram o fluxo: ' + U.ganha.map(nome).map(esc).join(', ') + ' (+1).' : U.empate ? 'Empate no topo: ninguém ganha ponto.' : U.resp < 2 ? 'Pouca gente respondeu.' : 'Cada um foi para um lado: ninguém ganha ponto.';
      if (U.mico) av += '<br><span class="nadando" style="display:inline-block">' + peixe(CONTRA) + '</span><em>' + esc(nome(U.mico)) + (U.antes === U.mico ? ' ficou sozinho de novo e continua com o peixe do contra.' : ' ficou sozinho e pegou o peixe do contra' + (U.antes ? ' de ' + esc(nome(U.antes)) : '') + '.') + '</em>';
      else if (U.soz.length > 1 && P.mico) av += '<br>Mais de um ficou sozinho: o peixe do contra fica com ' + esc(nome(P.mico)) + '.';
      h += '<p id="aviso">' + av + '</p>';
    }
    $('mesa').innerHTML = h; if (P.f === 'revela' && E.sub === 'cartas') cartas();
  }
  function cartas() { [].forEach.call(document.querySelectorAll('.cartas>div'), function (d, i) { d.classList.toggle('v', i < vistos); }); }
  function fim() {
    var P = E.P, g = P.fim.ganhou, a = adm(), l = R.placar(P), top = l[0], h = '<div><h2>' + (g.length === 1 ? esc(nome(g[0])) + ' venceu!' : g.length ? 'Empate!' : 'Fim de jogo') + '</h2>';
    h += '<div class="ven">' + g.map(function (u) { return '<div>' + rosto((acha(u) || {}).b) + esc(nome(u)) + '</div>'; }).join('') + '</div><p>' + (g.length ? 'Com ' + P.fim.max + (P.fim.max === 1 ? ' ponto' : ' pontos') + ', seguiu o fluxo melhor que todo mundo.' : '') + '</p>';
    if (P.mico && P.pts[P.mico] >= P.fim.max && P.pts[P.mico] > 0) h += '<p class="k">' + esc(nome(P.mico)) + ' fez ' + P.pts[P.mico] + ' pontos, mas terminou com o peixe do contra e não podia vencer.</p>';
    h += '<ol>' + l.map(function (u, i) { return '<li>' + (i + 1) + '. ' + rosto((acha(u) || {}).b) + esc(nome(u)) + ' · ' + P.pts[u] + (P.mico === u ? peixe(CONTRA) : '') + '</li>'; }).join('') + '</ol><p class="k">' + esc(a ? a.nm + ' escolhe no celular se tem outra partida.' : '') + '</p></div>';
    if ($('fim').innerHTML !== h) $('fim').innerHTML = h; void top;
  }

  // ---------- cardume no fundo
  (function () { var h = '', c = ['#7fd3ff', '#9cf0d8', '#ffd38a', '#b9c8ff']; for (var i = 0; i < 16; i++) { var s = .6 + Math.random() * 1.2, t = 26 + Math.random() * 30; h += '<span style="position:absolute;left:' + (100 + Math.random() * 20).toFixed(1) + 'rem;top:' + (4 + Math.random() * 46).toFixed(1) + 'rem;transform:scale(' + s.toFixed(2) + ')"><span class="px" style="animation:nada ' + t.toFixed(1) + 's linear ' + (-Math.random() * t).toFixed(1) + 's infinite;display:block">' + peixe(c[i % 4], 'px') + '</span></span>'; } $('cardume').innerHTML = h; $('logo').innerHTML = peixe('#1d9bf0'); })();

  T = Rede.TV({ msg: msg, presenca: presenca, sala: function (c) {
    var v = null, s = Sessao.curto(c), u = new URL('celular.html?sala=' + c, location.href).href, q = qrcode(0, 'M'); q.addData(u); q.make(); $('qr').innerHTML = q.createSvgTag({ cellSize: 4, margin: 0, scalable: true }).replace(/black/g, '#0b2140'); $('cod').textContent = $('cod2').textContent = s;
    try { v = JSON.parse(sessionStorage.getItem(CH)); } catch (e) { } if (v && v.cod === c && Date.now() - v.em < 2 * 3600e3) { E = v; E.js.forEach(function (j) { if (!j.bot) presenca(j.u, false); }); if (E.et === 'jogo') { if (E.P.f === 'revela') nova(); else if (E.P.f === 'responde') E.ate = Date.now() + E.P.tempo * 1000 / VEL; else fase(); } }
    window.__joinURL = u; mudou();
  } });
  function confere() { var x = new XMLHttpRequest(); x.open('GET', 'versao.txt?' + Date.now()); x.onload = function () { var n = x.responseText.trim(); if (x.status !== 200 || !/^\d+$/.test(n) || +n <= +VERSAO || E.et !== 'sala' || new URLSearchParams(location.search).get('v') === n) return; location.replace('?v=' + n); }; x.send(); } confere(); setInterval(function () { if (E.et === 'sala') confere(); }, 60000);
  (function () {       // tela cheia: clique, tecla F ou seta do controle até o botão e OK
    var d = document, r, pede, sai; try { if (window.top !== window && window.top.document) d = window.top.document; } catch (e) { }
    r = d.documentElement; var b = $('cheia'); pede = r.requestFullscreen || r.webkitRequestFullscreen; sai = d.exitFullscreen || d.webkitExitFullscreen; if (!pede || !sai) return; b.hidden = false;
    function ta() { return d.fullscreenElement || d.webkitFullscreenElement; } function troca() { try { var p = ta() ? sai.call(d) : pede.call(r); if (p && p.catch) p.catch(function () { }); } catch (e) { } }
    function muda() { var x = !!ta(); b.className = x ? 'on' : ''; b.title = x ? 'Sair da tela cheia' : 'Tela cheia'; b.setAttribute('aria-label', b.title); }
    b.onclick = function () { troca(); b.blur(); if (!$('menu').hidden) $('menu').focus(); }; ['fullscreenchange', 'webkitfullscreenchange'].forEach(function (n) { d.addEventListener(n, muda); addEventListener('pagehide', function () { d.removeEventListener(n, muda); }); }); muda();
    addEventListener('keydown', function (e) { if (e.key === 'f' || e.key === 'F') return e.ctrlKey || e.metaKey || e.altKey ? 0 : troca(); if (!/^Arrow/.test(e.key)) return; e.preventDefault(); if (document.activeElement === b) { b.blur(); if (!$('menu').hidden) $('menu').focus(); } else b.focus(); });
  })();
  window.__sf = { E: function () { return E; }, T: T, muda: mudou }; $('menu').onclick = menu; $('menu').focus(); desenha();
  T.abre().catch(function (e) { $('txt').textContent = 'Não consegui abrir a sala. Confira a internet e recarregue a página.'; console.warn(e); });
})();
