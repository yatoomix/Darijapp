/* Garde-fou : chaque contrôle interactif du HTML doit être branché dans
   app.js. La recherche a cessé de fonctionner parce que son écouteur
   avait été supprimé lors d'une refonte, sans que rien ne le signale. */
import fs from 'fs';
const html = fs.readFileSync(new URL('../public/index.html', import.meta.url), 'utf8');
const js   = fs.readFileSync(new URL('../public/app.js', import.meta.url), 'utf8');

/* éléments qui n'ont de sens que branchés */
const interactifs = [...html.matchAll(/<(input|select|textarea|button)\b[^>]*id="([^"]+)"[^>]*>/g)]
  .map(m => ({ tag: m[1], id: m[2], balise: m[0] }))
  // les boutons pilotés par data-go ou data-* sont branchés en masse
  .filter(e => !/data-(go|l|t|sc|auth|theme-set|goal|script|k|del|close)=/.test(e.balise));

/* Un identifiant peut être utilisé directement, ou passé en chaîne à un
   utilitaire — setEye('seseye', …), boutonsNiveau('dcflvl', …). Les deux
   comptent comme branché ; ne pas apparaître du tout ne compte pas. */
const branché = id => new RegExp(`['"\`]${id}['"\`]`).test(js);

let pass = 0, fail = 0;
const orphelins = interactifs.filter(e => !branché(e.id));
for (const e of orphelins) { console.log(`✗ <${e.tag} id="${e.id}"> n'est branché nulle part`); fail++; }
if (!orphelins.length) { console.log(`✓ les ${interactifs.length} contrôles interactifs sont branchés`); pass++; }

/* les champs de recherche et de filtre doivent réagir à la frappe */
const reactifs = [
  ['lq',    'input'],
  ['lcat',  'change'],
  ['lstat', 'change'],
  ['llvl',  'change'],
  ['vcat',  'change'],
  ['scat',  'change']
];
for (const [id, ev] of reactifs) {
  const ok = new RegExp(`${id}\\.addEventListener\\('${ev}'`).test(js)
          || new RegExp(`\\[[^\\]]*\\b${id}\\b[^\\]]*\\]\\.forEach`).test(js)
          || new RegExp(`\\$\\('${id}'\\)\\.addEventListener\\('${ev}'`).test(js);
  console.log(`${ok ? '✓' : '✗'} ${id} réagit à « ${ev} »`);
  ok ? pass++ : fail++;
}

/* Toute valeur affectée à un <select> depuis le code doit exister comme
   option : sinon l'affectation échoue en silence et le filtre casse. */
const optionsDe = id => {
  const bloc = html.slice(html.indexOf(`<select id="${id}"`));
  return [...bloc.slice(0, bloc.indexOf('</select>')).matchAll(/value="([^"]*)"|<option>([^<]*)</g)]
    .map(m => (m[1] ?? m[2]).trim());
};
for (const m of js.matchAll(/\$?\(?'?(\w+)'?\)?\.value\s*=\s*'([^']+)'/g)) {
  const [, id, val] = m;
  if (!new RegExp(`<select id="${id}"`).test(html)) continue;
  const opts = optionsDe(id);
  if (!opts.length) continue;          // menu rempli dynamiquement par le code
  const ok = opts.includes(val);
  console.log(`${ok ? '✓' : '✗'} ${id}.value = '${val}' existe dans le menu`);
  ok ? pass++ : fail++;
}

/* CRITIQUE — un $('x').addEventListener au premier niveau du module sur un
   élément absent du DOM lève une TypeError, interrompt tout le script, et
   aucune vue n'est affichée : écran noir au démarrage. */
const niveau0 = js.split('\n')
  .filter(l => /^\$\('[a-zA-Z0-9_-]+'\)\s*[?]?\.\s*addEventListener/.test(l))
  .map(l => l.match(/\$\('([a-zA-Z0-9_-]+)'\)/)[1]);
const idsDom = new Set([...html.matchAll(/id="([^"]+)"/g)].map(m => m[1]));
const fantomes = [...new Set(niveau0)].filter(id => !idsDom.has(id));
for (const id of fantomes) { console.log(`✗ ÉCRAN NOIR : $('${id}').addEventListener au chargement, mais #${id} n'existe pas`); fail++; }
if (!fantomes.length) { console.log(`✓ les ${niveau0.length} écouteurs de premier niveau visent un élément existant`); pass++; }

/* Les vues doivent toutes avoir un titre, sinon l'en-tête reste vide. */
const vues = [...html.matchAll(/id="v-([a-z]+)"/g)].map(m => m[1]);
const T = JSON.parse(html.match(/window\.TITLES\s*=\s*(\{.*?\});/)[1]);
const sansTitre = vues.filter(v => v !== 'home' && !T[v]);
console.log(`${sansTitre.length ? '✗' : '✓'} les ${vues.length} vues ont un titre${sansTitre.length ? ' — sauf ' + sansTitre : ''}`);
sansTitre.length ? fail++ : pass++;

/* Le site doit pouvoir vivre dans un sous-répertoire (GitHub Pages sert
   un dépôt de projet sous /nom-du-depot/). Un seul chemin absolu casse
   tout le chargement. */
const sw   = fs.readFileSync(new URL('../public/sw.js', import.meta.url), 'utf8');
const mani = JSON.parse(fs.readFileSync(new URL('../public/manifest.webmanifest', import.meta.url), 'utf8'));
const absolus = [
  ...[...html.matchAll(/(?:href|src)="(\/[^"/][^"]*)"/g)].map(m => `index.html → ${m[1]}`),
  ...[...sw.matchAll(/'(\/[^']+)'/g)].map(m => `sw.js → ${m[1]}`),
  ...[...js.matchAll(/register\('(\/[^']+)'\)/g)].map(m => `app.js → ${m[1]}`),
  ...(mani.start_url.startsWith('/') ? [`manifest → start_url ${mani.start_url}`] : []),
  ...(mani.scope.startsWith('/') ? [`manifest → scope ${mani.scope}`] : []),
  ...mani.icons.filter(i => i.src.startsWith('/')).map(i => `manifest → ${i.src}`)
];
for (const a of absolus) { console.log(`✗ chemin absolu : ${a}`); fail++; }
if (!absolus.length) { console.log('✓ tous les chemins sont relatifs (déployable en sous-répertoire)'); pass++; }

/* CRITIQUE — aucune dépendance distante au chargement.
   Un `import` depuis un CDN en tête de module fait échouer tout le script
   si le CDN est lent, bloqué ou hors ligne : écran noir, et impossible de
   démarrer sans réseau alors que l'app se veut utilisable hors ligne. */
const distantes = [
  ...[...js.matchAll(/^\s*import[^;]*from\s*['"](https?:\/\/[^'"]+)['"]/gm)].map(m => `app.js → ${m[1]}`),
  ...[...html.matchAll(/<script[^>]+src="(https?:\/\/[^"]+)"/g)].map(m => `index.html → ${m[1]}`),
  ...[...html.matchAll(/<link[^>]+href="(https?:\/\/[^"]+)"/g)].map(m => `index.html → ${m[1]}`)
];
for (const d of distantes) { console.log(`✗ dépendance distante au chargement : ${d}`); fail++; }
if (!distantes.length) { console.log('✓ aucune dépendance distante : l\'app démarre hors ligne'); pass++; }

/* Tout ce que le service worker met en cache doit exister sur le disque. */
const shell = [...sw.matchAll(/'\.\/([^']*)'/g)].map(m => m[1]).filter(Boolean);
const absents = shell.filter(f => !fs.existsSync(new URL('../public/' + f, import.meta.url)));
for (const f of absents) { console.log(`✗ le service worker met en cache un fichier absent : ${f}`); fail++; }
if (!absents.length) { console.log(`✓ les ${shell.length} fichiers de la coquille existent`); pass++; }

console.log(`\n${pass} réussis, ${fail} échoués`);
process.exit(fail ? 1 : 0);
