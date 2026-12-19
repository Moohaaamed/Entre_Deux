const parts = [
  ['demographie', 'Démographie', '../demographie/'],
  ['urbanisation', 'Urbanisation', '../urbanisation/'],
  ['menages', 'Ménages & âges', '../menages/'],
  ['education', 'Éducation', '../education/'],
  ['sante', 'Santé & AMO', '../sante/'],
  ['travail', 'Marché du travail', '../travail/'],
  ['conditions', 'Conditions de vie', '../conditions/']
];
const pages = {
  demographie: {title:'Démographie', period:'2014–2024', question:'Comment la population des neuf préfectures et provinces a-t-elle évolué ?', source:'content.html'},
  urbanisation: {title:'Urbanisation', period:'Question de recherche', question:'Comment le taux d’urbanisation régional se compare-t-il à la moyenne nationale, et où se concentre la population rurale ?', pending:true},
  menages: {title:'Ménages & structure par âge', period:'2014–2026', question:'Comment la pyramide des âges et la taille des ménages transforment-elles la région ?', source:'content.html'},
  education: {title:'Éducation', period:'2023–2025', question:'Quels écarts de scolarisation et d’analphabétisme apparaissent selon le milieu, le sexe et le niveau ?', source:'content.html'},
  sante: {title:'Santé & AMO', period:'2014–2024', question:'L’offre de soins et la couverture médicale suivent-elles la croissance démographique ?', source:'content.html'},
  travail: {title:'Marché du travail', period:'2019–2025', question:'Comment l’activité et le chômage varient-ils selon le sexe, l’âge et le milieu de résidence ?', source:'content.html'},
  conditions: {title:'Conditions de vie', period:'2014–2024', question:'La baisse de la pauvreté et l’accès aux services de base réduisent-ils les inégalités territoriales ?', source:'content.html'}
};
const key = document.body.dataset.section;
const page = pages[key];
const root = document.querySelector('#app');
if (page && root) {
  document.title = `ENTRE-DEUX — ${page.title} · Casablanca-Settat`;
  const sectionNav = parts.map(([id,label,path], index) => `<a href="${path}"${id===key?' aria-current="page"':''}><span>${String(index+1).padStart(2,'0')}</span> ${label}</a>`).join('');
  root.innerHTML = `
    <a class="skip-link" href="#section-content">Aller au contenu</a>
    <header class="site-header">
      <a class="brand" href="../../index.html"><span class="brand-mark" aria-hidden="true">E</span><span>ENTRE-DEUX<small>Atlas territorial · Casablanca-Settat</small></span></a>
      <button class="menu-toggle" aria-expanded="false" aria-controls="section-nav">Menu</button>
      <nav id="section-nav" class="main-nav" aria-label="Navigation des parties">${sectionNav}<a href="../../methodologie.html">Sources &amp; méthode</a><a href="../../transversal.html">Vue transversale</a></nav>
    </header>
    <main id="section-content" class="page-main">
      <section class="interior-hero"><p class="eyebrow">${page.period} · Casablanca-Settat</p><h1>${page.title}</h1><p>${page.question}</p></section>
      ${page.pending ? `<div class="prose-wrap"><section class="pending-panel" aria-labelledby="pending-title"><span class="pending-status">En cours de finalisation</span><h2 id="pending-title">Les données d’urbanisation ne sont pas encore intégrées.</h2><p>Cette partie répondra à la question du taux régional par rapport à la moyenne nationale et à la localisation de la population rurale. Les graphiques, chiffres et sources seront ajoutés lorsque la section sera finalisée.</p><div class="empty-slot" role="note"><strong>Emplacement des données</strong><p>Graphiques, tableau de données, précautions de lecture et sources originales à ajouter.</p></div></section><p><a href="../../methodologie.html#urbanisation">Voir la note d’intégration dans le README et la méthodologie</a></p></div>` : `<div class="section-toolbar"><a href="../../index.html#dimensions">← Les sept parties</a><span>La page source conserve ses graphiques, commandes, avertissements et liens d’origine.</span></div><iframe class="source-frame" src="${page.source}" title="${page.title} — graphiques et données de la page source" loading="eager"></iframe>`}
    </main>
    <footer class="site-footer"><a class="brand brand-footer" href="../../index.html"><span class="brand-mark" aria-hidden="true">E</span><span>ENTRE-DEUX<small>Atlas territorial de Casablanca-Settat</small></span></a><p>Les observations, estimations et projections restent distinguées comme dans leur page d’origine.</p><a href="../../methodologie.html">Méthodologie &amp; sources</a></footer>`;
  const frame = root.querySelector('iframe');
  const menuButton = root.querySelector('.menu-toggle');
  const nav = root.querySelector('#section-nav');
  if (menuButton && nav) menuButton.addEventListener('click', () => {
    const open = menuButton.getAttribute('aria-expanded') === 'true';
    menuButton.setAttribute('aria-expanded', String(!open));
    nav.classList.toggle('is-open', !open);
  });
  if (frame) frame.addEventListener('load', () => {
    try {
      const doc = frame.contentDocument;
      const resize = () => { frame.style.height = `${Math.max(720, doc.documentElement.scrollHeight, doc.body.scrollHeight)}px`; };
      resize();
      new ResizeObserver(resize).observe(doc.documentElement);
      setTimeout(resize, 700);
    } catch { frame.style.height = '82vh'; }
  });
}
