// Builds the landing pages (index.html, es/index.html, fr/index.html), the guide pages (texts in tools/guides.js),
// 404.html, sitemap.xml, robots.txt and llms.txt.
// Usage: node tools/build.js      Edit the texts below and in tools/guides.js, never the generated pages.
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const G1 = require('./guides.js'), G2 = require('./guides2.js');
const S = require('./steps.js');   // the basic steps page
const { PAT, ROW } = G1, { HEAR } = G2;
const EXTRA = { ...G2.EXTRA, steps: S.STEPS_EXTRA };
const ORDER = G2.ORDER.slice(0, 1).concat('steps', G2.ORDER.slice(1));   // right after "How salsa is counted"
// The app's own texts (instrument descriptions, song sections, glossary): node-free copy made by tools/pull-app-texts.py.
const APP = require('./app-texts.json');
const P = require('./plain.js');   // the plain-words texts: they replace the wording of guides.js and guides2.js
const SRC = { ...G1.SRC, ...G2.SRC2, ...P.SRC3, ...S.SRC4 };
const GT = Object.fromEntries(['en', 'es', 'fr'].map(l => [l, { ...G1.GT[l], ...G2.GT2[l] }]));
const GUIDES = ORDER.map(id => G1.GUIDES.concat(G2.MORE, S.STEPS).find(g => g.id === id));
for (const g of GUIDES) {
  g.src = g.src.concat((P.MORE_SRC[g.id] || []).filter(k => !g.src.includes(k)));
  for (const l of ['en', 'es', 'fr']) {
    if (P.PLAIN[g.id]) Object.assign(g[l], P.PLAIN[g.id][l]);
    const a = P.ADD[g.id] && P.ADD[g.id][l];
    if (a) { if (a.lede) g[l].lede = a.lede; g[l].blocks = (a.first || []).concat(g[l].blocks, a.last || []); }
  }
}
for (const g of GUIDES) for (const k of g.src) if (!SRC[k]) throw new Error('unknown source ' + k + ' in guide ' + g.id);

// ---- settings ------------------------------------------------------------------------------------------------
// The public address of the site. Change it here if the site moves to its own domain.
// Moving to a new domain: change SITE, put the bare domain (for example tumbaoapp.com) in the file CNAME at the
// top of the repo, and rebuild. Steps for the DNS side are in README.md.
const SITE = 'https://salsatiming.github.io/';
// Google Search Console, "HTML tag" verification: paste the content="..." value here. Not needed for a "Domain"
// property, which is verified with a DNS record instead.
const GOOGLE_VERIFY = '01O83h9JarcD9pUh4DwDqVNGx_qNes5pgRuv30nkUMs';
// Set to true on the day Tumbao is public on Google Play: the badge becomes a link to the store page.
// Cloudflare Web Analytics: counts visits to the website pages, no cookies. The token is
// public. Empty = no counter. It is NOT added to app/ (the web version) or to privacy.html, and never to the store app.
const CF_TOKEN = '5a7bea1e0dc9434fbf7899dbb18aad60';
const CF_BEACON = CF_TOKEN ? `<script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token": "${CF_TOKEN}"}'></script>\n` : '';
const PLAY_LIVE = true;   // live on Google Play since 18 Dec 2026
const PLAY_URL = 'https://play.google.com/store/apps/details?id=app.tumbao.trainer';
const EMAIL = 'myriadages.support@gmail.com';
const UPDATED = '2026-12-23';

const LANGS = ['en', 'es', 'fr'];
const dir = l => l === 'en' ? '' : l + '/';
const up = l => l === 'en' ? '' : '../';

// ---- texts ---------------------------------------------------------------------------------------------------
const T = {
  en: {
    name: 'English',
    title: 'Tumbao: Salsa Rhythm Trainer app, with a full band and a count',
    desc: 'Practise salsa timing with a real-sounding band: clave, congas, bell, bass and piano, a voice counting 1 to 8, lessons that measure your taps, and six songs. Offline, no ads. Try it free in your browser.',
    tag: 'Salsa rhythm trainer', readMore: 'Read more',
    lede: 'A salsa band you can take apart. Switch the instruments on one at a time, hear how each part sits against the clave, and practise with a voice counting the dancer’s 1 to 8.',
    soon: 'Coming soon to Google Play', getPlay: 'Get it on Google Play',
    tryWeb: 'Try it in your browser',
    tryNote: 'Free, nothing to install.',
    shotAlt: ['Free play: the count fan and the instruments of the band', 'An instrument opened: the conga tumbao, stroke by stroke', 'A song playing: the montuno section, with what to listen for', 'The lessons, with levels and stars', 'A lesson: tap with the count and see how many milliseconds early or late you were'],
    featH: 'What’s inside',
    feats: [
      ['Free play', 'Build the band, one part at a time', 'Clave, congas, bongó and bell, timbales, güiro, maracas, bass, piano montuno, trumpets and trombones. Mute or solo any of them, open it to see every stroke of its pattern, and set your own tempo, key and chords. Clave in 2-3 or 3-2, and dance timing On1 or On2.'],
      ['Songs', 'Six songs to dance and count to', 'Arrangements written for the app, each with its own tempo, key and sections: verse, montuno, mambo, breaks and an ending. The screen always shows which section you are in and which count you are on.'],
      ['Lessons', 'Tap along and see your timing', 'Six lessons: Meet the band, Keep the beat, Clap the clave, Find the 1, Train your ear and A whole song. Tumbao tells you how many milliseconds early or late each tap was, so you know whether you rush or drag.'],
      ['Big count', 'The count, full screen', 'Put the count on the whole screen as one giant number for a class, a practice or the dance floor.'],
    ],
    learnH: 'A little salsa rhythm',
    learn: [
      ['The clave', 'Five strokes over two bars hold the whole band together. In 2-3 clave the strokes fall on the dancer’s counts 2, 3, 5, the “and” after 6, and 8. In 3-2 the two bars swap places. Every other part fits around it.'],
      ['Finding the 1', 'Dancers count 1 to 8 over two bars of music. The 1 is not always easy to hear: the salsa bass usually leaves the downbeat empty and plays just before beat 3 and on beat 4. Tumbao lets you take the band apart until you can hear the 1 inside the whole sound.'],
      ['The tumbao', 'The steady pattern of the conga, with open tones that ring on 4 and 8. The bass line that hangs around the chords is called a tumbao too. It gave the app its name.'],
    ],
    claveLbl: ['2-3 clave', '3-2 clave'],
    freeH: 'Free to start, one payment for the rest',
    freeCol: 'Free', fullCol: 'Full version',
    freeList: ['Free play with the salsa feel', 'The first song', 'Level 1 of every lesson', 'All three languages and count voices'],
    fullList: ['All six songs, plus songs added in updates', 'Every level of every lesson', 'Salsa dura, son montuno and timba feels', 'Save your own line-ups', 'My song: build your own song, section by section'],
    priceNote: 'The full version is a one-time in-app purchase (£2.99 or €2.99). No subscription, no ads, no account, no tracking.',
    trustH: 'Made with care',
    trust: [
      ['Checked against sources', 'The rhythms follow published sources, listed in the app under “Where this comes from”. Where the app makes its own choices, such as the song arrangements, it says so.'],
      ['Works offline', 'Every sound is inside the app. Nothing is collected and nothing is sent anywhere.'],
      ['English, Spanish, French', 'The interface, and a real recorded voice counting the beats, in all three.'],
    ],
    faqH: 'Questions',
    faq: [
      ['How can I practise finding the 1 in salsa?', "Start with the count and one instrument, such as the clave or the cowbell, then add the band part by part until you can still hear the 1. In Tumbao you can switch the instruments on one by one, and the lesson Find the 1 checks your taps."],
      ['Who is it for?', 'Salsa dancers working on timing and musicality, conga and bongo players, Latin and Cuban music students, and teachers who need a steady band for class.'],
      ['Is there an iPhone version?', 'Android comes first. On an iPhone or iPad you can use the web version in Safari today.'],
      ['What is the web version?', 'The free part of the app, running in your browser: free play, the first song and the first level of every lesson. The full version is in the app.'],
      ['Who made it?', 'Tumbao is made by one person who is learning salsa rhythm too. If you spot a mistake or have an idea, please write to ' + EMAIL + '.'],
    ],
    privacy: 'Privacy policy', contact: 'Contact', web: 'Web version',
    tm: 'Google Play and the Google Play logo are trademarks of Google LLC.',
    langLbl: 'Language', rights: 'All rights reserved.',
  },
  es: {
    name: 'Español',
    title: 'Tumbao: app para aprender el ritmo de la salsa, con banda y conteo',
    desc: 'Practica el tiempo de la salsa con una banda que suena de verdad: clave, congas, campana, bajo y piano, una voz que cuenta del 1 al 8, lecciones que miden tus toques y seis canciones. Sin conexión y sin anuncios. Pruébala gratis en el navegador.',
    tag: 'Entrena el ritmo de la salsa', readMore: 'Sigue leyendo',
    lede: 'Una banda de salsa que puedes desarmar. Activa los instrumentos uno a uno, escucha cómo encaja cada parte con la clave y practica con una voz que cuenta del 1 al 8, como en el baile.',
    soon: 'Muy pronto en Google Play', getPlay: 'Disponible en Google Play',
    tryWeb: 'Pruébala en el navegador',
    tryNote: 'Gratis, sin instalar nada.',
    shotAlt: ['Práctica libre: el abanico del conteo y los instrumentos de la banda', 'Un instrumento abierto: el tumbao de las congas, golpe a golpe', 'Una canción sonando: el montuno, con lo que hay que escuchar', 'Las lecciones, con niveles y estrellas', 'Una lección: toca con el conteo y mira cuántos milisegundos te adelantas o te atrasas'],
    featH: 'Qué trae',
    feats: [
      ['Práctica libre', 'Arma la banda parte por parte', 'Clave, congas, bongó y campana, timbales, güiro, maracas, bajo, montuno de piano, trompetas y trombones. Silencia o deja solo cualquiera, ábrelo para ver cada golpe de su patrón y elige tempo, tonalidad y acordes. Clave en 2-3 o 3-2, y el baile en On1 u On2.'],
      ['Canciones', 'Seis canciones para bailar y contar', 'Arreglos hechos para la app, cada uno con su tempo, su tonalidad y sus secciones: verso, montuno, mambo, cortes y final. La pantalla siempre muestra en qué sección estás y en qué tiempo vas.'],
      ['Lecciones', 'Toca al ritmo y mira tu tiempo', 'Seis lecciones: Conoce la banda, Mantén el pulso, Toca la clave, Encuentra el 1, Entrena el oído y Una canción entera. Tumbao te dice cuántos milisegundos te adelantas o te atrasas en cada toque.'],
      ['Conteo grande', 'El conteo a pantalla completa', 'Pon el conteo en toda la pantalla, con un número gigante, para una clase, un ensayo o la pista de baile.'],
    ],
    learnH: 'Un poco de ritmo de salsa',
    learn: [
      ['La clave', 'Cinco golpes en dos compases sostienen toda la banda. En clave 2-3 los golpes caen en los tiempos 2, 3, 5, el “y” después del 6, y 8 del conteo del baile. En 3-2 los dos compases cambian de lugar. Todas las demás partes encajan con ella.'],
      ['Encontrar el 1', 'En el baile se cuenta del 1 al 8 sobre dos compases. El 1 no siempre se oye fácil: el bajo de salsa suele dejar vacío el primer tiempo y toca justo antes del 3 y en el 4. Con Tumbao desarmas la banda hasta oír el 1 dentro del sonido completo.'],
      ['El tumbao', 'El patrón constante de la conga, con tonos abiertos que suenan en el 4 y el 8. La línea de bajo que gira alrededor de los acordes también se llama tumbao. De ahí el nombre de la app.'],
    ],
    claveLbl: ['Clave 2-3', 'Clave 3-2'],
    freeH: 'Gratis para empezar, un solo pago para el resto',
    freeCol: 'Gratis', fullCol: 'Versión completa',
    freeList: ['Práctica libre con el aire de salsa', 'La primera canción', 'El nivel 1 de cada lección', 'Los tres idiomas y las voces del conteo'],
    fullList: ['Las seis canciones y las que lleguen con las actualizaciones', 'Todos los niveles de todas las lecciones', 'Los aires salsa dura, son montuno y timba', 'Guardar tus propias formaciones', 'Mi canción: arma tu propia canción, sección por sección'],
    priceNote: 'La versión completa es una compra única dentro de la app (2,99 € o 2,99 £). Sin suscripción, sin anuncios, sin cuenta y sin rastreo.',
    trustH: 'Hecha con cuidado',
    trust: [
      ['Comprobada con fuentes', 'Los ritmos siguen fuentes publicadas, que la app cita en «De dónde sale esto». Donde la app decide por su cuenta, como en los arreglos de las canciones, lo indica.'],
      ['Funciona sin conexión', 'Todos los sonidos están dentro de la app. No se recoge nada y no se envía nada.'],
      ['Español, inglés y francés', 'La interfaz, y una voz real grabada que cuenta los tiempos, en los tres idiomas.'],
    ],
    faqH: 'Preguntas',
    faq: [
      ['¿Cómo practico encontrar el 1 en la salsa?', 'Empieza con el conteo y un solo instrumento, como la clave o la campana, y añade la banda parte por parte hasta que sigas oyendo el 1. En Tumbao puedes activar los instrumentos uno a uno, y la lección Encuentra el 1 comprueba tus toques.'],
      ['¿Para quién es?', 'Para bailarines de salsa que trabajan el tiempo y la musicalidad, congueros y bongoseros, estudiantes de música latina y cubana, y profesores que necesitan una banda fiable para la clase.'],
      ['¿Hay versión para iPhone?', 'Primero llega Android. En iPhone o iPad ya puedes usar la versión web en Safari.'],
      ['¿Qué es la versión web?', 'La parte gratuita de la app en tu navegador: práctica libre, la primera canción y el primer nivel de cada lección. La versión completa está en la app.'],
      ['¿Quién la hizo?', 'Tumbao la hace una persona que también está aprendiendo el ritmo de la salsa. Si ves un error o tienes una idea, escribe a ' + EMAIL + '.'],
    ],
    privacy: 'Política de privacidad (en inglés)', contact: 'Contacto', web: 'Versión web',
    tm: 'Google Play y el logotipo de Google Play son marcas de Google LLC.',
    langLbl: 'Idioma', rights: 'Todos los derechos reservados.',
  },
  fr: {
    name: 'Français',
    title: 'Tumbao : appli pour apprendre le rythme de la salsa, avec orchestre et décompte',
    desc: 'Travaillez le timing de la salsa avec un vrai orchestre : clave, congas, cloche, basse et piano, une voix qui compte de 1 à 8, des leçons qui mesurent vos frappes et six chansons. Hors ligne, sans pub. Essayez-la gratuitement dans le navigateur.',
    tag: 'Coach de rythme salsa', readMore: 'Pour aller plus loin',
    lede: 'Un orchestre de salsa que l’on peut démonter. Activez les instruments un par un, écoutez comment chaque partie se place par rapport à la clave, et pratiquez avec une voix qui compte les temps du danseur, de 1 à 8.',
    soon: 'Bientôt sur Google Play', getPlay: 'Disponible sur Google Play',
    tryWeb: 'Essayer dans le navigateur',
    tryNote: 'Gratuit, rien à installer.',
    shotAlt: ['Jeu libre : l’éventail du décompte et les instruments de l’orchestre', 'Un instrument ouvert : le tumbao des congas, coup par coup', 'Une chanson en cours : le montuno, avec ce qu’il faut écouter', 'Les leçons, avec niveaux et étoiles', 'Une leçon : frappez avec le décompte et voyez de combien de millisecondes vous étiez en avance ou en retard'],
    featH: 'Ce qu’il y a dedans',
    feats: [
      ['Jeu libre', 'Montez l’orchestre, une partie à la fois', 'Clave, congas, bongos et cloche, timbales, güiro, maracas, basse, montuno au piano, trompettes et trombones. Coupez ou isolez n’importe lequel, ouvrez-le pour voir chaque coup de son motif, et choisissez tempo, tonalité et accords. Clave en 2-3 ou 3-2, et la danse en On1 ou On2.'],
      ['Chansons', 'Six chansons pour danser et compter', 'Des arrangements écrits pour l’appli, chacun avec son tempo, sa tonalité et ses parties : couplet, montuno, mambo, breaks et fin. L’écran montre toujours dans quelle partie vous êtes et sur quel temps.'],
      ['Leçons', 'Frappez en rythme et voyez votre timing', 'Six leçons : Rencontrez l’orchestre, Garder le tempo, Frappez la clave, Trouvez le 1, Entraînez votre oreille et Une chanson entière. Tumbao vous dit de combien de millisecondes chaque frappe était en avance ou en retard.'],
      ['Grand décompte', 'Le décompte en plein écran', 'Affichez le décompte sur tout l’écran, en un chiffre géant, pour un cours, une répétition ou la piste de danse.'],
    ],
    learnH: 'Un peu de rythme salsa',
    learn: [
      ['La clave', 'Cinq coups sur deux mesures tiennent tout l’orchestre. En clave 2-3, les coups tombent sur les temps 2, 3, 5, le « et » après 6, et 8 du décompte du danseur. En 3-2, les deux mesures échangent leur place. Toutes les autres parties s’y accrochent.'],
      ['Trouver le 1', 'Les danseurs comptent de 1 à 8 sur deux mesures. Le 1 ne s’entend pas toujours facilement : la basse salsa laisse souvent le premier temps vide et joue juste avant le 3 et sur le 4. Avec Tumbao, on démonte l’orchestre jusqu’à entendre le 1 dans le son complet.'],
      ['Le tumbao', 'Le motif régulier des congas, avec des tons ouverts qui sonnent sur 4 et 8. La ligne de basse qui tourne autour des accords s’appelle aussi tumbao. C’est ce qui a donné son nom à l’appli.'],
    ],
    claveLbl: ['Clave 2-3', 'Clave 3-2'],
    freeH: 'Gratuit pour commencer, un seul paiement pour le reste',
    freeCol: 'Gratuit', fullCol: 'Version complète',
    freeList: ['Le jeu libre avec l’ambiance salsa', 'La première chanson', 'Le niveau 1 de chaque leçon', 'Les trois langues et les voix du décompte'],
    fullList: ['Les six chansons, et celles qui arrivent avec les mises à jour', 'Tous les niveaux de toutes les leçons', 'Les ambiances salsa dura, son montuno et timba', 'Enregistrer vos propres formations', 'Ma chanson : composez votre propre chanson, partie par partie'],
    priceNote: 'La version complète est un achat unique dans l’appli (2,99 € ou 2,99 £). Sans abonnement, sans pub, sans compte et sans pistage.',
    trustH: 'Fait avec soin',
    trust: [
      ['Vérifié sur des sources', 'Les rythmes suivent des sources publiées, listées dans l’appli sous « D’où ça vient ». Quand l’appli fait ses propres choix, comme les arrangements des chansons, elle le dit.'],
      ['Fonctionne hors ligne', 'Tous les sons sont dans l’appli. Rien n’est collecté et rien n’est envoyé.'],
      ['Français, anglais, espagnol', 'L’interface, et une vraie voix enregistrée qui compte les temps, dans les trois langues.'],
    ],
    faqH: 'Questions',
    faq: [
      ['Comment s’entraîner à trouver le 1 en salsa ?', 'Commencez avec le décompte et un seul instrument, comme la clave ou la cloche, puis ajoutez l’orchestre partie par partie tant que vous entendez encore le 1. Dans Tumbao, vous activez les instruments un par un, et la leçon Trouvez le 1 vérifie vos frappes.'],
      ['Pour qui ?', 'Les danseurs de salsa qui travaillent leur timing et leur musicalité, les joueurs de congas et de bongos, les élèves de musique latine et cubaine, et les profs qui ont besoin d’un orchestre régulier en cours.'],
      ['Y a-t-il une version iPhone ?', 'Android d’abord. Sur iPhone ou iPad, vous pouvez déjà utiliser la version web dans Safari.'],
      ['C’est quoi, la version web ?', 'La partie gratuite de l’appli dans votre navigateur : le jeu libre, la première chanson et le premier niveau de chaque leçon. La version complète est dans l’appli.'],
      ['Qui l’a faite ?', 'Tumbao est fait par une personne qui apprend elle aussi le rythme de la salsa. Si vous voyez une erreur ou avez une idée, écrivez à ' + EMAIL + '.'],
    ],
    privacy: 'Politique de confidentialité (en anglais)', contact: 'Contact', web: 'Version web',
    tm: 'Google Play et le logo Google Play sont des marques de Google LLC.',
    langLbl: 'Langue', rights: 'Tous droits réservés.',
  },
};

// ---- page ----------------------------------------------------------------------------------------------------
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const mail = s => esc(s).replace(EMAIL, `<a href="mailto:${EMAIL}">${EMAIL}</a>`);
const ICONS = {
  // Lucide icons (ISC licence), drawn as in the app
  sliders: '<path d="M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6"/>',
  disc: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="2"/><path d="M6 12c0-1.7.7-3.2 1.8-4.2M18 12c0 1.7-.7 3.2-1.8 4.2"/>',
  cap: '<path d="M22 10 12 5 2 10l10 5 10-5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/>',
  max: '<path d="M8 3H5a2 2 0 0 0-2 2v3M21 8V5a2 2 0 0 0-2-2h-3M3 16v3a2 2 0 0 0 2 2h3M16 21h3a2 2 0 0 0 2-2v-3"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  play: '<path d="M6 3l14 9-14 9V3z"/>',
};
const ico = (k, cls = 'ico') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[k]}</svg>`;

// ---- pieces shared by every page -----------------------------------------------------------------------------
const cellLbl = i => i % 2 ? '&amp;' : i / 2 + 1;
// One chart row: 16 boxes. Capital letter = stroke, small letter = lighter stroke, S and O keep their letter.
const gridRow = (lbl, pat, wide) => {
  const c = pat.split(' ');
  const cells = c.map((k, i) => `<span class="${k === '.' ? '' : k === k.toLowerCase() ? 'soft' : 'hit'}${i % 2 ? ' and' : ''}">${k === 'S' || k === 'O' ? k : cellLbl(i)}</span>`).join('');
  const said = c.map((k, i) => k === '.' ? '' : (i % 2 ? (i - 1) / 2 + 1 + '&amp;' : i / 2 + 1)).filter(Boolean).join(', ');
  return `<div class="clave${wide ? ' wide' : ''}"><b>${esc(lbl)}</b><div class="cells" role="img" aria-label="${esc(lbl)}: ${said}">${cells}</div></div>`;
};
const guidePath = (g, l) => dir(l) + g[l].slug + '/';
const hubPath = l => dir(l) + GT[l].hubSlug + '/';
// "Hear it": a link that opens the web version with only the chart's instruments and the count switched on.
function hearLink(keys, l, u) {
  const band = [], pat = []; let clave = '23';   // the charts are written in 2-3 unless a row says 3-2
  for (const k of keys) { const h = HEAR[k]; if (!h || band.includes(h[0])) continue; band.push(h[0]); pat.push(h[0] + '.' + h[1]); if (h[2]) clave = h[2]; }
  if (!band.length) return '';
  if (!band.includes('count')) band.push('count');
  return `<a class="hear" rel="nofollow" href="${u}app/?band=${band.join(',')}&amp;pat=${pat.join(',')}&amp;clave=${clave}&amp;lang=${l}">${ico('play')}<span>${esc(GT[l].hear)}</span></a>`;
}
const chart = (keys, l, u) => `<div class="chart">${keys.map(k => gridRow(ROW[l][k], PAT[k], true)).join('')}${hearLink(keys, l, u)}</div>`;
// Glossary entries whose last sentence only makes sense inside the app.
const GLOSS_TRIM = ['On1 and On2', 'Abanico'];
const lastOff = s => s.replace(/([.!?])\s+[^.!?]+[.!?]$/, '$1');
const anchor = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const LOCALE = { en: 'en_GB', es: 'es_ES', fr: 'fr_FR' };
const ORG = { '@type': 'Organization', '@id': SITE + '#org', name: 'Tumbao', url: SITE, logo: SITE + 'assets/icon-512.png', email: EMAIL };

// alts: for each language, the path of this page from the top of the site ('' for the English home page).
function head({ l, u, pathName, title, desc, alts, ld, type }) {
  return `<!doctype html>
<html lang="${l}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${SITE + pathName}">
${LANGS.map(k => `<link rel="alternate" hreflang="${k}" href="${SITE + alts[k]}">`).join('\n')}
<link rel="alternate" hreflang="x-default" href="${SITE + alts.en}">${GOOGLE_VERIFY ? `\n<meta name="google-site-verification" content="${esc(GOOGLE_VERIFY)}">` : ''}
<meta name="theme-color" content="#17303a">
<link rel="icon" href="${u}assets/favicon-48.png" sizes="48x48" type="image/png">
<link rel="icon" href="${u}assets/icon-192.png" sizes="192x192" type="image/png">
<link rel="apple-touch-icon" href="${u}assets/apple-touch-icon.png">
<meta property="og:type" content="${type}">
<meta property="og:site_name" content="Tumbao">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${SITE + pathName}">
<meta property="og:image" content="${SITE}assets/share-${l === 'es' ? 'es' : 'en'}.jpg">
<meta property="og:image:width" content="1024"><meta property="og:image:height" content="500">
<meta property="og:locale" content="${LOCALE[l]}">
<meta name="twitter:card" content="summary_large_image">
<link rel="preload" href="${u}assets/fonts/Yellowtail-400.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${u}assets/site.css">
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>
</head>
<body>
<header class="bar">
  <a class="brand" href="${u}${dir(l) || './'}"><img src="${u}assets/icon-192.png" alt="" width="40" height="40"><span>Tumbao</span></a>
  <a class="navg" href="${u}${hubPath(l)}">${esc(GT[l].guides)}</a>
  <nav class="langs" aria-label="${esc(T[l].langLbl)}">${LANGS.map(k => k === l ? `<b aria-current="page" lang="${k}">${k.toUpperCase()}</b>` : `<a href="${u}${alts[k] || './'}" hreflang="${k}" lang="${k}" title="${T[k].name}">${k.toUpperCase()}</a>`).join('')}</nav>
</header>
`;
}
const guideLinks = (l, u, skip) => GUIDES.filter(g => g.id !== skip).map(g => `<a href="${u}${guidePath(g, l)}">${esc(g[l].nav)}</a>`);
const hubLink = (l, u) => `<a href="${u}${hubPath(l)}">${esc(GT[l].all)}</a>`;
function foot(l, u) {
  const t = T[l];
  return `<footer>
  <p>${hubLink(l, u)} · <a href="${u}app/">${esc(t.web)}</a> · <a href="${u}privacy.html">${esc(t.privacy)}</a> · ${esc(t.contact)}: <a href="mailto:${EMAIL}">${EMAIL}</a></p>
  <p class="tm">© 2026 Myriad Ages. ${esc(t.rights)} ${esc(t.tm)}</p>
</footer>
${CF_BEACON}</body>
</html>
`;
}
function getBadge(l, u) {
  const t = T[l];
  const badge = `<img src="${u}assets/google-play-${l}.svg" alt="${esc(t.getPlay)}" width="200" height="59">`;
  return PLAY_LIVE
    ? `<a class="badge" href="${PLAY_URL}${l === 'en' ? '' : '&amp;hl=' + l}">${badge}</a>`
    : `<span class="badge soon">${badge}<span>${esc(t.soon)}</span></span>`;
}

// ---- landing page --------------------------------------------------------------------------------------------
function page(l) {
  const t = T[l], u = up(l), url = SITE + dir(l);
  const get = getBadge(l, u);
  const shots = [1, 2, 3, 4, 5].map(i => `<img src="${u}assets/shots/${l}-${i}.webp" alt="${esc(t.shotAlt[i - 1])}" width="540" height="960" loading="${i === 1 ? 'eager' : 'lazy'}">`);
  const featIco = ['sliders', 'disc', 'cap', 'max'], featShot = [[1, 82], [2, 70], [4, 45], null];   // [screenshot index, vertical focus %]
  const bigCount = '<div class="big" aria-hidden="true">' + [1, 2, 3, 4, 5, 6, 7, 8].map(n => `<span${n === 1 ? ' class="on"' : ''}>${n}</span>`).join('') + '</div>';
  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'WebSite', '@id': SITE + '#site', name: 'Tumbao', alternateName: 'Tumbao: Salsa Rhythm Trainer', url: SITE, inLanguage: LANGS, publisher: { '@id': SITE + '#org' } },
      ORG,
      { '@type': 'MobileApplication', name: 'Tumbao', alternateName: 'Tumbao: Salsa Rhythm Trainer', operatingSystem: 'Android',
        applicationCategory: 'EducationalApplication', applicationSubCategory: 'Music', description: t.desc, url,
        image: SITE + 'assets/icon-512.png', screenshot: [1, 2, 3, 4, 5].map(i => SITE + `assets/shots/${l}-${i}.webp`), inLanguage: LANGS,
        isAccessibleForFree: true, publisher: { '@id': SITE + '#org' },
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'GBP' }, ...(PLAY_LIVE ? { installUrl: PLAY_URL } : {}) },
      { '@type': 'FAQPage', '@id': url + '#faq', inLanguage: l,
        mainEntity: t.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
    ],
  };
  const alts = Object.fromEntries(LANGS.map(k => [k, dir(k)]));
  return head({ l, u, pathName: dir(l), title: t.title, desc: t.desc, alts, ld, type: 'website' }) + `
<main>
<section class="hero">
  <div class="copy">
    <h1>Tumbao <span class="tag">${esc(t.tag)}</span></h1>
    <p class="lede">${esc(t.lede)}</p>
    <div class="cta" id="get">
      ${get}
      <a class="plaque" href="${u}app/">${ico('play')}<span>${esc(t.tryWeb)}</span></a>
    </div>
    <p class="note">${esc(t.tryNote)}</p>
    <p class="herog"><a href="${u}${hubPath(l)}">${esc(GT[l].hubH1)} <span aria-hidden="true">→</span></a></p>
  </div>
  <div class="phone">${shots[0]}</div>
</section>

<div class="cenefa" aria-hidden="true"></div>

<section class="card">
  <h2>${esc(t.featH)}</h2>
  <div class="feats">
${t.feats.map((f, i) => `    <article class="feat">
      <div class="fh">${ico(featIco[i], 'fico')}<div><h3>${esc(f[0])}</h3><p class="sub">${esc(f[1])}</p></div></div>
      <p>${esc(f[2])}</p>
      ${featShot[i] ? `<div class="mini" style="--y:${featShot[i][1]}%">${shots[featShot[i][0]]}</div>` : bigCount}
    </article>`).join('\n')}
  </div>
</section>

<section class="card learn">
  <h2>${esc(t.learnH)}</h2>
  <div class="cols">
${t.learn.map(([h, p]) => `    <div><h3>${esc(h)}</h3><p>${esc(p)}</p></div>`).join('\n')}
  </div>
  ${gridRow(t.claveLbl[0], PAT.clave23)}
  ${hearLink(['clave23'], l, u)}
  ${gridRow(t.claveLbl[1], PAT.clave32)}
  ${hearLink(['clave32'], l, u)}
  <p class="readmore"><b>${esc(t.readMore)}:</b> ${guideLinks(l, u).concat(hubLink(l, u)).join(' · ')}</p>
</section>

<section class="card">
  <h2>${esc(t.freeH)}</h2>
  <div class="plans">
    <div class="plan"><h3>${esc(t.freeCol)}</h3><ul>${t.freeList.map(x => `<li>${ico('check')}${esc(x)}</li>`).join('')}</ul></div>
    <div class="plan full"><h3>${esc(t.fullCol)}</h3><ul>${t.fullList.map(x => `<li>${ico('check')}${esc(x)}</li>`).join('')}</ul></div>
  </div>
  <p class="small">${esc(t.priceNote)}</p>
</section>

<section class="card trust">
  <h2>${esc(t.trustH)}</h2>
  <div class="cols">
${t.trust.map(([h, p]) => `    <div><h3>${esc(h)}</h3><p>${esc(p)}</p></div>`).join('\n')}
  </div>
</section>

<section class="card">
  <h2>${esc(t.faqH)}</h2>
${t.faq.map(([q, a]) => `  <details><summary>${esc(q)}</summary><p>${mail(a)}</p></details>`).join('\n')}
</section>

<section class="again">
  <div class="cta">
    ${get}
    <a class="plaque" href="${u}app/">${ico('play')}<span>${esc(t.tryWeb)}</span></a>
  </div>
</section>
</main>

` + foot(l, u);
}

// ---- guide pages ---------------------------------------------------------------------------------------------
function guidePage(g, l) {
  const t = g[l], gt = GT[l], pathName = guidePath(g, l), u = l === 'en' ? '../' : '../../', url = SITE + pathName;
  const x = EXTRA[g.id][l], i = GUIDES.indexOf(g), prev = GUIDES[i - 1], next = GUIDES[i + 1];
  const instBlock = id => `<h3>${esc(APP.inst[id].name[l])}</h3>\n<p>${esc(APP.inst[id].desc[l])}</p>`;
  const secBlock = k => { const s = APP.sec[k]; return `<h3>${esc(s.name[l])}</h3>\n<p>${esc(s.what[l])}</p>\n<p><b>${esc(gt.listen)}:</b> ${esc(s.listen[l])}</p>\n<p><b>${esc(gt.over)}:</b> ${esc(s.next[l])}</p>`; };
  const glossBlock = () => `<dl class="gloss">${Object.entries(APP.gloss).map(([k, e]) => `<dt id="${anchor(k)}">${esc(e.name[l])}</dt><dd>${esc(GLOSS_TRIM.includes(k) ? lastOff(e.text[l]) : e.text[l])}</dd>`).join('\n')}</dl>`;
  const alts = Object.fromEntries(LANGS.map(k => [k, guidePath(g, k)]));
  const body = t.blocks.map(b =>
    b.h ? `<h2>${esc(b.h)}</h2>`
    : b.p ? `<p>${esc(b.p)}</p>`
    : b.ul ? `<ul>${b.ul.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`
    : b.ol ? `<ol>${b.ol.map(x => `<li>${esc(x)}</li>`).join('')}</ol>`
    : b.table ? `<div class="tbl"><table><thead><tr>${b.table[0].map(c => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>${b.table.slice(1).map(r => `<tr>${r.map((c, j) => j ? `<td>${esc(c)}</td>` : `<th scope="row">${esc(c)}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`
    : b.see ? `<p class="see"><b>${esc(P.SEE[l])}:</b> ${b.see.map(id => { const o = GUIDES.find(x => x.id === id); return `<a href="${u}${guidePath(o, l)}">${esc(o[l].nav)}</a>`; }).join(' · ')}</p>`
    : b.inst ? instBlock(b.inst)
    : b.sec ? secBlock(b.sec)
    : b.gloss ? glossBlock()
    : chart(b.grid, l, u)).join('\n');
  const faq = x.faq.length ? `\n  <h2>${esc(gt.faqH)}</h2>\n${x.faq.map(([q, a]) => `  <details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('\n')}` : '';
  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'Article', '@id': url + '#article', headline: t.h1, name: t.title, description: t.desc, inLanguage: l, url, mainEntityOfPage: url,
        datePublished: UPDATED, dateModified: UPDATED, image: SITE + `assets/share-${l === 'es' ? 'es' : 'en'}.jpg`,
        author: { '@id': SITE + '#org' }, publisher: { '@id': SITE + '#org' }, isPartOf: { '@id': SITE + '#site' },
        about: ['Salsa music', 'Clave (rhythm)', 'Salsa (dance)'] },
      ORG,
      { '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Tumbao', item: SITE + dir(l) },
        { '@type': 'ListItem', position: 2, name: gt.guides, item: SITE + hubPath(l) },
        { '@type': 'ListItem', position: 3, name: t.nav, item: url } ] },
      ...(x.faq.length ? [{ '@type': 'FAQPage', '@id': url + '#faq', inLanguage: l,
        mainEntity: x.faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }] : []),
    ],
  };
  return head({ l, u, pathName, title: t.title + ' | Tumbao', desc: t.desc, alts, ld, type: 'article' }) + `
<main class="narrow">
<nav class="crumbs" aria-label="Breadcrumb"><a href="${u}${dir(l) || './'}">Tumbao</a> <span aria-hidden="true">›</span> <a href="${u}${hubPath(l)}">${esc(gt.guides)}</a> <span aria-hidden="true">›</span> ${esc(t.nav)}</nav>
<article class="card guide">
  <h1>${esc(t.h1)}</h1>
  <p class="answer">${esc(x.answer)}</p>
  <p class="lede2">${esc(t.lede)}</p>
${body}${faq}
  <nav class="prevnext">${prev ? `<a rel="prev" href="${u}${guidePath(prev, l)}"><span aria-hidden="true">←</span> ${esc(prev[l].nav)}</a>` : '<span></span>'}${next ? `<a rel="next" href="${u}${guidePath(next, l)}">${esc(next[l].nav)} <span aria-hidden="true">→</span></a>` : ''}</nav>
  <div class="cta"><a class="plaque" href="${u}app/">${ico('play')}<span>${esc(gt.cta)}</span></a>${getBadge(l, u)}</div>
  <p class="small">${esc(gt.legend)}</p>
</article>

<section class="card more">
  <h2>${esc(gt.more)}</h2>
  <p>${guideLinks(l, u, g.id).concat(hubLink(l, u), `<a href="${u}${dir(l) || './'}">Tumbao: ${esc(T[l].tag)}</a>`).join(' · ')}</p>
  <h3>${esc(gt.srcH)}</h3>
  <p class="small">${esc(gt.srcNote)}</p>
  <ul class="srcs">${g.src.map(k => `<li><a href="${SRC[k][1]}" rel="noopener">${esc(SRC[k][0])}</a></li>`).join('')}</ul>
</section>
</main>

` + foot(l, u);
}

// ---- the guides page -----------------------------------------------------------------------------------------
function hubPage(l) {
  const gt = GT[l], pathName = hubPath(l), u = l === 'en' ? '../' : '../../', url = SITE + pathName;
  const alts = Object.fromEntries(LANGS.map(k => [k, hubPath(k)]));
  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'CollectionPage', '@id': url + '#page', name: gt.hubTitle, description: gt.hubDesc, inLanguage: l, url, isPartOf: { '@id': SITE + '#site' }, publisher: { '@id': SITE + '#org' },
        mainEntity: { '@type': 'ItemList', itemListElement: GUIDES.map((g, i) => ({ '@type': 'ListItem', position: i + 1, name: g[l].nav, url: SITE + guidePath(g, l) })) } },
      ORG,
      { '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Tumbao', item: SITE + dir(l) },
        { '@type': 'ListItem', position: 2, name: gt.guides, item: url } ] },
    ],
  };
  return head({ l, u, pathName, title: gt.hubTitle + ' | Tumbao', desc: gt.hubDesc, alts, ld, type: 'website' }) + `
<main class="narrow">
<nav class="crumbs" aria-label="Breadcrumb"><a href="${u}${dir(l) || './'}">Tumbao</a> <span aria-hidden="true">›</span> ${esc(gt.guides)}</nav>
<article class="card guide">
  <h1>${esc(gt.hubH1)}</h1>
  <p class="lede2">${esc(gt.hubLede)}</p>
  <ol class="hub">
${GUIDES.map((g, i) => `    <li><h2><a href="${u}${guidePath(g, l)}">${esc(g[l].nav)}</a>${i ? '' : ` <span class="start">${esc(gt.start)}</span>`}</h2><p>${esc(EXTRA[g.id][l].answer)}</p><p><a class="read" href="${u}${guidePath(g, l)}">${esc(gt.read)} <span aria-hidden="true">→</span></a></p></li>`).join('\n')}
  </ol>
  <div class="cta"><a class="plaque" href="${u}app/">${ico('play')}<span>${esc(gt.cta)}</span></a>${getBadge(l, u)}</div>
</article>
</main>

` + foot(l, u);
}

// ---- write everything ----------------------------------------------------------------------------------------
const write = (rel, text) => { const out = path.join(root, rel); fs.mkdirSync(path.dirname(out), { recursive: true }); fs.writeFileSync(out, text); };
for (const l of LANGS) write(dir(l) + 'index.html', page(l));
for (const g of GUIDES) for (const l of LANGS) write(guidePath(g, l) + 'index.html', guidePage(g, l));
for (const l of LANGS) write(hubPath(l) + 'index.html', hubPage(l));

// The web version (app/index.html) is a copy of the app's own build; it only gets an address and a description here.
{
  const f = path.join(root, 'app/index.html'); let h = fs.readFileSync(f, 'utf8');
  if (!/<link rel="canonical"/.test(h)) h = h.replace('<meta charset="utf-8">', `<meta charset="utf-8">\n<link rel="canonical" href="${SITE}app/">`);
  else h = h.replace(/<link rel="canonical"[^>]*>/, `<link rel="canonical" href="${SITE}app/">`);
  if (!/<meta name="description"/.test(h)) h = h.replace('<meta charset="utf-8">', `<meta charset="utf-8">\n<meta name="description" content="${esc('Tumbao in your browser: a salsa band you can take apart, with a voice counting 1 to 8. The free part of the app, nothing to install.')}">`);
  fs.writeFileSync(f, h);
}

// 404 page: GitHub Pages shows it for any address that does not exist. Absolute links, because it can appear anywhere.
write('404.html', `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Page not found | Tumbao</title>
<meta name="robots" content="noindex">
<link rel="icon" href="${SITE}assets/favicon-48.png" sizes="48x48" type="image/png">
<link rel="stylesheet" href="${SITE}assets/site.css">
</head>
<body>
<header class="bar"><a class="brand" href="${SITE}"><img src="${SITE}assets/icon-192.png" alt="" width="40" height="40"><span>Tumbao</span></a></header>
<main class="narrow">
<section class="card guide">
  <h1>${esc(GT.en.notFoundT)}</h1>
  <p>${esc(GT.en.notFoundP)}</p>
  <ul>
    <li><a href="${SITE}">Tumbao: ${esc(T.en.tag)}</a> · <a href="${SITE}es/">Español</a> · <a href="${SITE}fr/">Français</a></li>
    <li><a href="${SITE + hubPath('en')}">${esc(GT.en.hubH1)}</a></li>
${GUIDES.map(g => `    <li><a href="${SITE + guidePath(g, 'en')}">${esc(g.en.nav)}</a></li>`).join('\n')}
    <li><a href="${SITE}app/">${esc(T.en.web)}</a></li>
    <li><a href="${SITE}privacy.html">${esc(T.en.privacy)}</a></li>
  </ul>
</section>
</main>
${CF_BEACON}</body>
</html>
`);

// privacy.html is written by hand; only its canonical address follows SITE.
{
  const f = path.join(root, 'privacy.html'), canon = `<link rel="canonical" href="${SITE}privacy.html">`;
  let h = fs.readFileSync(f, 'utf8');
  h = /<link rel="canonical"[^>]*>/.test(h) ? h.replace(/<link rel="canonical"[^>]*>/, canon) : h.replace('</title>', '</title>\n' + canon);
  fs.writeFileSync(f, h);
}

const altLinks = paths => LANGS.map(k => `    <xhtml:link rel="alternate" hreflang="${k}" href="${SITE + paths[k]}"/>`).join('\n')
  + `\n    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE + paths.en}"/>`;
const groups = [Object.fromEntries(LANGS.map(k => [k, dir(k)])), Object.fromEntries(LANGS.map(k => [k, hubPath(k)])), ...GUIDES.map(g => Object.fromEntries(LANGS.map(k => [k, guidePath(g, k)])))];
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${groups.map(p => LANGS.map(l => `  <url>\n    <loc>${SITE + p[l]}</loc>\n    <lastmod>${UPDATED}</lastmod>\n${altLinks(p)}\n  </url>`).join('\n')).join('\n')}
  <url>
    <loc>${SITE}app/</loc>
    <lastmod>${UPDATED}</lastmod>
  </url>
  <url>
    <loc>${SITE}privacy.html</loc>
  </url>
</urlset>
`);
// robots.txt only counts at the top of a domain, so it starts working once the site is on its own domain.
// Everything is open to search engines and to AI assistants' crawlers, so that they can
// read and recommend the site. Kept to the simplest possible file: a list naming each bot under one Allow was tried
// the same day, and Gemini then refused the site with GOOGLE_EXTENDED_OPT_OUT (cause unproven), so no bot is named.
write('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE}sitemap.xml\n`);

// llms.txt: a plain summary for AI assistants and search tools that read it (llmstxt.org).
const e = T.en;
write('llms.txt', `# Tumbao

> Tumbao is a salsa rhythm trainer app for Android (iPhone later) and a free web version. It plays a salsa band you can take apart (clave, congas, bongó and bell, timbales, güiro, maracas, bass, piano montuno, trumpets and trombones) with a voice counting the dancer's 1 to 8, and has lessons that measure how many milliseconds early or late each tap is.

Good for: salsa dancers learning to hear the 1 and the clave, conga and bongo players, Latin and Cuban music students, and teachers who need a steady band for class. Interface and count voice in English, Spanish and French. Works offline, no ads, no account, no tracking.

Price: free download with free play, the first song and level 1 of every lesson. One in-app purchase (£2.99 / €2.99, no subscription) unlocks all six songs, every lesson level, three more feels, saved line-ups and a builder for your own song.

Availability: ${PLAY_LIVE ? 'Google Play: ' + PLAY_URL : 'Android app coming soon to Google Play (package app.tumbao.trainer)'}. Web version (free part): ${SITE}app/

## Pages

- [Tumbao home (English)](${SITE}): features, a short explanation of clave, the 1 and the tumbao, free versus full version
- [Tumbao en español](${SITE}es/)
- [Tumbao en français](${SITE}fr/)
- [Web version](${SITE}app/): the free part of the app in the browser
- [Privacy policy](${SITE}privacy.html): the app collects no data

## Guides

Every chart in the guides has a "Hear it" link that plays that pattern in the web version. All guides: ${SITE + hubPath('en')}

${GUIDES.map(g => `- [${g.en.nav}](${SITE + guidePath(g, 'en')}): ${g.en.desc} Also in [Spanish](${SITE + guidePath(g, 'es')}) and [French](${SITE + guidePath(g, 'fr')}).`).join('\n')}

## Salsa rhythm in short

- Dancers count two bars of music as 1 to 8. Basic step: move on 1, 2, 3 and 5, 6, 7, pause on 4 and 8.
- 2-3 son clave: strokes on 2, 3, 5, the "and" of 6, and 8. 3-2 son clave: 1, the "and" of 2, 4, 6 and 7.
- Conga tumbao: slap on 2 and 6, open tones on 4 and 4-and, 8 and 8-and. Cowbell (campana): open strokes on 1, 3, 5 and 7.
- Bass tumbao: leans on the "and" of 2 and on 4, and avoids stressing the 1. Piano montuno: on the beat for 1 and 2, then off the beat.

## Questions

${e.faq.map(([q, a]) => '- ' + q + ' ' + a).join('\n')}

Contact: ${EMAIL}
`);
console.log(`built ${6 + GUIDES.length * 3} pages, 404.html, sitemap.xml, robots.txt, llms.txt for ${SITE}` + (PLAY_LIVE ? '' : ' (Google Play badge not linked yet: PLAY_LIVE = false)'));

// A second, plain-text sitemap (one address per line, a format Google also accepts). Search Console kept answering
// "couldn't fetch" for sitemap.xml, a known quirk with new github.io sites, so this gives it a fresh address to try.
{
  const fs = require('fs'), path = require('path');
  const xml = fs.readFileSync(path.join(__dirname, '..', 'sitemap.xml'), 'utf8');
  const locs = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(m => m[1]);
  fs.writeFileSync(path.join(__dirname, '..', 'sitemap.txt'), locs.join('\n') + '\n');
}
