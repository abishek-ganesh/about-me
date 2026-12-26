/**
 * Fills in each page's HTML after the build, so anything that doesn't run
 * JavaScript (link previews in LinkedIn, iMessage, and Slack, plus some search and
 * AI crawlers) gets the page's own title, description, image, and text.
 *
 * For every route in src/data/routes.js it renders the page in Node and writes
 * build/<route>/index.html: the built index.html with that page's head tags, and
 * the page itself inside <noscript>. Browsers ignore <noscript> when JavaScript is
 * on, so the app starts exactly as before and there is nothing to hydrate.
 *
 * It needs no browser, so it runs on Vercel. It fails the build if a page can't be
 * rendered or is missing its tags.
 */
process.env.NODE_ENV = 'production';
process.env.BABEL_ENV = 'production';

const fs = require('fs');
const path = require('path');
const babel = require('@babel/core');

const ROOT = path.join(__dirname, '..');
const SRC = path.join(ROOT, 'src');
const BUILD = path.join(ROOT, 'build');

// Let require() load the site's own source: JSX and ES modules, with styles ignored
const loadJs = require.extensions['.js'];
require.extensions['.js'] = (module, filename) => {
  if (!filename.startsWith(SRC + path.sep)) {
    loadJs(module, filename);
    return;
  }
  const { code } = babel.transformFileSync(filename, {
    babelrc: false,
    configFile: false,
    presets: [require.resolve('babel-preset-react-app')],
    plugins: [require.resolve('@babel/plugin-transform-modules-commonjs')],
  });
  module._compile(code, filename);
};
require.extensions['.scss'] = () => {};

// The theme is read from storage on first render; nothing is stored at build time
global.localStorage = { getItem: () => null, setItem: () => {} };

const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const { StaticRouter } = require('react-router-dom');
const { HelmetProvider } = require('react-helmet-async');
const { DarkModeProvider } = require('../src/contexts/DarkModeContext');
const routes = require('../src/data/routes').default;

const h = React.createElement;

// '/' is pages/Index.js, '/about' is pages/About.js, and so on
const pageFor = (route) => {
  const name = route === '/' ? 'Index' : route[1].toUpperCase() + route.slice(2);
  return require(`../src/pages/${name}`).default;
};

const REQUIRED = [
  /<title[^>]*>[^<]+<\/title>/g,
  /<meta[^>]*name="description"[^>]*>/g,
  /<link[^>]*rel="canonical"[^>]*>/g,
  /<meta[^>]*property="og:title"[^>]*>/g,
  /<meta[^>]*property="og:description"[^>]*>/g,
  /<meta[^>]*property="og:image"[^>]*>/g,
];

const replaceOnce = (html, pattern, value) => {
  if (!pattern.test(html)) throw new Error(`build/index.html has nothing matching ${pattern}`);
  return html.replace(pattern, () => value);
};

const render = (template, route) => {
  const context = {};
  const body = renderToStaticMarkup(
    h(HelmetProvider, { context },
      h(DarkModeProvider, null,
        h(StaticRouter, { location: route }, h(pageFor(route)))))
  );
  const { helmet } = context;
  const head = ['title', 'meta', 'link', 'script'].map((tag) => helmet[tag].toString()).join('');

  let html = replaceOnce(template, /<title>[^<]*<\/title>/, '');
  html = replaceOnce(html, /<\/head>/, `${head}</head>`);
  html = replaceOnce(html, /<noscript>[\s\S]*?<\/noscript>/, `<noscript>${body}</noscript>`);

  REQUIRED.forEach((pattern) => {
    const found = (html.match(pattern) || []).length;
    if (found !== 1) throw new Error(`${route}: expected one ${pattern}, found ${found}`);
  });
  return html;
};

// Render everything before writing: '/' overwrites the template
const template = fs.readFileSync(path.join(BUILD, 'index.html'), 'utf8');
const pages = routes.map(({ path: route }) => ({ route, html: render(template, route) }));

pages.forEach(({ route, html }) => {
  const dir = path.join(BUILD, route);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), html);
});
console.log(`Prerendered ${pages.length} pages: ${pages.map((p) => p.route).join(', ')}`);
