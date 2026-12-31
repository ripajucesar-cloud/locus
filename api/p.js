// The client page at /p/<client name>/<code>. Same page for everyone; only the title and the link preview are filled in,
// because message apps read those before any script on the page runs.
const { html, url, key } = require('./_page.js');
const esc = (x) => String(x).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const CARD = /^https:\/\/[a-z0-9]+\.supabase\.co\/storage\/v1\/object\/public\/space-photos\/cards\/[a-z0-9]+\.jpg$/;

module.exports = async (req, res) => {
  const code = String((req.query && req.query.code) || '');
  let page = html;
  if (/^[a-z0-9]{16,40}$/.test(code)) {
    try {
      const r = await fetch(`${url}/rest/v1/rpc/get_presentation_card`, {
        method: 'POST', headers: { apikey: key, 'Content-Type': 'application/json' },
        body: JSON.stringify({ p_slug: code }), signal: AbortSignal.timeout(4000),
      });
      const d = r.ok ? await r.json() : null;
      if (d) {
        const who = String(d.company || d.client || '').trim();
        const what = String(d.title || 'Available spaces');
        const m = String((req.query && req.query.name) || '').match(/(?:^|-)(office|retail|space)-list$/);
        const kind = `${m ? m[1] : 'office'} list`;
        const title = who ? `For ${who}, ${kind} at locus-brokerage.com` : `${kind[0].toUpperCase()}${kind.slice(1)} at locus-brokerage.com`;
        const desc = `${/^\d+ areas?$/i.test(what) ? '' : what.replace(/\.$/, '') + '. '}${d.count} space${d.count === 1 ? '' : 's'}, with photos, details and a map.`;
        const set = (prop, v) => { page = page.replace(new RegExp(`(<meta (?:property|name)="${prop}" content=")[^"]*`), (m, a) => a + esc(v)); };
        set('og:title', title); set('og:description', desc); set('description', desc);
        page = page.replace(/<title>[^<]*/, () => '<title>' + esc(title));
        if (CARD.test(d.card || '')) set('og:image', d.card);
      }
    } catch (e) { /* the page still opens; it just keeps the general title */ }
  }
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'private, no-store');
  res.setHeader('X-Robots-Tag', 'noindex');
  res.status(200).send(page);
};
