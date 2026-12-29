 // Pine — a reusable Hexo theme. Site content and account integrations are configured per site.
const esc = s => String(s ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fs = require('fs');
const path = require('path');
const themePath = (...parts) => path.join(hexo.theme_dir,...parts);
const renderLayout = (name,locals) => hexo.render.renderSync({path:themePath('layout',name)},locals);
let generatedRoutes = new Map();
let postRoutes = new Map();
let fallbackRedirect;
const themeRequire = require('module').createRequire(path.join(hexo.theme_dir,'package.json'));
const {parseDocument} = themeRequire('htmlparser2');
// Reuse Hexo's own installed parser/date implementation for explicit front matter.
// Hexo otherwise fills post.updated from the local file timestamp.
const hexoRequire = require('module').createRequire(themeRequire.resolve('hexo/package.json'));
const {parse:parseFrontMatter} = hexoRequire('hexo-front-matter');
const moment = hexoRequire('moment-timezone');

// Index the rendered article body, not Markdown/front matter or the source repository.
const searchBlockTags=new Set('address article aside blockquote br dd div dl dt figcaption figure footer form h1 h2 h3 h4 h5 h6 header hr li main nav ol p pre section table tbody td th thead tr ul'.split(' '));
const searchSkipTags=new Set(['script','style','template','noscript','head','svg']);
function searchableText(html){
  const out=[];
  const visit=node=>{
    if(node.type==='text'){out.push(node.data);return;}
    if(node.type==='comment')return;
    const tag=node.name, attrs=node.attribs||{};
    if(searchSkipTags.has(tag)||'hidden' in attrs||attrs['aria-hidden']==='true'||/(?:^|\s)(gutter|headerlink|katex-mathml)(?:\s|$)/.test(attrs.class||'')||
      /(?:display\s*:\s*none|visibility\s*:\s*hidden)/i.test(attrs.style||''))return;
    const block=searchBlockTags.has(tag);
    if(block)out.push(' ');
    for(const child of node.children||[])visit(child);
    if(block)out.push(' ');
  };
  visit(parseDocument(String(html||'')));
  return out.join('').replace(/\s+/g,' ').trim().normalize('NFC');
}


hexo.extend.generator.register('pine-theme', function(locals) {
  const cfg = hexo.theme.config || {};
  const pineIcon=fs.readFileSync(themePath('source','images','pine-mark.svg'),'utf8');
  const site = hexo.config;
  // Normalize common BCP 47 aliases and retain Hexo's ordered fallback list.
  const normalize = value => {
    const code=String(value||'').replace(/_/g,'-').toLowerCase();
    if (/^zh-(tw|hk|mo|hant)(-|$)/.test(code)) return 'zh-TW';
    if (/^zh(?:-|$)/.test(code)) return 'zh-CN';
    if (/^en(?:-|$)/.test(code)) return 'en';
    return code;
  };
  const available = hexo.theme.i18n.list();
  const requested = [].concat(site.language || 'zh-CN').map(normalize);
  const locale = requested.find(code=>available.includes(code)) || 'zh-CN';
  const t = hexo.theme.i18n.__([locale,...requested,'zh-CN','default'].filter(Boolean));
  const tr = key => esc(t('pine.'+key));
  const quantity = (key,count) => tr(key+(count===1?'_one':''));
  const uiGroups = {'主页':'home','博客':'blog','标签':'tags','项目':'projects','归档':'archive','友链':'friends','关于':'about','页面':'page','文章':'article'};
  const groupLabel = group => uiGroups[group] ? t('pine.'+uiGroups[group]) : group;
  const clientKeys = ['copy_code','copied','copy_manual','collapse_all','expand_all','collapse_directory','expand_directory','link_copied','copy_address','share','copy_link','unavailable','diagram_source','search_loading','search_results','search_empty','search_fallback','switch_to_dark','switch_to_light','open_menu','close','search_title','toc','counting','view_image','directory'];
  const clientStrings = Object.fromEntries(clientKeys.map(key=>[key,t('pine.'+key)]));
  const base = '/' + String(site.root || '/').replace(/^\/+|\/+$/g, '');
  const root = base === '/' ? '/' : base + '/';
  const url = path => root + String(path || '').replace(/^\/+/, '');
  const asset=value=>typeof value==='string'&&/^[^\s<>"'()]+$/.test(value)&&!/^javascript:/i.test(value)?(/^https?:\/\//i.test(value)?value:url(value)):'';
  const brandLogo=asset(cfg.profile?.logo);
  const brandIcon=brandLogo?'<img src="'+esc(brandLogo)+'" alt="">':pineIcon;
  const origin = String(site.url || 'http://localhost:4000').replace(/\/+$/, '');
  const absolute = path => origin + '/' + String(path || '').replace(/^\/+/, '');
  const title = String(site.title || 'Pine');
  const author = String(cfg.profile?.name || site.author || t('pine.author'));
  const tagline = String(cfg.profile?.tagline || site.subtitle || t('pine.tagline'));
  const groupsOrder = Array.isArray(cfg.group_order) ? cfg.group_order : [];
  const posts = locals.posts.sort('-date').toArray().filter(p=>p.published !== false).sort((a,b)=>b.date.valueOf()-a.date.valueOf()||Buffer.compare(Buffer.from(String(a.slug||a.path||'').replace(/\/+$/,'').split('/').map(encodeURIComponent).join('/')+'/'),Buffer.from(String(b.slug||b.path||'').replace(/\/+$/,'').split('/').map(encodeURIComponent).join('/')+'/')));
  const used = new Set();
  const entries = posts.map(p => {
    let slug = String(p.slug || p._id).replace(/^\/+|\/+$/g, '');
    if (used.has(slug)) {
      const baseSlug=slug+'-'+p.date.format('YYYYMMDDHHmmss');
      slug=baseSlug;
      for(let n=2;used.has(slug);n++)slug=baseSlug+'-'+n;
    }
    used.add(slug);
    return {p, slug, title:p.title||t('pine.untitled'), group:p.categories.toArray()[0]?.name || t('pine.uncategorized'), path:p.path};
  });
  // Explicit priorities are preserved; other groups use stable locale-aware names.
  const allGroups = [...new Set(entries.map(e=>e.group))];
  const uncategorized = t('pine.uncategorized');
  const collator = new Intl.Collator(locale,{usage:'sort',numeric:false});
  const hanFirst = v=>/^\p{Script=Han}/u.test(String(v));
  const compareName = (a,b)=>Number(hanFirst(a))-Number(hanFirst(b))||collator.compare(a,b)||Buffer.compare(Buffer.from(a),Buffer.from(b));
  const compareGroup = (a,b)=>Number(a===uncategorized)-Number(b===uncategorized)||compareName(a,b);
  const groups = [...new Set([...groupsOrder.filter(g=>allGroups.includes(g)), ...allGroups.filter(g=>!groupsOrder.includes(g)).sort(compareGroup)])];
  const preferred=Array.isArray(cfg.article_order)?cfg.article_order:[];
  const rank=e=>{const i=preferred.indexOf(e.slug);return i<0?Number.MAX_SAFE_INTEGER:i};
  const by = g => entries.filter(e=>e.group===g).sort((a,b)=>rank(a)-rank(b)||b.p.date.valueOf()-a.p.date.valueOf());
  const entryUrl = e => url('blog/'+e.slug.split('/').map(encodeURIComponent).join('/')+'/');
  const entryAbs = e => absolute('blog/'+e.slug.split('/').map(encodeURIComponent).join('/')+'/');
  const shortText=(text,max)=>{
    const chars=Array.from(text);
    return chars.length>max?chars.slice(0,max-1).join('').trimEnd()+'…':text;
  };
  const summaryText=e=>searchableText(e.p.description)||searchableText(e.p.excerpt||e.p.content||'');
  const readingMinutes=e=>{
    const source=String(parseFrontMatter(String(e.p.raw||''))._content||'');
    const text=source.replace(/\]\([^\r\n)]*\)/g,']').replace(/<[^>\r\n]*>/g,' ').replace(/https?:\/\/[^\s<>\])]+/g,' ');
    const cjk=/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/gu;
    const count=(text.match(cjk)||[]).length;
    const words=(text.replace(cjk,' ').match(/[\p{L}\p{N}]+/gu)||[]).length;
    return Math.max(1,Math.ceil(count/400+words/200));
  };
  const explicitUpdated=e=>{
    try{
      const fm=parseFrontMatter(String(e.p.raw||''));
      // Do not use the generated model's mtime value unless a valid source
      // updated field actually exists. lastmod is also accepted for portability.
      const raw=fm.lastmod??fm.updated;
      if(raw==null||raw==='')return '';
      let date;
      if(raw instanceof Date){
        date=moment(raw);
      }else if(typeof raw==='string'){
        const formats=[moment.ISO_8601,'YYYY-MM-DD HH:mm:ss','YYYY-MM-DD HH:mm','YYYY-MM-DD'];
        date=site.timezone?moment.tz(raw,formats,true,site.timezone):moment(raw,formats,true);
      }else{return '';}
      if(!date.isValid())return '';
      if(raw===fm.updated&&fm.lastmod==null&&e.p.updated?.isValid?.())date=e.p.updated.clone();
      else if(site.timezone)date.tz(site.timezone);
      const day=date.format('YYYY-MM-DD');
      return day>fmt(e)?day:'';
    }catch{return '';}
  };
  // Generate one native RSS 2.0 feed, independent of the site's global noindex.
  // Item links are based on already-published article routes and respect root.
  const rssPosts=entries.filter(e=>e.p.hidden!==true&&e.p.noindex!==true&&e.p.draft!==true&&e.p.feed!==false&&e.p.date?.isValid?.());
  const feedUrl=url('index.xml');
  const feedAbsolute=value=>{
    try{const address=new URL(value,origin+'/');return /^https?:$/.test(address.protocol)?address.href:'';}catch{return '';}
  };
  const rssAbsolute=feedAbsolute(feedUrl);
  const rssEnabled=Boolean(rssAbsolute&&feedAbsolute(root));
  const xml=value=>esc(String(value??'').replace(/[^\u0009\u000A\u000D\u0020-\uD7FF\uE000-\uFFFD\u{10000}-\u{10FFFF}]/gu,''));
  const linkMap = new Map(entries.map(e=>[url(e.path),entryUrl(e)]));
  const tagEnabled=cfg.tag_pages!==false;
  const excludedTags=new Set((Array.isArray(cfg.tag_exclude)?cfg.tag_exclude:[]).map(String));
  const articleTags=e=>(e.p.tags?.toArray?.()||[]).filter(t=>!excludedTags.has(String(t.name))).sort((a,b)=>compareName(String(a.name),String(b.name)));
  const tagIndex=new Map();
  for(const entry of entries)for(const tag of articleTags(entry)){
    // Use the native Hexo tag path to preserve existing tag URLs and slugs.
    const route=hexo.route.format(tag.path);
    if(!route||route==='tags/index.html')continue;
    if(!tagIndex.has(route))tagIndex.set(route,{name:String(tag.name),route,posts:[]});
    const record=tagIndex.get(route);
    if(!record.posts.includes(entry))record.posts.push(entry);
  }
  const tagRows=[...tagIndex.values()].sort((a,b)=>compareName(a.name,b.name));
  const tagPath=record=>record.route.replace(/index\.html$/,'').split('/').map(encodeURIComponent).join('/');
  const tagHref=record=>url(tagPath(record));
  const tagHome=url('tags/');
  const tagPill=(record,count=true)=>'<a class="pine-tag-link" href="'+esc(tagHref(record))+'" rel="tag"><span># '+esc(record.name)+'</span>'+(count?'<small>'+record.posts.length+'</small>':'')+'</a>';
  const globalComments = cfg.comments || {};
  const commentsEnabled=Boolean(globalComments.enable&&globalComments.repo&&globalComments.repo_id&&globalComments.category_id);
  const fullText=cfg.search_full_text!==false;
  const searchIndexUrl=fullText?url('pine-search.json'):'';
  const commentPanel=(term,guestbook=false)=>commentsEnabled?'<section class="comments-panel'+(guestbook?' guestbook-panel':'')+'"'+(guestbook?' id="guestbook"':'')+'><h2>'+tr(guestbook?'guestbook':'comments')+'</h2><p class="comments-note">'+tr(guestbook?'guestbook_note':'comment_note')+'</p><div class="giscus"></div><script src="https://giscus.app/client.js" data-repo="'+esc(globalComments.repo)+'" data-repo-id="'+esc(globalComments.repo_id)+'" data-category="'+esc(globalComments.category||'Announcements')+'" data-category-id="'+esc(globalComments.category_id)+'" data-mapping="specific" data-term="'+esc(term)+'" data-strict="1" data-reactions-enabled="1" data-input-position="top" data-theme="light" data-lang="'+esc(['zh-CN','zh-TW','en'].includes(locale)?locale:'en')+'" data-loading="lazy" crossorigin="anonymous" async></script></section>':'';
  const guestbookTerm='pine-guestbook:about';
  const guestbook=cfg.guestbook?.enable===true&&commentsEnabled&&!entries.some(e=>e.slug===guestbookTerm)?commentPanel(guestbookTerm,true):'';
  if(cfg.guestbook?.enable===true&&commentsEnabled&&!guestbook)hexo.log.warn('Pine: guestbook discussion key conflicts with an article slug. Guestbook disabled.');
  const counter = cfg.pageview?.enable === true;
  const siteCounter = cfg.pageview?.site_enable === true;
  const fmt = (e,f='YYYY-MM-DD') => e.p.date.clone().format(f);
  const active = (key, group, current) => (!current&&key===group)||(key==='博客'&&(current||(group==='标签'&&cfg.tag_nav===false))) ? 'active' : '';
  const nav = [['主页',''],['博客','blog/'],...(tagEnabled&&cfg.tag_nav!==false?[['标签','tags/']]:[]),['项目','projects/'],['归档','archive/'],['友链','links/'],['关于','about/']];
  const heroImage=asset(cfg.profile?.hero_image)||url("pine-hero.svg");
  const pineRepoUrl='https://github.com/dreamay/hexo-theme-pine';
  const hexoUrl='https://hexo.io/';
  // Keep the localized credit wording; link only the two project names.
  const footerCredit=tr('powered_by').replace(/Hexo|Theme Pine/g, label=>'<a href="'+esc(label==='Hexo'?hexoUrl:pineRepoUrl)+'" rel="noopener noreferrer">'+label+'</a>');
  const copyright=String(cfg.footer_copyright||'').trim();
  const copyrightUrl=String(cfg.footer_copyright_url||'').trim();
  const copyrightContent=copyright?(/^https?:\/\/[^\s]+$/i.test(copyrightUrl)?'<a href="'+esc(copyrightUrl)+'" rel="noopener noreferrer">'+esc(copyright)+'</a>':esc(copyright)):'';
  const footerMark='<span class="footer-mark">'+pineIcon+' '+esc(cfg.footer_brand || title)+'</span>';
  const rssLink=rssEnabled?'<a class="pine-rss" href="'+esc(feedUrl)+'" type="application/rss+xml"><svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true" focusable="false"><circle cx="5" cy="19" r="1.5" fill="currentColor" stroke="none"/><path d="M4 11a9 9 0 0 1 9 9M4 4a16 16 0 0 1 16 16"/></svg> <span>RSS</span></a> ':'';
  const sitePv='<span class="pine-site-pv">'+tr('site_views')+' <span id="busuanzi_value_site_pv" aria-live="polite" aria-label="'+tr('counting')+'">—</span></span>';
  const makeFooter=withPv=>'<footer class="sitefooter sitefooter-with-pv pine-footer-full"><span class="footer-identity">'+footerMark+(copyright?'<span class="footer-copyright">'+copyrightContent+'</span>':'')+(withPv?sitePv:'')+'</span><span class="pine-footer-right">'+rssLink+'<span class="pine-footer-credit">'+footerCredit+'</span></span></footer>';
  const baseFooter=makeFooter(false);
  const footer=makeFooter(siteCounter);
  const sidebar = (current,group) => groups.map(g=>'<details class="group" '+(group==='博客'||current?.group===g?'open':'')+'><summary>'+esc(g)+'<span>'+by(g).length+'</span></summary>'+by(g).map(e=>'<a class="postlink '+(e===current?'current':'')+'" href="'+esc(entryUrl(e))+'" title="'+esc(e.title)+'">'+esc(e.title)+'</a>').join('')+'</details>').join('');
  let mathUsed=false, mermaidUsed=false;
  const makePage = ({current=null,heading,group,body,toc='',meta='',canonical}) => {
    const description=String(current?.p?.description||current?.p?.excerpt||current?.p?.content||site.description||site.subtitle||'').replace(/<[^>]+>/g,' ').replace(/&[a-z#0-9]+;/gi,' ').replace(/\s+/g,' ').trim().slice(0,160);
    const landing=!current&&['主页','项目','友链','关于'].includes(group);
    const mathCssUrl=body.includes('class="katex')?url('vendor/katex/katex.min.css'):'';
    const mermaidUrl=cfg.markdown?.mermaid!==false && /class="highlight pine-diagram(?:[ "])/.test(body)?url('vendor/mermaid/mermaid.esm.min.mjs'):'';
    mathUsed ||= Boolean(mathCssUrl);mermaidUsed ||= Boolean(mermaidUrl);
    return renderLayout('pine-page.ejs', {language:locale, clientStrings, searchIndexUrl, rssUrl:rssEnabled?feedUrl:'', pineRepoUrl, colorMode:cfg.color_mode!==false, showBackToTop:cfg.back_to_top!==false, groupLabel:current?group:groupLabel(group), navLabel:groupLabel, favicon:asset(cfg.profile?.favicon)||url('pine.svg'), robots:cfg.noindex?'noindex,follow':'index,follow', canonical:canonical||(current?entryAbs(current):origin+'/'), description, title, heading, rootUrl:url(''), cssUrl:url('css/pine.css')+'?rev=20261229-3', mathCssUrl, mermaidUrl, jsUrl:url('js/pine.js'), heroImage, brandIcon, nav, navUrl:url, navClass:key=>active(key,group,current), layoutClass:landing?'landing':(group==='博客'||group==='标签')?'overview':'', entriesCount:entries.length, quantity, current, group, tagEnabled, tagCount:tagRows.length, tagHome, sidebarHtml:sidebar(current,group), body, toc, meta, t});

  };
  const redirect = target => '<!doctype html><html><head><meta charset="UTF-8"><meta name="robots" content="noindex,follow"><meta http-equiv="refresh" content="0;url='+esc(target)+'"></head><body><a href="'+esc(target)+'">'+tr('redirect')+'</a></body></html>';
  fallbackRedirect=redirect;
  generatedRoutes=new Map();
  postRoutes=new Map(entries.map(e=>[hexo.route.format(e.path),entryUrl(e)]));
  const add = (path,data) => {generatedRoutes.set(path,data);};
  if(rssEnabled){
    const items=rssPosts.map(e=>{
      const link=feedAbsolute(entryUrl(e));
      return '<item><title>'+xml(e.title)+'</title><link>'+xml(link)+'</link><guid isPermaLink="true">'+xml(link)+'</guid><pubDate>'+e.p.date.toDate().toUTCString()+'</pubDate><description>'+xml(shortText(summaryText(e),200))+'</description></item>';
    }).join('');
    add('index.xml','<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>'+xml(title)+'</title><link>'+xml(feedAbsolute(root))+'</link><description>'+xml(site.description||site.subtitle||title)+'</description><language>'+xml(locale)+'</language><atom:link href="'+xml(rssAbsolute)+'" rel="self" type="application/rss+xml"/>'+items+'</channel></rss>');
  }
  if(fullText){
    const index=entries.filter(e=>e.p.search!==false&&e.p.noindex!==true&&e.p.hidden!==true).map(e=>({
      url:entryUrl(e), title:String(e.title).normalize('NFC'), group:String(e.group), text:searchableText(e.p.content)
    }));
    add('pine-search.json',JSON.stringify(index));
  }
  const listing=groups.map(g=>'<details class="overview-folder" id="topic-'+esc(g)+'" open><summary>'+esc(g)+'</summary>'+by(g).map(e=>'<div class="overview-row"><a href="'+esc(entryUrl(e))+'">'+esc(e.title)+'</a><i aria-hidden="true"></i><time>'+fmt(e)+'</time></div>').join('')+'</details>').join('');
  add('blog/index.html',makePage({heading:t('pine.blog_overview'),group:'博客',body:(listing||'<p>'+tr('no_posts')+'</p>')+footer,meta:'<strong>'+entries.length+'</strong>'+tr('by_category')+(tagEnabled?' · <a class="tag-browse" href="'+esc(tagHome)+'">'+tr('all_tags')+' ('+tagRows.length+')</a>':''),canonical:absolute('blog/')}));
  if(tagEnabled){
    const tagged=entries.filter(e=>articleTags(e).length).length;
    const tagToolbar=(detail=false)=>'<div class="tag-toolbar"><a href="'+esc(url('blog/'))+'">'+tr('return_overview')+'</a>'+(detail?'<a href="'+esc(tagHome)+'">'+tr('all_tags')+'</a>':'')+'</div>';
    const list=tagRows.length?'<div class="pine-tag-cloud">'+tagRows.map(t=>tagPill(t)).join('')+'</div>':'<p class="tag-empty">'+tr('no_tags')+'</p>';
    add('tags/index.html',makePage({heading:t('pine.article_tags'),group:'标签',body:tagToolbar()+list+footer,meta:'<strong>'+tagRows.length+'</strong>'+tr('tag_count')+tagged+quantity('tagged_count',tagged),canonical:absolute('tags/')}));
    for(const record of tagRows){
      const rows=record.posts.map(e=>'<div class="overview-row tag-result-row"><a href="'+esc(entryUrl(e))+'">'+esc(e.title)+'</a><i aria-hidden="true"></i><span class="tag-result-category">'+esc(e.group)+'</span><time>'+fmt(e)+'</time></div>').join('');
      add(record.route,makePage({heading:'# '+record.name,group:'标签',body:tagToolbar(true)+'<div class="tag-results">'+rows+'</div>'+footer,meta:'<strong>'+record.posts.length+'</strong>'+tr('related_count'),canonical:absolute(tagPath(record))}));
    }
  }
  const featured = (cfg.featured_categories?.length?cfg.featured_categories:groups.slice(0,4)).filter(g=>by(g).length);
  const topics=featured.map(g=>'<a class="tile" href="'+url('blog/#topic-'+encodeURIComponent(g))+'"><span class="tag">'+esc(cfg.featured_labels?.[g]||t('pine.topic'))+'</span><b>'+esc(g)+'</b><small>'+by(g).length+quantity('note_count',by(g).length)+'</small></a>').join('');
  const excerpt=e=>esc(shortText(summaryText(e),100));
  const limit=(value,fallback)=>Number.isInteger(value)?Math.min(6,Math.max(3,value)):fallback;
 const pinOrder=Array.isArray(cfg.pinned_articles)?cfg.pinned_articles:[];
  const pinned=[...pinOrder.map(slug=>entries.find(e=>e.slug===slug)).filter(Boolean),...entries.filter(e=>e.p.pin===true||Number(e.p.pin)>0).sort((a,b)=>Number(b.p.pin)-Number(a.p.pin))].filter((e,i,a)=>a.indexOf(e)===i).slice(0,limit(cfg?.pinned_limit,6));
  const pinCards=pinned.map(e=>'<a class="feature-card pine-article-card pinned-card" href="'+esc(entryUrl(e))+'"><span class="pin-label">'+tr('pinned')+'</span><b>'+esc(e.title)+'</b><small>'+esc(e.group)+' · '+fmt(e)+'</small><p>'+excerpt(e)+'</p><span class="arrow">'+tr('read_more')+'</span></a>').join('');
  const pinSection=pinned.length?'<div class="sectionhead" id="pinned-articles"><h2>'+tr('pinned_articles')+'</h2></div><div class="recent-grid">'+pinCards+'</div>':'';
  const recent=entries.slice(0,limit(cfg?.recent_limit,6)).map(e=>'<a class="feature-card pine-article-card" href="'+esc(entryUrl(e))+'"><b>'+esc(e.title)+'</b><small>'+esc(e.group)+' · '+fmt(e)+'</small><p>'+excerpt(e)+'</p><span class="arrow">'+tr('read_more')+'</span></a>').join('');
  const hero='<section class="hero"><div><span class="eyebrow">'+esc(cfg.profile?.hero_eyebrow||title)+'</span><br><span class="handle">'+pineIcon+' '+esc(title)+' · '+esc(tagline)+'</span><h1>'+esc(cfg.profile?.hero_title||t('pine.hero_title')).replace(/\n/g,'<br>')+'</h1><p>'+esc(cfg.profile?.intro||site.description||t('pine.hero_intro'))+'</p><div class="herobuttons"><a class="primary" href="'+url('blog/')+'">'+tr('browse_all')+'</a><a href="'+url('projects/')+'">'+tr('view_projects')+'</a>'+ (pinned.length?'<a class="pin-jump" href="#pinned-articles">'+tr('pinned_articles_jump')+'</a>':'')+'</div><div class="stats"><span><b>'+entries.length+'</b>'+quantity('post_count',entries.length)+'</span><span><b>'+groups.length+'</b>'+quantity('category_count',groups.length)+'</span>'+(cfg.profile?.hero_status?'<span>'+esc(cfg.profile.hero_status)+'</span>':'')+'</div></div></section>';
  const profile=cfg.profile||{};
  const contactIcon='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10.6 13.4a1 1 0 0 0 1.4 0l5-5-1.4-1.4-5 5a1 1 0 0 0 0 1.4ZM7.76 16.24a3 3 0 0 1 0-4.24l3-3-1.42-1.42-3 3a5 5 0 0 0 7.08 7.08l3-3L15 13.24l-3 3a3 3 0 0 1-4.24 0Zm8.48-12.48a5 5 0 0 0-7.07 0l-3 3 1.42 1.42 3-3a3 3 0 1 1 4.24 4.24l-3 3 1.42 1.42 3-3a5 5 0 0 0 0-7.08Z"/></svg>';
 const validContact=v=>typeof v==='string'&&/^(https?:\/\/|mailto:)/i.test(v);
 const links=(Array.isArray(profile.contacts)?profile.contacts:[]).filter(c=>c&&c.name&&validContact(c.url)).map(c=>'<a href="'+esc(c.url)+'" rel="noopener noreferrer">'+contactIcon+esc(c.name)+'</a>').join('');
 const avatar=asset(profile.avatar)||url('pine.svg');
 const profileCard=profile.enable===true?'<section class="home-profile" aria-label="'+tr('profile')+'"><img class="home-profile-avatar" src="'+esc(avatar)+'" alt="'+tr('avatar')+'"><div class="home-profile-copy"><strong>'+esc(author)+'</strong>'+(profile.bio?'<p>'+esc(profile.bio)+'</p>':'')+'</div><div class="home-profile-links">'+links+'<a href="'+url('about/')+'">'+tr('about_me')+'</a></div></section>':'';
  add('index.html',makePage({heading:t('pine.home'),group:'主页',body:hero+profileCard+pinSection+'<div class="sectionhead"><h2>'+tr('topic')+'</h2><a href="'+url('blog/')+'">'+tr('all_categories')+'</a></div><div class="topics">'+topics+'</div><div class="sectionhead"><h2>'+tr('recent')+'</h2><a href="'+url('archive/')+'">'+tr('archive_jump')+'</a></div><div class="recent-grid">'+recent+'</div>'+footer,canonical:absolute('')}));
  const chronological=entries.filter(e=>!pinned.includes(e));
  const years=[...new Set(chronological.map(e=>fmt(e,'YYYY')))]; 
  const archiveRow=e=>'<div class="archive-row"><time>'+fmt(e,'MM-DD')+'</time><a href="'+esc(entryUrl(e))+'">'+esc(e.title)+'</a></div>';
  const archivePins=pinned.length?'<section class="archive-pins"><h2 id="archive-pinned">'+tr('pinned_articles')+' · '+pinned.length+quantity('count',pinned.length)+'</h2>'+pinned.map(archiveRow).join('')+'</section>':'';
  const archive=archivePins+years.map(y=>'<h2 id="year-'+y+'">'+y+tr('year_separator')+chronological.filter(e=>fmt(e,'YYYY')===y).length+quantity('count',chronological.filter(e=>fmt(e,'YYYY')===y).length)+'</h2>'+chronological.filter(e=>fmt(e,'YYYY')===y).map(archiveRow).join('')).join('');
  add('archive/index.html',makePage({heading:t('pine.article_archive'),group:'归档',body:(archive||'<p>'+tr('no_posts')+'</p>')+footer,meta:entries.length+quantity('archive_order',entries.length),toc:(pinned.length?'<a href="#archive-pinned">'+tr('pinned_articles')+'</a>':'')+years.map(y=>'<a href="#year-'+y+'">'+y+tr('year_suffix')+'</a>').join(''),canonical:absolute('archive/')}));
  const intro=(h,p)=>'<div class="feature-intro"><h1>'+esc(h)+'</h1><p>'+esc(p)+'</p></div>';
  const safeHref=v=>/^https?:\/\//i.test(String(v||''))?esc(v):'#';
  // Project introductions accept safe HTTP(S) or site-root-relative links.
  const projectIntroHref=value=>{
    if(typeof value!=='string'||!value||/[\s\\<>"'\x00-\x1f\x7f]/u.test(value))return '';
    if(/^https?:\/\//i.test(value)){
      try{const parsed=new URL(value);return parsed.hostname&&!parsed.username&&!parsed.password?esc(value):'';}catch{return '';}
    }
    if(value.startsWith('//')||/^[^/?#]*:/.test(value)||/^[?#]/.test(value))return '';
    try{
      const pathPart=value.split(/[?#]/,1)[0];
      if(/%(?:2f|5c)/i.test(pathPart))return '';
      const decoded=decodeURIComponent(pathPart);
      if(/[\\\x00-\x1f\x7f]/u.test(decoded)||decoded.split('/').some(part=>part==='.'||part==='..'))return '';
      return esc(url(value));
    }catch{return '';}
  };
  const cards=(items,empty=t('pine.empty'),project=false,resource=false)=>Array.isArray(items)&&items.length?'<div class="page-grid '+(project?'projects-grid':resource?'resources-grid':'links-grid')+'">'+items.map(v=>{
    const linked=typeof v.url==='string'&&/^https?:\/\//i.test(v.url);
    const introHref=project?projectIntroHref(v.intro_url):'';
    const open=linked&&!introHref?'<a class="feature-card '+(!project&&!resource?'friend-card':'')+'" href="'+safeHref(v.url)+'" rel="noopener noreferrer">':'<div class="feature-card">';
    return open+(!project&&!resource?'<span class="friend-icon" aria-hidden="true">'+esc(String(v.name).slice(0,1))+(asset(v.icon)?'<img src="'+esc(asset(v.icon))+'" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.hidden=true">':'')+'</span><div class="friend-content">':'')+(project?'<h2>':'<b>')+esc(v.name)+(project?'</h2>':'</b>')+'<p>'+esc(resource && v.name==='Hexo' && !v.description ? t('pine.hexo_desc') : v.description)+'</p>'+(!project&&!resource?'</div>':'')+(project&&Array.isArray(v.tags)&&v.tags.length?'<div class="project-tags">'+v.tags.map(t=>'<span class="chip">'+esc(t)+'</span>').join('')+'</div>':'')+(introHref?'<div class="project-actions"><a class="arrow project-intro-link" href="'+introHref+'" rel="noopener noreferrer">'+tr('project_overview')+'</a>'+(linked?'<a class="arrow project-view-link" href="'+safeHref(v.url)+'" rel="noopener noreferrer">'+tr('view_projects')+' ↗</a>':'')+'</div></div>':linked?'<span class="arrow">'+(project?t('pine.view_projects'):t('pine.visit'))+' ↗</span></a>':'</div>');
  }).join('')+'</div>':'<p>'+empty+'</p>';
  const series=(Array.isArray(cfg.project_categories)?cfg.project_categories:[]).filter(g=>by(g).length).map(g=>'<a class="feature-card" href="'+url('blog/#topic-'+encodeURIComponent(g))+'"><b>'+esc(g)+tr('topic_suffix')+'</b><p>'+by(g).length+quantity('series_intro',by(g).length)+'</p><span class="arrow">'+tr('browse_topic')+'</span></a>').join('');
  const seriesSection=series?'<div class="sectionhead"><h2>'+tr('topic')+'</h2></div><div class="page-grid">'+series+'</div>':'';
  add('projects/index.html',makePage({heading:t('pine.projects'),group:'项目',body:intro(cfg.projects_title||t('pine.projects'),cfg.projects_intro||t('pine.projects_intro'))+cards(cfg.projects,t('pine.no_projects'),true)+seriesSection+footer,canonical:absolute('projects/')}));
  add('links/index.html',makePage({heading:t('pine.friends'),group:'友链',body:intro(t('pine.links_resources'),t('pine.links_intro'))+'<div class="sectionhead"><h2>'+tr('personal_links')+'</h2></div>'+cards(cfg.friends,t('pine.no_friends'))+'<div class="sectionhead"><h2>'+tr('resources')+'</h2></div>'+cards(cfg.resources,t('pine.empty'),false,true)+footer,canonical:absolute('links/')}));
  const about=locals.pages.toArray().find(p=>p.path==='about/index.html'||p.path==='about/');
  const aboutBody=about?.content?(cfg.about_custom_layout?about.content:'<div class="feature-card">'+about.content+'</div>'):'<div class="feature-card"><h2>'+esc(author)+'</h2><p>'+esc(cfg.profile?.intro||site.description||tagline)+'</p><p>'+tr('powered_by')+'</p></div>';
  add('about/index.html',makePage({heading:t('pine.about'),group:'关于',body:intro(cfg.about_title||t('pine.about'),cfg.about_intro||tagline)+aboutBody+guestbook+footer,canonical:absolute('about/')}));
  entries.forEach((e,i)=>{
    let html=e.p.content.replace(/href="([^"#?]+)([^"]*)"/g,(all,path,suffix)=>linkMap.has(path)?'href="'+linkMap.get(path)+suffix+'"':all);
    let toc=[];html.replace(/<h([1-6])\b[^>]*\bid="([^"]+)"[^>]*>([\s\S]*?)<\/h\1>/gi,(_,level,id,t)=>{toc.push('<a class="level'+level+'" href="#'+esc(id)+'">'+t.replace(/<[^>]+>/g,'')+'</a>');return _});
    const photos=Array.isArray(e.p.photos)?e.p.photos.map(asset).filter(Boolean):[];
    const gallery=photos.length?'<div class="post-gallery">'+photos.map(src=>'<img src="'+esc(src)+'" alt="" loading="lazy">').join('')+'</div>':'';
    const postTags=cfg.article_tags===false?[]:articleTags(e);
    const tags=postTags.length?'<div class="article-tags" aria-label="'+tr('article_tags')+'">'+postTags.map(t=>{const record=tagIndex.get(hexo.route.format(t.path));return tagEnabled&&record?tagPill(record,false):'<span>'+esc(t.name)+'</span>'}).join('')+'</div>':'';
    const date=fmt(e);
    const pv=counter?'<span title="'+tr('page_views')+'">'+tr('views')+' <span id="busuanzi_value_page_pv" aria-live="polite" aria-label="'+tr('counting')+'">—</span></span>':'';
    const updated=explicitUpdated(e);
    const metrics='<div class="article-meta-bottom"><div class="metrics"><span>'+tr('published_prefix')+date+'</span>'+(updated?'<span>'+tr('updated_prefix')+esc(updated)+'</span>':'')+pv+'</div><div class="meta-actions"><button class="share-button" data-url="'+esc(entryAbs(e))+'">'+tr('share')+'</button><button class="copy-link" data-url="'+esc(entryAbs(e))+'">'+tr('copy_link')+'</button></div></div>';
    const comments=commentPanel(e.slug);
    const prev=entries[i-1],next=entries[i+1],more='<div class="foot">'+(prev?'<a href="'+esc(entryUrl(prev))+'">← '+esc(prev.title)+'</a>':'<span></span>')+(next?'<a href="'+esc(entryUrl(next))+'">'+esc(next.title)+' →</a>':'')+'</div>';
    add('blog/'+e.slug+'/index.html',makePage({current:e,heading:e.title,group:e.group==='博客'?t('pine.article'):e.group,body:gallery+html+metrics+more+comments+footer,meta:'<div class="article-byline"><span>'+esc(author)+'</span><span><time datetime="'+date+'">'+date+'</time></span><span class="pine-reading-time">'+esc(t('pine.reading_time',readingMinutes(e)))+'</span></div>'+tags,toc:toc.join(''),canonical:entryAbs(e)}));
  });
  for(const page of locals.pages.toArray()){
    const path=hexo.route.format(page.path);
    if(!path||generatedRoutes.has(path)||postRoutes.has(path))continue;
    const route=path.replace(/index\.html$/,'').split('/').map(encodeURIComponent).join('/');
    const body=String(page.content||'');
    add(path,makePage({heading:page.title||t('pine.page'),group:'页面',body:body+footer,canonical:absolute(route)}));
  }
  if(cfg.legacy_routes===true){
    add('knowledge/index.html',redirect(url('blog/')));
    add('knowledge/blog/index.html',redirect(url('')));
    for(const page of ['archive','about','projects','links'])add('knowledge/'+page+'/index.html',redirect(url(page+'/')));
    entries.forEach(e=>add('knowledge/'+e.slug+'/index.html',redirect(entryUrl(e))));
  }
  if(!cfg.noindex){
    const publicUrls=['','blog/','projects/','archive/','links/','about/',...entries.map(e=>'blog/'+e.slug.split('/').map(encodeURIComponent).join('/')+'/'),...(tagEnabled?['tags/',...tagRows.map(tagPath)]:[])].map(p=>absolute(p));
    add('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+publicUrls.map(u=>'<url><loc>'+esc(u)+'</loc></url>').join('')+'</urlset>');
    add('robots.txt','User-agent: *\nAllow: /\nSitemap: '+absolute('sitemap.xml')+'\n');
  }
  add('404.html',makePage({heading:t('pine.not_found'),group:'页面',body:'<div class="feature-intro"><p class="pine-error-code">404</p><p>'+tr('page_missing')+'</p></div>'+'<a href="'+url('blog/')+'">'+tr('back_blog_jump')+'</a>'+baseFooter,canonical:absolute('404.html')}));
  if(mathUsed){
    const css=themeRequire.resolve('katex/dist/katex.min.css');
    add('vendor/katex/katex.min.css',fs.readFileSync(css));
    add('vendor/katex/LICENSE',fs.readFileSync(path.join(path.dirname(css),'..','LICENSE')));
    for(const name of fs.readdirSync(path.join(path.dirname(css),'fonts')))if(/\.(woff2?|ttf)$/.test(name))add('vendor/katex/fonts/'+name,fs.readFileSync(path.join(path.dirname(css),'fonts',name)));
  }
  if(mermaidUsed){
    const dir=path.join(path.dirname(themeRequire.resolve('mermaid/package.json')),'dist');
    add('vendor/mermaid/mermaid.esm.min.mjs',fs.readFileSync(path.join(dir,'mermaid.esm.min.mjs')));
    add('vendor/mermaid/LICENSE',fs.readFileSync(path.join(dir,'..','LICENSE')));
    const notices=path.join(dir,'..','THIRD_PARTY_NOTICES');
    if(fs.existsSync(notices))add('vendor/mermaid/THIRD_PARTY_NOTICES',fs.readFileSync(notices));
    // Versioned chunks are shipped locally rather than fetched from a CDN.
    const copyFolder = rel => {for(const entry of fs.readdirSync(path.join(dir,rel),{withFileTypes:true})){
      const file=path.posix.join(rel,entry.name);
      if(entry.isDirectory())copyFolder(file);
      else if(/\.(mjs|js|json|woff2?|ttf|wasm)$/.test(entry.name))add('vendor/mermaid/'+file,fs.readFileSync(path.join(dir,file)));
    }};
    for(const name of ['chunks','fonts','font-table','generated'])if(fs.existsSync(path.join(dir,name)))copyFolder(name);
  }
  return [...generatedRoutes].map(([path,data])=>({path,data}));
});

hexo.extend.filter.register('after_generate',function(){
  if(!fallbackRedirect)return;
  for(const [path,data] of generatedRoutes)hexo.route.set(path,data);
  for(const [path,target] of postRoutes)if(!generatedRoutes.has(path))hexo.route.set(path,fallbackRedirect(target));
  const prefix=(hexo.config.root||'/').replace(/\/?$/,'/');
  for(const path of hexo.route.list()){
    if(generatedRoutes.has(path)||postRoutes.has(path))continue;
    if(/^(archives|categories|tags|page)\//.test(path)&&/index\.html$/.test(path))hexo.route.set(path,fallbackRedirect(prefix+(/^(archives)/.test(path)?'archive/':'blog/')));
  }
});
