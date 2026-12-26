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


hexo.extend.generator.register('pine-theme', function(locals) {
  const cfg = hexo.theme.config || {};
  const pineIcon=fs.readFileSync(themePath('source','images','pine-mark.svg'),'utf8');
  const site = hexo.config;
  const base = '/' + String(site.root || '/').replace(/^\/+|\/+$/g, '');
  const root = base === '/' ? '/' : base + '/';
  const url = path => root + String(path || '').replace(/^\/+/, '');
  const asset=value=>typeof value==='string'&&/^[^\s<>"'()]+$/.test(value)&&!/^javascript:/i.test(value)?(/^https?:\/\//i.test(value)?value:url(value)):'';
  const brandLogo=asset(cfg.profile?.logo);
  const brandIcon=brandLogo?'<img src="'+esc(brandLogo)+'" alt="">':pineIcon;
  const origin = String(site.url || 'http://localhost:4000').replace(/\/+$/, '');
  const absolute = path => origin + '/' + String(path || '').replace(/^\/+/, '');
  const title = String(site.title || 'Pine');
  const author = String(cfg.profile?.name || site.author || 'Author');
  const tagline = String(cfg.profile?.tagline || site.subtitle || '记录技术与生活');
  const groupsOrder = Array.isArray(cfg.group_order) ? cfg.group_order : [];
  const posts = locals.posts.sort('-date').toArray().filter(p=>p.published !== false);
  const used = new Set();
  const entries = posts.map(p => {
    let slug = String(p.slug || p._id).replace(/^\/+|\/+$/g, '');
    if (used.has(slug)) {
      const baseSlug=slug+'-'+p.date.format('YYYYMMDDHHmmss');
      slug=baseSlug;
      for(let n=2;used.has(slug);n++)slug=baseSlug+'-'+n;
    }
    used.add(slug);
    return {p, slug, title:p.title||'未命名文章', group:p.categories.toArray()[0]?.name || '未分类', path:p.path};
  });
  const groups = [...new Set([...groupsOrder, ...entries.map(e=>e.group)])].filter(g=>entries.some(e=>e.group===g));
  const preferred=Array.isArray(cfg.article_order)?cfg.article_order:[];
  const rank=e=>{const i=preferred.indexOf(e.slug);return i<0?Number.MAX_SAFE_INTEGER:i};
  const by = g => entries.filter(e=>e.group===g).sort((a,b)=>rank(a)-rank(b));
  const entryUrl = e => url('blog/'+e.slug.split('/').map(encodeURIComponent).join('/')+'/');
  const entryAbs = e => absolute('blog/'+e.slug.split('/').map(encodeURIComponent).join('/')+'/');
  const linkMap = new Map(entries.map(e=>[url(e.path),entryUrl(e)]));
  const tagEnabled=cfg.tag_pages!==false;
  const excludedTags=new Set((Array.isArray(cfg.tag_exclude)?cfg.tag_exclude:[]).map(String));
  const articleTags=e=>(e.p.tags?.toArray?.()||[]).filter(t=>!excludedTags.has(String(t.name)));
  const tagIndex=new Map();
  for(const entry of entries)for(const tag of articleTags(entry)){
    // Use the native Hexo tag path to preserve existing tag URLs and slugs.
    const route=hexo.route.format(tag.path);
    if(!route||route==='tags/index.html')continue;
    if(!tagIndex.has(route))tagIndex.set(route,{name:String(tag.name),route,posts:[]});
    const record=tagIndex.get(route);
    if(!record.posts.includes(entry))record.posts.push(entry);
  }
  const tagRows=[...tagIndex.values()].sort((a,b)=>b.posts.length-a.posts.length||a.name.localeCompare(b.name,'zh-CN'));
  const tagPath=record=>record.route.replace(/index\.html$/,'').split('/').map(encodeURIComponent).join('/');
  const tagHref=record=>url(tagPath(record));
  const tagHome=url('tags/');
  const tagPill=(record,count=true)=>'<a class="pine-tag-link" href="'+esc(tagHref(record))+'" rel="tag"><span># '+esc(record.name)+'</span>'+(count?'<small>'+record.posts.length+'</small>':'')+'</a>';
  const globalComments = cfg.comments || {};
  const counter = cfg.pageview?.enable === true;
  const fmt = (e,f='YYYY-MM-DD') => e.p.date.clone().format(f);
  const active = (key, group, current) => (!current&&key===group)||(key==='博客'&&(current||(group==='标签'&&cfg.tag_nav===false))) ? 'active' : '';
  const nav = [['主页',''],['博客','blog/'],...(tagEnabled&&cfg.tag_nav!==false?[['标签','tags/']]:[]),['项目','projects/'],['归档','archive/'],['友链','links/'],['关于','about/']];
  const heroImage=asset(cfg.profile?.hero_image)||url("pine-hero.svg");
  const footer = '<footer class="sitefooter"><span class="footer-mark">'+pineIcon+' '+esc(cfg.footer_brand || title)+'</span><span>Powered by Hexo · Theme Pine</span></footer>';
  const sidebar = (current,group) => groups.map(g=>'<details class="group" '+(group==='博客'||current?.group===g?'open':'')+'><summary>'+esc(g)+'<span>'+by(g).length+'</span></summary>'+by(g).map(e=>'<a class="postlink '+(e===current?'current':'')+'" href="'+esc(entryUrl(e))+'" title="'+esc(e.title)+'">'+esc(e.title)+'</a>').join('')+'</details>').join('');
  let mathUsed=false, mermaidUsed=false;
  const makePage = ({current=null,heading,group,body,toc='',meta='',canonical}) => {
    const description=String(current?.p?.description||current?.p?.excerpt||current?.p?.content||site.description||site.subtitle||'').replace(/<[^>]+>/g,' ').replace(/&[a-z#0-9]+;/gi,' ').replace(/\s+/g,' ').trim().slice(0,160);
    const landing=!current&&['主页','项目','友链','关于'].includes(group);
    const mathCssUrl=body.includes('class="katex')?url('vendor/katex/katex.min.css'):'';
    const mermaidUrl=cfg.markdown?.mermaid!==false && /class="highlight pine-diagram(?:[ "])/.test(body)?url('vendor/mermaid/mermaid.esm.min.mjs'):'';
    mathUsed ||= Boolean(mathCssUrl);mermaidUsed ||= Boolean(mermaidUrl);
    const t = hexo.theme.i18n.__([].concat(site.language||'zh-CN','zh-CN','default'));
    return renderLayout('pine-page.ejs', {language:site.language||'zh-CN', favicon:asset(cfg.profile?.favicon)||url('pine.svg'), robots:cfg.noindex?'noindex,follow':'index,follow', canonical:canonical||(current?entryAbs(current):origin+'/'), description, title, heading, rootUrl:url(''), cssUrl:url('css/pine.css'), mathCssUrl, mermaidUrl, jsUrl:url('js/pine.js'), heroImage, brandIcon, nav, navUrl:url, navClass:key=>active(key,group,current), layoutClass:landing?'landing':(group==='博客'||group==='标签')?'overview':'', entriesCount:entries.length, current, group, tagEnabled, tagCount:tagRows.length, tagHome, sidebarHtml:sidebar(current,group), body, toc, meta, t});

  };
  const redirect = target => '<!doctype html><html><head><meta charset="UTF-8"><meta name="robots" content="noindex,follow"><meta http-equiv="refresh" content="0;url='+esc(target)+'"></head><body><a href="'+esc(target)+'">前往对应页面</a></body></html>';
  fallbackRedirect=redirect;
  generatedRoutes=new Map();
  postRoutes=new Map(entries.map(e=>[hexo.route.format(e.path),entryUrl(e)]));
  const add = (path,data) => {generatedRoutes.set(path,data);};
  const listing=groups.map(g=>'<details class="overview-folder" id="topic-'+esc(g)+'" open><summary>'+esc(g)+'</summary>'+by(g).map(e=>'<div class="overview-row"><a href="'+esc(entryUrl(e))+'">'+esc(e.title)+'</a><i aria-hidden="true"></i><time>'+fmt(e)+'</time></div>').join('')+'</details>').join('');
  add('blog/index.html',makePage({heading:'博客概览',group:'博客',body:listing||'<p>暂无文章。</p>',meta:'<strong>'+entries.length+'</strong> 篇文章 · 按分类展开'+(tagEnabled?' · <a class="tag-browse" href="'+esc(tagHome)+'">全部标签 ('+tagRows.length+')</a>':''),canonical:absolute('blog/')}));
  if(tagEnabled){
    const tagged=entries.filter(e=>articleTags(e).length).length;
    const tagToolbar=(detail=false)=>'<div class="tag-toolbar"><a href="'+esc(url('blog/'))+'">← 返回博客概览</a>'+(detail?'<a href="'+esc(tagHome)+'">全部标签</a>':'')+'</div>';
    const list=tagRows.length?'<div class="pine-tag-cloud">'+tagRows.map(t=>tagPill(t)).join('')+'</div>':'<p class="tag-empty">暂无标签。在文章的 tags 中填写标签后会自动展示。</p>';
    add('tags/index.html',makePage({heading:'文章标签',group:'标签',body:tagToolbar()+list,meta:'<strong>'+tagRows.length+'</strong> 个标签 · '+tagged+' 篇已标记文章',canonical:absolute('tags/')}));
    for(const record of tagRows){
      const rows=record.posts.map(e=>'<div class="overview-row tag-result-row"><a href="'+esc(entryUrl(e))+'">'+esc(e.title)+'</a><i aria-hidden="true"></i><span class="tag-result-category">'+esc(e.group)+'</span><time>'+fmt(e)+'</time></div>').join('');
      add(record.route,makePage({heading:'# '+record.name,group:'标签',body:tagToolbar(true)+'<div class="tag-results">'+rows+'</div>',meta:'<strong>'+record.posts.length+'</strong> 篇相关文章',canonical:absolute(tagPath(record))}));
    }
  }
  const featured = (cfg.featured_categories?.length?cfg.featured_categories:groups.slice(0,4)).filter(g=>by(g).length);
  const topics=featured.map(g=>'<a class="tile" href="'+url('blog/#topic-'+encodeURIComponent(g))+'"><span class="tag">'+esc(cfg.featured_labels?.[g]||'技术专题')+'</span><b>'+esc(g)+'</b><small>'+by(g).length+' 篇笔记</small></a>').join('');
  const excerpt=e=>esc(String(e.p.excerpt||e.p.content||'').replace(/<figure[\s\S]*?<\/figure>/gi,' ').replace(/<[^>]+>/g,' ').replace(/&[a-z#0-9]+;/gi,' ').replace(/\s+/g,' ').trim().slice(0,100));
  const limit=(value,fallback)=>Number.isInteger(value)?Math.min(6,Math.max(3,value)):fallback;
 const pinOrder=Array.isArray(cfg.pinned_articles)?cfg.pinned_articles:[];
  const pinned=[...pinOrder.map(slug=>entries.find(e=>e.slug===slug)).filter(Boolean),...entries.filter(e=>e.p.pin===true||Number(e.p.pin)>0).sort((a,b)=>Number(b.p.pin)-Number(a.p.pin))].filter((e,i,a)=>a.indexOf(e)===i).slice(0,limit(cfg?.pinned_limit,6));
  const pinCards=pinned.map(e=>'<a class="feature-card pinned-card" href="'+esc(entryUrl(e))+'"><span class="pin-label">置顶</span><b>'+esc(e.title)+'</b><small>'+esc(e.group)+' · '+fmt(e)+'</small><p>'+excerpt(e)+'…</p><span class="arrow">阅读全文 →</span></a>').join('');
  const pinSection=pinned.length?'<div class="sectionhead" id="pinned-articles"><h2>置顶文章</h2></div><div class="recent-grid">'+pinCards+'</div>':'';
  const recent=entries.filter(e=>!pinned.includes(e)).slice(0,limit(cfg?.recent_limit,6)).map(e=>'<a class="feature-card" href="'+esc(entryUrl(e))+'"><small>'+esc(e.group)+' · '+fmt(e)+'</small><b>'+esc(e.title)+'</b><p>'+excerpt(e)+'…</p><span class="arrow">阅读全文 →</span></a>').join('');
  const hero='<section class="hero"><div><span class="eyebrow">'+esc(cfg.profile?.hero_eyebrow||title)+'</span><br><span class="handle">'+pineIcon+' '+esc(title)+' · '+esc(tagline)+'</span><h1>'+esc(cfg.profile?.hero_title||'记录技术，也记录生活。').replace(/\n/g,'<br>')+'</h1><p>'+esc(cfg.profile?.intro||site.description||'记录、整理与分享。')+'</p><div class="herobuttons"><a class="primary" href="'+url('blog/')+'">浏览全部文章 →</a><a href="'+url('projects/')+'">查看项目</a>'+ (pinned.length?'<a class="pin-jump" href="#pinned-articles">置顶文章 ↓</a>':'')+'</div><div class="stats"><span><b>'+entries.length+'</b> 篇文章</span><span><b>'+groups.length+'</b> 个分类</span>'+(cfg.profile?.hero_status?'<span>'+esc(cfg.profile.hero_status)+'</span>':'')+'</div></div></section>';
  const profile=cfg.profile||{};
  const contactIcon='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10.6 13.4a1 1 0 0 0 1.4 0l5-5-1.4-1.4-5 5a1 1 0 0 0 0 1.4ZM7.76 16.24a3 3 0 0 1 0-4.24l3-3-1.42-1.42-3 3a5 5 0 0 0 7.08 7.08l3-3L15 13.24l-3 3a3 3 0 0 1-4.24 0Zm8.48-12.48a5 5 0 0 0-7.07 0l-3 3 1.42 1.42 3-3a3 3 0 1 1 4.24 4.24l-3 3 1.42 1.42 3-3a5 5 0 0 0 0-7.08Z"/></svg>';
 const validContact=v=>typeof v==='string'&&/^(https?:\/\/|mailto:)/i.test(v);
 const links=(Array.isArray(profile.contacts)?profile.contacts:[]).filter(c=>c&&c.name&&validContact(c.url)).map(c=>'<a href="'+esc(c.url)+'" rel="noopener noreferrer">'+contactIcon+esc(c.name)+'</a>').join('');
 const avatar=asset(profile.avatar)||url('pine.svg');
 const profileCard=profile.enable===true?'<section class="home-profile" aria-label="个人简介"><img class="home-profile-avatar" src="'+esc(avatar)+'" alt="作者头像"><div class="home-profile-copy"><strong>'+esc(author)+'</strong>'+(profile.bio?'<p>'+esc(profile.bio)+'</p>':'')+'</div><div class="home-profile-links">'+links+'<a href="'+url('about/')+'">关于我 →</a></div></section>':'';
  add('index.html',makePage({heading:'主页',group:'主页',body:hero+profileCard+pinSection+'<div class="sectionhead"><h2>技术专题</h2><a href="'+url('blog/')+'">全部分类 →</a></div><div class="topics">'+topics+'</div><div class="sectionhead"><h2>最近更新</h2><a href="'+url('archive/')+'">文章归档 →</a></div><div class="recent-grid">'+recent+'</div>'+footer,canonical:absolute('')}));
  const chronological=entries.filter(e=>!pinned.includes(e));
  const years=[...new Set(chronological.map(e=>fmt(e,'YYYY')))]; 
  const archiveRow=e=>'<div class="archive-row"><time>'+fmt(e,'MM-DD')+'</time><a href="'+esc(entryUrl(e))+'">'+esc(e.title)+'</a></div>';
  const archivePins=pinned.length?'<section class="archive-pins"><h2 id="archive-pinned">置顶文章 · '+pinned.length+' 篇</h2>'+pinned.map(archiveRow).join('')+'</section>':'';
  const archive=archivePins+years.map(y=>'<h2 id="year-'+y+'">'+y+' 年 · '+chronological.filter(e=>fmt(e,'YYYY')===y).length+' 篇</h2>'+chronological.filter(e=>fmt(e,'YYYY')===y).map(archiveRow).join('')).join('');
  add('archive/index.html',makePage({heading:'文章归档',group:'归档',body:archive||'<p>暂无文章。</p>',meta:entries.length+' 篇文章 · 置顶优先，其余按时间排序',toc:(pinned.length?'<a href="#archive-pinned">置顶文章</a>':'')+years.map(y=>'<a href="#year-'+y+'">'+y+' 年</a>').join(''),canonical:absolute('archive/')}));
  const intro=(h,p)=>'<div class="feature-intro"><h1>'+esc(h)+'</h1><p>'+esc(p)+'</p></div>';
  const safeHref=v=>/^https?:\/\//i.test(String(v||''))?esc(v):'#';
  const cards=(items,empty='暂未添加。',project=false,resource=false)=>Array.isArray(items)&&items.length?'<div class="page-grid '+(project?'projects-grid':resource?'resources-grid':'links-grid')+'">'+items.map(v=>{
    const linked=typeof v.url==='string'&&/^https?:\/\//i.test(v.url);
    const open=linked?'<a class="feature-card '+(!project&&!resource?'friend-card':'')+'" href="'+safeHref(v.url)+'" rel="noopener noreferrer">':'<div class="feature-card">';
    return open+(!project&&!resource?'<span class="friend-icon" aria-hidden="true">'+esc(String(v.name).slice(0,1))+(asset(v.icon)?'<img src="'+esc(asset(v.icon))+'" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.hidden=true">':'')+'</span><div class="friend-content">':'')+(project?'<h2>':'<b>')+esc(v.name)+(project?'</h2>':'</b>')+'<p>'+esc(v.description)+'</p>'+(!project&&!resource?'</div>':'')+(project&&Array.isArray(v.tags)&&v.tags.length?'<div class="project-tags">'+v.tags.map(t=>'<span class="chip">'+esc(t)+'</span>').join('')+'</div>':'')+(linked?'<span class="arrow">'+(project?'查看项目':'访问')+' ↗</span></a>':'</div>');
  }).join('')+'</div>':'<p>'+empty+'</p>';
  const series=(Array.isArray(cfg.project_categories)?cfg.project_categories:[]).filter(g=>by(g).length).map(g=>'<a class="feature-card" href="'+url('blog/#topic-'+encodeURIComponent(g))+'"><b>'+esc(g)+' 技术专题</b><p>'+by(g).length+' 篇已有笔记，整理相关实践、排查与使用经验。</p><span class="arrow">浏览专题 →</span></a>').join('');
  const seriesSection=series?'<div class="sectionhead"><h2>技术专题</h2></div><div class="page-grid">'+series+'</div>':'';
  add('projects/index.html',makePage({heading:'项目',group:'项目',body:intro(cfg.projects_title||'项目',cfg.projects_intro||'记录你的项目与作品。')+cards(cfg.projects,'暂未添加项目。',true)+seriesSection+footer,canonical:absolute('projects/')}));
  add('links/index.html',makePage({heading:'友链',group:'友链',body:intro('友链与资源','值得反复访问的个人博客与技术资源。')+'<div class="sectionhead"><h2>个人友链</h2></div>'+cards(cfg.friends,'暂未添加个人友链。')+'<div class="sectionhead"><h2>技术资源</h2></div>'+cards(cfg.resources,'暂未添加。',false,true)+footer,canonical:absolute('links/')}));
  const about=locals.pages.toArray().find(p=>p.path==='about/index.html'||p.path==='about/');
  const aboutBody=about?.content?(cfg.about_custom_layout?about.content:'<div class="feature-card">'+about.content+'</div>'):'<div class="feature-card"><h2>'+esc(author)+'</h2><p>'+esc(cfg.profile?.intro||site.description||tagline)+'</p><p>Powered by Hexo · Theme Pine</p></div>';
  add('about/index.html',makePage({heading:'关于',group:'关于',body:intro(cfg.about_title||'关于',cfg.about_intro||tagline)+aboutBody+footer,canonical:absolute('about/')}));
  entries.forEach((e,i)=>{
    let html=e.p.content.replace(/href="([^"#?]+)([^"]*)"/g,(all,path,suffix)=>linkMap.has(path)?'href="'+linkMap.get(path)+suffix+'"':all);
    let toc=[];html.replace(/<h([1-6])\b[^>]*\bid="([^"]+)"[^>]*>([\s\S]*?)<\/h\1>/gi,(_,level,id,t)=>{toc.push('<a class="level'+level+'" href="#'+esc(id)+'">'+t.replace(/<[^>]+>/g,'')+'</a>');return _});
    const photos=Array.isArray(e.p.photos)?e.p.photos.map(asset).filter(Boolean):[];
    const gallery=photos.length?'<div class="post-gallery">'+photos.map(src=>'<img src="'+esc(src)+'" alt="" loading="lazy">').join('')+'</div>':'';
    const postTags=cfg.article_tags===false?[]:articleTags(e);
    const tags=postTags.length?'<div class="article-tags" aria-label="文章标签">'+postTags.map(t=>{const record=tagIndex.get(hexo.route.format(t.path));return tagEnabled&&record?tagPill(record,false):'<span>'+esc(t.name)+'</span>'}).join('')+'</div>':'';
    const date=fmt(e);
    const pv=counter?'<span title="页面访问量">阅读量 <span id="busuanzi_value_page_pv">统计中…</span></span>':'';
    const metrics='<div class="article-meta-bottom"><div class="metrics"><span>发布于 '+date+'</span>'+pv+'</div><div class="meta-actions"><button class="share-button" data-url="'+esc(entryAbs(e))+'">分享文章</button><button class="copy-link" data-url="'+esc(entryAbs(e))+'">复制链接</button></div></div>';
    let comments='';
    if(globalComments.enable&&globalComments.repo&&globalComments.repo_id&&globalComments.category_id){comments='<section class="comments-panel"><h2>评论</h2><p class="comments-note">使用 GitHub 登录后可发表留言。</p><div class="giscus"></div><script src="https://giscus.app/client.js" data-repo="'+esc(globalComments.repo)+'" data-repo-id="'+esc(globalComments.repo_id)+'" data-category="'+esc(globalComments.category||'Announcements')+'" data-category-id="'+esc(globalComments.category_id)+'" data-mapping="specific" data-term="'+esc(e.slug)+'" data-strict="1" data-reactions-enabled="1" data-input-position="top" data-theme="light" data-lang="zh-CN" data-loading="lazy" crossorigin="anonymous" async></script></section>';}
    const prev=entries[i-1],next=entries[i+1],more='<div class="foot">'+(prev?'<a href="'+esc(entryUrl(prev))+'">← '+esc(prev.title)+'</a>':'<span></span>')+(next?'<a href="'+esc(entryUrl(next))+'">'+esc(next.title)+' →</a>':'')+'</div>';
    add('blog/'+e.slug+'/index.html',makePage({current:e,heading:e.title,group:e.group==='博客'?'文章':e.group,body:gallery+html+metrics+more+comments+footer,meta:esc(author)+' · '+date+tags,toc:toc.join(''),canonical:entryAbs(e)}));
  });
  for(const page of locals.pages.toArray()){
    const path=hexo.route.format(page.path);
    if(!path||generatedRoutes.has(path)||postRoutes.has(path))continue;
    const route=path.replace(/index\.html$/,'').split('/').map(encodeURIComponent).join('/');
    const body=String(page.content||'');
    add(path,makePage({heading:page.title||'页面',group:'页面',body:body+footer,canonical:absolute(route)}));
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
  add('404.html',makePage({heading:'页面未找到',group:'关于',body:intro('404','该页面不存在。')+'<a href="'+url('blog/')+'">返回博客 →</a>'+footer,canonical:absolute('404.html')}));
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
