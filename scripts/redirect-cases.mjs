const site = 'https://www.i-design.app'
const query = '?utm_source=redirect-check&ref=old'
export const redirects = [
  ...[
    ['http://i-design.app/', ['https://i-design.app/', site + '/']],
    ['http://www.i-design.app/', site + '/'],
    ['https://i-design.app/', site + '/'],
    ['https://i-design.app/about' + query, site + '/about' + query],
    [site + '/index.html', site + '/'],
    [site + '/about/', site + '/about'],
    [site + '/about.html', site + '/about'],
    [site + '/portfolio', site + '/about'],
    [site + '/portfolio' + query, site + '/about' + query],
  ].map(([from, to]) => [from, 308, to]),
  ...['/', '/about', '/about' + query, '/sitemap.xml'].map((path) => [site + path, 200]),
  [site + '/missing/redirect-check', 404],
  [site + '/ai-website-checkup', 301, site + '/tools/website-checklist'],
  [site + '/contact', 301, site + '/#contact'],
]
