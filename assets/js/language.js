(() => {
  const scriptURL=document.currentScript&&document.currentScript.src;
  const packRoot=new URL('../i18n/',scriptURL||location.href);
  const selectors=()=>[...document.querySelectorAll('.language-select')];
  const originals=new WeakMap(),lastRendered=new WeakMap();
  const attrOriginals=new WeakMap(),attrRendered=new WeakMap();
  const observedFrames=new WeakSet(),patchedCanvases=new WeakSet();
  const languageNames = {fr:'Français',en:'English',ar:'العربية'};
  function buildLanguageControls(){
    selectors().forEach(select=>{
      const host=select.closest('.language-switcher');
      if(!host||host.querySelector('.language-options'))return;
      const group=document.createElement('div');group.className='language-options';group.setAttribute('role','group');group.setAttribute('aria-label','Langue');
      [['fr','FR'],['en','EN'],['ar','AR']].forEach(([code,label])=>{
        const button=document.createElement('button');button.type='button';button.className='language-option';button.dataset.language=code;button.textContent=label;button.setAttribute('aria-label',languageNames[code]);button.title=languageNames[code];
        button.addEventListener('click',()=>setLanguage(code));group.append(button);
      });
      host.append(group);select.tabIndex=-1;select.setAttribute('aria-hidden','true');
    });
  }
  const offlinePacks={en:null,ar:null};
  const loadPack=lang=>new Promise((resolve,reject)=>{
    const script=document.createElement('script');script.src=new URL(`${lang}.js`,packRoot).href;
    script.onload=()=>{offlinePacks[lang]=window.ENTRE_DEUX_I18N&&window.ENTRE_DEUX_I18N[lang];offlinePacks[lang]?resolve():reject(new Error(`Missing ${lang} pack`));};
    script.onerror=()=>reject(new Error(`Could not load ${lang} pack`));document.head.append(script);
  });
  const packsReady=Promise.all(['en','ar'].map(loadPack)).then(()=>true).catch(()=>false);
  const applyText = (value,lang) => {
    if(lang==='fr')return value;
    const source=value.trim();
    const translated=offlinePacks[lang]?.[source];
    if(translated===undefined)return value;
    const leading=value.match(/^\s*/)?.[0]||'',trailing=value.match(/\s*$/)?.[0]||'';
    return leading+translated+trailing;
  };
  function textNode(node,lang){let src=originals.get(node),last=lastRendered.get(node);if(src===undefined||(last!==undefined&&node.nodeValue!==last)){src=node.nodeValue;originals.set(node,src);}const out=applyText(src,lang);if(node.nodeValue!==out)node.nodeValue=out;lastRendered.set(node,out);}
  function attribute(el,key,lang){let current=el.getAttribute(key);if(current===null)return;let os=attrOriginals.get(el)||{},ls=attrRendered.get(el)||{};if(os[key]===undefined||(ls[key]!==undefined&&current!==ls[key]))os[key]=current;const out=applyText(os[key],lang);if(current!==out)el.setAttribute(key,out);ls[key]=out;attrOriginals.set(el,os);attrRendered.set(el,ls);}
  function patchCanvas(doc){const realm=doc&&doc.defaultView,proto=realm&&realm.CanvasRenderingContext2D&&realm.CanvasRenderingContext2D.prototype;if(!proto||patchedCanvases.has(realm))return;['fillText','strokeText','measureText'].forEach(method=>{const original=proto[method];if(typeof original!=='function')return;proto[method]=function(...args){const lang=realm===window?window.siteLanguage:(realm.parent&&realm.parent.siteLanguage)||'fr';if(typeof args[0]==='string')args[0]=applyText(args[0],lang);if(method!=='measureText')this.direction=lang==='ar'?'rtl':'ltr';return original.apply(this,args);};});patchedCanvases.add(realm);}
  function translateDocument(doc,lang){if(!doc||!doc.body)return;doc.documentElement.lang=lang;doc.documentElement.dir=lang==='ar'?'rtl':'ltr';patchCanvas(doc);const title=doc.querySelector('head title');if(title&&title.firstChild)textNode(title.firstChild,lang);const w=doc.createTreeWalker(doc.body,NodeFilter.SHOW_TEXT);while(w.nextNode()){const n=w.currentNode;if(n.parentElement&&!n.parentElement.closest('script,style,.language-switcher'))textNode(n,lang);}doc.querySelectorAll('[aria-label],[title],[placeholder],[alt],[value]').forEach(el=>['aria-label','title','placeholder','alt','value'].forEach(k=>attribute(el,k,lang)));if(doc.defaultView&&doc.defaultView.Chart&&doc.defaultView.Chart.instances)Object.values(doc.defaultView.Chart.instances).forEach(chart=>{try{chart.update('none');}catch(_e){}});}
  function watchFrames(lang){document.querySelectorAll('iframe').forEach(frame=>{const apply=()=>{try{const doc=frame.contentDocument;if(!doc)return;translateDocument(doc,lang);if(!observedFrames.has(frame)){new MutationObserver(()=>translateDocument(doc,window.siteLanguage||'fr')).observe(doc.body,{childList:true,subtree:true,characterData:true});observedFrames.add(frame);}}catch(_e){}};if(frame.contentDocument&&frame.contentDocument.readyState==='complete')apply();else if(!frame.dataset.languageBound){frame.addEventListener('load',apply);frame.dataset.languageBound='true';}});}
  async function setLanguage(lang){
    if(lang!=='fr'){
      const ready=await packsReady;
      if(!ready||!offlinePacks[lang])lang='fr';
    }
    if(!['fr','en','ar'].includes(lang))lang='fr';
    window.siteLanguage=lang;translateDocument(document,lang);
    selectors().forEach(s=>{s.value=lang;const group=s.closest('.language-switcher')?.querySelector('.language-options');if(group)group.setAttribute('aria-label',languageNames[lang]);});
    document.querySelectorAll('.language-option').forEach(b=>{const active=b.dataset.language===lang;b.setAttribute('aria-pressed',String(active));});
    watchFrames(lang);try{localStorage.setItem('entre-deux-language',lang);}catch(_e){}
  }
  buildLanguageControls();
  let initial='fr';try{initial=localStorage.getItem('entre-deux-language')||'fr';}catch(_e){}setLanguage(initial);
  let pending=false;new MutationObserver(()=>{if(pending)return;pending=true;requestAnimationFrame(()=>{pending=false;setLanguage(window.siteLanguage||'fr');});}).observe(document.body,{childList:true,subtree:true,characterData:true});
})();
