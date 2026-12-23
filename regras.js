// Regras do Segue o Fluxo (as do Herd Mentality): quem dá a resposta da maioria ganha 1 ponto; se duas respostas empatam no topo,
// ninguém ganha; se só uma pessoa ficou sozinha, ela pega o "peixe do contra" (o mico) e não pode vencer enquanto estiver com ele.
(function (G) {
  var R = { MIN: 3, MAX: 12, RODADAS: [5, 8, 10, 12, 15], TEMPOS: [45, 60, 90], LETRAS: 32, PERG: 90 };

  // ---------- respostas: o jogo junta sozinho o que é a mesma coisa escrita de outro jeito
  var TIRA = { o: 1, a: 1, os: 1, as: 1, um: 1, uma: 1, uns: 1, umas: 1, e: 0 };
  function singular(w) {
    if (w.length > 4 && /(oes|aes)$/.test(w)) return w.slice(0, -3) + 'ao';
    if (w.length > 3 && /ns$/.test(w)) return w.slice(0, -2) + 'm';
    if (w.length > 4 && /res$|zes$|les$/.test(w)) return w.slice(0, -2);
    if (w.length > 3 && /s$/.test(w) && !/ss$|us$|is$/.test(w)) return w.slice(0, -1);
    return w;
  }
  R.chave = function (t) {
    var s = String(t || '').toLowerCase(); try { s = s.normalize('NFD'); } catch (e) { }
    s = s.replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim(); var w = s.split(' ').filter(Boolean);
    while (w.length > 1 && TIRA[w[0]]) w.shift();
    w = w.map(singular).map(function (x) { return x.replace(/(.)\1+/g, '$1'); });       // "chocolatee", "kkkk", "bbrigadeiro"
    return w.join('');
  };
  function dist(a, b, max) {        // Levenshtein com limite
    if (Math.abs(a.length - b.length) > max) return max + 1; var p = [], i, j; for (j = 0; j <= b.length; j++) p[j] = j;
    for (i = 1; i <= a.length; i++) { var c = [i], m = i; for (j = 1; j <= b.length; j++) { c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (c[j] < m) m = c[j]; } if (m > max) return max + 1; p = c; }
    return p[b.length];
  }
  R.iguais = function (a, b) { if (!a || !b) return false; if (a === b) return true; var n = Math.min(a.length, b.length), max = n >= 10 ? 2 : n >= 5 ? 1 : 0; return max > 0 && dist(a, b, max) <= max; };
  R.bonito = function (t) { t = String(t || '').replace(/\s+/g, ' ').trim(); return t.charAt(0).toUpperCase() + t.slice(1); };
  // resp = { uid: texto } -> grupos [{ rot, us }] do maior para o menor
  R.agrupa = function (resp, ordem) {
    var us = (ordem || Object.keys(resp)).filter(function (u) { return resp[u] && R.chave(resp[u]); }), k = us.map(function (u) { return R.chave(resp[u]); }), pai = us.map(function (_, i) { return i; });
    function raiz(i) { while (pai[i] !== i) i = pai[i] = pai[pai[i]]; return i; }
    for (var i = 0; i < us.length; i++) for (var j = i + 1; j < us.length; j++) if (R.iguais(k[i], k[j])) pai[raiz(j)] = raiz(i);
    var g = {}, l = []; us.forEach(function (u, i) { var r = raiz(i); if (!g[r]) l.push(g[r] = { us: [], t: [] }); g[r].us.push(u); g[r].t.push(R.bonito(resp[u])); });
    l.forEach(function (x) { var c = {}, m = 0; x.t.forEach(function (t) { c[t] = (c[t] || 0) + 1; if (c[t] > m) { m = c[t]; x.rot = t; } }); delete x.t; });
    return l.sort(function (a, b) { return b.us.length - a.us.length; });
  };

  // ---------- partida
  function mistura(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  // o = { rodadas, tempo, cats:[ids], quem: 'vez'|'tv' }
  R.nova = function (ids, o) {
    var deck = []; (o.cats.length ? o.cats : G.FLUXO_CATS.map(function (c) { return c[0]; })).forEach(function (c) { (G.FLUXO_PERG[c] || []).forEach(function (_, i) { deck.push(c + ':' + i); }); });
    // perguntas já feitas nesta sessão da TV ficam de fora; se acabarem, voltam no fim do monte
    var fora = o.fora || [], novas = deck.filter(function (x) { return fora.indexOf(x) < 0; }), velhas = deck.filter(function (x) { return fora.indexOf(x) >= 0; });
    deck = mistura(novas).concat(novas.length >= o.rodadas * 3 ? [] : mistura(velhas));
    var P = { ids: ids.slice(), pts: {}, mico: null, r: 0, total: o.rodadas, tempo: o.tempo, quem: o.quem, deck: deck, vez: -1, n: 0, f: '', q: null, ops: [], resp: {}, ult: null, fim: null, hist: [] };
    ids.forEach(function (u) { P.pts[u] = 0; }); return P;
  };
  R.perg = function (id) { var p = id.split(':'), l = G.FLUXO_PERG[p[0]]; return l && l[+p[1]] ? { id: id, c: p[0], t: l[+p[1]][0], dic: l[+p[1]][1] || '' } : null; };
  function tira(P, n) { var s = []; while (s.length < n) { if (!P.deck.length) P.deck = mistura(P.usadas || []), P.usadas = []; var x = P.deck.shift(); if (!x) break; s.push(x); } return s; }
  // nova rodada: quem escolhe a pergunta é o próximo da roda (a TV manda a lista de quem está presente)
  R.rodada = function (P, presentes) {
    P.r++; P.n++; P.resp = {}; P.ult = null; P.q = null; P.usadas = P.usadas || [];
    var l = P.ids.filter(function (u) { return !presentes || presentes.indexOf(u) >= 0; }); if (!l.length) l = P.ids;
    var i = P.vez; do { i = (i + 1) % P.ids.length; } while (l.indexOf(P.ids[i]) < 0); P.vez = i;
    if (P.quem === 'tv') { R.escolhe(P, P.ids[i], { i: tira(P, 1)[0] }); return; }
    P.ops = tira(P, 3); P.f = 'escolhe';
  };
  R.daVez = function (P) { return P.ids[P.vez]; };
  R.trocaOps = function (P) { P.usadas = (P.usadas || []).concat(P.ops); P.ops = tira(P, 3); P.n++; };
  // x = { i: id do banco } ou { t: texto escrito pelo jogador }
  R.escolhe = function (P, u, x) {
    if (P.quem !== 'tv' && (P.f !== 'escolhe' || u !== R.daVez(P))) return false; var q = null;
    if (x.t) { var t = R.bonito(String(x.t).slice(0, R.PERG)); if (t.length < 4) return false; if (!/[?!.]$/.test(t)) t += '?'; q = { id: '', c: 'livre', t: t, dic: '', de: u }; }
    else if (x.i && (P.quem === 'tv' || P.ops.indexOf(x.i) >= 0)) q = R.perg(x.i);
    if (!q) return false; P.usadas = (P.usadas || []).concat((P.ops || []).filter(function (o) { return o !== x.i; })); P.ops = []; P.q = q; P.f = 'responde'; P.n++; return true;
  };
  R.responde = function (P, u, t) {
    if (P.f !== 'responde' || P.ids.indexOf(u) < 0) return false; t = String(t || '').replace(/\s+/g, ' ').trim().slice(0, R.LETRAS);
    if (!R.chave(t)) return false; P.resp[u] = t; return true;
  };
  R.faltam = function (P, presentes) { return P.ids.filter(function (u) { return presentes.indexOf(u) >= 0 && !P.resp[u]; }); };
  // fecha a rodada: pontos e o peixe do contra
  R.apura = function (P) {
    var g = R.agrupa(P.resp, P.ids), max = g.length ? g[0].us.length : 0, topo = g.filter(function (x) { return x.us.length === max; }), resp = Object.keys(P.resp).length;
    var ganha = max >= 2 && topo.length === 1 ? topo[0].us.slice() : [], soz = []; g.forEach(function (x) { if (x.us.length === 1) soz.push(x.us[0]); });
    ganha.forEach(function (u) { P.pts[u]++; });
    var antes = P.mico, mico = resp >= 3 && soz.length === 1 ? soz[0] : null; if (mico) P.mico = mico;
    P.ult = { g: g, ganha: ganha, soz: soz, empate: max >= 2 && topo.length > 1, mico: mico, antes: antes, resp: resp };
    P.hist.push({ q: P.q.t, rot: ganha.length ? topo[0].rot : '' }); P.f = 'revela'; P.n++;
  };
  R.segue = function (P, presentes) { if (P.r >= P.total) return R.acaba(P); R.rodada(P, presentes); };
  R.acaba = function (P) {
    var pode = P.ids.filter(function (u) { return u !== P.mico; }), max = -1; pode.forEach(function (u) { if (P.pts[u] > max) max = P.pts[u]; });
    P.fim = { ganhou: pode.filter(function (u) { return P.pts[u] === max; }), max: max }; P.f = 'fim'; P.n++;
  };
  // quem chega no meio entra na próxima rodada, com zero ponto
  R.poe = function (P, u) { if (P.ids.indexOf(u) >= 0) return; P.ids.push(u); P.pts[u] = 0; };
  R.placar = function (P) { return P.ids.slice().sort(function (a, b) { return P.pts[b] - P.pts[a]; }); };

  // robôs: copiam alguém às vezes, senão usam uma das respostas comuns
  R.robo = function (P, u, nomes) {
    var q = P.q, ops = q.c === 'turma' ? nomes : q.dic ? q.dic.split('|') : ['sei lá', 'não sei', 'tanto faz'], outras = Object.keys(P.resp).filter(function (x) { return x !== u; });
    if (outras.length && Math.random() < .35) return P.resp[outras[Math.floor(Math.random() * outras.length)]];
    var w = [5, 3, 2], s = 0, r = Math.random() * 10; for (var i = 0; i < ops.length; i++) { s += w[i] || 1; if (r < s) return ops[i]; } return ops[0];
  };
  G.FLUXO = R; if (typeof module !== 'undefined') module.exports = R;
})(typeof window !== 'undefined' ? window : global);
