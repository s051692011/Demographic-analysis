(() => {
 const views=[
 {id:'reference',zh:'資料參考',en:'DATA REFERENCE',title:'22 縣市人口增減',desc:'先看完整人口資料：每個縣市以 0 為基準，增加向右、減少向左。',component:'bars'},
 {id:'magazine',zh:'雜誌式',en:'MAGAZINE STYLE',title:'Magazine Style｜雜誌式敘事',desc:'透過文章、段落及嵌入圖表，引導讀者理解人口變化。'},
 {id:'annotated',zh:'註解圖表',en:'ANNOTATED CHART',title:'Annotated Chart｜註解圖表',desc:'直接在圖表上標註重點，可切換人口增減率與實際增減人數。'},
 {id:'poster',zh:'分區海報',en:'PARTITIONED POSTER',title:'Partitioned Poster｜分區海報',desc:'以多個視覺區塊並列呈現，跨圖表聚焦同一縣市。'},
 {id:'flow',zh:'流程圖',en:'FLOW CHART',title:'Flow Chart｜人口增減流程',desc:'從 2024 年人口出發，依縣市人口增加或減少分流，再匯總至 2025 年。',component:'flow'},
 {id:'comic',zh:'四格漫畫',en:'COMIC STRIP',title:'Comic Strip｜四格看懂人口變化',desc:'由左至右、由上至下閱讀四格圖表，逐步揭露關鍵差異。',component:'comic'},
 {id:'slides',zh:'投影片',en:'SLIDE SHOW',title:'Slide Show｜四個人口場景',desc:'依序閱讀全國概況、比例排名、實際人數排名與縣市探索。'},
 {id:'film',zh:'動態影片',en:'FILM / ANIMATION',title:'Film / Animation｜人口動態',desc:'透過可播放、暫停和拖曳的兩年轉場比較人口；中間畫面不是實際觀測值。'}
 ];
 const nav=document.getElementById('nav-list'), host=document.getElementById('view-host'), prev=document.getElementById('previous'), next=document.getElementById('next'), standalone=document.getElementById('standalone');let current=-1,vueApp=null,iframe=null;
 views.forEach((v,i)=>{const a=document.createElement('a');a.href='#'+v.id;a.innerHTML=`<span>VIEW ${i}</span><strong>${v.zh}</strong>`;a.title=v.en;nav.append(a);});
 function render(scroll){let index=views.findIndex(v=>'#'+v.id===location.hash);if(index<0)index=0;if(current===index)return;current=index;const v=views[index];
 if(vueApp){vueApp.unmount();vueApp=null;} iframe=null;host.replaceChildren();
 [...nav.children].forEach((a,i)=>{if(i===index)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
 document.getElementById('view-kicker').textContent=`VIEW ${index} · ${v.en}`;document.getElementById('view-title').textContent=v.title;document.getElementById('view-desc').textContent=v.desc;document.getElementById('position').textContent=`${index+1} / ${views.length}`;prev.disabled=index===0;next.disabled=index===views.length-1;
 if(v.component){standalone.hidden=true;const div=document.createElement('div');div.className='vue-view';host.append(div);vueApp=Vue.createApp(window.populationComponents[v.component]);vueApp.mount(div);}else{const path=`views/${v.id}/index.html`;standalone.hidden=!!window.embeddedViews;standalone.href=path;iframe=document.createElement('iframe');iframe.title=v.title;if(window.embeddedViews)iframe.srcdoc=window.embeddedViews[v.id];else iframe.src=path;iframe.height='900';host.append(iframe);}
 if(scroll)document.getElementById('content').scrollIntoView({block:'start',behavior:'instant'});
 }
 window.addEventListener('message',e=>{if(!iframe||e.source!==iframe.contentWindow||e.data?.type!=='population-view-height')return;const height=Number(e.data.height);if(Number.isFinite(height)&&height>0&&height<50000)iframe.style.height=Math.max(550,Math.ceil(height))+'px';});
 prev.onclick=()=>{if(current>0)location.hash=views[current-1].id;};next.onclick=()=>{if(current<views.length-1)location.hash=views[current+1].id;};window.addEventListener('hashchange',()=>{if(location.hash!=='#content')render(true);});render(false);
})();
