// Randează cadrele (PNG 1920x1080) și le montează într-un video fără sonor.
// Rulare: node build_previzualizare.js   (necesită playwright + ffmpeg)
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path'), { execSync } = require('child_process');
const OUT = path.join(__dirname, 'previzualizare');
const logo = 'logo-seniori-conectati.png', qr = 'qr-senioriconectati-brand.png';

// ---- componente UI ----
const mark = (inner) => `<span class="mark">${inner}</span>`;
const phone = (screen, scale = 1) => `<div class="pw" style="width:${380*scale}px;height:${780*scale}px"><div class="phone" style="transform:scale(${scale})"><div class="notch"></div>
  <div class="status"><b>10:24</b><span>▂▄▆ 5G &nbsp;▮ 82%</span></div><div class="screen">${screen}</div></div></div>`;
const mini = (app, color, inner) => `<div class="mini"><div class="mh" style="background:${color}">${app}</div><div class="mb">${inner}</div></div>`;
const wa = (name, bubbles) => `<div class="wa-h"><span>←</span><i class="av"></i><b>${name}</b></div>
  <div class="wa-b">${bubbles}</div>`;
const bubble = (t, side = 'in', time = '10:21') => `<div class="bub ${side}">${t}<small>${time}</small></div>`;
const A = {
  link: 'www.senioriconectati.ro',
};
const notif = (app, color, who, txt) => `<div class="notif"><i style="background:${color}">${app}</i><div><b>${who}</b><br>${txt}</div></div>`;

const frames = [
 { // 1 titlu
  tag: 'Cadru 1 · Titlu', title: true,
  text: 'Ce este un link și cum îl folosim în siguranță' },
 { tag: 'Cadru 2 · De ce contează',
  text: 'Primiți zilnic mesaje care conțin linkuri: de la nepoți, de la bancă, de la curier, de la farmacie. Un link vă poate duce într-o clipă la un film, la o programare sau la o poză cu familia. Dar același gest, făcut din neatenție, vă poate duce și pe o pagină falsă. De aceea merită să știm exact ce este un link.',
  visual: phone(`<div class="home"><div class="clock">10:24</div><div class="date">Duminică, 29 noiembrie</div>
    ${notif('W','#25D366','Andreea (nepoata)','Bunico, uite programul spectacolului: '+mark('<u class="lk">'+A.link+'</u>'))}
    ${notif('SMS','#6b7280','Curier','Coletul dvs. ajunge azi. Detalii: '+'<u class="lk">curier-exemplu.ro</u>')}
    ${notif('M','#ea4335','Farmacia din cartier','Rețeta este gata. Vedeți orarul: <u class="lk">farmacie-exemplu.ro</u>')}</div>`) },
 { tag: 'Cadru 3 · Ce este un link',
  text: 'Un link este o adresă de internet. Așa cum casa dumneavoastră are o adresă, cu stradă și număr, și o pagină de internet are adresa ei. Linkul este scurtătura care vă duce direct acolo, fără să căutați. Îl mai numim și legătură sau adresă web.',
  visual: `<div class="duo"><div class="card"><div class="ico">🏠</div><div class="sign">Str. Florilor, nr. 12</div><p>Adresa casei</p></div>
    <div class="eq">=</div>
    ${phone(`<div class="br-bar">${mark('<span class="url">🔒 '+A.link+'</span>')}</div>
      <div class="site"><img src="${logo}"><h3>Seniori Conectați</h3><p>Învățăm împreună, pas cu pas.</p></div>`, 0.9)}</div>` },
 { tag: 'Cadru 4 · Cum arată un link',
  text: 'Cel mai des, un link arată cam așa: www.senioriconectati.ro. De obicei este colorat în albastru și subliniat. Îl puteți găsi într-un mesaj de WhatsApp, într-un e-mail, pe Facebook sau într-un SMS.',
  visual: `<div class="grid4">
    ${mini('WhatsApp','#075E54',bubble('Uite programul: '+mark('<u class="lk">'+A.link+'</u>')))}
    ${mini('E-mail','#ea4335','<p>De la: Biblioteca<br>Invitație la atelier. Detalii aici:<br>'+mark('<u class="lk">'+A.link+'</u>')+'</p>')}
    ${mini('Facebook','#1877f2','<p><b>Seniori Conectați</b><br>Lecție nouă este online:<br>'+mark('<u class="lk">'+A.link+'</u>')+'</p>')}
    ${mini('SMS','#4b5563','<div class="bub in">Programarea dvs. este confirmată. Detalii: '+mark('<u class="lk">'+A.link+'</u>')+'</div>')}</div>` }, { tag: 'Cadru 5 · Cum se deschide un link',
  text: 'Pentru a deschide un link, apăsați o singură dată cu degetul pe el. Nu este nevoie să apăsați de două ori. Telefonul vă duce direct pe pagină. Pentru a vă întoarce, apăsați săgeata înapoi, din colțul ecranului.',
  visual: `<div class="duo">
    ${phone(wa('Andreea', bubble('Uite programul spectacolului:')+bubble(mark('<u class="lk">'+A.link+'</u>')+'<span class="finger">👆</span>')), .92)}
    <div class="eq">➜</div>
    ${phone(`<div class="br-bar"><span class="back">${mark('←')}</span><span class="url">🔒 ${A.link}</span></div>
      <div class="site"><img src="${logo}"><h3>Seniori Conectați</h3><p>Pagina s-a deschis.</p></div>`, .92)}</div>`,
  labels: ['1. O singură atingere','2. Săgeata înapoi'] },
 { tag: 'Cadru 6 · Un exemplu concret',
  text: 'Un exemplu concret. Nepoata dumneavoastră vă scrie pe WhatsApp: „Bunico, uite programul spectacolului”, iar dedesubt apare un link albastru. Apăsați o dată pe el. Se deschide pagina cu programul. Citiți, apoi apăsați săgeata înapoi și sunteți din nou în conversație. Este simplu și sigur, pentru că știți cine v-a trimis mesajul.',
  visual: `<div class="duo">
    ${phone(wa('Andreea (nepoata)', bubble('Bunico, uite programul spectacolului 🎭','in','10:21')+bubble(mark('<u class="lk">www.spectacol-exemplu.ro</u>')+'<span class="finger">👆</span>','in','10:21')+bubble('Mulțumesc, dragă! ❤️','out','10:22')), .92)}
    <div class="eq">➜</div>
    ${phone(`<div class="br-bar"><span class="back">${mark('←')}</span><span class="url">🔒 www.spectacol-exemplu.ro</span></div>
      <div class="site prog"><h3>Spectacol de primăvară</h3><p><b>Sâmbătă, ora 18:00</b><br>Casa de Cultură</p><p>Intrare liberă</p></div>`, .92)}</div>` },
 { tag: 'Cadru 7 · Atenție la linkurile periculoase',
  text: 'Atenție, însă. Nu apăsați niciodată un link primit de la cineva necunoscut sau care vă cere urgent parola, datele cardului ori codul primit prin SMS. Banca nu vă cere așa ceva printr-un link. Dacă nu sunteți sigur, nu apăsați. Întrebați mai întâi o persoană de încredere sau sunați la numărul oficial al instituției.',
  danger: true,
  visual: `<div class="duo">${phone(`<div class="sms"><div class="from">Număr necunoscut</div><div class="bub in">URGENT! Contul dvs. va fi blocat azi. Confirmați datele cardului: ${mark('<u class="lk">confirmare-urgenta.example</u>')}</div></div><div class="bigx">✕</div>`, .85)}
   <div class="rule">❌ Cine mi l-a trimis?<br>❌ Mă grăbește?<br>❌ Îmi cere parola sau codul?<br><b>Nu sunt sigur → NU apăs.</b></div></div>` },
 { tag: 'Cadru 8 · Recapitulare și exercițiu',
  text: 'Să recapitulăm. Linkul este adresa unei pagini de internet. Se deschide cu o singură atingere. Ne întoarcem cu săgeata înapoi. Și apăsăm doar pe linkurile primite de la persoane cunoscute. Exercițiu: rugați un membru al familiei să vă trimită pe WhatsApp linkul senioriconectati.ro. Deschideți-l, citiți câteva rânduri și întoarceți-vă înapoi în conversație.',
  visual: `<div class="check"><p>✔ Linkul este o adresă de internet</p><p>✔ Se deschide cu o singură atingere</p><p>✔ Mă întorc cu săgeata înapoi</p><p>✔ Apăs doar linkuri de la cunoscuți</p>
    <div class="qrbox"><img src="${qr}"><span>senioriconectati.ro</span></div></div>` },
];

const css = `*{box-sizing:border-box;margin:0}body{width:1920px;height:1080px;background:#f6f8fc;font-family:'Noto Sans','Segoe UI','DejaVu Sans',sans-serif;color:#10264a;display:flex;overflow:hidden}
.left{width:1000px;padding:70px 60px 70px 90px;display:flex;flex-direction:column;justify-content:center}
.tag{font-size:26px;font-weight:700;color:#f28c28;letter-spacing:1px;text-transform:uppercase;margin-bottom:28px}
.text{font-size:42px;line-height:1.5;text-align:left}
.right{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:20px;background:#e8eef9}
.brand{position:absolute;left:90px;bottom:36px;display:flex;align-items:center;gap:14px;font-size:22px;color:#10264a99}.brand img{height:44px}
.dots{position:absolute;right:60px;bottom:40px;display:flex;gap:10px}.dots i{width:14px;height:14px;border-radius:50%;background:#10264a33}.dots i.on{background:#f28c28}
.pw{flex:none;position:relative}.pw .phone{position:absolute;top:0;left:0;transform-origin:top left}.phone{width:380px;height:780px;border:10px solid #111;border-radius:48px;background:#fff;position:relative;overflow:hidden;box-shadow:0 20px 50px #0003;flex:none}
.notch{position:absolute;top:0;left:50%;width:130px;height:26px;margin-left:-65px;background:#111;border-radius:0 0 16px 16px;z-index:5}
.status{height:34px;display:flex;justify-content:space-between;padding:8px 22px 0;font-size:14px;background:inherit;position:relative;z-index:4}
.screen{height:calc(100% - 34px);overflow:hidden}
.mark{position:relative;display:inline-block;margin:10px 4px}.mark::after{content:"";position:absolute;inset:-9px -12px;border:6px solid #e11d2e;border-radius:22px;pointer-events:none}
.lk{white-space:nowrap;color:#1a6fe0;text-decoration:underline;font-weight:600;word-break:break-all}
.wa-h{background:#075E54;color:#fff;padding:12px 14px;display:flex;align-items:center;gap:10px;font-size:19px}.av{width:34px;height:34px;border-radius:50%;background:#cbd5e1;display:block}
.wa-b{background:#ECE5DD;height:100%;padding:16px 12px;display:flex;flex-direction:column;gap:12px}
.bub{max-width:88%;padding:11px 14px;border-radius:14px;font-size:19px;line-height:1.35;position:relative}.bub small{display:block;text-align:right;font-size:12px;opacity:.5;margin-top:3px}
.bub.in{background:#fff;align-self:flex-start}.bub.out{background:#DCF8C6;align-self:flex-end}
.finger{position:absolute;right:-6px;bottom:-36px;font-size:46px;z-index:6}
.home{background:linear-gradient(#274f9c,#6d9bdc);height:100%;padding:60px 14px;display:flex;flex-direction:column;gap:14px}.clock{color:#fff;font-size:64px;text-align:center;font-weight:300}.date{color:#fff;text-align:center;font-size:18px;margin-bottom:20px}
.notif{background:#fffffff0;border-radius:18px;padding:12px;display:flex;gap:10px;font-size:17px;line-height:1.35}.notif i{flex:none;width:38px;height:38px;border-radius:10px;color:#fff;font-style:normal;font-weight:700;font-size:13px;display:flex;align-items:center;justify-content:center}
.br-bar{background:#f1f3f4;padding:12px 10px;display:flex;align-items:center;gap:10px;font-size:15px}.back{font-size:26px;font-weight:700;padding:0 8px}.url{background:#fff;border-radius:20px;padding:7px 12px;display:inline-block}
.site{padding:36px 22px;text-align:center}.site img{width:150px}.site h3{font-size:26px;margin:14px 0 6px}.site p{font-size:18px;color:#444;margin:8px 0}.site.prog{text-align:left}
.duo{display:flex;align-items:center;gap:20px}.eq{font-size:56px;font-weight:700;color:#f28c28}
.card{background:#fff;border-radius:22px;padding:30px 24px;text-align:center;box-shadow:0 10px 30px #0002;width:280px}.ico{font-size:90px}.sign{background:#1d4ed8;color:#fff;border-radius:8px;padding:10px;font-size:22px;font-weight:700;margin:10px 0}.card p{font-size:20px}
.grid4{display:grid;grid-template-columns:repeat(2,420px);gap:40px 30px}.mini{background:#fff;border-radius:20px;overflow:hidden;box-shadow:0 10px 30px #0002;height:270px}.mh{color:#fff;font-weight:700;font-size:22px;padding:12px 18px}.mb{padding:22px 20px;font-size:21px;line-height:1.5;background:#f3f4f6;height:100%}.mini .bub{font-size:21px;max-width:100%}
.mail,.fb,.sms{padding:22px 18px;font-size:19px;line-height:1.4}.sms{background:#f3f4f6;height:100%}
.labels{display:flex;gap:80px;font-size:26px;font-weight:700;color:#10264a}
.rule{font-size:30px;line-height:1.9;background:#fff;border-radius:20px;padding:30px;box-shadow:0 10px 30px #0002;width:420px}.rule b{color:#e11d2e;display:block;margin-top:10px}
.bigx{position:absolute;top:240px;left:60px;font-size:230px;color:#e11d2e;opacity:.85;font-weight:900;z-index:7}.from{font-size:15px;color:#555;text-align:center;margin-bottom:8px}
.check{font-size:34px;line-height:1.5;background:#fff;border-radius:26px;padding:40px;box-shadow:0 10px 30px #0002;width:700px}.check p{margin:10px 0;color:#15803d;font-weight:600}
.qrbox{margin-top:24px;display:flex;align-items:center;gap:20px;font-size:24px;color:#10264a}.qrbox img{width:170px}
.title{display:flex;width:1920px;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:30px;background:#fff}
.title img{width:260px}.title h1{font-size:76px;max-width:1400px;line-height:1.2}.title p{font-size:34px;color:#f28c28;font-style:italic}
.danger .right{background:#fde8e8}`;

(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  const files = [];
  for (let i = 0; i < frames.length; i++) {
    const f = frames[i];
    const dots = frames.map((_, k) => `<i class="${k === i ? 'on' : ''}"></i>`).join('');
    const body = f.title
      ? `<div class="title"><img src="${logo}"><h1>${f.text}</h1><p>Învățăm împreună, pas cu pas.</p></div>`
      : `<div class="left"><div class="tag">${f.tag}</div><div class="text">${f.text}</div></div>
         <div class="right">${f.visual}${f.labels ? `<div class="labels">${f.labels.map(l=>`<span>${l}</span>`).join('')}</div>` : ''}</div>
         <div class="brand"><img src="${logo}">Seniori Conectați</div><div class="dots">${dots}</div>`;
    fs.writeFileSync(path.join(OUT, `cadru${i+1}.html`), `<!doctype html><meta charset="utf-8"><style>${css}</style><body class="${f.danger?'danger':''}">${body}</body>`);
    await p.goto('file://' + path.join(OUT, `cadru${i+1}.html`));
    const png = path.join(OUT, 'cadre', `cadru${i+1}.png`);
    await p.screenshot({ path: png }); files.push({ png, sec: Math.max(4, Math.ceil(f.text.length / 15)) });
    fs.unlinkSync(path.join(OUT, `cadru${i+1}.html`));
  }
  await b.close();
  // montaj: durată proporțională cu numărul de caractere (~15 caractere/secundă), fără sonor
  const list = files.map(x => `file '${x.png}'\nduration ${x.sec}`).join('\n') + `\nfile '${files.at(-1).png}'\n`;
  fs.writeFileSync(path.join(OUT, 'lista.txt'), list);
  execSync(`ffmpeg -y -f concat -safe 0 -i ${path.join(OUT,'lista.txt')} -vf "fps=25,format=yuv420p" -c:v libx264 -an ${path.join(OUT,'Previzualizare_fara_sonor.mp4')}`, { stdio: 'ignore' });
  fs.unlinkSync(path.join(OUT, 'lista.txt'));
  console.log(files.map(x => x.sec).join(' '), 'sec');
})();
