import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";
import { products } from "./products.js";

const $ = (s) => document.querySelector(s);
const money = (n) => new Intl.NumberFormat("ru-RU").format(n) + " сум";
let cart = JSON.parse(localStorage.getItem("monsieur-cart") || "[]");
let activeFilter = "all";

function saveCart(){ localStorage.setItem("monsieur-cart", JSON.stringify(cart)); updateCart(); }
function toast(message){ const el=$("#toast"); el.textContent=message; el.classList.add("show"); setTimeout(()=>el.classList.remove("show"),2200); }
function renderProducts(){
  const term=$("#searchInput").value.trim().toLowerCase();
  const visible=products.filter(p=>(activeFilter==="all"||p.category===activeFilter)&&p.name.toLowerCase().includes(term));
  $("#productGrid").innerHTML=visible.map(p=>`
    <article class="product-card">
      <div class="product-image" style="--glow:${p.glow}">
        <span class="product-tag">${p.tag}</span>
        <img src="${p.image}" alt="${p.name}" loading="lazy">
        <button class="quick-add" data-add="${p.id}" aria-label="Добавить ${p.name} в корзину">+</button>
      </div>
      <div class="product-meta"><div><div class="product-name">${p.name}</div><div class="product-category">${p.categoryLabel}</div></div><div class="product-price">${money(p.price)}</div></div>
    </article>`).join("") || '<p class="empty-cart">ПО ЭТОМУ ЗАПРОСУ НИЧЕГО НЕ НАЙДЕНО.</p>';
}
function addToCart(id){const item=cart.find(x=>x.id===id);if(item)item.qty++;else cart.push({id,qty:1});saveCart();toast("ДОБАВЛЕНО В КОРЗИНУ");}
function updateCart(){
  const count=cart.reduce((s,x)=>s+x.qty,0), total=cart.reduce((s,x)=>s+products.find(p=>p.id===x.id).price*x.qty,0);
  $("#cartCount").textContent=count;$("#drawerCount").textContent=`(${count})`;$("#cartTotal").textContent=money(total);
  if(!cart.length){$("#cartItems").innerHTML='<div class="empty-cart">ТВОЯ КОРЗИНА ПОКА ПУСТА.<br><span>Время это исправить.</span></div>';return;}
  $("#cartItems").innerHTML=cart.map(x=>{const p=products.find(p=>p.id===x.id);return `<div class="cart-row"><img src="${p.image}" alt=""><div><h3>${p.name}</h3><p>${money(p.price)}</p><div class="qty"><button data-qty="${p.id}" data-step="-1">−</button><span>${x.qty}</span><button data-qty="${p.id}" data-step="1">+</button></div></div><button class="remove-item" data-remove="${p.id}" aria-label="Удалить">✕</button></div>`}).join("");
}
function openCart(){ $("#cartDrawer").classList.add("open");$("#overlay").classList.add("show");document.body.classList.add("lock"); }
function closeCart(){ $("#cartDrawer").classList.remove("open");$("#overlay").classList.remove("show");document.body.classList.remove("lock"); }
$("#productGrid").addEventListener("click",e=>{const b=e.target.closest("[data-add]");if(b)addToCart(Number(b.dataset.add));});
$("#cartItems").addEventListener("click",e=>{
 const q=e.target.closest("[data-qty]"),r=e.target.closest("[data-remove]");
 if(q){const id=Number(q.dataset.qty),item=cart.find(x=>x.id===id);item.qty+=Number(q.dataset.step);if(item.qty<=0)cart=cart.filter(x=>x.id!==id);saveCart();}
 if(r){cart=cart.filter(x=>x.id!==Number(r.dataset.remove));saveCart();}
});
$("#filters").addEventListener("click",e=>{const b=e.target.closest("[data-filter]");if(!b)return;activeFilter=b.dataset.filter;document.querySelectorAll(".filter").forEach(x=>x.classList.toggle("active",x===b));renderProducts();});
$("#searchInput").addEventListener("input",renderProducts);
$("#cartOpen").addEventListener("click",openCart);$("#cartClose").addEventListener("click",closeCart);$("#overlay").addEventListener("click",closeCart);
$("#checkoutOpen").addEventListener("click",()=>{if(!cart.length){toast("СНАЧАЛА ДОБАВЬ ТОВАР");return;}closeCart();$("#checkoutModal").classList.add("show");});
$("#checkoutClose").addEventListener("click",()=>$("#checkoutModal").classList.remove("show"));
$("#checkoutModal").addEventListener("click",e=>{if(e.target.id==="checkoutModal")$("#checkoutModal").classList.remove("show");});
$("#checkoutForm").addEventListener("submit",e=>{
 e.preventDefault();if(!cart.length)return;
 const data=Object.fromEntries(new FormData(e.currentTarget).entries());
 const order={number:"MON-"+Date.now().toString().slice(-7),createdAt:new Date().toISOString(),customer:data,items:cart.map(x=>({...x,product:products.find(p=>p.id===x.id)})),total:cart.reduce((s,x)=>s+products.find(p=>p.id===x.id).price*x.qty,0)};
 const orders=JSON.parse(localStorage.getItem("monsieur-orders")||"[]");orders.push(order);localStorage.setItem("monsieur-orders",JSON.stringify(orders));
 cart=[];saveCart();e.currentTarget.reset();$("#checkoutModal").classList.remove("show");toast("ЗАКАЗ "+order.number+" СОХРАНЁН");
 console.info("Demo order saved locally:",order);
});
$("#menuToggle").addEventListener("click",()=>$(".nav").classList.toggle("show"));
document.querySelectorAll(".nav a").forEach(a=>a.addEventListener("click",()=>$(".nav").classList.remove("show")));
renderProducts();updateCart();

// Three.js hero object: abstract chrome/neon sculpture, drag to rotate.
function initThree(){
 const host=$("#three-scene");if(!host)return;
 const scene=new THREE.Scene();
 const camera=new THREE.PerspectiveCamera(38,host.clientWidth/host.clientHeight,.1,100);camera.position.set(0,0,7);
 const renderer=new THREE.WebGLRenderer({alpha:true,antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(host.clientWidth,host.clientHeight);renderer.outputColorSpace=THREE.SRGBColorSpace;host.appendChild(renderer.domElement);
 scene.add(new THREE.AmbientLight(0xffffff,1.25));
 const key=new THREE.PointLight(0xc7ff3d,30,20);key.position.set(3,3,4);scene.add(key);
 const blue=new THREE.PointLight(0x43e8ff,24,20);blue.position.set(-3,-2,3);scene.add(blue);
 const group=new THREE.Group();scene.add(group);
 const geometry=new THREE.TorusKnotGeometry(1.25,.34,180,24,2,5);
 const material=new THREE.MeshPhysicalMaterial({color:0xcbd5e1,metalness:.92,roughness:.18,clearcoat:1,clearcoatRoughness:.08});
 const knot=new THREE.Mesh(geometry,material);group.add(knot);
 const wire=new THREE.Mesh(new THREE.IcosahedronGeometry(2.05,1),new THREE.MeshBasicMaterial({color:0xc7ff3d,wireframe:true,transparent:true,opacity:.13}));group.add(wire);
 let dragging=false,px=0,py=0,targetX=0,targetY=0;
 host.addEventListener("pointerdown",e=>{dragging=true;px=e.clientX;py=e.clientY;host.setPointerCapture(e.pointerId);});
 host.addEventListener("pointermove",e=>{if(!dragging)return;targetY+=(e.clientX-px)*.009;targetX+=(e.clientY-py)*.009;px=e.clientX;py=e.clientY;});
 host.addEventListener("pointerup",()=>dragging=false);host.addEventListener("pointercancel",()=>dragging=false);
 const clock=new THREE.Clock();
 function animate(){requestAnimationFrame(animate);const t=clock.getElapsedTime();if(!dragging){targetY+=.0025;}group.rotation.x+=(targetX-group.rotation.x)*.06;group.rotation.y+=(targetY-group.rotation.y)*.06;knot.rotation.z=Math.sin(t*.35)*.12;wire.rotation.x=-group.rotation.x*.45;wire.rotation.y=-group.rotation.y*.45;renderer.render(scene,camera);}
 animate();
 const resize=new ResizeObserver(()=>{const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h);});resize.observe(host);
}
try{initThree();}catch(err){console.warn("3D scene could not start:",err);}
