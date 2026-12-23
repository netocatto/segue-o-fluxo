(function () {
  var $ = function (i) { return document.getElementById(i); }, app = $('app'), par = new URLSearchParams(location.search), cod = String(par.get('sala') || '').toUpperCase(), v = null, b, chave = '', troca = false, era = '', muda = false, rasc = '';
  if (!/^F[A-Z0-9]{4}$/.test(cod)) { location.replace('../entrar/'); return; }
  function le(k) { try { return localStorage.getItem(k); } catch (e) { return null; } } function vibra(x) { try { navigator.vibrate && navigator.vibrate(x); } catch (e) { } }
  b = (Sessao.temBoneco() && Sessao.boneco()) || le('sf_b') || ELENCO[Math.floor(Math.random() * ELENCO.length)][0];
  var C = Rede.Celular({ view: function (x) { var n = !v || x.n !== v.n || x.f !== v.f; v = x; if (n) muda = false; if (troca && v.e === 'sala') return; troca = false; b = v.b; mostra(); }, rede: function (t) { if ($('rede')) $('rede').textContent = t; }, fora: function (t) { entrada(t); } });
  C.banco().then(function (db) { Sessao.segue(db, cod); }, function () { });
  function acorda() { try { if (navigator.wakeLock) navigator.wakeLock.request('screen').catch(function () { }); } catch (e) { } } document.addEventListener('visibilitychange', function () { if (!document.hidden) acorda(); });
  function poe(k, h) { if (k === chave) return false; chave = k; var y = scrollY; app.innerHTML = h; scrollTo(0, y); return true; }

  function entrada(erro) {
    chave = ''; v = null; poe('entrada', '<div><form id="f"><div class="logo">' + peixe('#5ee0c4') + '</div><h1>Segue o Fluxo</h1><label for="nome">Seu nome</label><input id="nome" maxlength="14" autocomplete="off" value="' + esc(Sessao.nome()) + '"><label>Seu boneco</label><div class="bon">' + ELENCO.map(function (e) { return '<button type="button" data-b="' + e[0] + '" aria-label="' + e[1] + '" aria-pressed="' + (e[0] === b) + '">' + rosto(e[0]) + '</button>'; }).join('') + '</div><div id="pe"><p class="erro" id="er" role="status">' + esc(erro || '') + '</p><button class="vai">Entrar</button></div></form></div>');
    $('f').onclick = function (e) { var x = e.target.closest('[data-b]'); if (!x) return; b = x.dataset.b; [].forEach.call(document.querySelectorAll('[data-b]'), function (y) { y.setAttribute('aria-pressed', y === x); }); };
    $('f').onsubmit = function (e) {
      e.preventDefault(); var n = Sessao.limpaNome($('nome').value), bt = document.querySelector('.vai'); if (!n) { $('er').textContent = 'Digite seu nome.'; return $('nome').focus(); } Sessao.nome(n); try { localStorage.setItem('sf_b', b); Sessao.boneco(b); } catch (x) { } bt.disabled = true; $('er').textContent = ''; acorda(); troca = false;
      C.entra(cod, b, n).then(function () { Sessao.lembra(cod); }, function (x) { if ($('er')) { $('er').textContent = x.message; bt.disabled = false; } });
    };
  }
  var rede = function () { return '<p id="rede" role="status">' + esc($('rede') ? $('rede').textContent : '') + '</p>'; };
  function bt(a, txt, x) { return '<button class="leve" data-a="' + a + '"' + (x || '') + '>' + txt + '</button>'; }
  function config() {
    var c = v.cfg, op = function (k, val, txt, on) { return '<button data-a="cfg" data-k="' + k + '" data-v="' + val + '" aria-pressed="' + on + '">' + txt + '</button>'; };
    var h = '<p class="rot">Rodadas</p><div class="ops">' + [5, 8, 10, 12, 15].map(function (n) { return op('rod', n, n, c.rod === n); }).join('') + '</div>';
    h += '<p class="rot">Tempo para responder</p><div class="ops">' + [45, 60, 90].map(function (n) { return op('tempo', n, n + ' s', c.tempo === n); }).join('') + '</div>';
    h += '<p class="rot">Quem escolhe a pergunta</p><div class="ops dois">' + op('quem', 'vez', '<b>Jogador da vez</b><span>Escolhe entre 3 ou escreve a sua</span>', c.quem === 'vez') + op('quem', 'tv', '<b>A TV sorteia</b><span>Mais rápido</span>', c.quem === 'tv') + '</div>';
    h += '<p class="rot">Categorias</p><div class="cats">' + FLUXO_CATS.map(function (x) { var on = c.cats.indexOf(x[0]) >= 0; return '<button data-a="cfg" data-k="cat" data-v="' + x[0] + '" aria-pressed="' + on + '"' + (on ? ' style="background:' + x[2] + '"' : '') + '>' + x[1] + '</button>'; }).join('') + '</div>';
    h += '<p class="rot">Robôs (para testar)</p><div class="robos"><button data-a="bot" data-v="-"' + (v.bots ? '' : ' disabled') + '>− Robô</button><span>' + v.bots + '</span><button data-a="bot" data-v="+">+ Robô</button></div>';
    return h;
  }
  function mostra() {
    var jogo = v.e === 'jogo', k = v.e + (v.f || '') + (v.n || 0) + (v.sub || '') + (v.joga || 0);
    if (k !== era) { era = k; if (jogo && v.f === 'escolhe' && v.minha) vibra([60, 60, 60]); if (jogo && v.f === 'responde') vibra(40); if (v.sub === 'grupos') vibra(v.ganhei ? [40, 40, 40] : v.contra ? [250] : 20); }
    if (!jogo) return lobby();
    if (!v.joga) return poe('fora' + v.n, '<div class="trava">' + peixe('#5ee0c4') + '<h1>Você entra na próxima rodada</h1>' + rede() + '<p class="q">Enquanto isso, olhe a TV.</p>' + admin() + '</div>');
    if (v.f === 'escolhe') return v.minha ? escolhe() : poe('esp' + v.n, '<div class="trava">' + peixe('#5ee0c4') + '<h1>' + esc(v.vez) + ' está escolhendo a pergunta</h1>' + rede() + '<p class="q">Rodada ' + v.r + ' de ' + v.total + '</p>' + admin() + '</div>');
    if (v.f === 'responde') return responde();
    if (v.f === 'revela') return revela();
  }
  function topo() { return '<div class="topo"><b>Rodada ' + v.r + ' de ' + v.total + '</b><span class="tempo" id="tempo"></span></div>'; }
  function admin() { if (!v.adm) return ''; var h = '<div class="adm">'; if (v.f === 'responde') h += bt('pula', 'Encerrar o tempo agora'); if (v.f === 'revela' && v.sub === 'grupos') h += bt('pula', 'Próxima pergunta'); return h + bt('para', 'Parar a partida') + '</div>'; }
  function lobby() {
    var q = v.e === 'fim', h = '<div><div class="eu">' + rosto(v.b) + '</div><h1>';
    if (q) h += v.eu ? (v.ganhou.length > 1 ? 'Empate! Você está entre os vencedores' : 'Você venceu!') : v.ganhou.length === 1 ? esc(v.ganhou[0]) + ' venceu!' : 'Empate!'; else h += v.adm ? 'Você é o administrador' : 'Você entrou!';
    h += '</h1>' + rede(); if (q) h += '<p>Você ficou em ' + v.pos + 'º lugar, com ' + v.pts + (v.pts === 1 ? ' ponto' : ' pontos') + '.' + (v.mico ? ' E terminou com o peixe do contra.' : '') + '</p>';
    if (v.adm) h += config() + '<div id="pe"><button class="vai" data-a="comeca"' + (v.on < 3 ? ' disabled' : '') + '>' + (v.on < 3 ? 'Precisa de 3 pessoas (tem ' + v.on + ')' : q ? 'Jogar de novo' : 'Começar com ' + v.on + ' pessoas') + '</button></div>';
    else h += '<p style="margin-top:10px">' + esc(v.quem) + ' escolhe as opções e começa a partida.</p>';
    h += (q ? '' : '<button class="leve" data-a="troca">Trocar nome ou boneco</button>') + (v.adm ? bt('menu', 'Voltar ao menu na TV') : '') + '</div>';
    poe('lobby' + h, h);
  }
  function escolhe() {
    var k = 'esc' + v.n; if (k === chave) return relogio(); var t = $('livre') ? $('livre').value : '';
    poe(k, '<div>' + topo() + '<h1>Sua vez de escolher a pergunta</h1>' + rede() + '<div class="escolhas">' + v.ops.map(function (o) { return '<button data-a="esc" data-i="' + o[0] + '"><small>' + esc(o[2]) + '</small>' + esc(o[1]) + '</button>'; }).join('') + '</div>' + bt('outras', 'Sortear outras 3') + '<p class="ou">Ou escreva a sua pergunta</p><form id="fl"><input id="livre" maxlength="90" autocomplete="off" placeholder="Ex.: qual o melhor doce?" style="font-size:18px"><button class="vai" style="margin-top:0">Usar a minha</button></form>' + admin() + '</div>');
    $('livre').value = t; $('fl').onsubmit = function (e) { e.preventDefault(); var x = $('livre').value.trim(); if (x.length < 4) return $('livre').focus(); C.pede({ a: 'esc', t: x }); }; relogio();
  }
  function responde() {
    var foi = v.resp && !muda, k = 'resp' + v.n + (foi ? 'ok' + v.resp : 'ed') + v.adm;
    if (poe(k, '<div>' + topo() + '<div class="perg"><small>' + esc(v.cat || '') + '</small>' + esc(v.q) + '</div>' + rede() + (foi ? '<div class="minha"><small>Sua resposta</small><b>' + esc(v.resp) + '</b></div>' + bt('muda', 'Mudar a resposta') : '<form id="fr" class="resp"><input id="rv" maxlength="32" autocomplete="off" autocapitalize="sentences" enterkeyhint="send" placeholder="Sua resposta"><button class="vai">Enviar</button></form>') + '<p class="dica" id="falta"></p>' + admin() + '</div>')) {
      if (!foi) { $('rv').value = rasc || (muda ? v.resp : ''); $('rv').oninput = function () { rasc = $('rv').value; }; $('fr').onsubmit = function (e) { e.preventDefault(); var x = $('rv').value.trim(); if (!x) return $('rv').focus(); rasc = ''; muda = false; $('rv').blur(); C.pede({ a: 'r', t: x }); }; if (!v.resp || muda) setTimeout(function () { if ($('rv') && !foi) $('rv').focus(); }, 60); }
    }
    $('falta').textContent = v.faltam ? 'Faltam ' + v.faltam + (v.faltam === 1 ? ' pessoa.' : ' pessoas.') + ' Pense no que a maioria vai responder!' : 'Todo mundo respondeu!'; relogio();
  }
  function revela() {
    if (v.sub !== 'grupos') return poe('rev' + v.n, '<div class="trava">' + peixe('#5ee0c4') + '<h1>Olhe para a TV!</h1>' + rede() + '<p>Revelando as respostas…</p>' + (v.resp ? '<p class="q">Você respondeu: <b>' + esc(v.resp) + '</b></p>' : '') + admin() + '</div>');
    var c, t, p;
    if (!v.resp) { c = 'meh'; t = 'Você não respondeu'; p = v.rot ? 'A maioria disse: ' + v.rot : ''; }
    else if (v.ganhei) { c = 'bom'; t = 'Você seguiu o fluxo! +1'; p = 'A maioria disse: ' + v.rot; }
    else if (v.contra) { c = 'ruim'; t = 'Você ficou sozinho!'; p = 'Pegou o peixe do contra. Não dá para vencer com ele: tomara que outro fique sozinho depois.'; }
    else if (v.emp) { c = 'meh'; t = 'Empate no topo'; p = 'Ninguém ganhou ponto nesta rodada.'; }
    else if (v.rot) { c = 'meh'; t = 'Não foi dessa vez'; p = 'A maioria disse: ' + v.rot; }
    else { c = 'meh'; t = 'Cada um para um lado'; p = 'Ninguém ganhou ponto nesta rodada.'; }
    poe('res' + v.n + v.adm, '<div>' + '<div class="topo"><b>Rodada ' + v.r + ' de ' + v.total + '</b></div><div class="perg">' + esc(v.q) + '</div>' + rede() + '<div class="res ' + c + '"><b>' + esc(t) + '</b><p>' + esc(p) + '</p>' + (v.micoDe && !v.contra ? '<p>' + esc(v.micoDe) + ' ficou sozinho e pegou o peixe do contra.</p>' : '') + '</div><p class="pts">Você tem ' + v.pts + (v.pts === 1 ? ' ponto' : ' pontos') + (v.mico ? ' e está com o peixe do contra ' + peixe(CONTRA) : '') + '</p>' + admin() + '</div>');
  }
  function relogio() { var e = $('tempo'); if (!e || !v || !v.ate) return; var s = Math.max(0, Math.ceil((v.ate - Date.now()) / 1000)); if (s > 600) s = 0; e.textContent = s + ' s'; e.className = 'tempo' + (s <= 10 ? ' pouco' : ''); }
  setInterval(relogio, 500);
  app.addEventListener('click', function (e) {
    var a = e.target.closest('[data-a]'); if (!a || a.disabled) return; var t = a.dataset.a;
    if (t === 'troca') { troca = true; return entrada(); } if (t === 'muda') { muda = true; rasc = v.resp; chave = ''; return mostra(); }
    if (t === 'para' && !confirm('Parar esta partida?')) return;
    if (t === 'esc') { [].forEach.call(document.querySelectorAll('.escolhas button'), function (x) { x.disabled = true; }); return C.pede({ a: 'esc', i: a.dataset.i }); }
    C.pede({ a: t, k: a.dataset.k, v: a.dataset.v });
  });
  addEventListener('contextmenu', function (e) { if (e.target.tagName !== 'INPUT') e.preventDefault(); });
  window.__sfc = { v: function () { return v; } }; entrada(); if (Sessao.conhece(cod)) document.querySelector('.vai').click();
})();
