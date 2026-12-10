/**
 * The API docs page. One self-contained HTML document: no CDN, no external assets.
 * It reads /api/openapi.json in the browser and renders it with DOM calls (textContent only).
 */
export function docsPage(): string {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>API docs · Orderly</title>
<style>
  :root { --text: #1c2430; --muted: #5a6474; --line: #d5d9e0; --bg: #f4f5f7; --panel: #fff; --accent: #1f5fbf; }
  * { box-sizing: border-box; }
  body { margin: 0; font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; color: var(--text); background: var(--bg); line-height: 1.45; }
  header, main { width: 960px; max-width: calc(100% - 32px); margin: 0 auto; }
  header { padding: 28px 0 8px; }
  h1 { margin: 0 0 6px; font-size: 28px; }
  h2 { margin: 32px 0 10px; font-size: 20px; }
  h3 { margin: 16px 0 6px; font-size: 14px; text-transform: none; color: var(--muted); }
  a { color: var(--accent); }
  p { margin: 6px 0; }
  .muted { color: var(--muted); }
  details.op { background: var(--panel); border: 1px solid var(--line); border-radius: 6px; margin: 8px 0; }
  details.op > summary { display: flex; gap: 12px; align-items: baseline; padding: 10px 14px; cursor: pointer; list-style: none; }
  details.op > summary::-webkit-details-marker { display: none; }
  details.op > summary:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
  .body { padding: 4px 14px 14px; border-top: 1px solid var(--line); }
  .method { display: inline-block; width: 64px; text-align: center; padding: 2px 0; border-radius: 4px; color: #fff; font: 600 12px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; }
  .get { background: #1f6f43; } .post { background: #1f5fbf; } .put { background: #8a5a00; } .delete { background: #b3261e; }
  .path { font: 14px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; overflow-wrap: anywhere; }
  .lock { font-size: 12px; color: var(--muted); border: 1px solid var(--line); border-radius: 10px; padding: 0 8px; white-space: nowrap; }
  table { width: 100%; border-collapse: collapse; font-size: 14px; }
  th, td { text-align: left; padding: 6px 8px; border-bottom: 1px solid var(--line); vertical-align: top; }
  th { font-weight: 600; background: var(--bg); }
  code, pre { font: 13px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; }
  pre { margin: 6px 0; padding: 10px; background: var(--bg); border: 1px solid var(--line); border-radius: 4px; overflow: auto; max-height: 360px; }
  nav ul { display: flex; flex-wrap: wrap; gap: 6px 16px; list-style: none; padding: 0; margin: 12px 0 0; }
</style>
</head>
<body>
<header>
  <h1>Orderly API</h1>
  <p id="intro" class="muted">Loading the OpenAPI document...</p>
  <p>The machine-readable document is at <a href="/api/openapi.json">/api/openapi.json</a>.</p>
  <nav aria-label="Sections"><ul id="toc"></ul></nav>
</header>
<main id="main" aria-live="polite"></main>
<script>
(function () {
  'use strict';
  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (key) {
      if (key === 'text') node.textContent = attrs[key]; else node.setAttribute(key, attrs[key]);
    });
    (children || []).forEach(function (child) { if (child) node.appendChild(child); });
    return node;
  }
  function slug(name) { return 'tag-' + name.toLowerCase().replace(/[^a-z0-9]+/g, '-'); }

  function render(doc) {
    var schemas = (doc.components && doc.components.schemas) || {};
    function resolve(schema, depth) {
      if (!schema || typeof schema !== 'object' || depth > 6) return schema;
      if (Array.isArray(schema)) return schema.map(function (item) { return resolve(item, depth + 1); });
      if (schema.$ref) {
        var name = schema.$ref.split('/').pop();
        return schemas[name] ? resolve(schemas[name], depth + 1) : schema;
      }
      var out = {};
      Object.keys(schema).forEach(function (key) { out[key] = resolve(schema[key], depth + 1); });
      return out;
    }
    function schemaBlock(schema) {
      var title = schema && schema.$ref ? schema.$ref.split('/').pop() : '';
      return el('div', {}, [
        title ? el('p', { class: 'muted', text: 'Schema: ' + title }) : null,
        el('pre', { text: JSON.stringify(resolve(schema, 0), null, 2) })
      ]);
    }
    function contentBlocks(content) {
      return Object.keys(content || {}).map(function (type) {
        return el('div', {}, [el('p', {}, [el('code', { text: type })]), schemaBlock(content[type].schema || {})]);
      });
    }

    document.getElementById('intro').textContent =
      doc.info.title + ' ' + doc.info.version + ' (OpenAPI ' + doc.openapi + '). ' + (doc.info.description || '');

    var groups = {};
    var order = (doc.tags || []).map(function (tag) { return tag.name; });
    Object.keys(doc.paths || {}).forEach(function (path) {
      Object.keys(doc.paths[path]).forEach(function (method) {
        var op = doc.paths[path][method];
        if (!op || typeof op !== 'object' || !op.responses) return;
        var tag = (op.tags && op.tags[0]) || 'Other';
        if (order.indexOf(tag) === -1) order.push(tag);
        (groups[tag] = groups[tag] || []).push({ path: path, method: method, op: op });
      });
    });

    var main = document.getElementById('main');
    var toc = document.getElementById('toc');
    order.forEach(function (tag) {
      var ops = groups[tag];
      if (!ops) return;
      toc.appendChild(el('li', {}, [el('a', { href: '#' + slug(tag), text: tag })]));
      var section = el('section', { 'aria-labelledby': slug(tag) }, [el('h2', { id: slug(tag), text: tag })]);
      ops.forEach(function (item) {
        var op = item.op;
        var body = el('div', { class: 'body' });
        if (op.description) body.appendChild(el('p', { text: op.description }));
        body.appendChild(el('p', { class: 'muted', text: op.security ? 'Needs sign-in: session cookie or bearer token.' : 'No sign-in needed.' }));
        if (op.parameters && op.parameters.length) {
          body.appendChild(el('h3', { text: 'Parameters' }));
          var rows = op.parameters.map(function (p) {
            var schema = resolve(p.schema || {}, 0);
            var type = schema.enum ? schema.enum.join(' | ') : (schema.type || (schema.anyOf ? 'one of' : ''));
            if (!schema.enum && schema.anyOf) {
              type = schema.anyOf.map(function (s) { return s.enum ? s.enum.join(' | ') : s.type; }).join(' | ');
            }
            return el('tr', {}, [
              el('th', { scope: 'row' }, [el('code', { text: p.name })]),
              el('td', { text: p.in }),
              el('td', { text: p.required ? 'yes' : 'no' }),
              el('td', { text: String(type) })
            ]);
          });
          body.appendChild(el('table', {}, [
            el('thead', {}, [el('tr', {}, ['Name', 'In', 'Required', 'Type'].map(function (h) { return el('th', { scope: 'col', text: h }); }))]),
            el('tbody', {}, rows)
          ]));
        }
        if (op.requestBody) {
          body.appendChild(el('h3', { text: 'Request body' + (op.requestBody.required ? '' : ' (optional)') }));
          contentBlocks(op.requestBody.content).forEach(function (block) { body.appendChild(block); });
        }
        body.appendChild(el('h3', { text: 'Responses' }));
        Object.keys(op.responses).forEach(function (status) {
          var response = op.responses[status];
          var isError = Number(status) >= 400;
          body.appendChild(el('p', {}, [el('strong', { text: status }), document.createTextNode(' ' + (response.description || ''))]));
          if (!isError) contentBlocks(response.content).forEach(function (block) { body.appendChild(block); });
        });
        section.appendChild(el('details', { class: 'op' }, [
          el('summary', {}, [
            el('span', { class: 'method ' + item.method, text: item.method.toUpperCase() }),
            el('span', { class: 'path', text: item.path }),
            el('span', { text: op.summary || '' }),
            op.security ? el('span', { class: 'lock', text: 'sign-in' }) : null
          ]),
          body
        ]));
      });
      main.appendChild(section);
    });
    if (schemas.Error) {
      main.appendChild(el('section', {}, [
        el('h2', { text: 'Error shape' }),
        el('p', { text: 'Every error response (status 400 and above) uses this body.' }),
        el('pre', { text: JSON.stringify(schemas.Error, null, 2) })
      ]));
    }
  }

  fetch('/api/openapi.json')
    .then(function (response) {
      if (!response.ok) throw new Error('HTTP ' + response.status);
      return response.json();
    })
    .then(render)
    .catch(function (err) {
      document.getElementById('intro').textContent = 'Could not load the OpenAPI document: ' + err.message;
    });
})();
</script>
</body>
</html>
`;
}
