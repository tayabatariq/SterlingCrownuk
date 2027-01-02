/* Builds the 29 Schengen country pages (schengen-<country>.html).
   Run from the project folder:  node tools/build-schengen-pages.js
   - Entry rules come live from the official GOV.UK travel advice API, so run it again to refresh them.
   - Name, photo, text and flag come from the cards in schengen-countries.html.
   - Header and footer are copied from uk-visit-visa.html.
   Do not edit the schengen-<country>.html pages by hand: the next run overwrites them. */
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8').replace(/\r\n/g, '\n');

const THE = { netherlands: 'the Netherlands' };
// GOV.UK sections that are out of date, or only concern other countries or vehicles.
const SKIP = /^(passport-validity|dual-nationals|visa-requirements|staying-longer|new-ees|new-schengen|incorrect|vaccine|customs|land-border-crossings|travelling-with-children$|travelling-through-calais|british-russian|using-the-e-gates|temporary-border-controls|border-controls-at-belgiums|border-controls-at-the-netherlands|additional-border-controls|belarus-lithuania|entering-poland-from|arriving-from-belarus|travel-from-ukraine|other-polish-borders|russian-vehicle|restrictions-on-russian)/;
// Keep travelling-with-children where it has its own text.
const KEEP = { finland: ['travelling-with-children'], sweden: ['travelling-with-children'] };

const esc = (s) => s.replace(/&(?!#?\w+;)/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const text = (h) => h.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
const date = (d) => new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/London' });
const today = date(Date.now());

// No links to other sites: advice for another Schengen country links to our own page, every other link becomes plain text.
const SLUGS = new Set(read('schengen-countries.html').match(/data-country="[^"]+/g).map((m) => m.slice(14)));
const ownLinks = (h) => h.replace(/<a\b[^>]*>([\s\S]*?)<\/a>/g, (m, label) => {
  const slug = (m.match(/foreign-travel-advice\/([\w-]+)/) || [])[1];
  return SLUGS.has(slug) ? `<a href="schengen-${slug}.html">${label}</a>` : label;
});

// Drop sentences that only send the reader to a page we no longer link to.
const POINTER = /(^|[.>]\s*)(?:See |Check (?!with)|Find out how|For (?:more|further) information(?! on the|, contact)[^<.]*? see |For a list of[^<.]*? see |You can (?:find|get) more information|If you are (?:planning to enter|travelling from)[^<.]*?, see information)[^<.]*\.(?=\s|<)/g;
const dropPointers = (h) => h.replace(POINTER, '$1').replace(POINTER, '$1').replace(/<p>\s*<\/p>/g, '');

// Only plain tags survive.
const clean = (h) => dropPointers(ownLinks(h))
  .replace(/<(?!\/?(?:a|p|ul|ol|li|strong)\b)[^>]+>/g, '')
  .replace(/<(p|ul|ol|li|strong) [^>]*>/g, '<$1>')
  .replace(/[ \t]+/g, ' ').replace(/\n\s*\n/g, '\n').trim();

const ICON = {
  sep: '<svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M7.21 14.77a.75.75 0 0 1 .02-1.06L11.168 10 7.23 6.29a.75.75 0 1 1 1.04-1.08l4.5 4.25a.75.75 0 0 1 0 1.08l-4.5 4.25a.75.75 0 0 1-1.06-.02Z" clip-rule="evenodd"/></svg>',
};

function section(body, test) {
  return body.split(/(?=<h[23] )/).map((p) => {
    const m = p.match(/^<h[23] id="([^"]*)"[^>]*>([\s\S]*?)<\/h[23]>/);
    return m && { id: m[1], title: text(m[2]), html: p.slice(m[0].length).replace(/<\/?div[^>]*>/g, '') };
  }).filter((s) => s && test(s));
}

function parse(slug, json) {
  const part = (json.details.parts || []).find((p) => p.slug === 'entry-requirements');
  if (!part) throw new Error(slug + ': no entry requirements on GOV.UK');
  const body = typeof part.body === 'string' ? part.body : part.body.find((b) => b.content_type === 'text/html').content;
  const one = (re) => section(body, (s) => re.test(s.id))[0];
  const passport = one(/^passport-validity/);
  const visa = one(/^visa-requirements/);
  const ees = one(/^new-schengen/);
  const customs = one(/^customs-rules/);
  if (!passport || !visa || !ees || !customs) throw new Error(slug + ': GOV.UK page layout changed');

  const passList = (passport.html.match(/<ul>[\s\S]*?<\/ul>/) || [])[0];
  const reasons = (visa.html.match(/<ul>[\s\S]*?<\/ul>/) || [])[0];
  const others = (visa.html.match(/<p>If you(?:’|')?(?:re| are) travelling to other[\s\S]*?<\/p>/) || [])[0];
  const border = (visa.html.match(/<p>[^<]*(?:border control[^<]*|You may also need to):\s*<\/p>\s*<ul>[\s\S]*?<\/ul>/) || [])[0];
  const embassy = body.split(/<h2 /)[0].match(/<a [^>]*>([^<]*(?:Embassy|High Commission)[^<]*)<\/a>/);
  if (!passList || !reasons || !others || !embassy) throw new Error(slug + ': could not read a GOV.UK rule');

  const extra = section(body, (s) => !SKIP.test(s.id) || (KEEP[slug] || []).includes(s.id)).map((s) => {
    let html = s.html;
    // The euro changeover of January 2026 is over.
    if (slug === 'bulgaria' && /^taking-money/.test(s.id)) html = (html.match(/<p>Declare cash[\s\S]*?<\/p>/) || [''])[0];
    return { title: s.title, html: clean(html) };
  }).filter((s) => text(s.html));

  return { passList: clean(passList), reasons: clean(reasons), others: clean(others), border: border && clean(border),
    customs: clean(customs.html), extra, embassy: text(embassy[1]), updated: date(json.public_updated_at) };
}

function page(c, g, shell) {
  const N = THE[c.slug] || c.name;
  const q = (ask, a) => `        <details class="ar-q" data-reveal>
          <summary>${ask}</summary>
          <p>${a}</p>
        </details>`;
  const main = `    <main>
  <!-- Built by tools/build-schengen-pages.js. Edit that file, not this page. -->
  <!-- ===================== Page hero ===================== -->
  <section class="cph cph--page cty-hero" style="background-image: url('${c.img}');" aria-labelledby="cph-title">
    <div class="cph-inner">
      <div class="cph-copy">
        <nav class="cph-crumbs" aria-label="Breadcrumb">
          <a href="index.html">Home</a>
          ${ICON.sep}
          <a href="schengen-countries.html">Schengen Visa</a>
          ${ICON.sep}
          <span aria-current="page">${c.name}</span>
        </nav>
        <h1 id="cph-title" class="cph-title">${c.name} <em>travel and visa guide</em></h1>
        <p class="cph-lead">${c.text} Here are the official entry rules for travelling from the UK, and how to apply if you need a Schengen visa.</p>
        <div class="cph-pills">
          <span class="cph-pill"><img src="https://flagcdn.com/w40/${c.flag}.png" width="20" height="15" alt="">Capital: ${c.capital}</span>
          <span class="cph-pill">Up to 90 days in any 180</span>
        </div>
        <div class="cty-actions">
          <a href="#book" class="smap-btn smap-btn-primary">Book a consultation</a>
          <a href="#rules" class="cty-btn-light">Read the entry rules</a>
        </div>
      </div>
    </div>
  </section>

  <!-- ===================== Official entry rules (GOV.UK) ===================== -->
  <section id="rules" class="pg cty-sec" aria-labelledby="cty-rules-title">
    <div class="pg-inner pg-grid">
      <div class="cty-rules">
        <p class="pg-eyebrow" data-reveal>Official information from GOV.UK</p>
        <h2 id="cty-rules-title" class="pg-h2" data-reveal>Entry rules for ${N}</h2>
        <p class="cty-who" data-reveal><strong>These rules are for full British citizen passport holders travelling from the UK.</strong> If you hold another passport, you may need a visa. <a href="#visa">See how to apply</a>.</p>

        <div class="cty-item" data-reveal>
          <h3>Passport validity</h3>
          <p>Your passport must:</p>
          ${g.passList}
        </div>
        <div class="cty-item" data-reveal>
          <h3>Visa-free stays</h3>
          <p>You can travel to the Schengen area, which includes ${N}, without a visa for up to 90 days in any 180-day period if you travel:</p>
          ${g.reasons}
          ${g.others}
          <p>Working in ${N} has different requirements.</p>
        </div>
        <div class="cty-item" data-reveal>
          <h3>At the border</h3>
          ${g.border ? `${g.border}` : `<p>GOV.UK does not list specific documents for ${N}. We suggest you carry your return ticket, accommodation details and proof of funds.</p>`}
        </div>
        <div class="cty-item" data-reveal>
          <h3>Entry/Exit System (EES)</h3>
          <p>EES is now live across the Schengen area. It has replaced passport stamps for short stays.</p>
          <ul>
            <li>You may need to give your fingerprints and a photo when you enter or leave. Children aged 11 or younger do not give fingerprints.</li>
            <li>Registration is free, and you do not need to do anything before you reach the border.</li>
            <li>Your digital record is valid for 3 years.</li>
            <li>At Dover, Eurotunnel in Folkestone and Eurostar at St Pancras, checks take place before you leave the UK.</li>
            <li>Allow extra time, as queues may be longer than usual.</li>
          </ul>
        </div>
${g.extra.map((s) => `        <div class="cty-item" data-reveal>
          <h3>${s.title}</h3>
          ${s.html}
        </div>`).join('\n')}
        <div class="cty-item" data-reveal>
          <h3>Customs rules</h3>
          ${g.customs}
        </div>
      </div>

      <aside class="cty-side" data-reveal>
        <h3>${c.name} at a glance</h3>
        <dl>
          <div><dt>Capital</dt><dd>${c.capital}</dd></div>
          <div><dt>Area</dt><dd>Schengen</dd></div>
          <div><dt>Short stay</dt><dd>90 days in any 180</dd></div>
          <div><dt>Contact</dt><dd>${g.embassy}</dd></div>
          <div><dt>GOV.UK updated</dt><dd>${g.updated}</dd></div>
          <div><dt>We checked</dt><dd>${today}</dd></div>
        </dl>
        <p class="cty-src">Rules can change, so check GOV.UK before you travel. Contains public sector information licensed under the Open Government Licence v3.0. Crownline Immigration is not part of the UK government.</p>
      </aside>
    </div>
  </section>

  <!-- ===================== If you need a Schengen visa (European Commission) ===================== -->
  <section id="visa" class="cty-visa cty-sec" aria-labelledby="cty-visa-title">
    <div class="pg-inner">
      <p class="pg-eyebrow" data-reveal>Not a British citizen?</p>
      <h2 id="cty-visa-title" class="pg-h2" data-reveal>Applying for a Schengen visa for ${N}</h2>
      <p class="pg-text" data-reveal>Whether you need a visa depends on your nationality. If you live in the UK and need one, these are the main rules from the European Commission.</p>
      <div class="cty-cards">
        <div class="cty-card" data-reveal><h3>Where to apply</h3><p>Apply to ${N} if it is where you will stay longest. If your stays are equal, apply to the country you visit first.</p></div>
        <div class="cty-card" data-reveal style="--d:80ms"><h3>When to apply</h3><p>No earlier than 6 months and at least 15 days before your trip. A decision normally takes 15 days, but can take up to 45.</p></div>
        <div class="cty-card" data-reveal style="--d:160ms"><h3>Visa fee</h3><p>&euro;90 for adults and &euro;45 for children aged 6 to 12. A visa centre may add a service charge. Our own fee is separate.</p></div>
        <div class="cty-card" data-reveal style="--d:240ms"><h3>What you need</h3><p>A valid passport, application form, photo, medical insurance, and proof of your funds, accommodation, reason for travel and plan to return.</p></div>
      </div>
      <p class="cty-src" data-reveal>Source: European Commission, applying for a Schengen visa. Checked on 2 January 2027.</p>
    </div>
  </section>

  <!-- ===================== Calendly booking ===================== -->
  <section id="book" class="bkx cty-sec" aria-labelledby="bkx-title">
    <div class="bkx-inner">
      <aside class="bkx-info" data-reveal>
        <h2 id="bkx-title" class="bkx-h2">Book your ${c.name} consultation</h2>
        <ul class="bkx-steps">
          <li><span>1</span><div><strong>Choose a time</strong><p>Pick a free slot that suits you in the calendar.</p></div></li>
          <li><span>2</span><div><strong>Get a confirmation</strong><p>Calendly emails you the details of your booking.</p></div></li>
          <li><span>3</span><div><strong>Speak to an adviser</strong><p>Tell us about your trip to ${N} and we will go through your options.</p></div></li>
        </ul>
${shell.alt}
      </aside>
      <div class="bkx-cal">
        <!-- Calendly inline widget begin -->
        <div class="calendly-inline-widget" data-url="https://calendly.com/crownlineimmigration/30min" style="min-width:320px;height:700px;"></div>
        <script type="text/javascript" src="https://assets.calendly.com/assets/external/widget.js" async></script>
        <!-- Calendly inline widget end -->
        <noscript><p class="bkx-noscript">Please enable JavaScript to see the booking calendar, or call us on 07518 186070.</p></noscript>
      </div>
    </div>
  </section>

  <!-- ===================== FAQs ===================== -->
  <section id="country-faqs" class="ar-faq" aria-labelledby="ar-faq-title">
    <div class="ar-faq-inner">
      <p class="pg-eyebrow" data-reveal>FAQs</p>
      <h2 id="ar-faq-title" class="ar-faq-h" data-reveal>${c.name} travel questions</h2>
      <div class="ar-faq-list" data-smooth-faq>
${[
    q(`Do I need a visa to visit ${N}?`, `If you hold a full British citizen passport, you do not need a visa for trips of up to 90 days in any 180-day period, such as holidays, family visits and business meetings. For other passports, it depends on your nationality.`),
    q(`How long must my passport be valid?`, `It must have been issued less than 10 years before the day you arrive. It must also be valid for at least 3 months after the day you plan to leave the Schengen area.`),
    q(`When should I apply for a Schengen visa?`, `You can apply up to 6 months before your trip, and you must apply at least 15 days before it. Apply early, as a decision can take up to 45 days if more checks are needed.`),
    q(`How much does the visa cost?`, `The Schengen visa fee is &euro;90 for adults and &euro;45 for children aged 6 to 12. Some applicants pay a different fee. A visa centre may also add a service charge.`),
    q(`Can I visit other countries on the same trip?`, `Yes. The Schengen area has 29 countries, and the 90-day limit covers your time in all of them together. Days spent in any Schengen country in the last 180 days count towards it.`),
    q(`Can I work in ${N} on a short visit?`, `Working has different rules from visiting, and you may need a visa or work permit. Check the requirements with the ${g.embassy} before you travel.`),
  ].join('\n')}
      </div>
      <p class="ar-faq-more" data-reveal>Still have a question? <a href="#book">Speak to an adviser &rarr;</a></p>
    </div>
  </section>
  </main>

`;
  return shell.head
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${c.name} Visa and Entry Rules | Schengen Visa | Crownline Immigration</title>`)
    .replace(/(<meta name="description" content=")[^"]*/, `$1${esc(`${c.name} entry rules for UK travellers from GOV.UK: passport validity, 90-day limit and EES. Plus how to apply for a Schengen visa.`)}`)
    .replace(/<link rel="stylesheet" href="css\/visa-guide\.css">/, '<link rel="stylesheet" href="css/consultation.css">\n  <link rel="stylesheet" href="css/country.css">')
    + main + shell.foot;
}

(async () => {
  const base = read('uk-visit-visa.html');
  const a = base.search(/[ \t]*<main>/), b = base.indexOf('</main>') + 7;
  const alt = read('consultation.html').match(/[ \t]*<div class="bkx-alt">[\s\S]*?\n        <\/div>/);
  if (a < 0 || b < 7 || !alt) throw new Error('Template page layout changed');
  const shell = { head: base.slice(0, a), foot: base.slice(b).replace(/^\s+/, '  '), alt: alt[0] };

  const cards = read('schengen-countries.html').split('<article class="sc-card"').slice(1).map((h) => {
    const g = (re) => h.match(re)[1];
    return { slug: g(/data-country="([^"]+)/), img: g(/<img src="(assests[^"]+)/), flag: g(/flagcdn\.com\/w40\/(\w+)/),
      name: text(g(/class="sc-name">([\s\S]*?)<\/h3>/)), capital: g(/sc-capital">([^<]+)/), text: g(/sc-text">([^<]+)/) };
  });

  // Fetch and build everything first, so a failure never leaves half the pages updated.
  const out = [];
  for (let i = 0; i < cards.length; i += 6) {
    out.push(...await Promise.all(cards.slice(i, i + 6).map(async (c) => {
      const r = await fetch(`https://www.gov.uk/api/content/foreign-travel-advice/${c.slug}`, { signal: AbortSignal.timeout(20000) });
      if (!r.ok) throw new Error(`${c.slug}: GOV.UK returned ${r.status}`);
      return [`schengen-${c.slug}.html`, page(c, parse(c.slug, await r.json()), shell)];
    })));
  }
  out.forEach(([f, html]) => fs.writeFileSync(path.join(root, f), html));
  console.log(`Built ${out.length} pages`);
})().catch((e) => { console.error(e.message); process.exit(1); });
