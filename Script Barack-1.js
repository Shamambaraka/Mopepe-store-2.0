(function(){
var NUM="243995713208",$=function(i){return document.getElementById(i)};
var data=JSON.parse($("data").textContent),P=data.products,cat="tout",editId=null,admin=false,assets=null,art=null,busy=false;
var CATS={telephones:"Téléphones",accessoires:"Accessoires",chaussures:"Chaussures",vetements:"Vêtements"};
function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function safeUrl(u){return typeof u==="string"&&(u.indexOf("/_blob/")===0||u.indexOf("https://")===0)?u:""}
function toast(m){var t=$("toast");t.className="toast";t.textContent=m;clearTimeout(toast.h);toast.h=setTimeout(function(){t.className="";t.textContent=""},3500)}

function card(p){
 var img=safeUrl(p.img),th=img?'<img src="'+esc(img)+'" alt="'+esc(p.name)+'" loading="lazy">':esc(p.icon||"🛍️");
 var ad=admin?'<div class="adm"><button data-a="edit" data-id="'+p.id+'">Modifier</button><button data-a="sold" data-id="'+p.id+'">'+(p.sold?"Remettre en vente":"Marquer vendu")+'</button><button data-a="del" data-id="'+p.id+'">Supprimer</button></div>':"";
 return '<article class="card'+(p.sold?" sold":"")+'"><div class="thumb">'+th+'<span class="badge'+(p.sold?" b-sold":"")+'">'+(p.sold?"Vendu":"Disponible")+'</span></div><h3>'+esc(p.name)+'</h3><p>'+esc(p.desc)+'</p><strong class="price">'+esc(p.price||"Prix sur demande")+'</strong>'+(p.sold?'<button disabled>Vendu</button>':'<button data-a="order" data-id="'+p.id+'">Commander</button>')+ad+'</article>';
}
function render(){
 var w=$("q").value.trim().toLowerCase(),L=P.filter(function(p){return(cat==="tout"||p.cat===cat)&&(!w||(p.name+" "+p.desc).toLowerCase().indexOf(w)>-1)});
 $("grid").innerHTML=L.map(card).join("");
 $("count").textContent=L.length+(L.length>1?" produits":" produit");
 $("empty").hidden=L.length>0;$("cs").value=cat;
 Array.prototype.forEach.call($("cb").children,function(b){b.classList.toggle("active",b.dataset.c===cat)});
}
function setCat(c){cat=c;render()}
$("cb").addEventListener("click",function(e){if(e.target.dataset.c)setCat(e.target.dataset.c)});
$("cs").addEventListener("change",function(){setCat(this.value)});
$("q").addEventListener("input",render);
$("sf").addEventListener("submit",function(e){e.preventDefault();render();$("produits").scrollIntoView({behavior:"smooth"})});

/* Commande */
function openOrder(p){
 $("modal").innerHTML='<div class="ov"><form class="dlg" id="of"><h3>Nouvelle commande</h3><p class="sub">'+esc(p.name)+' · '+esc(p.price||"Prix sur demande")+'</p><label>Votre nom<input name="n" required autocomplete="name"></label><label>Votre numéro WhatsApp<input name="t" type="tel" required autocomplete="tel"></label><label>Quantité<input name="q" type="number" min="1" value="1" required></label><label>Message (facultatif)<textarea name="m" rows="2"></textarea></label><div class="row"><button type="button" class="ghost" id="oc">Annuler</button><button class="go">Envoyer la commande</button></div></form></div>';
 $("oc").onclick=closeModal;
 $("of").onsubmit=function(e){
  e.preventDefault();var f=e.target;
  var msg="NOUVELLE COMMANDE – MOPEPE STORE\nProduit : "+p.name+"\nQuantité : "+f.q.value+"\nNom : "+f.n.value+"\nNuméro : "+f.t.value+(f.m.value?"\nMessage : "+f.m.value:"");
  var url="https://wa.me/"+NUM+"?text="+encodeURIComponent(msg);
  $("of").innerHTML='<h3>Commande prête ✔</h3><p class="sub">Appuyez sur le bouton ci-dessous, puis sur « Envoyer » dans WhatsApp pour valider votre commande.</p><div class="row"><a class="wa" href="'+url+'" target="_blank" rel="noopener">Envoyer sur WhatsApp</a><button type="button" class="ghost" id="oc2">Fermer</button></div>';
  $("oc2").onclick=closeModal;
 };
}
function closeModal(){$("modal").innerHTML=""}

/* Sauvegarde : le catalogue est écrit dans la page elle-même */
async function save(msg){
 if(!art){toast("Enregistrement indisponible");return false}
 busy=true;data.products=P;
 var c=document.documentElement.cloneNode(true);
 ["grid","admin","modal","toast"].forEach(function(i){var e=c.querySelector("#"+i);if(e){e.innerHTML="";e.className=e.id==="grid"?"grid":""}});
 Array.prototype.forEach.call(c.querySelectorAll("script:not([data-own])"),function(s){s.remove()});
 c.querySelector("#data").textContent=JSON.stringify(data).replace(/</g,"\\u003c");
 try{await art.publish("<!DOCTYPE html>\n"+c.outerHTML);toast(msg||"Enregistré ✔");return true}
 catch(e){busy=false;if(e&&e.code==="conflict")return false;toast(e&&(e.code==="not_writer"||e.code==="not_granted")?"Lecture seule : vous n’êtes pas responsable":"Échec de l’enregistrement, réessayez");return false}
}
function shrink(file){return new Promise(function(ok,ko){var im=new Image(),u=URL.createObjectURL(file);im.onload=function(){var s=Math.min(1,900/Math.max(im.width,im.height)),c=document.createElement("canvas");c.width=Math.round(im.width*s);c.height=Math.round(im.height*s);c.getContext("2d").drawImage(im,0,0,c.width,c.height);c.toBlob(function(b){URL.revokeObjectURL(u);b?ok(b):ko()},"image/jpeg",.82)};im.onerror=ko;im.src=u})}

/* Espace responsable */
function panel(){
 var p=editId?P.filter(function(x){return x.id===editId})[0]:null;p=p||{name:"",cat:"telephones",desc:"",price:""};
 var opts=Object.keys(CATS).map(function(k){return'<option value="'+k+'"'+(p.cat===k?" selected":"")+'>'+CATS[k]+'</option>'}).join("");
 $("admin").innerHTML='<form class="panel" id="pf"><h3>Espace responsable : '+(editId?"modifier le produit":"publier un produit")+'</h3><p class="sub">Seuls les responsables voient ce bloc. Les visiteurs voient seulement les produits.</p><div class="fg"><label>Nom<input name="n" required value="'+esc(p.name)+'"></label><label>Catégorie<select name="c">'+opts+'</select></label><label>Prix (ex. 120 $)<input name="p" value="'+esc(p.price)+'"></label><label>Photo<input name="f" type="file" accept="image/*"></label></div><label style="margin-top:12px">Description<textarea name="d" rows="2">'+esc(p.desc)+'</textarea></label><div class="row"><button class="go">'+(editId?"Enregistrer les changements":"Publier le produit")+'</button>'+(editId?'<button type="button" class="ghost" id="pc">Annuler</button>':"")+'</div></form>';
 if(editId)$("pc").onclick=function(){editId=null;panel()};
 $("pf").onsubmit=async function(e){
  e.preventDefault();if(busy)return;var f=e.target,item=editId?P.filter(function(x){return x.id===editId})[0]:{id:"p"+Date.now(),icon:"🛍️",img:"",sold:false};
  item.name=f.n.value.trim();item.cat=f.c.value;item.price=f.p.value.trim();item.desc=f.d.value.trim();
  if(f.f.files[0]){
   if(!assets){toast("Envoi de photo indisponible");return}
   try{toast("Envoi de la photo…");var r=await assets.upload(await shrink(f.f.files[0]));item.img=r.url}catch(x){toast("Photo non envoyée, réessayez");return}
  }
  if(!editId)P.unshift(item);
  save(editId?"Produit modifié ✔":"Produit publié ✔");
 };
}
$("grid").addEventListener("click",function(e){
 var b=e.target.closest("button[data-a]");if(!b||busy)return;
 var p=P.filter(function(x){return x.id===b.dataset.id})[0];if(!p)return;
 var a=b.dataset.a;
 if(a==="order")openOrder(p);
 else if(a==="edit"){editId=p.id;panel();$("admin").scrollIntoView({behavior:"smooth"})}
 else if(a==="sold"){p.sold=!p.sold;render();save(p.sold?"Marqué comme vendu ✔":"Remis en vente ✔")}
 else if(a==="del"){
  if(!b.dataset.armed){b.dataset.armed="1";b.textContent="Confirmer ?";setTimeout(function(){b.dataset.armed="";b.textContent="Supprimer"},3000);return}
  P=P.filter(function(x){return x.id!==p.id});render();save("Produit supprimé")
 }
});

render();
(async function(){
 if(!window.claude||!claude.use)return;
 try{
  var u=await claude.use("user");art=await claude.use("artifact");assets=await claude.use("assets");
  admin=!!(art&&assets&&u&&(await u.canEdit())===true);
  if(admin){panel();render()}
 }catch(e){}
})();
})();