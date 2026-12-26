/* ============================================================
   ИЛЛЮСТРАЦИИ: процедурные SVG-сцены без внешних файлов
   ============================================================ */
let ART_SEQ = 0;

function artEscape(value) {
  return String(value).replace(/[&<>"']/g, function (ch) {
    if (ch === '&') return '&amp;';
    if (ch === '<') return '&lt;';
    if (ch === '>') return '&gt;';
    if (ch === '"') return '&quot;';
    return '&#39;';
  });
}

function artUid() {
  ART_SEQ += 1;
  return 'ls' + ART_SEQ;
}

function artRand(seed) {
  let s = seed >>> 0;
  return function () {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function artStars(rnd, count, w, h, maxY) {
  let out = '';
  for (let i = 0; i < count; i += 1) {
    const x = (rnd() * w).toFixed(1);
    const y = (rnd() * (maxY || h)).toFixed(1);
    const r = (0.45 + rnd() * 1.05).toFixed(2);
    const o = (0.22 + rnd() * 0.58).toFixed(2);
    out += '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#dfe9f3" opacity="' + o + '"/>';
  }
  return out;
}

function artRain(rnd, count, x0, x1, y0, y1, color) {
  let out = '';
  for (let i = 0; i < count; i += 1) {
    const x = (x0 + rnd() * (x1 - x0)).toFixed(1);
    const y = (y0 + rnd() * (y1 - y0)).toFixed(1);
    const len = 14 + rnd() * 22;
    const dur = (0.9 + rnd() * 0.9).toFixed(2);
    const delay = (rnd() * 2).toFixed(2);
    out += '<line x1="' + x + '" y1="' + y + '" x2="' + (Number(x) - 7).toFixed(1) + '" y2="' + (Number(y) + len).toFixed(1) + '" stroke="' + color + '" stroke-width="1" stroke-linecap="round" style="--dur:' + dur + 's;--delay:-' + delay + 's"/>';
  }
  return out;
}

function artMeter(id, x, y, w, h, value, label) {
  const arcX1 = x + 13;
  const arcX2 = x + w - 13;
  const arcY = y + h - 15;
  const angle = (-52 + value * 104) * Math.PI / 180;
  const cx = x + w / 2;
  const cy = y + h - 14;
  const needleX = cx + Math.sin(angle) * (h * 0.66);
  const needleY = cy - Math.cos(angle) * (h * 0.66);
  return (
    '<g>' +
      '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="7" fill="#d7c7a7"/>' +
      '<rect x="' + (x + 3) + '" y="' + (y + 3) + '" width="' + (w - 6) + '" height="' + (h - 6) + '" rx="5" fill="none" stroke="#6d5d43" stroke-width="1" opacity=".55"/>' +
      '<path d="M' + arcX1 + ' ' + arcY + ' Q' + cx + ' ' + (y + 6) + ' ' + arcX2 + ' ' + arcY + '" fill="none" stroke="#5d4f3b" stroke-width="1.5" opacity=".6"/>' +
      '<path d="M' + (arcX2 - 13) + ' ' + (arcY - 6) + ' Q' + (cx + 22) + ' ' + (y + 11) + ' ' + (arcX2 - 4) + ' ' + (arcY - 5) + '" fill="none" stroke="#b04a35" stroke-width="2.4" opacity=".78"/>' +
      '<line x1="' + cx + '" y1="' + cy + '" x2="' + needleX.toFixed(1) + '" y2="' + needleY.toFixed(1) + '" stroke="#342417" stroke-width="1.6" stroke-linecap="round"/>' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="3.6" fill="#2e2115"/>' +
      '<text x="' + cx + '" y="' + (y + h - 4) + '" text-anchor="middle" font-family="Consolas, monospace" font-size="7" letter-spacing="1.2" fill="#574a38">' + label + '</text>' +
    '</g>'
  );
}

function artStudio(label) {
  const id = artUid();
  const rnd = artRand(1977);
  return (
    '<svg viewBox="0 0 640 360" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + artEscape(label) + '">' +
      '<defs>' +
        '<linearGradient id="' + id + '-room" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d2033"/><stop offset=".62" stop-color="#091725"/><stop offset="1" stop-color="#040a12"/></linearGradient>' +
        '<linearGradient id="' + id + '-win" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0c2a44"/><stop offset=".68" stop-color="#0a1e33"/><stop offset="1" stop-color="#071421"/></linearGradient>' +
        '<linearGradient id="' + id + '-desk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1d3b56"/><stop offset=".25" stop-color="#122b43"/><stop offset="1" stop-color="#081523"/></linearGradient>' +
        '<linearGradient id="' + id + '-chair" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#243d55"/><stop offset="1" stop-color="#0b1826"/></linearGradient>' +
        '<radialGradient id="' + id + '-warm" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffd18a" stop-opacity=".7"/><stop offset="1" stop-color="#ffd18a" stop-opacity="0"/></radialGradient>' +
        '<radialGradient id="' + id + '-red" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ff6a51" stop-opacity=".65"/><stop offset="1" stop-color="#ff6a51" stop-opacity="0"/></radialGradient>' +
        '<clipPath id="' + id + '-winclip"><rect x="356" y="45" width="246" height="188" rx="6"/></clipPath>' +
        '<radialGradient id="' + id + '-vign" cx=".5" cy=".45" r=".75"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".62"/></radialGradient>' +
      '</defs>' +
      '<rect width="640" height="360" fill="url(#' + id + '-room)"/>' +
      '<g opacity=".35" stroke="#6d8aa4" stroke-width="1">' +
        '<line x1="84" y1="0" x2="84" y2="250"/><line x1="168" y1="0" x2="168" y2="250"/><line x1="252" y1="0" x2="252" y2="250"/><line x1="326" y1="0" x2="326" y2="250"/>' +
      '</g>' +
      '<circle cx="92" cy="92" r="96" fill="url(#' + id + '-warm)" opacity=".5"/>' +
      '<g>' +
        '<rect x="356" y="34" width="246" height="210" rx="7" fill="#07131f" stroke="#31485f" stroke-width="2"/>' +
        '<rect x="356" y="43" width="246" height="192" rx="5" fill="url(#' + id + '-win)"/>' +
        '<g clip-path="url(#' + id + '-winclip)">' +
          '<circle cx="548" cy="82" r="22" fill="#d8e4ef" opacity=".2"/><circle cx="548" cy="82" r="15" fill="#e7eef6" opacity=".33"/>' +
          '<g fill="#06111c" opacity=".92">' +
            '<rect x="356" y="196" width="48" height="40"/><rect x="398" y="174" width="34" height="62"/><rect x="428" y="187" width="42" height="49"/><rect x="466" y="164" width="38" height="72"/><rect x="500" y="192" width="46" height="44"/><rect x="542" y="178" width="34" height="58"/><rect x="572" y="198" width="34" height="38"/>' +
            '<rect x="408" y="183" width="4" height="6" fill="#f6c370"/><rect x="420" y="183" width="4" height="6" fill="#f6c370" opacity=".65"/><rect x="476" y="176" width="4" height="6" fill="#f6c370"/><rect x="486" y="194" width="4" height="6" fill="#f6c370" opacity=".5"/><rect x="556" y="188" width="4" height="6" fill="#f6c370" opacity=".7"/><rect x="583" y="210" width="4" height="6" fill="#f6c370" opacity=".55"/>' +
            '<path d="M522 164 L529 220 L535 220 L527 164 Z" fill="#0a1622"/><circle cx="524.5" cy="161" r="3.2" fill="#e25d47" class="art-pulse"/>' +
          '</g>' +
          '<g class="art-rain">' + artRain(rnd, 26, 348, 610, 40, 220, 'rgba(184,219,247,.34)') + '</g>' +
        '</g>' +
        '<rect x="478" y="42" width="3" height="194" fill="#2a4158"/><rect x="356" y="138" width="246" height="3" fill="#2a4158"/>' +
        '<path d="M370 52 L430 52 L392 92 L370 92 Z" fill="#b7d3ea" opacity=".08"/>' +
      '</g>' +
      '<g>' +
        '<rect x="58" y="24" width="156" height="38" rx="5" fill="#2b1514" stroke="#8c3a2f" stroke-width="1.3"/>' +
        '<circle cx="76" cy="43" r="5" fill="#f06a52" class="art-pulse-fast"/>' +
        '<text x="88" y="48" font-family="Segoe UI, Arial, sans-serif" font-size="13" font-weight="700" letter-spacing="3.2" fill="#ff8f7a">В ЭФИРЕ</text>' +
      '</g>' +
      '<g opacity=".92">' +
        '<ellipse cx="286" cy="250" rx="74" ry="10" fill="#03080e" opacity=".55"/>' +
        '<path d="M286 246 L286 215" stroke="#344b62" stroke-width="4"/>' +
        '<path d="M286 245 L250 256 M286 245 L322 256 M286 245 L262 246 M286 245 L310 246 M286 245 L286 258" stroke="#2d4359" stroke-width="3" stroke-linecap="round"/>' +
        '<rect x="239" y="190" width="94" height="24" rx="11" fill="url(#' + id + '-chair)" stroke="#496179" stroke-width="1.3"/>' +
        '<rect x="229" y="108" width="114" height="101" rx="28" fill="url(#' + id + '-chair)" stroke="#4b637b" stroke-width="1.4"/>' +
        '<path d="M240 151 Q286 140 332 151" fill="none" stroke="#6d879e" stroke-width="1.2" opacity=".45"/>' +
        '<path d="M238 126 Q238 118 246 118 L250 118 L250 196 L238 196 Z" fill="#101f2f" stroke="#3e566e" stroke-width="1" opacity=".8"/>' +
      '</g>' +
      '<path d="M0 258 L640 258 L640 360 L0 360 Z" fill="#03080f" opacity=".82"/>' +
      '<path d="M24 260 L618 260 L640 360 L0 360 Z" fill="url(#' + id + '-desk)"/>' +
      '<path d="M24 260 L618 260" stroke="#6f8da6" stroke-width="1.2" opacity=".38"/>' +
      '<path d="M24 260 L44 282 L600 282 L618 260" fill="#16334e" opacity=".9"/>' +
      '<path d="M44 282 L600 282" stroke="#7c9db8" stroke-width="1" opacity=".22"/>' +
      '<g>' +
        '<circle cx="84" cy="310" r="13" fill="#0d2033" stroke="#45647f" stroke-width="1.4"/><circle cx="84" cy="310" r="5" fill="#f1b35f" opacity=".8"/>' +
        '<circle cx="126" cy="310" r="13" fill="#0d2033" stroke="#45647f" stroke-width="1.4"/><circle cx="126" cy="310" r="5" fill="#f1b35f" opacity=".46"/>' +
        '<circle cx="168" cy="310" r="13" fill="#0d2033" stroke="#45647f" stroke-width="1.4"/><circle cx="168" cy="310" r="5" fill="#6bc2b6" opacity=".66"/>' +
        '<circle cx="210" cy="310" r="13" fill="#0d2033" stroke="#45647f" stroke-width="1.4"/><circle cx="210" cy="310" r="5" fill="#f1b35f" opacity=".34"/>' +
        '<rect x="320" y="300" width="90" height="42" rx="6" fill="#07131f" stroke="#45647f" stroke-width="1.4"/>' +
        '<text x="365" y="326" text-anchor="middle" font-family="Consolas, monospace" font-size="13" letter-spacing="1.5" fill="#f4bd6d">FM 101.7</text>' +
        '<circle cx="463" cy="310" r="18" fill="url(#' + id + '-red)" opacity=".8"/>' +
        '<circle cx="463" cy="310" r="7" fill="#e25d47" class="art-pulse"/>' +
        '<g fill="#f4e9d2" opacity=".86"><circle cx="528" cy="308" r="7.5" fill="none" stroke="#e9dcc2" stroke-width="1.6"/><circle cx="546" cy="308" r="7.5" fill="none" stroke="#e9dcc2" stroke-width="1.6"/><path d="M535.5 308 L538.5 308" stroke="#e9dcc2" stroke-width="1.6"/></g>' +
      '</g>' +
      '<g>' +
        '<ellipse cx="154" cy="322" rx="35" ry="7" fill="#03080e" opacity=".66"/>' +
        '<path d="M154 320 L154 192 Q154 166 180 153 L202 142" fill="none" stroke="#758b9e" stroke-width="4" stroke-linecap="round"/>' +
        '<line x1="190" y1="153" x2="216" y2="186" stroke="#42596f" stroke-width="4" stroke-linecap="round"/>' +
        '<g transform="rotate(25 216 186)">' +
          '<rect x="201" y="167" width="30" height="44" rx="15" fill="#1d3145" stroke="#9bb0c3" stroke-width="1.6"/>' +
          '<rect x="207" y="174" width="18" height="29" rx="9" fill="#0b1724" stroke="#49647d" stroke-width="1"/>' +
          '<g stroke="#6f8aa2" stroke-width="1" opacity=".75"><line x1="209" y1="180" x2="223" y2="180"/><line x1="209" y1="185" x2="223" y2="185"/><line x1="209" y1="190" x2="223" y2="190"/><line x1="209" y1="195" x2="223" y2="195"/></g>' +
        '</g>' +
      '</g>' +
      '<g>' +
        '<path d="M296 263 C296 248 334 248 334 263" fill="none" stroke="#d9c9aa" stroke-width="3.4" stroke-linecap="round"/>' +
        '<rect x="290" y="261" width="13" height="19" rx="6" fill="#1b2b3c" stroke="#d9c9aa" stroke-width="2"/>' +
        '<rect x="327" y="261" width="13" height="19" rx="6" fill="#1b2b3c" stroke="#d9c9aa" stroke-width="2"/>' +
        '<g transform="translate(487 218)">' +
          '<rect x="0" y="10" width="27" height="31" rx="7" fill="#d8cbb4"/><path d="M27 17 Q38 18 35 29 Q33 36 27 35" fill="none" stroke="#d8cbb4" stroke-width="4"/>' +
          '<ellipse cx="13" cy="10" rx="13" ry="4" fill="#f2e8d5"/><ellipse cx="13" cy="11" rx="9" ry="2.6" fill="#2a1d12"/>' +
          '<path d="M8 4 C4 -4 15 -5 10 -13 M17 3 C13 -5 24 -6 19 -15" fill="none" stroke="#e6e7e3" stroke-width="1.6" stroke-linecap="round" opacity=".32"/>' +
        '</g>' +
      '</g>' +
      '<rect width="640" height="360" fill="url(#' + id + '-vign)"/>' +
    '</svg>'
  );
}

function artConsole(label) {
  const id = artUid();
  const rnd = artRand(2008);
  let faders = '';
  for (let i = 0; i < 7; i += 1) {
    const x = 56 + i * 31;
    const capY = 300 + (i * 13 % 26);
    faders += '<rect x="' + x + '" y="286" width="4" height="58" rx="2" fill="#06111b"/><rect x="' + (x - 6) + '" y="' + capY + '" width="16" height="10" rx="3" fill="#b9aa8f"/>';
  }
  let bars = '';
  for (let i = 0; i < 32; i += 1) {
    const h = 12 + Math.abs(Math.sin(i * 1.37 + 0.5)) * 48 + (i % 5) * 3;
    const x = 44 + i * 17.3;
    bars += '<rect x="' + x.toFixed(1) + '" y="' + (160 - h).toFixed(1) + '" width="8" height="' + h.toFixed(1) + '" rx="2" fill="' + (i % 4 === 0 ? '#f2b45f' : '#5bb9ad') + '" opacity="' + (0.3 + (i % 5) * 0.1).toFixed(2) + '"/>';
  }
  return (
    '<svg viewBox="0 0 640 360" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + artEscape(label) + '">' +
      '<defs>' +
        '<linearGradient id="' + id + '-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a1c2e"/><stop offset="1" stop-color="#050c14"/></linearGradient>' +
        '<linearGradient id="' + id + '-glass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0c2842"/><stop offset="1" stop-color="#071725"/></linearGradient>' +
        '<linearGradient id="' + id + '-desk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1d3a54"/><stop offset=".35" stop-color="#11283d"/><stop offset="1" stop-color="#07121e"/></linearGradient>' +
        '<linearGradient id="' + id + '-paper" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8dcc5"/><stop offset="1" stop-color="#c4b494"/></linearGradient>' +
        '<radialGradient id="' + id + '-glow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffd18b" stop-opacity=".62"/><stop offset="1" stop-color="#ffd18b" stop-opacity="0"/></radialGradient>' +
        '<radialGradient id="' + id + '-teal" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#5bb9ad" stop-opacity=".32"/><stop offset="1" stop-color="#5bb9ad" stop-opacity="0"/></radialGradient>' +
        '<radialGradient id="' + id + '-vign" cx=".5" cy=".45" r=".8"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".58"/></radialGradient>' +
        '<clipPath id="' + id + '-glassclip"><rect x="0" y="0" width="640" height="162"/></clipPath>' +
      '</defs>' +
      '<rect width="640" height="360" fill="url(#' + id + '-bg)"/>' +
      '<rect x="0" y="0" width="640" height="164" fill="url(#' + id + '-glass)"/>' +
      '<g clip-path="url(#' + id + '-glassclip)">' +
        artStars(rnd, 26, 640, 120, 110) +
        '<g fill="#06111c" opacity=".92"><rect x="24" y="112" width="64" height="52"/><rect x="80" y="92" width="44" height="72"/><rect x="118" y="108" width="58" height="56"/><rect x="170" y="82" width="44" height="82"/><rect x="210" y="116" width="70" height="48"/><rect x="278" y="98" width="50" height="66"/><rect x="324" y="120" width="92" height="44"/><rect x="410" y="88" width="46" height="76"/><rect x="452" y="110" width="62" height="54"/><rect x="510" y="96" width="44" height="68"/><rect x="550" y="118" width="90" height="46"/></g>' +
        '<g fill="#f1b765" opacity=".66"><rect x="38" y="124" width="4" height="6"/><rect x="54" y="124" width="4" height="6"/><rect x="92" y="108" width="4" height="6"/><rect x="104" y="126" width="4" height="6"/><rect x="134" y="120" width="4" height="6"/><rect x="184" y="100" width="4" height="6"/><rect x="198" y="118" width="4" height="6"/><rect x="292" y="116" width="4" height="6"/><rect x="344" y="132" width="4" height="6"/><rect x="386" y="132" width="4" height="6"/><rect x="424" y="104" width="4" height="6"/><rect x="438" y="122" width="4" height="6"/><rect x="526" y="112" width="4" height="6"/><rect x="574" y="132" width="4" height="6"/></g>' +
        '<path d="M565 86 L578 164 L585 164 L570 84 Z" fill="#08131e"/><circle cx="566" cy="82" r="4" fill="#e25d47" class="art-pulse"/>' +
        '<g class="art-rain">' + artRain(rnd, 24, 0, 650, -8, 150, 'rgba(180,216,244,.26)') + '</g>' +
        '<path d="M0 0 L190 0 L70 162 L0 162 Z" fill="#bfdcf1" opacity=".045"/>' +
      '</g>' +
      '<rect x="0" y="160" width="640" height="4" fill="#6c8aa4" opacity=".22"/>' +
      '<circle cx="236" cy="196" r="150" fill="url(#' + id + '-glow)" opacity=".42"/>' +
      '<circle cx="520" cy="188" r="150" fill="url(#' + id + '-teal)" opacity=".8"/>' +
      '<path d="M0 174 L640 174 L640 360 L0 360 Z" fill="url(#' + id + '-desk)"/>' +
      '<path d="M0 174 L640 174" stroke="#7d9cb7" stroke-width="1.3" opacity=".35"/>' +
      '<path d="M0 200 L640 200" stroke="#6e8da8" stroke-width="1" opacity=".16"/>' +
      '<g>' +
        '<rect x="44" y="196" width="178" height="94" rx="10" fill="#0d1d2c" stroke="#4b6a85" stroke-width="1.7"/>' +
        artMeter(id, 54, 204, 76, 78, 0.74, 'L') +
        artMeter(id, 136, 204, 76, 78, 0.52, 'R') +
        '<circle cx="111" cy="248" r="3" fill="#8c5e2b"/><circle cx="143" cy="248" r="3" fill="#8c5e2b"/>' +
      '</g>' +
      '<g>' +
        '<rect x="260" y="190" width="148" height="50" rx="8" fill="#071018" stroke="#3c5369" stroke-width="1.4"/>' +
        '<text x="276" y="213" font-family="Consolas, monospace" font-size="9" letter-spacing="1.2" fill="#7d93a8">ВНЕШНИЙ ВХОД</text>' +
        '<text x="276" y="231" font-family="Consolas, monospace" font-size="16" letter-spacing="2" fill="#f4bd6d">00:12:48</text>' +
        '<circle cx="388" cy="228" r="4" fill="#e25d47" class="art-pulse"/>' +
      '</g>' +
      '<g>' +
        '<rect x="444" y="186" width="150" height="58" rx="8" fill="#071018" stroke="#3c5369" stroke-width="1.4"/>' +
        '<text x="458" y="207" font-family="Consolas, monospace" font-size="9" letter-spacing="1.3" fill="#7d93a8">FM 101.7</text>' +
        '<text x="458" y="230" font-family="Georgia, serif" font-size="22" font-style="italic" fill="#e9deca">в эфире</text>' +
        '<circle cx="579" cy="229" r="5" fill="#e25d47" class="art-pulse-fast"/>' +
      '</g>' +
      '<g>' + faders + '</g>' +
      '<g>' +
        '<circle cx="322" cy="300" r="17" fill="#0b1a28" stroke="#4c6780" stroke-width="1.5"/><circle cx="322" cy="300" r="8" fill="#183248" stroke="#f1b35f" stroke-width="1" opacity=".86"/>' +
        '<circle cx="366" cy="300" r="17" fill="#0b1a28" stroke="#4c6780" stroke-width="1.5"/><circle cx="366" cy="300" r="8" fill="#183248" stroke="#5bb9ad" stroke-width="1" opacity=".86"/>' +
        '<circle cx="410" cy="300" r="17" fill="#0b1a28" stroke="#4c6780" stroke-width="1.5"/><circle cx="410" cy="300" r="8" fill="#183248" stroke="#f1b35f" stroke-width="1" opacity=".55"/>' +
        '<circle cx="454" cy="300" r="17" fill="#0b1a28" stroke="#4c6780" stroke-width="1.5"/><circle cx="454" cy="300" r="8" fill="#183248" stroke="#b7c6d6" stroke-width="1" opacity=".5"/>' +
      '</g>' +
      '<g transform="translate(484 276) rotate(-6)">' +
        '<circle cx="0" cy="0" r="8" fill="rgba(10,24,38,.35)" stroke="#eadfc9" stroke-width="1.8"/><circle cx="23" cy="0" r="8" fill="rgba(10,24,38,.35)" stroke="#eadfc9" stroke-width="1.8"/><path d="M8 0 Q11 -4 15 0" fill="none" stroke="#eadfc9" stroke-width="1.8"/>' +
      '</g>' +
      '<rect width="640" height="360" fill="url(#' + id + '-vign)"/>' +
    '</svg>'
  );
}

function artReel(label) {
  const id = artUid();
  return (
    '<svg viewBox="0 0 640 360" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + artEscape(label) + '">' +
      '<defs>' +
        '<linearGradient id="' + id + '-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a1712"/><stop offset=".58" stop-color="#0d0f11"/><stop offset="1" stop-color="#05080c"/></linearGradient>' +
        '<radialGradient id="' + id + '-lamp" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffc978" stop-opacity=".8"/><stop offset=".5" stop-color="#f0a54a" stop-opacity=".24"/><stop offset="1" stop-color="#f0a54a" stop-opacity="0"/></radialGradient>' +
        '<radialGradient id="' + id + '-reel" cx=".42" cy=".38" r=".7"><stop offset="0" stop-color="#62584b"/><stop offset=".62" stop-color="#2f2d2b"/><stop offset="1" stop-color="#131619"/></radialGradient>' +
        '<radialGradient id="' + id + '-tape" cx=".5" cy=".5" r=".5"><stop offset=".45" stop-color="#2d2117"/><stop offset=".8" stop-color="#49331f"/><stop offset="1" stop-color="#1b140e"/></radialGradient>' +
        '<linearGradient id="' + id + '-desk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#35281a"/><stop offset=".6" stop-color="#18130e"/><stop offset="1" stop-color="#090c0e"/></linearGradient>' +
        '<radialGradient id="' + id + '-vign" cx=".5" cy=".45" r=".8"><stop offset=".52" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".62"/></radialGradient>' +
      '</defs>' +
      '<rect width="640" height="360" fill="url(#' + id + '-bg)"/>' +
      '<rect y="214" width="640" height="146" fill="url(#' + id + '-desk)"/>' +
      '<g opacity=".6" fill="#1f1913" stroke="#3e3124" stroke-width="1">' +
        '<rect x="28" y="18" width="86" height="56" rx="3"/><rect x="36" y="28" width="70" height="36" rx="2" fill="#2c231a"/><rect x="128" y="30" width="68" height="46" rx="3"/><rect x="120" y="40" width="84" height="36" rx="2" fill="#2a2118"/>' +
      '</g>' +
      '<g class="art-float">' +
        '<path d="M66 0 L128 0 L178 96 L20 96 Z" fill="#12161a"/>' +
        '<ellipse cx="99" cy="96" rx="79" ry="9" fill="#ffcf8a" opacity=".25"/>' +
        '<rect x="94" y="60" width="10" height="36" fill="#2a2b2c"/>' +
      '</g>' +
      '<circle cx="100" cy="112" r="210" fill="url(#' + id + '-lamp)"/>' +
      '<g>' +
        '<ellipse cx="392" cy="306" rx="222" ry="22" fill="#000" opacity=".44"/>' +
        '<circle cx="188" cy="238" r="64" fill="#0b0f13" opacity=".8"/>' +
        '<circle cx="188" cy="230" r="61" fill="#5b5144" stroke="#a9977d" stroke-width="1.4"/>' +
        '<circle cx="188" cy="230" r="45" fill="#1c1712"/>' +
        '<circle cx="188" cy="230" r="38" fill="none" stroke="#3d2c1c" stroke-width="8" opacity=".85"/>' +
        '<path d="M188 230 L188 190 M188 230 L223 251 M188 230 L153 251" stroke="#1a1511" stroke-width="9" stroke-linecap="round"/>' +
        '<circle cx="188" cy="230" r="11" fill="#3c3a38" stroke="#bba98e" stroke-width="1.2"/><circle cx="188" cy="230" r="4" fill="#0a0d10"/>' +
        '<circle cx="402" cy="176" r="146" fill="#05080b" opacity=".5"/>' +
        '<circle cx="402" cy="168" r="139" fill="url(#' + id + '-reel)" stroke="#d3bd9d" stroke-width="2.2"/>' +
        '<circle cx="402" cy="168" r="121" fill="url(#' + id + '-tape)"/>' +
        '<g fill="none" stroke="#7a5a3a" stroke-width="1.1" opacity=".6">' +
          '<circle cx="402" cy="168" r="111"/><circle cx="402" cy="168" r="100"/><circle cx="402" cy="168" r="89"/><circle cx="402" cy="168" r="78"/><circle cx="402" cy="168" r="67"/><circle cx="402" cy="168" r="56"/><circle cx="402" cy="168" r="45"/>' +
        '</g>' +
        '<circle cx="402" cy="168" r="39" fill="#c4b290" stroke="#5d4e3b" stroke-width="1.5"/>' +
        '<g fill="#5d564a" opacity=".9"><rect x="393" y="168" width="18" height="34" rx="6" transform="rotate(0 402 168)"/><rect x="393" y="168" width="18" height="34" rx="6" transform="rotate(120 402 168)"/><rect x="393" y="168" width="18" height="34" rx="6" transform="rotate(240 402 168)"/></g>' +
        '<circle cx="402" cy="168" r="15" fill="#1a1b1c" stroke="#95846c" stroke-width="1.5"/><circle cx="402" cy="168" r="6" fill="#080b0e"/>' +
        '<circle cx="402" cy="168" r="124" fill="none" stroke="#e4cdab" stroke-width="1" opacity=".34"/>' +
      '</g>' +
      '<path d="M142 252 C 200 328, 300 316, 300 250 C 300 204, 238 210, 226 260 C 216 310, 270 334, 330 318" fill="none" stroke="#2a1d12" stroke-width="11" stroke-linecap="round"/>' +
      '<path d="M142 250 C 200 326, 300 314, 300 248 C 300 202, 238 208, 226 258 C 216 308, 270 332, 330 316" fill="none" stroke="#8a6338" stroke-width="1.3" opacity=".55"/>' +
      '<g transform="translate(40 298) rotate(-4)">' +
        '<rect x="0" y="0" width="146" height="46" rx="4" fill="#d8c9a9" stroke="#6e5f48" stroke-width="1.3"/>' +
        '<text x="12" y="18" font-family="Consolas, monospace" font-size="8" letter-spacing="1.3" fill="#6c5940">ЭФИР · 00:12</text>' +
        '<text x="12" y="34" font-family="Georgia, serif" font-size="15" font-style="italic" fill="#2e2519">Последний сеанс</text>' +
      '</g>' +
      '<g transform="translate(520 258) rotate(7)">' +
        '<rect x="0" y="0" width="82" height="30" rx="3" fill="#b7a886" stroke="#5e503d" stroke-width="1"/>' +
        '<text x="10" y="20" font-family="Consolas, monospace" font-size="11" letter-spacing="1" fill="#3b2f20">13.11.2026</text>' +
        '<path d="M72 10 L88 4 L80 20 Z" fill="#a59677" stroke="#5e503d" stroke-width="1"/>' +
      '</g>' +
      '<rect width="640" height="360" fill="url(#' + id + '-vign)"/>' +
    '</svg>'
  );
}

function artSignal(label) {
  const id = artUid();
  let ticks = '';
  for (let i = 0; i <= 20; i += 1) {
    const x = 44 + i * 27.6;
    const tall = i % 5 === 0;
    ticks += '<line x1="' + x.toFixed(1) + '" y1="' + (tall ? 80 : 85) + '" x2="' + x.toFixed(1) + '" y2="96" stroke="#7b91a4" stroke-width="' + (tall ? 1.4 : 1) + '" opacity=".55"/>';
  }
  let bars = '';
  for (let i = 0; i < 34; i += 1) {
    const h = 8 + Math.abs(Math.sin(i * 0.93 + 1.2)) * 52 + (i % 4) * 4;
    const x = 45 + i * 16.2;
    bars += '<rect x="' + x.toFixed(1) + '" y="' + (328 - h).toFixed(1) + '" width="7.4" height="' + h.toFixed(1) + '" rx="2" fill="' + (i % 5 === 0 ? '#f2b45f' : '#4fa99f') + '" opacity="' + (0.32 + (i % 6) * 0.085).toFixed(2) + '" style="--d:' + (i * 0.09).toFixed(2) + 's"/>';
  }
  let pulses = '';
  let prev = 0;
  for (let i = 0; i < 36; i += 1) {
    const bit = ((i * 7 + Math.floor(i / 3) * 5) % 11) > 5 ? 1 : 0;
    const x = 58 + i * 14.5;
    const y = 183 - (bit ? 14 : 0);
    if (i > 0 && bit !== prev) pulses += '<line x1="' + (x - 14.5).toFixed(1) + '" y1="' + (183 - (prev ? 14 : 0)) + '" x2="' + x.toFixed(1) + '" y2="' + y + '" stroke="#f2b45f" stroke-width="2" opacity=".9"/>';
    pulses += '<line x1="' + x.toFixed(1) + '" y1="' + y + '" x2="' + (x + 14.5).toFixed(1) + '" y2="' + y + '" stroke="#f2b45f" stroke-width="2" opacity=".9"/>';
    prev = bit;
  }
  return (
    '<svg viewBox="0 0 640 360" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + artEscape(label) + '">' +
      '<defs>' +
        '<linearGradient id="' + id + '-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#071a25"/><stop offset=".55" stop-color="#06121c"/><stop offset="1" stop-color="#040b12"/></linearGradient>' +
        '<linearGradient id="' + id + '-screen" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0b2632"/><stop offset="1" stop-color="#06151e"/></linearGradient>' +
        '<linearGradient id="' + id + '-scan" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffd28c" stop-opacity="0"/><stop offset="1" stop-color="#ffd28c" stop-opacity=".16"/></linearGradient>' +
        '<radialGradient id="' + id + '-glow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#f2b45f" stop-opacity=".4"/><stop offset="1" stop-color="#f2b45f" stop-opacity="0"/></radialGradient>' +
        '<radialGradient id="' + id + '-vign" cx=".5" cy=".42" r=".85"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".58"/></radialGradient>' +
      '</defs>' +
      '<rect width="640" height="360" fill="url(#' + id + '-bg)"/>' +
      '<g opacity=".12" fill="none" stroke="#8fa8b8" stroke-width="1">' +
        '<path d="M0 48 H640 M0 76 H640 M0 104 H640"/><path d="M64 0 V360 M128 0 V360 M192 0 V360 M256 0 V360 M320 0 V360 M384 0 V360 M448 0 V360 M512 0 V360 M576 0 V360"/>' +
      '</g>' +
      '<g class="art-flicker" opacity=".8"><text x="42" y="38" font-family="Consolas, monospace" font-size="10" letter-spacing="2.5" fill="#e25d47">● СИГНАЛ ПЕРЕХВАЧЕН</text></g>' +
      '<text x="598" y="38" text-anchor="end" font-family="Consolas, monospace" font-size="10" letter-spacing="2" fill="#73899c">FM 101.7 · 00:58</text>' +
      '<line x1="44" y1="72" x2="600" y2="72" stroke="#6f879a" stroke-width="1" opacity=".36"/>' +
      ticks +
      '<g font-family="Consolas, monospace" font-size="10" fill="#7f95a8"><text x="44" y="114">88</text><text x="143" y="114">92</text><text x="253" y="114">96</text><text x="358" y="114" fill="#f6c579">101.7</text><text x="568" y="114">108</text></g>' +
      '<g>' +
        '<circle cx="375" cy="92" r="36" fill="url(#' + id + '-glow)"/>' +
        '<line x1="375" y1="68" x2="375" y2="120" stroke="#e25d47" stroke-width="2.2"/><path d="M369 68 L381 68 L378 92 L372 92 Z" fill="#e25d47"/>' +
        '<circle cx="375" cy="68" r="3" fill="#ffb39e" class="art-pulse"/>' +
      '</g>' +
      '<g>' +
        '<rect x="40" y="128" width="560" height="96" rx="12" fill="url(#' + id + '-screen)" stroke="#274452" stroke-width="1.4"/>' +
        '<g stroke="#7ba0ad" stroke-width=".7" opacity=".11"><line x1="52" y1="146" x2="588" y2="146"/><line x1="52" y1="164" x2="588" y2="164"/><line x1="52" y1="182" x2="588" y2="182"/><line x1="52" y1="200" x2="588" y2="200"/><line x1="128" y1="136" x2="128" y2="216"/><line x1="224" y1="136" x2="224" y2="216"/><line x1="320" y1="136" x2="320" y2="216"/><line x1="416" y1="136" x2="416" y2="216"/><line x1="512" y1="136" x2="512" y2="216"/></g>' +
        '<path d="M56 172 C 82 146, 98 146, 118 170 S 152 196, 176 170 S 212 146, 236 170 S 272 196, 296 170 S 332 146, 356 170 S 392 196, 416 170 S 452 146, 476 170 S 512 196, 536 170 S 570 150, 588 164" fill="none" stroke="#5bb9ad" stroke-width="2.6" stroke-linecap="round" opacity=".85"/>' +
        '<g>' + pulses + '</g>' +
        '<text x="56" y="142" font-family="Consolas, monospace" font-size="8" letter-spacing="1.5" fill="#668497">НЕСУЩАЯ</text>' +
        '<text x="584" y="213" text-anchor="end" font-family="Consolas, monospace" font-size="11" letter-spacing="1.6" fill="#f2b45f">14-11 · 01-50</text>' +
      '</g>' +
      '<g class="art-eq">' + bars + '</g>' +
      '<rect x="40" y="258" width="3" height="96" fill="url(#' + id + '-scan)" class="art-scan"/>' +
      '<g opacity=".58"><text x="44" y="350" font-family="Consolas, monospace" font-size="8" letter-spacing="1.4" fill="#6e899b">СПЕКТР · КАНАЛ 7 · ШИФР</text></g>' +
      '<rect width="640" height="360" fill="url(#' + id + '-vign)"/>' +
    '</svg>'
  );
}

function artBunker(label) {
  const id = artUid();
  let bricks = '';
  for (let r = 0; r < 6; r += 1) {
    const y = 20 + r * 36;
    for (let c = 0; c < 8; c += 1) {
      const x = (r % 2 === 0 ? 0 : 44) + c * 88;
      bricks += '<rect x="' + x + '" y="' + y + '" width="86" height="34" rx="1" fill="none" stroke="#93a5ad" stroke-width="1" opacity=".07"/>';
    }
  }
  let tubes = '';
  for (let i = 0; i < 4; i += 1) {
    const x = 400 + i * 38;
    tubes += '<g class="art-pulse" style="animation-delay:' + (i * 0.4).toFixed(1) + 's"><rect x="' + x + '" y="146" width="22" height="54" rx="9" fill="#e2a64d" opacity=".13"/><rect x="' + (x + 4) + '" y="140" width="14" height="64" rx="7" fill="#1a2228" stroke="#7a6a4c" stroke-width="1.2"/><rect x="' + (x + 7) + '" y="157" width="8" height="36" rx="4" fill="#ffb75e" opacity=".84"/><rect x="' + (x + 5) + '" y="202" width="12" height="8" rx="2" fill="#5d4f38"/></g>';
  }
  return (
    '<svg viewBox="0 0 640 360" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + artEscape(label) + '">' +
      '<defs>' +
        '<linearGradient id="' + id + '-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#141c1d"/><stop offset=".55" stop-color="#0c1417"/><stop offset="1" stop-color="#050a0c"/></linearGradient>' +
        '<linearGradient id="' + id + '-door" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#35484d"/><stop offset=".55" stop-color="#1c2a2e"/><stop offset="1" stop-color="#0c1417"/></linearGradient>' +
        '<linearGradient id="' + id + '-rack" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b2a2c"/><stop offset="1" stop-color="#091214"/></linearGradient>' +
        '<radialGradient id="' + id + '-red" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ff5e44" stop-opacity=".52"/><stop offset=".55" stop-color="#ff5e44" stop-opacity=".14"/><stop offset="1" stop-color="#ff5e44" stop-opacity="0"/></radialGradient>' +
        '<radialGradient id="' + id + '-amber" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffbf65" stop-opacity=".48"/><stop offset="1" stop-color="#ffbf65" stop-opacity="0"/></radialGradient>' +
        '<linearGradient id="' + id + '-water" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#16313a"/><stop offset="1" stop-color="#04090c"/></linearGradient>' +
        '<radialGradient id="' + id + '-vign" cx=".5" cy=".45" r=".82"><stop offset=".5" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".65"/></radialGradient>' +
      '</defs>' +
      '<rect width="640" height="360" fill="url(#' + id + '-bg)"/>' +
      bricks +
      '<g opacity=".56" fill="none" stroke="#7d9198" stroke-width="5" stroke-linecap="round"><path d="M0 36 H286 Q314 36 314 64 V112"/><path d="M314 36 H640"/></g>' +
      '<g opacity=".32" fill="none" stroke="#9bb1b8" stroke-width="1"><path d="M0 31 H286 Q319 31 319 64 V112"/><path d="M314 31 H640"/></g>' +
      '<rect x="314" y="110" width="26" height="32" rx="4" fill="#524332" stroke="#9d8560" stroke-width="1.2"/>' +
      '<g>' +
        '<rect x="28" y="42" width="202" height="274" rx="5" fill="#0a1113" stroke="#43565b" stroke-width="4"/>' +
        '<rect x="40" y="54" width="178" height="250" rx="3" fill="url(#' + id + '-door)" stroke="#5d747a" stroke-width="1.3"/>' +
        '<rect x="52" y="68" width="154" height="222" rx="2" fill="none" stroke="#0b1416" stroke-width="2" opacity=".55"/>' +
        '<g fill="#0c1416"><circle cx="50" cy="66" r="3.2"/><circle cx="208" cy="66" r="3.2"/><circle cx="50" cy="292" r="3.2"/><circle cx="208" cy="292" r="3.2"/><circle cx="50" cy="178" r="3.2"/><circle cx="208" cy="178" r="3.2"/></g>' +
        '<circle cx="129" cy="183" r="45" fill="none" stroke="#80959a" stroke-width="5"/><circle cx="129" cy="183" r="36" fill="none" stroke="#3b5055" stroke-width="3"/>' +
        '<g stroke="#80959a" stroke-width="4" stroke-linecap="round"><line x1="129" y1="183" x2="129" y2="145"/><line x1="129" y1="183" x2="166" y2="201"/><line x1="129" y1="183" x2="92" y2="201"/><line x1="129" y1="183" x2="129" y2="221"/><line x1="129" y1="183" x2="94" y2="164"/></g>' +
        '<circle cx="129" cy="183" r="12" fill="#1c2a2e" stroke="#8a9ca1" stroke-width="2"/>' +
        '<text x="129" y="86" text-anchor="middle" font-family="Consolas, monospace" font-size="10" letter-spacing="2.4" fill="#a6b6b8" opacity=".6">СТУДИЯ-2</text>' +
        '<g class="art-flicker"><rect x="56" y="256" width="72" height="22" rx="3" fill="#3a1713" stroke="#a13e31" stroke-width="1"/><text x="92" y="271" text-anchor="middle" font-family="Consolas, monospace" font-size="8" letter-spacing="1.2" fill="#ff8974">НЕТ ВЫХОДА</text></g>' +
      '</g>' +
      '<circle cx="346" cy="118" r="150" fill="url(#' + id + '-red)"/>' +
      '<g class="art-pulse">' +
        '<rect x="334" y="80" width="24" height="30" rx="4" fill="#351613" stroke="#b34a3a" stroke-width="1.4"/><circle cx="346" cy="100" r="6.5" fill="#ff755d"/><path d="M334 80 Q346 66 358 80" fill="none" stroke="#b34a3a" stroke-width="2"/>' +
      '</g>' +
      '<g>' +
        '<rect x="372" y="126" width="238" height="178" rx="6" fill="url(#' + id + '-rack)" stroke="#4b6264" stroke-width="1.7"/>' +
        '<rect x="382" y="136" width="218" height="72" rx="4" fill="#0b1416" stroke="#365055" stroke-width="1"/>' +
        tubes +
        '<g fill="#0d1719" stroke="#486265" stroke-width="1"><rect x="386" y="222" width="44" height="62" rx="5"/><rect x="438" y="222" width="44" height="62" rx="5"/></g>' +
        '<g fill="none" stroke="#d8b06a" stroke-width="1.3" opacity=".75"><circle cx="408" cy="248" r="12"/><circle cx="460" cy="248" r="12"/><path d="M408 248 L415 240 M460 248 L466 242"/></g>' +
        '<g fill="#e25d47" opacity=".8"><circle cx="406" cy="270" r="2.4" class="art-pulse"/><circle cx="460" cy="270" r="2.4" class="art-pulse"/></g>' +
        '<g stroke="#0a1214" stroke-width="2.2" fill="none"><path d="M490 222 C 506 214, 512 236, 496 232"/><path d="M514 222 C 534 214, 542 236, 524 234"/><path d="M540 222 C 560 214, 568 236, 550 232"/></g>' +
        '<g><rect x="486" y="196" width="114" height="22" rx="4" fill="#071013" stroke="#385257" stroke-width="1"/><text x="498" y="211" font-family="Consolas, monospace" font-size="9" letter-spacing="1" fill="#f2b45f">АВАРИЙНЫЙ</text><circle cx="586" cy="207" r="3" fill="#e25d47" class="art-pulse"/></g>' +
      '</g>' +
      '<g>' +
        '<rect x="346" y="300" width="280" height="30" rx="4" fill="#0b1416" stroke="#3c5356" stroke-width="1.2"/>' +
        '<rect x="354" y="307" width="35" height="15" rx="2" fill="#c8b48d" opacity=".75"/><circle cx="372" cy="314" r="4" fill="none" stroke="#4b3e2b" stroke-width="1.2"/>' +
        '<g fill="#1a2325" stroke="#6d8385" stroke-width="1"><rect x="408" y="306" width="52" height="17" rx="3"/><circle cx="422" cy="314" r="3.2" fill="#5bb9ad" opacity=".65"/><circle cx="438" cy="314" r="3.2" fill="#f2b45f" opacity=".8"/></g>' +
        '<path d="M486 309 C 504 297, 520 325, 536 311" fill="none" stroke="#1a2225" stroke-width="7" stroke-linecap="round"/><circle cx="486" cy="309" r="5" fill="#566c6f"/><circle cx="536" cy="311" r="5" fill="#566c6f"/>' +
      '</g>' +
      '<g>' +
        '<path d="M0 336 Q 200 326 420 336 T 640 334 L640 360 L0 360 Z" fill="url(#' + id + '-water)"/>' +
        '<ellipse cx="350" cy="344" rx="46" ry="5" fill="#e25d47" opacity=".14"/><ellipse cx="224" cy="348" rx="60" ry="4" fill="#f2b45f" opacity=".08"/>' +
        '<g stroke="#9ac1c9" stroke-width="1" opacity=".18"><line x1="290" y1="343" x2="344" y2="343"/><line x1="398" y1="350" x2="458" y2="350"/><line x1="92" y1="346" x2="160" y2="346"/></g>' +
      '</g>' +
      '<g class="art-float"><ellipse cx="327" cy="142" rx="2.5" ry="4" fill="#b6d6dc" opacity=".6"/></g>' +
      '<circle cx="444" cy="238" r="128" fill="url(#' + id + '-amber)" opacity=".7"/>' +
      '<rect width="640" height="360" fill="url(#' + id + '-vign)"/>' +
    '</svg>'
  );
}

function artTower(label) {
  const id = artUid();
  const rnd = artRand(1017);
  let windows = '';
  for (let i = 0; i < 26; i += 1) {
    const bx = 22 + Math.floor(rnd() * 32) * 19;
    const by = 286 + Math.floor(rnd() * 5) * 12;
    windows += '<rect x="' + bx + '" y="' + by + '" width="5" height="7" rx=".5" fill="#f6c170" opacity="' + (0.22 + rnd() * 0.62).toFixed(2) + '"/>';
  }
  return (
    '<svg viewBox="0 0 640 360" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + artEscape(label) + '">' +
      '<defs>' +
        '<linearGradient id="' + id + '-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#030b16"/><stop offset=".46" stop-color="#0a2036"/><stop offset=".76" stop-color="#1b3a4d"/><stop offset=".9" stop-color="#6a4a30"/><stop offset="1" stop-color="#1b1e20"/></linearGradient>' +
        '<radialGradient id="' + id + '-halo" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#f6c47f" stop-opacity=".3"/><stop offset=".55" stop-color="#f6c47f" stop-opacity=".08"/><stop offset="1" stop-color="#f6c47f" stop-opacity="0"/></radialGradient>' +
        '<radialGradient id="' + id + '-beacon" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ff8066" stop-opacity=".85"/><stop offset=".5" stop-color="#ff5e43" stop-opacity=".2"/><stop offset="1" stop-color="#ff5e43" stop-opacity="0"/></radialGradient>' +
        '<linearGradient id="' + id + '-city" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#081521"/><stop offset="1" stop-color="#030a11"/></linearGradient>' +
        '<linearGradient id="' + id + '-fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#03080f" stop-opacity="0"/><stop offset="1" stop-color="#03080f" stop-opacity=".72"/></linearGradient>' +
        '<radialGradient id="' + id + '-vign" cx=".5" cy=".42" r=".85"><stop offset=".52" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".58"/></radialGradient>' +
      '</defs>' +
      '<rect width="640" height="360" fill="url(#' + id + '-sky)"/>' +
      artStars(rnd, 46, 640, 200, 200) +
      '<circle cx="447" cy="108" r="170" fill="url(#' + id + '-halo)"/>' +
      '<ellipse cx="447" cy="132" rx="88" ry="88" fill="#c7d6e1" opacity=".055"/>' +
      '<g opacity=".55" fill="#0a1a28"><path d="M0 246 Q 92 226 172 242 T 334 236 T 508 242 T 640 232 L640 360 L0 360 Z"/></g>' +
      '<g fill="url(#' + id + '-city)">' +
        '<rect x="0" y="286" width="48" height="74"/><rect x="44" y="264" width="34" height="96"/><rect x="74" y="278" width="50" height="82"/><rect x="120" y="250" width="42" height="110"/><rect x="158" y="272" width="58" height="88"/><rect x="212" y="290" width="42" height="70"/><rect x="250" y="270" width="50" height="90"/><rect x="296" y="282" width="44" height="78"/><rect x="338" y="262" width="38" height="98"/><rect x="374" y="276" width="58" height="84"/><rect x="430" y="284" width="46" height="76"/><rect x="472" y="268" width="42" height="92"/><rect x="512" y="280" width="60" height="80"/><rect x="570" y="262" width="48" height="98"/>' +
      '</g>' +
      windows +
      '<g>' +
        '<path d="M263 328 L394 328" stroke="#06121c" stroke-width="7"/>' +
        '<path d="M300 328 L358 126 M382 328 L358 126" fill="none" stroke="#071623" stroke-width="6" stroke-linecap="round"/>' +
        '<g stroke="#071623" stroke-width="3" fill="none"><path d="M310 286 H372 M317 256 H365 M324 226 H360 M331 196 H354 M337 168 H350 M343 146 H345"/><path d="M305 305 L379 258 M379 305 L305 258 M312 267 L369 221 M369 267 L312 221 M322 217 L361 183 M361 217 L322 183 M331 192 L351 160 M351 192 L331 160"/></g>' +
        '<path d="M358 126 L358 58" stroke="#071623" stroke-width="3.5" stroke-linecap="round"/>' +
        '<g class="art-pulse"><circle cx="358" cy="56" r="46" fill="url(#' + id + '-beacon)"/></g>' +
        '<circle cx="358" cy="56" r="5.2" fill="#ff7a61" class="art-pulse"/>' +
        '<g fill="none" stroke="#f2b45f" opacity=".46">' +
          '<circle cx="358" cy="56" r="26" class="art-pulse" style="animation-delay:.2s"/>' +
          '<circle cx="358" cy="56" r="52" class="art-pulse" style="animation-delay:.5s"/>' +
          '<circle cx="358" cy="56" r="82" opacity=".25"/>' +
          '<circle cx="358" cy="56" r="116" opacity=".13"/>' +
        '</g>' +
        '<path d="M358 56 L616 30 L616 84 Z" fill="#f2b45f" opacity=".055" class="art-beam"/>' +
      '</g>' +
      '<g>' +
        '<rect x="56" y="238" width="158" height="46" rx="3" fill="#08131e" stroke="#233f56" stroke-width="1.2"/>' +
        '<rect x="66" y="230" width="138" height="10" rx="2" fill="#102539"/>' +
        '<g fill="#f5bc6c" opacity=".8"><rect x="74" y="252" width="8" height="9"/><rect x="90" y="252" width="8" height="9"/><rect x="106" y="252" width="8" height="9"/><rect x="122" y="252" width="8" height="9"/></g>' +
        '<text x="142" y="230" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="21" fill="#e8dcc5">Маяк-7</text>' +
        '<rect x="176" y="210" width="4" height="28" fill="#162d41"/><circle cx="178" cy="208" r="3.2" fill="#e25d47" class="art-pulse"/>' +
      '</g>' +
      '<g opacity=".78">' +
        '<g fill="#0d1b28"><rect x="18" y="330" width="24" height="30"/><rect x="78" y="336" width="34" height="24"/><rect x="200" y="326" width="28" height="34"/><rect x="540" y="334" width="32" height="26"/><rect x="600" y="322" width="26" height="38"/></g>' +
        '<g fill="#06111b"><circle cx="30" cy="332" r="20"/><circle cx="95" cy="338" r="16"/><circle cx="214" cy="328" r="15"/><circle cx="556" cy="336" r="14"/><circle cx="613" cy="324" r="17"/></g>' +
      '</g>' +
      '<g class="art-rain">' + artRain(rnd, 26, -10, 650, -20, 330, 'rgba(174,208,236,.16)') + '</g>' +
      '<rect width="640" height="360" fill="url(#' + id + '-vign)"/>' +
    '</svg>'
  );
}

function artDesk(label) {
  const id = artUid();
  const rnd = artRand(5511);
  const diff = ['#7bc78d', '#5bb9ad', '#f2b45f', '#e6a15c', '#e25d47'];
  const xs = [90, 205, 320, 435, 550];
  const ys = [258, 250, 246, 250, 258];
  const rots = [-8, -4, 0, 4, 8];
  const cols = ['#b7a178', '#b19a71', '#bfa981', '#ab946c', '#b59e76'];
  let folders = '';
  for (let i = 0; i < 5; i += 1) {
    folders +=
      '<g transform="translate(' + xs[i] + ' ' + ys[i] + ') rotate(' + rots[i] + ')">' +
        '<rect x="-72" y="-48" width="144" height="94" rx="6" fill="' + cols[i] + '" stroke="#5e4d36" stroke-width="1.3"/>' +
        '<rect x="-65" y="-56" width="62" height="15" rx="4" fill="' + cols[i] + '" stroke="#5e4d36" stroke-width="1.1"/>' +
        '<rect x="-50" y="-11" width="100" height="43" rx="3" fill="#eadfc9" opacity=".86"/>' +
        '<path d="M-38 1 H 34 M-38 11 H 38 M-38 21 H 16" stroke="#917f64" stroke-width="1.6" opacity=".55"/>' +
        '<circle cx="-58" cy="-36" r="12.5" fill="' + diff[i] + '"/>' +
        '<text x="-58" y="-31.5" text-anchor="middle" font-family="Consolas, monospace" font-size="11" font-weight="700" fill="#0c1824">0' + (i + 1) + '</text>' +
      '</g>';
  }
  return '<svg viewBox="0 0 640 360" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + artEscape(label) + '">' +
    '<defs>' +
      '<linearGradient id="' + id + '-room" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1a2a"/><stop offset=".55" stop-color="#081420"/><stop offset="1" stop-color="#040a11"/></linearGradient>' +
      '<linearGradient id="' + id + '-win" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b2942"/><stop offset=".7" stop-color="#0a1d31"/><stop offset="1" stop-color="#071421"/></linearGradient>' +
      '<linearGradient id="' + id + '-desk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a2a1b"/><stop offset=".25" stop-color="#22170f"/><stop offset="1" stop-color="#0d0c0b"/></linearGradient>' +
      '<radialGradient id="' + id + '-lamp" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffd28d" stop-opacity=".72"/><stop offset=".55" stop-color="#f4b45f" stop-opacity=".16"/><stop offset="1" stop-color="#f4b45f" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="' + id + '-vign" cx=".5" cy=".45" r=".8"><stop offset=".52" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".62"/></radialGradient>' +
      '<clipPath id="' + id + '-winclip"><rect x="366" y="22" width="238" height="168" rx="4"/></clipPath>' +
    '</defs>' +
    '<rect width="640" height="360" fill="url(#' + id + '-room)"/>' +
    '<g opacity=".28" stroke="#7a96ad" stroke-width="1"><line x1="70" y1="0" x2="70" y2="208"/><line x1="150" y1="0" x2="150" y2="208"/><line x1="230" y1="0" x2="230" y2="208"/><line x1="310" y1="0" x2="310" y2="208"/></g>' +
    '<g>' +
      '<rect x="346" y="4" width="278" height="202" rx="7" fill="#06111c" stroke="#3d4b5b" stroke-width="2"/>' +
      '<rect x="354" y="12" width="262" height="184" rx="4" fill="url(#' + id + '-win)"/>' +
      '<g clip-path="url(#' + id + '-winclip)">' +
        artStars(rnd, 34, 640, 120, 110) +
        '<circle cx="566" cy="58" r="24" fill="#dbe6ef" opacity=".17"/><circle cx="566" cy="58" r="17" fill="#e8f0f7" opacity=".32"/>' +
        '<g fill="#06111c" opacity=".94"><rect x="360" y="142" width="46" height="48"/><rect x="398" y="122" width="34" height="68"/><rect x="430" y="136" width="40" height="54"/><rect x="466" y="112" width="38" height="78"/><rect x="502" y="132" width="44" height="58"/><rect x="544" y="124" width="36" height="66"/><rect x="576" y="142" width="36" height="48"/></g>' +
        '<g fill="#f2b45f" opacity=".72"><rect x="410" y="134" width="4" height="6"/><rect x="421" y="146" width="4" height="6"/><rect x="478" y="126" width="4" height="6"/><rect x="488" y="144" width="4" height="6"/><rect x="556" y="138" width="4" height="6"/><rect x="586" y="156" width="4" height="6"/><rect x="390" y="160" width="4" height="6"/></g>' +
        '<g class="art-rain">' + artRain(rnd, 26, 350, 612, -8, 180, 'rgba(184,219,247,.26)') + '</g>' +
      '</g>' +
      '<rect x="484" y="12" width="3" height="184" fill="#263746"/><rect x="354" y="104" width="262" height="3" fill="#263746"/>' +
    '</g>' +
    '<circle cx="86" cy="202" r="205" fill="url(#' + id + '-lamp)" opacity=".72"/>' +
    '<g>' +
      '<path d="M50 208 L50 128 L50 128" stroke="#6c583f" stroke-width="4" fill="none"/>' +
      '<path d="M30 128 L82 128 L68 100 L44 100 Z" fill="#263e42" stroke="#b2915f" stroke-width="1.4"/>' +
      '<ellipse cx="56" cy="207" rx="30" ry="6" fill="#15100c" opacity=".8"/>' +
      '<circle cx="56" cy="134" r="8" fill="#ffd48f" opacity=".85" class="art-flicker"/>' +
    '</g>' +
    '<path d="M0 205 L640 204 L640 360 L0 360 Z" fill="url(#' + id + '-desk)"/>' +
    '<path d="M0 205 L640 204" stroke="#a17c50" stroke-width="1.4" opacity=".5"/>' +
    '<path d="M0 212 L640 211" stroke="#000" stroke-width="1" opacity=".35"/>' +
    folders +
    '<g>' +
      '<rect x="28" y="306" width="102" height="52" rx="4" fill="#d8ccb4" opacity=".9" transform="rotate(-7 79 332)"/>' +
      '<path d="M42 318 H 110 M42 329 H 98 M42 340 H 88" stroke="#8e7c62" stroke-width="1.4" opacity=".6" transform="rotate(-7 79 332)"/>' +
      '<rect x="488" y="314" width="112" height="40" rx="4" fill="#c7b99f" opacity=".82" transform="rotate(5 544 334)"/>' +
      '<path d="M500 326 H 584 M500 336 H 566" stroke="#8e7c62" stroke-width="1.4" opacity=".55" transform="rotate(5 544 334)"/>' +
    '</g>' +
    '<rect width="640" height="360" fill="url(#' + id + '-vign)"/>' +
  '</svg>';
}

function artHotel(label) {
  const id = artUid();
  const rnd = artRand(2106);
  let snow = '';
  for (let i = 0; i < 26; i += 1) {
    const x = (366 + rnd() * 218).toFixed(1);
    const y = (28 + rnd() * 160).toFixed(1);
    const r = (0.7 + rnd() * 1.5).toFixed(1);
    snow += '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#e7f1fb" opacity="' + (0.3 + rnd() * 0.55).toFixed(2) + '"/>';
  }
  let keys = '';
  for (let i = 0; i < 4; i += 1) {
    const x = 248 + i * 21;
    keys += '<circle cx="' + x + '" cy="99" r="4" fill="none" stroke="#e4b56f" stroke-width="1.6"/><path d="M' + x + ' 103 V 122 M' + x + ' 114 H ' + (x + 6) + ' M' + x + ' 119 H ' + (x + 5) + '" stroke="#e4b56f" stroke-width="1.6" stroke-linecap="round"/>';
  }
  return '<svg viewBox="0 0 640 360" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + artEscape(label) + '">' +
    '<defs>' +
      '<linearGradient id="' + id + '-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#182522"/><stop offset=".6" stop-color="#0d1717"/><stop offset="1" stop-color="#070b0d"/></linearGradient>' +
      '<linearGradient id="' + id + '-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0c2a46"/><stop offset=".65" stop-color="#173b59"/><stop offset="1" stop-color="#0b1c2d"/></linearGradient>' +
      '<linearGradient id="' + id + '-floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a2717"/><stop offset="1" stop-color="#120c09"/></linearGradient>' +
      '<linearGradient id="' + id + '-chair" x1="0" y1="0" x2=".8" y2="1"><stop offset="0" stop-color="#35524b"/><stop offset="1" stop-color="#142522"/></linearGradient>' +
      '<radialGradient id="' + id + '-fire" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffb35c" stop-opacity=".8"/><stop offset=".55" stop-color="#e25d47" stop-opacity=".22"/><stop offset="1" stop-color="#e25d47" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="' + id + '-lampsnow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#9cc4ea" stop-opacity=".24"/><stop offset="1" stop-color="#9cc4ea" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="' + id + '-vign" cx=".5" cy=".45" r=".82"><stop offset=".5" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".65"/></radialGradient>' +
      '<clipPath id="' + id + '-winclip"><rect x="385" y="47" width="188" height="144" rx="4"/></clipPath>' +
    '</defs>' +
    '<rect width="640" height="360" fill="url(#' + id + '-wall)"/>' +
    '<g opacity=".35" stroke="#6d8b82" stroke-width="1"><line x1="206" y1="0" x2="206" y2="250"/><line x1="240" y1="0" x2="240" y2="250"/><line x1="340" y1="0" x2="340" y2="250"/><line x1="620" y1="0" x2="620" y2="250"/></g>' +
    '<circle cx="425" cy="118" r="190" fill="url(#' + id + '-lampsnow)" opacity=".8"/>' +
    '<g>' +
      '<rect x="354" y="24" width="250" height="190" rx="8" fill="#0b1317" stroke="#6a5036" stroke-width="3"/>' +
      '<rect x="362" y="32" width="234" height="174" rx="5" fill="url(#' + id + '-sky)"/>' +
      '<g clip-path="url(#' + id + '-winclip)">' +
        artStars(rnd, 22, 640, 110, 110) +
        '<path d="M360 176 L414 128 L456 160 L508 112 L554 152 L606 118 L606 230 L360 230 Z" fill="#b8d1e2" opacity=".17"/>' +
        '<path d="M360 192 Q 430 174 496 188 T 610 180 L610 230 L360 230 Z" fill="#d8e8f2" opacity=".24"/>' +
        '<g fill="#f2b45f" opacity=".7"><circle cx="420" cy="180" r="2"/><circle cx="456" cy="184" r="1.7"/><circle cx="512" cy="190" r="2"/><circle cx="540" cy="178" r="1.6"/></g>' +
        '<g class="art-float">' + snow + '</g>' +
      '</g>' +
      '<rect x="478" y="32" width="3" height="174" fill="#6a5036"/><rect x="362" y="116" width="234" height="3" fill="#6a5036"/>' +
      '<path d="M352 30 Q 374 118 352 208 L 366 208 Q 386 118 366 30 Z" fill="#41211d" opacity=".86"/>' +
      '<path d="M606 30 Q 584 118 606 208 L 592 208 Q 572 118 592 30 Z" fill="#41211d" opacity=".86"/>' +
    '</g>' +
    '<g>' +
      '<circle cx="113" cy="276" r="140" fill="url(#' + id + '-fire)" opacity=".8"/>' +
      '<rect x="22" y="154" width="186" height="192" rx="3" fill="#2b2b2a" stroke="#4d4b45" stroke-width="1.4"/>' +
      '<g stroke="#0c1112" stroke-width="1.2" opacity=".5"><path d="M22 190 H 208 M22 228 H 208 M22 266 H 208 M22 304 H 208 M62 154 V 346 M106 154 V 346 M150 154 V 346"/></g>' +
      '<rect x="10" y="140" width="210" height="18" rx="4" fill="#4b3422" stroke="#8c6a47" stroke-width="1.3"/>' +
      '<path d="M52 194 Q 52 226 52 236 L 178 236 Q 178 226 178 194 Q 115 164 52 194 Z" fill="#0a0f11" stroke="#6c4f36" stroke-width="2"/>' +
      '<g class="art-flicker"><path d="M88 330 C 72 298 98 286 92 252 C 112 272 118 284 112 304 C 124 286 134 278 136 258 C 154 292 156 312 144 330 Z" fill="#f08a42"/><path d="M104 331 C 96 312 110 302 108 284 C 122 298 130 310 124 331 Z" fill="#ffd187"/></g>' +
      '<g stroke="#3a2b1d" stroke-width="7" stroke-linecap="round"><line x1="88" y1="330" x2="148" y2="318"/><line x1="96" y1="320" x2="152" y2="330"/></g>' +
      '<rect x="62" y="132" width="94" height="8" rx="3" fill="#8a6a47"/>' +
      '<rect x="70" y="123" width="14" height="9" rx="2" fill="#d8c9a9"/><rect x="132" y="124" width="16" height="8" rx="2" fill="#d8c9a9" opacity=".7"/>' +
    '</g>' +
    '<g>' +
      '<rect x="228" y="66" width="102" height="76" rx="5" fill="#2c2117" stroke="#7d5c3a" stroke-width="1.6"/>' +
      '<path d="M236 92 H 322" stroke="#a37e54" stroke-width="2" opacity=".6"/>' +
      keys +
      '<g class="art-float"><circle cx="292" cy="99" r="4" fill="none" stroke="#7fb5dd" stroke-width="1.5" stroke-dasharray="2 2"/><path d="M292 103 V 121" stroke="#7fb5dd" stroke-width="1.4" stroke-dasharray="2 2"/></g>' +
    '</g>' +
    '<g>' +
      '<path d="M0 338 L640 338 L640 360 L0 360 Z" fill="url(#' + id + '-floor)"/>' +
      '<path d="M0 338 L640 338" stroke="#7c6144" stroke-width="1.2" opacity=".35"/>' +
      '<ellipse cx="300" cy="350" rx="240" ry="21" fill="#5a2e24" opacity=".5"/>' +
      '<ellipse cx="300" cy="350" rx="200" ry="15" fill="none" stroke="#b18a57" stroke-width="1.2" opacity=".25"/>' +
    '</g>' +
    '<g>' +
      '<ellipse cx="294" cy="318" rx="86" ry="13" fill="#04090b" opacity=".5"/>' +
      '<path d="M224 312 L224 226 Q 224 196 254 196 L 334 196 Q 364 196 364 226 L 364 312 Z" fill="url(#' + id + '-chair)" stroke="#5e7c70" stroke-width="1.6"/>' +
      '<path d="M252 221 Q 294 208 336 221" fill="none" stroke="#789586" stroke-width="1.2" opacity=".5"/>' +
      '<rect x="210" y="286" width="34" height="50" rx="14" fill="#213a35" stroke="#5e7c70" stroke-width="1.3"/>' +
      '<rect x="346" y="286" width="34" height="50" rx="14" fill="#213a35" stroke="#5e7c70" stroke-width="1.3"/>' +
      '<path d="M230 304 Q 294 312 358 304 L 358 326 Q 294 336 230 326 Z" fill="#1c302c" stroke="#49695e" stroke-width="1"/>' +
      '<path d="M254 200 Q 288 190 316 202 Q 336 214 332 244 Q 312 258 292 246 Q 268 238 250 244 Q 236 224 254 200 Z" fill="#376b99" stroke="#7fb0da" stroke-width="1.4"/>' +
      '<g stroke="#8cbfe6" stroke-width="1.2" opacity=".55"><path d="M258 208 Q 278 232 270 246"/><path d="M276 203 Q 294 226 288 247"/><path d="M296 204 Q 314 224 310 246"/></g>' +
      '<g stroke="#7fb0da" stroke-width="2" stroke-linecap="round"><line x1="332" y1="240" x2="342" y2="262"/><line x1="338" y1="236" x2="348" y2="258"/></g>' +
    '</g>' +
    '<rect width="640" height="360" fill="url(#' + id + '-vign)"/>' +
  '</svg>';
}

function artTheatre(label) {
  const id = artUid();
  const rnd = artRand(1818);
  let pages = '';
  const sheet = [[256, 316, -14], [388, 330, 9], [338, 340, -3]];
  sheet.forEach(function (p) {
    pages += '<g transform="translate(' + p[0] + ' ' + p[1] + ') rotate(' + p[2] + ')">' +
      '<rect x="-22" y="-15" width="44" height="30" rx="2" fill="#e9dfcb" opacity=".92"/>' +
      '<path d="M-13 -7 H 12 M-13 -1 H 14 M-13 5 H 4" stroke="#8e7d65" stroke-width="1.2" opacity=".65"/>' +
    '</g>';
  });
  return '<svg viewBox="0 0 640 360" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + artEscape(label) + '">' +
    '<defs>' +
      '<linearGradient id="' + id + '-stage" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a0b10"/><stop offset=".62" stop-color="#0b080d"/><stop offset="1" stop-color="#040507"/></linearGradient>' +
      '<linearGradient id="' + id + '-curtain" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3a0c12"/><stop offset=".35" stop-color="#7d1d24"/><stop offset=".68" stop-color="#521017"/><stop offset="1" stop-color="#25070b"/></linearGradient>' +
      '<linearGradient id="' + id + '-curtain2" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#24070b"/><stop offset=".45" stop-color="#6a171e"/><stop offset="1" stop-color="#360a10"/></linearGradient>' +
      '<linearGradient id="' + id + '-floor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b2b1e"/><stop offset="1" stop-color="#0e0b09"/></linearGradient>' +
      '<linearGradient id="' + id + '-spot" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe2a8" stop-opacity=".46"/><stop offset=".72" stop-color="#f2b45f" stop-opacity=".1"/><stop offset="1" stop-color="#f2b45f" stop-opacity="0"/></linearGradient>' +
      '<radialGradient id="' + id + '-glow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffd38f" stop-opacity=".85"/><stop offset=".45" stop-color="#f2a84f" stop-opacity=".26"/><stop offset="1" stop-color="#f2a84f" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="' + id + '-vign" cx=".5" cy=".42" r=".84"><stop offset=".5" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".7"/></radialGradient>' +
    '</defs>' +
    '<rect width="640" height="360" fill="url(#' + id + '-stage)"/>' +
    '<g opacity=".45">' +
      '<path d="M92 70 V 292" stroke="#382a22" stroke-width="4"/><path d="M548 70 V 292" stroke="#382a22" stroke-width="4"/>' +
      '<path d="M70 96 H 130 M510 108 H 580" stroke="#382a22" stroke-width="3"/>' +
    '</g>' +
    '<g opacity=".28" stroke="#7c5545" stroke-width="1"><path d="M92 80 H 548"/><path d="M236 82 V 280"/><path d="M404 82 V 280"/></g>' +
    '<path d="M52 292 L588 292 L640 360 L0 360 Z" fill="url(#' + id + '-floor)"/>' +
    '<g stroke="#6b4d35" stroke-width="1" opacity=".26"><path d="M112 292 L86 360"/><path d="M220 292 L210 360"/><path d="M330 292 L330 360"/><path d="M440 292 L458 360"/><path d="M548 292 L582 360"/></g>' +
    '<path d="M250 284 H 390 L 404 360 H 236 Z" fill="#0b0b0c" stroke="#3a2c21" stroke-width="1.2" opacity=".55"/>' +
    '<g>' +
      '<rect x="0" y="0" width="640" height="64" fill="#31090e"/>' +
      '<path d="M0 58 Q 40 82 80 58 Q 120 82 160 58 Q 200 82 240 58 Q 280 82 320 58 Q 360 82 400 58 Q 440 82 480 58 Q 520 82 560 58 Q 600 82 640 58 L 640 76 Q 600 98 560 76 Q 520 98 480 76 Q 440 98 400 76 Q 360 98 320 76 Q 280 98 240 76 Q 200 98 160 76 Q 120 98 80 76 Q 40 98 0 76 Z" fill="#4e0f16"/>' +
      '<path d="M0 58 Q 40 82 80 58 Q 120 82 160 58 Q 200 82 240 58 Q 280 82 320 58 Q 360 82 400 58 Q 440 82 480 58 Q 520 82 560 58 Q 600 82 640 58" fill="none" stroke="#c39a58" stroke-width="2.4" opacity=".62"/>' +
      '<text x="320" y="38" text-anchor="middle" font-family="Georgia, serif" font-size="22" font-style="italic" letter-spacing="7" fill="#d5ad6b" opacity=".68">Гранд</text>' +
    '</g>' +
    '<path d="M320 -20 L454 304 L186 304 Z" fill="url(#' + id + '-spot)" opacity=".82"/>' +
    '<g>' +
      '<path d="M0 0 H 164 Q 142 92 104 160 Q 76 232 100 360 H 0 Z" fill="url(#' + id + '-curtain)"/>' +
      '<path d="M0 0 H 48 Q 68 112 34 230 Q 22 300 38 360 H 0 Z" fill="url(#' + id + '-curtain2)" opacity=".88"/>' +
      '<g fill="none" stroke="#1f0508" stroke-width="2" opacity=".5"><path d="M72 20 Q 112 122 78 236 Q 60 296 72 358"/><path d="M118 14 Q 144 110 104 190 Q 80 250 102 358"/><path d="M36 12 Q 56 112 32 208 Q 22 280 36 358"/></g>' +
      '<path d="M640 0 H 476 Q 498 92 536 160 Q 564 232 540 360 H 640 Z" fill="url(#' + id + '-curtain)"/>' +
      '<path d="M640 0 H 592 Q 572 112 606 230 Q 618 300 602 360 H 640 Z" fill="url(#' + id + '-curtain2)" opacity=".88"/>' +
      '<g fill="none" stroke="#1f0508" stroke-width="2" opacity=".5"><path d="M568 20 Q 528 122 562 236 Q 580 296 568 358"/><path d="M522 14 Q 496 110 536 190 Q 560 250 538 358"/><path d="M604 12 Q 584 112 608 208 Q 618 280 604 358"/></g>' +
    '</g>' +
    '<g>' +
      '<circle cx="320" cy="224" r="98" fill="url(#' + id + '-glow)" opacity=".9"/>' +
      '<ellipse cx="320" cy="313" rx="74" ry="11" fill="#000" opacity=".52"/>' +
      '<g stroke="#6f593d" stroke-width="4" stroke-linecap="round" fill="none"><path d="M320 303 V 214"/><path d="M320 303 L 286 322 M320 303 L 354 322 M320 303 L 320 326"/></g>' +
      '<rect x="303" y="206" width="34" height="10" rx="4" fill="#3a2b1c" stroke="#a98659" stroke-width="1.2"/>' +
      '<circle cx="320" cy="225" r="10" fill="#ffe0a3" class="art-pulse"/>' +
      '<circle cx="320" cy="225" r="18" fill="#ffd089" opacity=".2"/>' +
    '</g>' +
    pages +
    '<g opacity=".6"><path d="M594 42 V 300" stroke="#b08a5d" stroke-width="2" stroke-dasharray="2 4"/><path d="M614 36 V 286" stroke="#b08a5d" stroke-width="2"/><circle cx="614" cy="70" r="5" fill="none" stroke="#b08a5d" stroke-width="2"/></g>' +
    '<rect width="640" height="360" fill="url(#' + id + '-vign)"/>' +
  '</svg>';
}

function artTrain(label) {
  const id = artUid();
  const rnd = artRand(1717);
  let flakes = '';
  for (let i = 0; i < 28; i += 1) {
    const x = (238 + rnd() * 344).toFixed(1);
    const y = (50 + rnd() * 146).toFixed(1);
    const r = (0.6 + rnd() * 1.5).toFixed(1);
    flakes += '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="#e9f4ff" opacity="' + (0.28 + rnd() * 0.5).toFixed(2) + '"/>';
  }
  return '<svg viewBox="0 0 640 360" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + artEscape(label) + '">' +
    '<defs>' +
      '<linearGradient id="' + id + '-wall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#152430"/><stop offset=".6" stop-color="#0b141c"/><stop offset="1" stop-color="#05090d"/></linearGradient>' +
      '<linearGradient id="' + id + '-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#06182c"/><stop offset=".68" stop-color="#0d2d4b"/><stop offset="1" stop-color="#152d3f"/></linearGradient>' +
      '<linearGradient id="' + id + '-seat" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6a1e25"/><stop offset=".55" stop-color="#3c1017"/><stop offset="1" stop-color="#1a080c"/></linearGradient>' +
      '<linearGradient id="' + id + '-wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#533a24"/><stop offset="1" stop-color="#1c120b"/></linearGradient>' +
      '<linearGradient id="' + id + '-lamp" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffd38f" stop-opacity=".65"/><stop offset="1" stop-color="#f2a84f" stop-opacity="0"/></linearGradient>' +
      '<radialGradient id="' + id + '-snowglow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#87b8e5" stop-opacity=".22"/><stop offset="1" stop-color="#87b8e5" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="' + id + '-vign" cx=".5" cy=".45" r=".82"><stop offset=".5" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".66"/></radialGradient>' +
      '<clipPath id="' + id + '-winclip"><rect x="242" y="54" width="344" height="142" rx="8"/></clipPath>' +
    '</defs>' +
    '<rect width="640" height="360" fill="url(#' + id + '-wall)"/>' +
    '<g opacity=".35" stroke="#7a8c98" stroke-width="1"><line x1="44" y1="0" x2="44" y2="330"/><line x1="196" y1="0" x2="196" y2="330"/><line x1="610" y1="0" x2="610" y2="330"/></g>' +
    '<g stroke="#a8804d" stroke-width="1.2" opacity=".35"><path d="M0 198 H 640"/><path d="M0 202 H 640"/></g>' +
    '<circle cx="420" cy="120" r="210" fill="url(#' + id + '-snowglow)" opacity=".7"/>' +
    '<g>' +
      '<rect x="202" y="22" width="430" height="206" rx="18" fill="#0a1016" stroke="#6c4d31" stroke-width="3"/>' +
      '<rect x="220" y="36" width="392" height="172" rx="14" fill="#0d1721" stroke="#9a7344" stroke-width="1.5"/>' +
      '<g clip-path="url(#' + id + '-winclip)">' +
        '<rect x="242" y="54" width="344" height="142" fill="url(#' + id + '-sky)"/>' +
        artStars(rnd, 26, 640, 90, 90) +
        '<path d="M238 186 Q 300 154 356 172 T 472 158 T 590 174 L590 200 L238 200 Z" fill="#c4dbec" opacity=".18"/>' +
        '<path d="M238 196 Q 310 174 380 188 T 510 180 T 588 190 L588 200 L238 200 Z" fill="#e2eef7" opacity=".28"/>' +
        '<g fill="#061018" opacity=".9"><rect x="284" y="150" width="27" height="44"/><rect x="310" y="158" width="19" height="36"/><rect x="500" y="150" width="36" height="44"/><rect x="300" y="126" width="3" height="24"/><rect x="530" y="128" width="3" height="20"/></g>' +
        '<g fill="#f2b45f" opacity=".7"><rect x="292" y="160" width="4" height="5"/><rect x="303" y="172" width="4" height="5"/><rect x="510" y="162" width="4" height="5"/><rect x="523" y="174" width="4" height="5"/></g>' +
        '<g class="art-rain">' + artRain(rnd, 24, 235, 595, 40, 190, 'rgba(227,241,255,.34)') + '</g>' +
        '<g class="art-float">' + flakes + '</g>' +
      '</g>' +
      '<rect x="414" y="54" width="3" height="142" fill="#7a5938"/><rect x="242" y="124" width="344" height="3" fill="#7a5938"/>' +
      '<path d="M220 40 Q 250 124 220 208 L 242 208 Q 268 124 242 40 Z" fill="#45201f" opacity=".9"/>' +
      '<path d="M612 40 Q 582 124 612 208 L 590 208 Q 564 124 590 40 Z" fill="#45201f" opacity=".9"/>' +
    '</g>' +
    '<g>' +
      '<path d="M196 20 H 612" stroke="#c39a5f" stroke-width="5" stroke-linecap="round"/>' +
      '<g stroke="#8e6a41" stroke-width="2"><path d="M224 12 V 28"/><path d="M556 12 V 28"/><path d="M584 12 V 28"/></g>' +
      '<rect x="462" y="0" width="88" height="25" rx="5" fill="#4b3524" stroke="#8e6a41" stroke-width="1.4"/>' +
      '<path d="M476 0 V 25 M538 0 V 25 M472 12 H 542" stroke="#b08553" stroke-width="1.2" opacity=".55"/>' +
    '</g>' +
    '<g>' +
      '<rect x="0" y="186" width="204" height="174" rx="20" fill="url(#' + id + '-seat)" stroke="#8e6a41" stroke-width="1.5"/>' +
      '<path d="M26 196 Q 90 168 172 196 L 172 246 Q 90 264 26 246 Z" fill="#49131b" stroke="#a37b4d" stroke-width="1.2"/>' +
      '<g fill="#b78c58" opacity=".55"><circle cx="64" cy="214" r="2.6"/><circle cx="100" cy="204" r="2.6"/><circle cx="136" cy="214" r="2.6"/><circle cx="82" cy="232" r="2.6"/><circle cx="118" cy="232" r="2.6"/></g>' +
      '<path d="M0 246 L 198 246" stroke="#b58a56" stroke-width="2" opacity=".5"/>' +
      '<g opacity=".65" stroke="#4b2a1e" stroke-width="1.2"><path d="M38 264 V 352"/><path d="M88 264 V 352"/><path d="M138 264 V 352"/><path d="M188 264 V 352"/></g>' +
    '</g>' +
    '<g>' +
      '<ellipse cx="112" cy="124" rx="102" ry="88" fill="url(#' + id + '-lamp)" opacity=".5"/>' +
      '<rect x="86" y="82" width="50" height="64" rx="12" fill="#d6a35a" opacity=".14"/>' +
      '<path d="M100 82 Q 111 58 122 82" fill="none" stroke="#c59a64" stroke-width="3"/>' +
      '<rect x="98" y="80" width="26" height="68" rx="9" fill="#24170e" stroke="#ad814d" stroke-width="1.6"/>' +
      '<rect x="104" y="92" width="14" height="44" rx="7" fill="#f3b55f" opacity=".86" class="art-flicker"/>' +
      '<rect x="92" y="146" width="38" height="7" rx="3" fill="#6b4a2d"/>' +
    '</g>' +
    '<g>' +
      '<path d="M172 268 L 600 238 L 638 284 L 216 322 Z" fill="#5a3e28" stroke="#9a7447" stroke-width="1.4"/>' +
      '<path d="M216 322 L 638 284 L 640 360 L 190 360 Z" fill="#21160e"/>' +
      '<path d="M172 268 L 600 238" stroke="#b58b58" stroke-width="2" opacity=".55"/>' +
      '<g opacity=".3" stroke="#b58b58" stroke-width="1"><path d="M300 249 L 342 329"/><path d="M410 239 L 462 309"/><path d="M520 230 L 580 290"/></g>' +
    '</g>' +
    '<g>' +
      '<g transform="translate(300 246) rotate(-7)">' +
        '<rect x="0" y="0" width="112" height="38" rx="4" fill="#d6c4a4" stroke="#887255" stroke-width="1.2"/>' +
        '<text x="10" y="15" font-family="Consolas, monospace" font-size="8" letter-spacing="1.2" fill="#645035">ПОЕЗД № 17</text>' +
        '<text x="10" y="29" font-family="Georgia, serif" font-size="14" font-style="italic" fill="#2e2318">до полуночи</text>' +
      '</g>' +
      '<g transform="translate(464 228)">' +
        '<ellipse cx="20" cy="44" rx="24" ry="5" fill="#0b0b0c" opacity=".45"/>' +
        '<path d="M4 12 H 36 L 32 40 H 8 Z" fill="#a8c4d2" opacity=".22" stroke="#cbdbe6" stroke-width="1.4"/>' +
        '<path d="M8 24 H 32 L 29 39 H 11 Z" fill="#b77d39" opacity=".7"/>' +
        '<path d="M2 15 H 12 V 39 H 6 Z M30 15 H 40 L 36 40 H 31 Z" fill="#8c6c4a"/>' +
        '<path d="M18 10 Q 14 2 20 -3 M27 10 Q 23 3 28 -2" fill="none" stroke="#dce7ee" stroke-width="1.6" stroke-linecap="round" opacity=".36"/>' +
      '</g>' +
    '</g>' +
    '<rect width="640" height="360" fill="url(#' + id + '-vign)"/>' +
  '</svg>';
}

function artObservatory(label) {
  const id = artUid();
  const rnd = artRand(1964);
  return '<svg viewBox="0 0 640 360" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + artEscape(label) + '">' +
    '<defs>' +
      '<linearGradient id="' + id + '-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#020712"/><stop offset=".48" stop-color="#081a30"/><stop offset=".8" stop-color="#15334a"/><stop offset="1" stop-color="#1c2a33"/></linearGradient>' +
      '<linearGradient id="' + id + '-dome" x1=".2" y1=".1" x2=".8" y2="1"><stop offset="0" stop-color="#4b7478"/><stop offset=".45" stop-color="#284b52"/><stop offset="1" stop-color="#112830"/></linearGradient>' +
      '<linearGradient id="' + id + '-stone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4c5356"/><stop offset=".5" stop-color="#2b3438"/><stop offset="1" stop-color="#12191d"/></linearGradient>' +
      '<linearGradient id="' + id + '-ground" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#203b49"/><stop offset="1" stop-color="#071019"/></linearGradient>' +
      '<radialGradient id="' + id + '-moon" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#e5eef7" stop-opacity=".3"/><stop offset="1" stop-color="#e5eef7" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="' + id + '-warm" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffd28e" stop-opacity=".75"/><stop offset=".55" stop-color="#f2a94e" stop-opacity=".2"/><stop offset="1" stop-color="#f2a94e" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="' + id + '-vign" cx=".5" cy=".45" r=".84"><stop offset=".52" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".64"/></radialGradient>' +
    '</defs>' +
    '<rect width="640" height="360" fill="url(#' + id + '-sky)"/>' +
    artStars(rnd, 70, 640, 260, 260) +
    '<g opacity=".22" fill="#a9cfe6"><ellipse cx="235" cy="94" rx="230" ry="28" transform="rotate(-19 235 94)"/><ellipse cx="330" cy="64" rx="190" ry="15" transform="rotate(-19 330 64)"/></g>' +
    '<circle cx="114" cy="66" r="66" fill="url(#' + id + '-moon)"/>' +
    '<path d="M124 38 A27 27 0 1 0 146 80 A22 22 0 0 1 124 38 Z" fill="#d9e6f2" opacity=".82"/>' +
    '<g stroke="#cfe3f3" stroke-linecap="round" opacity=".55"><line x1="536" y1="72" x2="574" y2="52" stroke-width="1.4"/><line x1="500" y1="104" x2="520" y2="92" stroke-width="1"/><line x1="176" y1="124" x2="206" y2="112" stroke-width="1.1"/></g>' +
    '<path d="M0 284 Q 118 248 236 272 T 456 256 T 640 270 L 640 360 L 0 360 Z" fill="#0a1823"/>' +
    '<path d="M0 306 Q 150 282 300 296 T 640 292 L 640 360 L 0 360 Z" fill="url(#' + id + '-ground)"/>' +
    '<g fill="#06111a"><path d="M30 302 L 44 252 L 58 302 Z"/><path d="M54 308 L 72 242 L 90 308 Z"/><path d="M84 312 L 98 268 L 112 312 Z"/><path d="M558 306 L 574 246 L 590 306 Z"/><path d="M584 312 L 604 258 L 624 312 Z"/><path d="M614 316 L 626 282 L 638 316 Z"/></g>' +
    '<g>' +
      '<ellipse cx="420" cy="286" rx="196" ry="92" fill="url(#' + id + '-warm)" opacity=".34"/>' +
      '<rect x="310" y="206" width="222" height="130" rx="5" fill="url(#' + id + '-stone)" stroke="#66777c" stroke-width="1.6"/>' +
      '<g stroke="#0d1418" stroke-width="1.2" opacity=".45"><path d="M310 236 H 532 M310 268 H 532 M310 300 H 532"/><path d="M356 206 V 336 M404 206 V 336 M448 206 V 336 M492 206 V 336"/></g>' +
      '<g fill="#111b20" stroke="#7c8c90" stroke-width="1.3"><path d="M326 256 Q 344 228 362 256 V 292 H 326 Z"/><path d="M478 256 Q 496 228 514 256 V 292 H 478 Z"/></g>' +
      '<g fill="#f2b45f" opacity=".4" class="art-flicker"><path d="M333 258 Q 344 242 355 258 V 286 H 333 Z"/><path d="M486 258 Q 496 242 507 258 V 286 H 486 Z"/></g>' +
      '<g><path d="M382 336 V 292 Q 382 264 420 264 Q 458 264 458 292 V 336 Z" fill="#0a141a" stroke="#8b7b5e" stroke-width="2"/><path d="M392 336 V 294 Q 392 276 420 276 Q 448 276 448 294 V 336 Z" fill="#f2b45f" opacity=".28" class="art-flicker"/><path d="M420 276 V 336" stroke="#8b7b5e" stroke-width="2"/></g>' +
      '<text x="420" y="224" text-anchor="middle" font-family="Georgia, serif" font-style="italic" font-size="15" letter-spacing="3" fill="#cdb282" opacity=".82">Сириус</text>' +
      '<g>' +
        '<path d="M288 208 A132 122 0 0 1 552 208 Z" fill="url(#' + id + '-dome)" stroke="#8aa2a3" stroke-width="2"/>' +
        '<g fill="none" stroke="#0e2429" stroke-width="1.4" opacity=".55"><path d="M420 86 Q 344 118 300 208"/><path d="M420 86 Q 496 118 540 208"/><path d="M330 164 Q 420 128 510 164"/><path d="M388 90 Q 410 130 414 208"/><path d="M452 90 Q 442 134 454 208"/></g>' +
        '<path d="M430 94 L 502 196 L 486 208 L 416 106 Z" fill="#071321" stroke="#8fb0b6" stroke-width="1.2"/>' +
        '<g fill="#e6f0f8" opacity=".8"><circle cx="438" cy="108" r="1.2"/><circle cx="462" cy="132" r="1"/><circle cx="478" cy="166" r="1.3"/><circle cx="452" cy="150" r=".8"/></g>' +
        '<g transform="rotate(30 402 178)"><rect x="374" y="164" width="158" height="28" rx="8" fill="#aebcc4" stroke="#e4edf1" stroke-width="1.2" opacity=".86"/><rect x="498" y="158" width="38" height="40" rx="6" fill="#263a41" stroke="#d3b071" stroke-width="1.6"/><rect x="362" y="156" width="28" height="44" rx="5" fill="#6c7d84" stroke="#d3b071" stroke-width="1.4"/><rect x="418" y="174" width="10" height="8" rx="2" fill="#f2b45f" opacity=".8"/></g>' +
        '<path d="M414 190 L 384 228 L 456 228 L 426 190 Z" fill="#1b2e34" stroke="#698487" stroke-width="1.4"/>' +
        '<circle cx="420" cy="220" r="15" fill="#0c171d" stroke="#b58f58" stroke-width="2"/>' +
        '<path d="M420 220 L 470 166" stroke="#c9d5da" stroke-width="3" opacity=".6"/>' +
        '<circle cx="544" cy="66" r="3.5" fill="#ffd28a" opacity=".9" class="art-pulse"/>' +
        '<circle cx="560" cy="58" r="9" fill="url(#' + id + '-warm)" opacity=".6"/>' +
      '</g>' +
      '<path d="M420 336 L 392 360 H 448 Z" fill="#15232c" opacity=".8"/>' +
      '<path d="M360 342 L 280 360 H 330 L 386 344 Z" fill="#243a46" opacity=".5"/>' +
    '</g>' +
    '<rect width="640" height="360" fill="url(#' + id + '-vign)"/>' +
  '</svg>';
}

function renderArt(type, label) {
  switch (type) {
    case 'desk': return artDesk(label || 'Ночной стол с пятью папками дел');
    case 'hotel': return artHotel(label || 'Горный отель «Северное сияние»');
    case 'theatre': return artTheatre(label || 'Сцена театра «Гранд»');
    case 'train': return artTrain(label || 'Купе ночного поезда');
    case 'observatory': return artObservatory(label || 'Обсерватория «Сириус» под звёздным небом');
    case 'studio': return artStudio(label || 'Студия радиостанции');
    case 'console': return artConsole(label || 'Пульт радиостудии');
    case 'reel': return artReel(label || 'Катушка с записью');
    case 'signal': return artSignal(label || 'Радиоперехват закодированного сигнала');
    case 'bunker': return artBunker(label || 'Старый бункер под станцией');
    case 'tower':
    default: return artTower(label || 'Радиовышка над ночным городом');
  }
}
