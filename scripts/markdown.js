// Optional Markdown extensions for the standard Hexo Marked renderer.
const path = require('path');
const themeRequire = require('module').createRequire(path.join(hexo.theme_dir, 'package.json'));
hexo.extend.filter.register('marked:use', function (use) {
  const cfg = hexo.theme.config.markdown || {};
  const extensions = [];
  if (cfg.footnotes !== false) extensions.push(themeRequire('marked-footnote')());
  if (cfg.math !== false) extensions.push(themeRequire('marked-katex-extension')({ throwOnError: false, trust: false, nonStandard: false }));
  if (extensions.length) use(...extensions);
  return use;
});

// Hexo's highlighter treats unknown languages as plaintext. Keep Mermaid
// fenced blocks identifiable before the highlighter runs; never touch other fences.
hexo.extend.filter.register('before_post_render', function (data) {
  if (hexo.theme.config.markdown?.mermaid === false || typeof data.content !== 'string') return data;
  const lines = data.content.split('\n');
  const result = [];
  let fence = null;
  let diagram = [];
  const encode = value => value.replace(/[&<>]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
  for (const line of lines) {
    const open = line.match(/^ {0,3}(`{3,}|~{3,})([^\n]*)$/);
    if (!fence && open) {
      fence = { marker: open[1], mermaid: /^mermaid\s*$/i.test(open[2].trim()), original: line };
      if (!fence.mermaid) result.push(line);
      continue;
    }
    if (fence && open && open[1][0] === fence.marker[0] && open[1].length >= fence.marker.length && !open[2].trim()) {
      if (fence.mermaid) result.push('', '<figure class="highlight pine-diagram"><pre><code>'+encode(diagram.join('\n'))+'</code></pre></figure>', '');
      else result.push(line);
      fence = null; diagram = []; continue;
    }
    if (fence?.mermaid) diagram.push(line);
    else result.push(line);
  }
  if (fence?.mermaid) result.push(fence.original,...diagram);
  data.content = result.join('\n');
  return data;
}, 1);
