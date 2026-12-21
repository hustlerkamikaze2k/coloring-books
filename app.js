(function(){
"use strict";
var app=document.getElementById("app");
var nav=document.getElementById("shelves");
window.PAGES=window.PAGES||{};
var loaded={};
function esc(s){return s.replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}
nav.innerHTML=window.MANIFEST.map(function(b){
  return '<a data-shelf="'+b.slug+'" href="#/shelf/'+b.slug+'"><span>'+esc(b.title)+'</span><span class="side-count">'+b.count+'</span></a>';
}).join("");
var total=window.MANIFEST.reduce(function(n,b){return n+b.count;},0);
var pc=document.getElementById("page-count");
if(pc)pc.textContent=total+" PAGES \u00B7 "+window.MANIFEST.length+" SHELVES";
function setActive(slug){
  nav.querySelectorAll("a").forEach(function(a){a.classList.toggle("active",a.getAttribute("data-shelf")===slug);});
}
function loadBucket(slug){
  if(window.PAGES[slug])return Promise.resolve(window.PAGES[slug]);
  if(loaded[slug])return loaded[slug];
  loaded[slug]=new Promise(function(res,rej){
    var s=document.createElement("script");
    s.src="data/"+slug+".js";
    s.onload=function(){res(window.PAGES[slug]||[]);};
    s.onerror=rej;
    document.head.appendChild(s);
  });
  return loaded[slug];
}
function bucket(slug){return window.MANIFEST.filter(function(b){return b.slug===slug;})[0];}
function card(b,p,img){
  return '<article class="card"><a href="#/page/'+b.slug+"/"+p.id+'">'+
    (img?'<span class="color-me">COLOR ME</span><img loading="lazy" alt="'+esc(p.title)+' coloring page" src="'+img+'">':"")+
    '<div class="t">'+esc(p.title)+"</div></a></article>";
}
function home(){
  document.title="BlackSheep Coloring Books";
  setActive(null);
  app.innerHTML='<h1>BlackSheep Coloring Books</h1><p class="subtitle">Black-and-white pages from the BlackSheepStudios shelves \u2014 creepy, cute, hungry, and giant. Pick a shelf, open a page full size, download it, and color it your way.</p><div class="callout"><strong>How it works:</strong> every page opens full size with a shiny download button and caption space underneath. Print it, color it, and the world gets a little less black-and-white.</div>'+window.MANIFEST.map(function(b){
    return '<section class="shelf"><h2><a href="#/shelf/'+b.slug+'">'+esc(b.title)+'</a> <span class="label count-badge">'+b.count+' PAGES</span></h2>'+
      '<div class="grid" id="grid-'+b.slug+'">'+b.pages.map(function(p){return card(b,p,null);}).join("")+"</div></section>";
  }).join("");
  window.MANIFEST.forEach(function(b){
    loadBucket(b.slug).then(function(pages){
      var g=document.getElementById("grid-"+b.slug);
      if(g)g.innerHTML=pages.map(function(p){return card(b,p,p.img);}).join("");
    });
  });
}
function shelf(slug){
  var b=bucket(slug); if(!b){home();return;}
  document.title=b.title+" — BlackSheep Coloring Books";
  setActive(slug);
  app.innerHTML='<p class="crumb"><a href="#/">Coloring Books</a> \u203A '+esc(b.title)+'</p><h1>'+esc(b.title)+'</h1><p class="subtitle"><span class="label shelf-badge">SHELF</span> <span class="label count-badge">'+b.count+' PAGES</span></p><div class="grid" id="grid"></div>';
  loadBucket(slug).then(function(pages){
    document.getElementById("grid").innerHTML=pages.map(function(p){return card(b,p,p.img);}).join("");
  });
}
function download(p){
  var a=document.createElement("a");
  a.href=p.img;
  a.download=p.id+".webp";
  document.body.appendChild(a); a.click(); a.remove();
}
function page(slug,id){
  var b=bucket(slug); if(!b){home();return;}
  loadBucket(slug).then(function(pages){
    var idx=pages.findIndex(function(p){return p.id===id;});
    if(idx<0){shelf(slug);return;}
    var p=pages[idx];
    var prev=pages[(idx-1+pages.length)%pages.length];
    var next=pages[(idx+1)%pages.length];
    document.title=p.title+" — BlackSheep Coloring Books";
    var capKey="caption:"+slug+"/"+id;
    var cap="";
    try{cap=localStorage.getItem(capKey)||"";}catch(e){}
    setActive(slug);
    app.innerHTML='<div class="viewer"><p class="crumb"><a href="#/">Coloring Books</a> \u203A <a href="#/shelf/'+b.slug+'">'+esc(b.title)+'</a> \u203A '+esc(p.title)+'</p>'+
      "<h1>"+esc(p.title)+"</h1>"+
      '<p class="subtitle"><span class="label shelf-badge">'+esc(b.title.toUpperCase())+'</span> <span class="label count-badge">PAGE '+(idx+1)+' OF '+pages.length+'</span></p>'+
      '<div class="frame"><img class="full" alt="'+esc(p.title)+' coloring page, full size" src="'+p.img+'"></div>'+
      '<div class="caption" contenteditable="true" role="textbox" aria-label="Caption for this page">'+esc(cap)+"</div>"+
      '<div class="actions"><button class="btn" id="dl" type="button">Download page</button>'+
      '<a class="btn alt" href="#/page/'+b.slug+"/"+prev.id+'">← Previous</a>'+
      '<a class="btn alt" href="#/page/'+b.slug+"/"+next.id+'">Next →</a></div></div>';
    document.getElementById("dl").addEventListener("click",function(){download(p);});
    var capEl=app.querySelector(".caption");
    capEl.addEventListener("input",function(){
      try{localStorage.setItem(capKey,capEl.textContent.trim());}catch(e){}
    });
    window.scrollTo(0,0);
  });
}
function route(){
  var h=location.hash.replace(/^#\/?/,"");
  var parts=h.split("/").filter(Boolean);
  if(parts[0]==="shelf"&&parts[1])shelf(parts[1]);
  else if(parts[0]==="page"&&parts[1]&&parts[2])page(parts[1],parts[2]);
  else home();
}
window.addEventListener("hashchange",route);
route();
})();
