'use strict';
const fs = require('node:fs');
const path = require('node:path');
const products = require('./studio-products.json');
const origin = 'https://chaoticsunshine.com';
const asset = name => '/assets/studio-products/' + name;
const url = product => '/' + product.slug;
const esc = value => String(value).replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const cover = (product, eager = false) => `<img src="${asset(product.cover)}" width="918" height="1188" alt="${esc(product.name)} cover with a gold cut-paper sun" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'}>`;
const download = (product, label) => `<a class="product-button" href="${asset(product.pdf)}" download>${label}</a>`;
const price = product => product.price === 0 ? 'Free PDF' : Intl.NumberFormat('en-US', {style:'currency', currency:product.currency}).format(product.price);

function planner(product) {
  const samples = [
    ['tuesday','An ordinary Tuesday','Picture one day in the life you want more of.'],
    ['word','My word of the year','Choose a word to come back to when the year gets noisy.'],
    ['weekly','My weekly plan','Give your priorities and the time you want to protect a place on paper.'],
    ['joy','The joy jar','Save the little moments you’d otherwise forget by December.']
  ];
  const features = [
    ['Find your direction','Choose a word for the year. Write a letter from your future self. Give your hopes a place on a vision board.'],
    ['Give it time on paper','Set annual and quarterly priorities, then print fresh monthly, weekly, and daily planning sheets as often as you need them.'],
    ['Try something just because','List 27 things to try, see, learn, or make. Give yourself a creative afternoon, or bottle an ordinary joy in the joy jar.'],
    ['Keep faith in the picture','Find a Bible verse at the foot of each interior page and room to reflect on what you’re learning and how you might live it.']
  ];
  return `<article class="studio-products studio-product">
    <section class="product-hero"><div class="product-wrap product-hero-grid">
      <div class="product-intro">
        <a class="product-crumb" href="/products">Studio catalog</a>
        <p class="product-kicker">${esc(product.subtitle)}</p>
        <h1>What lights<br><em>you up?</em></h1>
        <p class="product-lede">Make room in 2027 for what you want to create, who you want to spend time with, and the little things that make a day feel like yours.</p>
        <div class="product-actions">${download(product,'Download the free planner')}<a href="#inside">Peek inside</a></div>
        <p class="product-specs">Free PDF · 30 interior pages + covers · US Letter</p>
      </div>
      <div class="product-cover-stage">${cover(product,true)}</div>
    </div></section>
    <section class="product-wrap product-story">
      <h2>Picture an ordinary Tuesday you’d love to wake up to.</h2>
      <div><p>There’s an hour on your calendar for that thing you’ve wanted to make. You’ve finally picked a date with the friend you keep meaning to see. Before bed, you jot down the tiny thing that made you laugh.</p>
      <p>Start with a day you can picture. Then use the journal to turn one part of it into something you can put on the calendar this week.</p></div>
    </section>
    <section class="product-features"><div class="product-wrap">
      <h2>What’s in the planner</h2>
      <dl>${features.map(([title,description])=>`<div><dt>${title}</dt><dd>${description}</dd></div>`).join('')}</dl>
    </div></section>
    <section class="product-wrap product-preview" id="inside">
      <h2>A peek inside</h2><p>Open any of these real planner pages for a closer look at the prompts and the room you’ll have to write.</p>
      <div class="product-samples">${samples.map(([file,title,description])=>`<figure><a href="${asset(file+'.webp')}" aria-label="Open a full-size preview of ${esc(title)}"><img src="${asset(file+'.webp')}" width="918" height="1188" loading="lazy" alt="Printable planner page titled ${esc(title)}"></a><figcaption><strong>${title}</strong><span>${description}</span></figcaption></figure>`).join('')}</div>
    </section>
    <section class="product-download"><div class="product-wrap">
      <h2>What do you want to make more room for?</h2><p>Pick one page, grab a pen, and start there.</p>
      ${download(product,'Get my free 2027 planner')}<p class="product-specs">Instant download. No email required.</p>
    </div></section>
    <section class="product-wrap product-faq"><h2>Good to know</h2><div>
      <details><summary>What comes with the download?</summary><p>One 32-page PDF with 30 guided planning and reflection pages plus a front and back cover. The pages are designed for writing by hand.</p></details>
      <details><summary>Do I need to print the whole thing?</summary><p>Print the pages you need on US Letter paper (8.5 × 11 inches). To save ink, skip the color covers and print only the interior pages you’ll use.</p></details>
      <details><summary>Can I start after January?</summary><p>Yes. Write your own dates on the monthly, weekly, and daily pages. Start with whichever sheet fits the week you’re in.</p></details>
    </div></section>
  </article>`;
}

function catalog() {
  return `<section class="studio-products studio-catalog"><div class="product-wrap">
    <p class="product-kicker">Chaotic Sunshine Creative Faith Studio</p>
    <h1>Studio catalog</h1>
    <p class="product-lede">Printables for the things you want to make, the questions you’re living with, and the days you want to remember.</p>
    <ul class="product-cards">${products.map(product=>`<li class="product-card">
      <div class="product-card-art">${cover(product)}</div>
      <div class="product-card-copy"><p class="product-kicker">${esc(product.category)} · ${price(product)}</p>
      <h2>${esc(product.name)}</h2><p><strong>${esc(product.subtitle)}</strong></p><p>${esc(product.description)}</p>
      <a class="product-button" href="${url(product)}">View product</a></div>
    </li>`).join('')}</ul>
    <p>Looking for Bible studies? <a href="/freebies">Open the Little Free Library</a>.</p>
  </div></section>`;
}

module.exports = function buildStudioProducts(out, shell) {
  fs.cpSync(path.join(__dirname, 'product-assets'), path.join(out, 'assets', 'studio-products'), {recursive:true});
  fs.copyFileSync(path.join(__dirname, 'studio-products.css'), path.join(out, 'studio-products.css'));
  function write(route, title, description, markup, graph, image, type) {
    const canonical = origin + route;
    const share = origin + asset(image);
    const body = shell.replace(/<main\b[^>]*>[\s\S]*?<\/main>/, () => `<main id="main" tabindex="-1">${markup}</main>`)
      .replace(/data-room="[^"]*"/, 'data-room="reading"')
      .replace('</body>', '<script defer src="/site-navigation.js"></script></body>');
    const head = `<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
      <title>${esc(title)}</title><meta name="description" content="${esc(description)}"><link rel="canonical" href="${canonical}">
      <meta property="og:type" content="${type}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${canonical}"><meta property="og:image" content="${share}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="${share}">
      <link rel="icon" href="/assets/25-brand-icons/favicon-teal-v2-32.png">
      ${['studio','salon','mobile-navigation','site-visual-fixes','studio-products'].map(name=>`<link rel="stylesheet" href="/${name}.css">`).join('')}
      <script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@graph':graph}).replaceAll('<','\\u003c')}</script>`;
    fs.writeFileSync(path.join(out, route.slice(1)+'.html'), '<!doctype html><html lang="en"><head>'+head+'</head>'+body+'</html>');
  }
  const plannerProduct = products.find(product => product.slug === 'what-lights-you-up-2027');
  const detail = origin + url(plannerProduct);
  write(url(plannerProduct), `${plannerProduct.name} | Free 2027 Planner | Chaotic Sunshine`, plannerProduct.description, planner(plannerProduct), [{
    '@type':'Product', '@id':detail+'#product', name:plannerProduct.name, url:detail, description:plannerProduct.description, image:origin+asset(plannerProduct.cover),
    brand:{'@type':'Brand',name:'Chaotic Sunshine'}, offers:{'@type':'Offer',price:plannerProduct.price,priceCurrency:plannerProduct.currency,availability:'https://schema.org/InStock',url:detail}
  }], plannerProduct.shareImage, 'product');
  write('/products','Studio Catalog | Chaotic Sunshine','Browse free printables from Chaotic Sunshine Creative Faith Studio, starting with our free 2027 guided planner and journal.',catalog(),[{
    '@type':'CollectionPage',url:origin+'/products',mainEntity:{'@type':'ItemList',itemListElement:products.map((product,index)=>({'@type':'ListItem',position:index+1,url:origin+url(product),name:product.name}))}
  }],plannerProduct.shareImage,'website');
};
