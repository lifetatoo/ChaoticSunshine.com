// Shared, server-rendered recovery and wayfinding. Re-run on every production/staging build.
const fs=require('fs'),path=require('path');
module.exports=function(out,review){
 const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
 const read=f=>fs.readFileSync(path.join(out,f),'utf8');
 const pages=fs.readdirSync(out).filter(f=>f.endsWith('.html')&&f!=='phone.html');
 const meta={};for(const f of pages){const s=read(f);meta[f]={title:s.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1].replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim()||f};}
 const guides=require('../source/content-library/products.json').map(x=>x.slug+'.html');
 const products=require('./studio-products.json').map(product=>product.slug+'.html');
 const teachings=require('../source/teaching-illustrations.json').items.map(x=>'teaching-'+x.slug+'.html');
 const readings=Array.from({length:90},(_,i)=>'soul-snack-'+String(i+1).padStart(2,'0')+'.html');
 const shareCards=require('../source/assets/26-share-cards/manifest.json');
 const flow=['soul-snack-01.html','make.html','try.html','share.html'];
 const rooms=['index.html','soul-snacks.html','freebies.html','teaching-shelf.html','daily-cabinet.html','make.html','side-quests.html','subscribe.html','about.html'];
 const routes={};
 const posts=require('../source/devotions/devotions.json');
 const finder=`<section class="section reading-finder"><div class="wrap"><details><summary>Find a devotion by title, Bible passage, or topic ↓</summary><label for="reading-search">What are you looking for?</label><input type="search" id="reading-search" placeholder="Try Romans, prayer, belonging…" aria-describedby="reading-search-status"><p id="reading-search-status" role="status">90 readings to explore.</p><ol class="directory-readings">${posts.map(p=>`<li data-reading-search="${esc([p.title,p.reading,p.readerTopic,p.movementName,p.takeaway].join(' ').toLowerCase())}"><a href="/${p.slug}.html">${esc(p.title)}</a><small> · ${esc(p.reading)}</small></li>`).join('')}</ol><p id="reading-search-empty" hidden>No readings match yet. Try a Bible book, a different word, or clear your search.</p></details></div></section>`;
 for(const f of pages){let group=rooms,parent='index.html',label='Studio home';
  if(readings.includes(f)){group=readings;parent='soul-snacks.html';label='All 90 readings';}
  else if(guides.includes(f)){group=guides;parent='freebies.html';label='Back to the library';}
  else if(products.includes(f)){group=products;parent='products.html';label='Studio catalog';}
  else if(teachings.includes(f)){group=teachings;parent='teaching-shelf.html';label='Back to the teaching shelf';}
  else if(flow.includes(f)){group=flow;parent='soul-snacks.html';label='Read · Make · Try · Share';}
  const i=group.indexOf(f);routes[f]={parent,label,previous:i>0?group[i-1]:null,next:i>=0&&i<group.length-1?group[i+1]:null};
 }
 function nav(f){const d=routes[f],a=(url,text)=>`<a href="/${url}">${text}</a>`;return `<nav class="journey-navigation wrap" aria-label="Page and section navigation"><div class="journey-history"><a href="/${d.parent}" data-previous-visit>← Back to ${d.parent==='index.html'?'home':'section'}</a>${d.parent!=='index.html'?a(d.parent,esc(d.label)):''}${a('index.html','Studio home')}${a('site-map.html','All pages / menu')}</div>${d.previous||d.next?`<div class="journey-sequence">${d.previous?a(d.previous,'← Previous: '+esc(meta[d.previous].title)):''}${d.next?a(d.next,'Next: '+esc(meta[d.next].title)+' →'):a(d.parent,'Choose another from this section →')}</div>`:''}</nav>`;}
 const template=read('404.html');
 function recovery(file,title,code,copy){let s=template.replace(/<title>[\s\S]*?<\/title>/,`<title>${title} | Chaotic Sunshine</title>`).replace(/<main\b[^>]*>[\s\S]*?<\/main>/,`<main id="main" tabindex="-1"><section class="recovery-scene"><div class="wrap recovery-paper"><span class="eyebrow">CHAOTIC SUNSHINE · ${code}</span><span class="recovery-sun" aria-hidden="true">☀</span><h1>${title}</h1><p>${copy}</p><p class="hand">A little detour. Still plenty of sunshine.</p><div class="actions"><a class="button" href="/index.html">Please return to home →</a><a class="button secondary" href="/freebies.html">Open the little library</a></div><p><a href="/index.html" data-previous-visit>← Back to familiar ground</a> · <a href="/site-map.html">Find every studio room</a></p>${file==='offline.html'?'<button type="button" class="button secondary" data-retry-page>Try this page again ↻</button><p class="quiet">If your connection is completely offline, your browser may show its own connection screen. This page does not promise offline access.</p>':''}</div></section></main>`);
 s=s.replace(/<link rel="canonical"[^>]*>/g,'').replace(/<meta name="robots"[^>]*>/g,'').replace('</head>',`<meta name="robots" content="noindex,follow"><meta name="description" content="${esc(title)} Find your way back to Chaotic Sunshine devotions, creative practice, and the little free library."></head>`);
 fs.writeFileSync(path.join(out,file),s);routes[file]={parent:'index.html',label:'Back to the studio',previous:null,next:null};
 }
 recovery('404.html','Well, this page got lost.','404 · PAGE NOT FOUND','Possibly distracted by a very good book. This address does not lead to a page, but your chair is still waiting.');
 recovery('offline.html','The sunshine is taking a small breather.','CONNECTION HELP','A connection hiccup can interrupt a good moment. Check your internet connection, then try the page again. Your open-tab drafts may still be here; download them when you can.');
 recovery('something-went-wobbly.html','Something went a little wobbly.','A LITTLE HELP','The page could not finish what you asked. Try once more, or head back to a familiar room. If you were joining Sunshine Mail, check your inbox before submitting again.');
 const linkList=items=>items.map(([file,label])=>`<li><a href="/${file}">${esc(label)}</a></li>`).join('');
 const directoryGroup=(title,description,items,extra='')=>`<section class="studio-directory-group"><h2>${title}</h2><p>${description}</p><ul>${linkList(items)}</ul>${extra}</section>`;
 const index=(label,files)=>`<details class="studio-directory-index"><summary>${label}</summary><ul>${linkList(files.map(f=>[f,meta[f].title]))}</ul></details>`;
 const directory=[
  directoryGroup('Read','Start with one lesson or find a reading for the day you’re having.',[
   ['soul-snack-01.html','Try the three-minute lesson'],['soul-snacks.html','Browse Soul Snacks'],['start.html','Find a reading for today'],['scripture-index.html','Scripture index']
  ],index('Browse by what’s on your mind',pages.filter(f=>f.startsWith('for-')||['prayer-trust.html','taking-thoughts-captive.html'].includes(f)))+index('All 90 devotions',readings)),
  directoryGroup('Free Library','Pick a free guide for the time and subject you have.',[
   ['freebies.html','Open the Little Free Library']
  ],index('All free study guides',guides)),
  directoryGroup('Studio catalog','Browse printable planners and journals from the studio.',[['products.html','Browse the studio catalog'],...products.map(f=>[f,meta[f].title])]),
  directoryGroup('Go deeper or lead a group','Find illustrated teaching pages and something to discuss together.',[
   ['teaching-shelf.html','Browse the Teaching Shelf'],['table-talks-guide.html','Use the Table Talks group guide']
  ],index('All illustrated teachings',teachings)),
  directoryGroup('Try something','Take an idea into your journal or out into the day.',[
   ['make.html','Make something'],['try.html','Try it in real life'],['share.html','Keep or share what you noticed'],['side-quests.html','Side Quest Society'],['daily-cabinet.html','Draw a Little Good Things card'],['creative-faith.html','Explore creative faith']
  ]),
  directoryGroup('Sunshine Mail','An illustrated letter for your inbox.',[
   ['subscribe.html','Sign up for Sunshine Mail'],['sunshine-mail-sample.html','Read a sample letter']
  ]),
  directoryGroup('About and help','Meet Amy and find the studio’s practical details.',[
   ['about.html','About Amy and the studio'],['resource-permissions.html','Using the printables'],['privacy.html','Privacy'],['community-guidelines.html','Conversation guidelines'],['something-went-wobbly.html','Get help']
  ])
 ].join('');
 let map=template.replace(/<title>[\s\S]*?<\/title>/,'<title>Explore the Studio | Chaotic Sunshine</title>').replace(/<main\b[^>]*>[\s\S]*?<\/main>/,`<main id="main" tabindex="-1"><section class="section"><div class="wrap"><h1>Explore the studio</h1><p>Find a reading, choose a free guide, or try something creative.</p><div class="studio-directory">${directory}</div></div></section></main>`);

 // The directory is the existing, stable discovery page; add search without changing navigation routes.
 const searchBlock='<section class="cs-unified-search" id="smart-search" aria-labelledby="cs-search-heading">'
 +'<span class="eyebrow">FIND YOUR WAY THROUGH THE STUDIO</span>'
 +'<h2 id="cs-search-heading">A question, a Bible verse, a real-life struggle. Start here.</h2>'
 +'<p>Search the original Soul Snacks, free guide text, Scripture invitations, teaching materials and creative adventures. Open the actual resource to read in context.</p>'
 +'<label for="cs-unified-search">What are you looking for?</label>'
 +'<input type="search" id="cs-unified-search" placeholder="Try Romans 8:15, grief, hope or beginning again…" autocomplete="off" aria-describedby="cs-search-status cs-search-coverage">'
 +'<p id="cs-search-coverage" class="cs-search-coverage"></p><p id="cs-search-status" role="status"></p>'
 +'<div id="cs-search-results" role="region" aria-label="Matching studio resources"></div></section>';
 map=map.replace('<div class="studio-directory">',searchBlock+'<div class="studio-directory">')
   .replace('</head>','<link rel="stylesheet" href="/unified-search.css"></head>')
   .replace('</body>','<script defer src="/unified-search.js"></script></body>');

 map=map.replace(/<meta name="robots"[^>]*>/g,'');fs.writeFileSync(path.join(out,'site-map.html'),map);routes['site-map.html']={parent:'index.html',label:'Studio home',previous:null,next:null};
 const all=Object.keys(routes),utility=['404.html','welcome.html','offline.html','something-went-wobbly.html'];
 const discovery=`<section class="section discovery-note"><div class="wrap"><span class="eyebrow">CHRISTIAN CREATIVITY · SCRIPTURE FOR REAL LIFE</span><h2>Deep roots. Wild curiosity.</h2><p>Explore Christian devotions, Bible journaling, free Bible study guides, and small adventures in faith. Read a passage in context, make an honest response, try it in your day, and share when you want to.</p><a href="/creative-faith.html">A practical introduction to Christian creativity →</a> · <a href="/scripture-index.html">Find a passage in the Scripture index</a></div></section>`;
 const launchMetadata={
  'index.html':['Creative Bible Study for Real Life | Chaotic Sunshine','Read Scripture, make something that helps it stick, and try it in everyday life. Start with a short illustrated Bible lesson and a pen.'],
  'soul-snack-01.html':['Romans 8:12–17 Devotional: Your Prayer Does Not Need a Cover Letter','Read Romans 8:12–17 and explore what Paul says about adoption, belonging, and honest prayer in this illustrated devotion by Amy Grace.'],
  'freebies.html':['Free Printable Bible Study Guides | Chaotic Sunshine','Find free illustrated Bible study guides for Romans, Ruth, Advent, and more. Preview each guide and download the printable.'],
  'subscribe.html':['Sunshine Mail: A Free Illustrated Faith Letter | Chaotic Sunshine','Read a sample of Sunshine Mail, Amy Grace’s free monthly illustrated letter with Scripture, an honest reflection, and something creative to try.']
 };
 function launchHead(html,file){
  const metadata=launchMetadata[file];
  if(!metadata)return html;
  const [title,description]=metadata.map(esc);
  return html.replace(/<title>[\s\S]*?<\/title>/,`<title>${title}</title>`)
    .replace(/(<meta (?:name|property)="(?:description|og:description|twitter:description)" content=")[^"]*"/g,(_,prefix)=>prefix+description+'"')
    .replace(/(<meta (?:name|property)="(?:og:title|twitter:title)" content=")[^"]*"/g,(_,prefix)=>prefix+title+'"');
 }
 const featuredGuides=`<section class="section discovery-note"><div class="wrap"><h2>Start with a free study guide</h2><ul>
 <li><a href="/fully-family">Fully Family</a> follows Romans 8 into belonging and honest prayer.</li>
 <li><a href="/the-road-out-of-moab">The Road Out of Moab</a> explores Ruth and what it takes to begin again.</li>
 <li><a href="/advent">O Come, All Ye Tired</a> gives you space to pause and reflect during Advent.</li>
 </ul></div></section>`;
 for(const f of all){let s=read(f);s=s.replace(/(<nav aria-label="Main navigation">)[\s\S]*?<\/nav>/,(_,open)=>open+'<a href="/soul-snacks.html">Read</a><a href="/freebies.html">Free Library</a><a href="/subscribe.html">Sunshine Mail</a><a href="/site-map.html">Explore</a></nav>');s=s.replace('<body','<body data-section="'+routes[f].parent+'"');s=s.replace(/<meta name="robots"[^>]*>/g,'');if(review||utility.includes(f))s=s.replace('</head>',`<meta name="robots" content="${review?'noindex,nofollow':'noindex,follow'}"></head>`);
  if(f==='site-map.html'){s=s.replace('</head>','<meta name="description" content="Browse all Chaotic Sunshine devotions, free Bible study guides, creative practice rooms, and Sunshine Mail."><link rel="canonical" href="https://chaoticsunshine.com/site-map"></head>');}
  // Root-relative URLs and a base make recovery work even at /deeply/missing/page.
  if(utility.includes(f))s=s.replace(/(href|src)="(?![a-z]+:|\/|#)([^"]+)"/g,'$1="/$2"');
  if(f==='soul-snacks.html')s=s.replace('</main>',finder+'</main>');
  if(f==='index.html')s=s.replace('</main>',discovery+'</main>').replace('<a href="teaching-shelf.html">Browse teaching books</a>','<a href="site-map.html">Explore the studio</a>');
  s=launchHead(s,f);
  if(f==='freebies.html')s=s.replace('</main>',featuredGuides+'</main>');
  if(f==='subscribe.html')s=s.replace('</main>','<section class="section discovery-note"><div class="wrap"><p><a href="/sunshine-mail-sample">Read a sample of Sunshine Mail</a></p></div></section></main>');
  if(readings.includes(f))s=s.replace('</main>','<p class="wrap"><a href="/scripture-index">Find another reading by Bible passage</a></p></main>');
  if(f==='soul-snack-01.html')s=s.replace('</main>',`<section class="section discovery-note"><div class="wrap"><h2>Try one honest sentence</h2><p>Read Romans 8:12–17. Paul calls the Spirit the Spirit of adoption and puts an intimate address to God on our lips. Write down something you would normally spend a minute explaining. Use that sentence to begin your prayer today.</p><p><a href="/creative-faith">Try the four-step creative Bible study</a> · <a href="/subscribe">Read more from Amy Grace in Sunshine Mail</a></p></div></section></main>`);
  if(!utility.includes(f)){const canonical='https://chaoticsunshine.com/'+(f==='index.html'?'':f.replace(/\.html$/,''));const title=s.match(/<title>([\s\S]*?)<\/title>/)?.[1],description=s.match(/<meta name="description" content="([^"]*)"/)?.[1];let count=0;s=s.replace(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g,(_,raw)=>{const g=JSON.parse(raw),graph=g['@graph']||[];for(const page of graph){if(['WebPage','CollectionPage','AboutPage'].includes(page['@type'])){page.name=title;page.description=description;page.url=canonical;}}count++;return '<script type="application/ld+json">'+JSON.stringify(g).replaceAll('<','\\u003c')+'</script>';});if(!count)s=s.replace('</head>','<script type="application/ld+json">'+JSON.stringify({'@context':'https://schema.org','@graph':[{'@type':'WebPage','@id':canonical+'#webpage',name:title,description,url:canonical,inLanguage:'en-US'},{'@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'Home',item:'https://chaoticsunshine.com/'},{'@type':'ListItem',position:2,name:title,item:canonical}]}]})+'</script></head>');}
  // Original per-resource share cards: URLs are absolute and only emitted if the actual file ships.
  const key=f.replace(/\.html$/,'');
  const social=shareCards[key];
  if(social&&social.file&&fs.existsSync(path.join(out,'assets',social.file))){
    const socialUrl='https://chaoticsunshine.com/assets/'+social.file;
    s=s.replace(/<meta property="og:image"[^>]*>/g,'').replace(/<meta name="twitter:image"[^>]*>/g,'');
    s=s.replace('</head>','<meta property="og:image" content="'+esc(socialUrl)+'"><meta name="twitter:image" content="'+esc(socialUrl)+'"><meta property="og:image:width" content="'+(Number(social.width)||1200)+'"><meta property="og:image:height" content="'+(Number(social.height)||630)+'"></head>');
  }
  s=s.replace('</footer>','<p class="studio-help"><a href="/site-map#smart-search">Search the studio by topic or verse</a> · <a href="/something-went-wobbly.html">Something not working? A little help →</a></p></footer>');
  s=s.replace('</head>','<link rel="stylesheet" href="/release-navigation.css"></head>').replace('</main>','</main>'+nav(f)).replace('</body>','<script defer src="/release-navigation.js"></script><script defer src="/v4-public-sharing-runtime.js"></script></body>');
  s=s.replace(/(<a\b[^>]*?\shref=")\/?([a-z0-9-]+\.html)(?=[?#"])/gi,(match,prefix,target)=>
    all.includes(target)&&!utility.includes(target)?prefix+'/'+(target==='index.html'?'':target.slice(0,-5)):match);
  fs.writeFileSync(path.join(out,f),s);
 }
 const appFile=path.join(out,'app.js');fs.writeFileSync(appFile,"const CS_SERVER_JOURNEY=document.querySelector('.journey-navigation')?.outerHTML||'';\n"+read('app.js')+"\nif(CS_SERVER_JOURNEY&&!document.querySelector('.journey-navigation'))document.querySelector('main').insertAdjacentHTML('afterend',CS_SERVER_JOURNEY);\n");
 fs.writeFileSync(path.join(out,'navigation-map.json'),JSON.stringify(routes));
 for(const f of ['release-navigation.js','release-navigation.css'])fs.copyFileSync(path.join(__dirname,f),path.join(out,f));
 fs.writeFileSync(path.join(out,'sitemap.xml'),'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+all.filter(f=>!utility.includes(f)).sort().map(f=>'<url><loc>https://chaoticsunshine.com/'+(f==='index.html'?'':f.replace(/\.html$/,''))+'</loc></url>').join('\n')+'\n</urlset>');
 if(review)fs.copyFileSync(path.join(__dirname,'phone-preview.html'),path.join(out,'phone.html'));
 fs.writeFileSync(path.join(out,'release-wayfinding.json'),JSON.stringify({routes,utility,discovery},null,2));
};
