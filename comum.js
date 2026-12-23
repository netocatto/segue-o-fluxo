// pedacinhos usados na TV e no celular
(function (G) {
  G.rosto = function (b) { var i = ELENCO.map(function (x) { return x[0]; }).indexOf(b); if (i < 0) i = 0; return '<i class="rosto" style="background-position:' + (Math.max(0, i) * 100 / (ELENCO.length - 1)).toFixed(3) + '% 0"></i>'; };
  G.esc = function (t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
  // peixinho: c = cor do corpo; o "peixe do contra" é laranja e nada virado para o outro lado
  G.peixe = function (c, cl) { return '<svg class="' + (cl || 'px') + '" viewBox="0 0 64 40" aria-hidden="true"><path d="M44 20 62 6v28Z" fill="' + c + '"/><ellipse cx="27" cy="20" rx="24" ry="15" fill="' + c + '"/><path d="M22 6q10 2 14 14Q30 8 18 7Z" fill="rgba(255,255,255,.35)"/><circle cx="13" cy="17" r="4.2" fill="#fff"/><circle cx="12" cy="17" r="2.2" fill="#0b2140"/><path d="M5 24q4 3 8 1" stroke="#0b2140" stroke-width="2" fill="none" stroke-linecap="round"/></svg>'; };
  G.CONTRA = '#ff7a45';
  G.catDe = function (id) { if (id === 'livre') return ['livre', 'Pergunta da turma', '#64748b']; return (G.FLUXO_CATS || []).filter(function (c) { return c[0] === id; })[0] || ['?', '', '#64748b']; };
})(window);
