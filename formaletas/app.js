const BUSINESS = {
  name: "Formaletas",
  phone: "+573155351298",
  email: "juanforeroanzola1@gmail.com",
  website: "https://formaletas.co",
  logo: ""
};

const PRODUCTS = [
  { id:"p1", title:"Formaleta Modular 120x60", price:480000, image:"https://via.placeholder.com/600x450?text=Formaleta+120x60", category:"modular", stock:8 },
  { id:"p2", title:"Formaleta Curva 90", price:690000, image:"https://via.placeholder.com/600x450?text=Formaleta+Curva", category:"curva", stock:5 },
  { id:"p3", title:"Puntal Telescopico", price:250000, image:"https://via.placeholder.com/600x450?text=Puntal", category:"accesorio", stock:15 },
  { id:"p4", title:"Viga Aluminio 3m", price:410000, image:"https://via.placeholder.com/600x450?text=Viga+3m", category:"vigas", stock:12 },
  { id:"p5", title:"Viga Aluminio 4m", price:520000, image:"https://via.placeholder.com/600x450?text=Viga+4m", category:"vigas", stock:9 },
  { id:"p6", title:"Accesorios de Ensamble", price:90000, image:"https://via.placeholder.com/600x450?text=Accesorios", category:"accesorio", stock:25 }
];

const SUGGESTIONS = {
  modular: [
    "Construcción de muros rectos",
    "División rápida de espacios en obra",
    "Encofrado para cuartos técnicos",
    "Muros perimetrales de edificios",
    "Rehabilitación y ampliación de estructuras",
    "Proyectos con poco tiempo de ejecución"
  ],
  curva: [
    "Encofrado de túneles o pasos vehiculares",
    "Muros curvos ornamentales",
    "Rampas helicoidales",
    "Elementos con geometrías arquitectónicas complejas",
    "Piscinas con forma redonda",
    "Escaleras circulares"
  ],
  accesorio: [
    "Uniones rápidas entre paneles",
    "Refuerzos para mayor estabilidad",
    "Adaptaciones para esquinas",
    "Mejoras en seguridad de apuntalamiento",
    "Ajustes finales del encofrado",
    "Aceleración del armado general"
  ],
  vigas: [
    "Vigas de soporte en losas",
    "Apoyo estructural para cubiertas",
    "Encofrado en puentes pequeños",
    "Soportes para plataformas temporales",
    "Refuerzo de vanos y aberturas",
    "Sistemas horizontales modulares"
  ]
};

const fmtCOP = n => new Intl.NumberFormat("es-CO",{style:"currency",currency:"COP",maximumFractionDigits:0}).format(n);

const cart = JSON.parse(localStorage.getItem("cart") || "{}");

function saveCart(){ localStorage.setItem("cart", JSON.stringify(cart)); }

function cartSnapshot(){
  let total = 0;
  const lines = [];
  Object.keys(cart).forEach(id=>{
    const p = PRODUCTS.find(x=>x.id===id);
    const qty = cart[id];
    if(!p || qty<=0) return;
    lines.push(`${p.title} × ${qty} = ${fmtCOP(p.price*qty)}`);
    total += p.price*qty;
  });
  return { lines, total };
}

function whatsappLink(){
  const snap = cartSnapshot();
  const body = ["Hola, quiero solicitar alquiler:", ...snap.lines.map(l=>"- "+l), `Total: ${fmtCOP(snap.total)}`].join("\n");
  const to = BUSINESS.phone.replace(/\D/g,"");
  return `https://wa.me/${to}?text=${encodeURIComponent(body)}`;
}

function activeNav(){
  const here = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll(".nav-center a").forEach(a=>{
    const href = a.getAttribute("href");
    const file = href.split("/").pop();
    a.classList.toggle("active", file===here);
  });
}

function cartCount(){ return Object.values(cart).reduce((a,b)=>a+(b||0),0); }

function ensureCartBadge(){
  const link = document.querySelector('a[href$="carrito.html"]');
  if(!link) return null;
  let badge = link.querySelector(".cart-badge");
  if(!badge){
    badge = document.createElement("span");
    badge.className = "cart-badge";
    link.appendChild(badge);
  }
  return badge;
}

function updateCartBadge(){
  const badge = ensureCartBadge();
  if(!badge) return;
  const n = cartCount();
  badge.textContent = n;
  badge.hidden = n===0;
}

function showToast(msg, isError){
  const el = document.getElementById("toast");
  if(!el) return;
  el.textContent = msg;
  if(isError) el.classList.add("error"); else el.classList.remove("error");
  el.classList.add("show");
  setTimeout(()=>el.classList.remove("show"), 2000);
}

function bumpBadge(){
  const badge = ensureCartBadge();
  if(!badge) return;
  badge.classList.remove("bump");
  void badge.offsetWidth;
  badge.classList.add("bump");
}

function populateCategories(){
  const select = document.getElementById("categoryFilter");
  if(!select) return;
  if(select.options.length<=1){
    const cats = ["all", ...new Set(PRODUCTS.map(p=>p.category))];
    cats.forEach(c=>{
      const opt = document.createElement("option");
      opt.value = c;
      opt.textContent = c.charAt(0).toUpperCase()+c.slice(1);
      select.appendChild(opt);
    });
  }
}

function renderProducts(list){
  const grid = document.getElementById("productsGrid");
  if(!grid) return;
  grid.innerHTML = "";
  if(list.length===0){ grid.innerHTML = `<p style="color:#64748b">No hay productos.</p>`; return; }
  const frag = document.createDocumentFragment();
  list.forEach(p=>{
    const card = document.createElement("article");
    card.className = "card";
    card.innerHTML = `
      <div class="thumb"><img loading="lazy" src="${p.image}" alt="${p.title}"></div>
      <div class="card__body">
        <h3 class="card__title">${p.title}</h3>
        <span class="card__meta">${p.category}</span>
        <div style="display:flex;align-items:center;justify-content:space-between;">
          <span class="price">${fmtCOP(p.price)}</span>
          <button class="btn primary" data-info="${p.id}">Ver</button>
        </div>
      </div>
    `;
    frag.appendChild(card);
  });
  grid.appendChild(frag);
}

function applyFilters(){
  const qEl = document.getElementById("searchInput");
  const cEl = document.getElementById("categoryFilter");
  if(!qEl || !cEl) return;
  const q = qEl.value.trim().toLowerCase();
  const cat = cEl.value;
  const filtered = PRODUCTS.filter(p=>{
    const byCat = cat==="all" || p.category===cat;
    const byText = p.title.toLowerCase().includes(q);
    return byCat && byText;
  });
  renderProducts(filtered);
}

function initCatalog(){
  populateCategories();
  const qEl = document.getElementById("searchInput");
  const cEl = document.getElementById("categoryFilter");
  if(qEl){
    let t;
    qEl.addEventListener("input", ()=>{ clearTimeout(t); t=setTimeout(applyFilters,160); });
  }
  if(cEl) cEl.addEventListener("change", applyFilters);
  if(qEl && cEl) applyFilters(); else renderProducts(PRODUCTS);

  const modal = document.getElementById("modal");
  const modalTitle = document.getElementById("modalTitle");
  const modalStock = document.getElementById("modalStock");
  const modalQty = document.getElementById("modalQty");
  const modalAdd = document.getElementById("modalAdd");
  const modalClose = document.getElementById("modalClose");

  function openModal(p){
    const inCart = cart[p.id] || 0;
    const remaining = p.stock - inCart;
    if(remaining<=0){ showToast("Sin stock disponible", true); return; }
    modalTitle.textContent = p.title;
    modalStock.textContent = "Stock disponible: " + remaining;
    modalQty.max = remaining;
    modalQty.min = 1;
    modalQty.value = 1;
    modal.dataset.id = p.id;
    modal.hidden = false;
    modal.style.display = "flex";
  }
  function closeModal(){
    modal.hidden = true;
    modal.style.display = "none";
    modal.removeAttribute("data-id");
  }

  document.addEventListener("click", e=>{
    const info = e.target.closest("[data-info]");
    if(info){
      const p = PRODUCTS.find(x=>x.id===info.getAttribute("data-info"));
      if(p) openModal(p);
    }
  });

  if(modalAdd) modalAdd.addEventListener("click", ()=>{
    const id = modal.dataset.id;
    const qty = parseInt(modalQty.value);
    const p = PRODUCTS.find(x=>x.id===id);
    if(!p) return;
    const inCart = cart[id] || 0;
    const remaining = p.stock - inCart;
    if(qty<1 || qty>remaining){ showToast("No hay stock suficiente", true); return; }
    cart[id] = (cart[id]||0) + qty;
    saveCart();
    closeModal();
    updateCartBadge();
    bumpBadge();
    showToast("Producto agregado al carrito ✅");
  });

  if(modalClose) modalClose.addEventListener("click", closeModal);
  if(modal) modal.addEventListener("click", e=>{ if(e.target===modal) closeModal(); });
  document.addEventListener("keydown", e=>{ if(e.key==="Escape" && modal && !modal.hidden) closeModal(); });
}

function showCart(){
  const list = document.getElementById("cartItems");
  const sum = document.getElementById("cartSummary");
  if(!list || !sum) return;
  list.innerHTML = "";
  let total = 0;
  Object.keys(cart).forEach(id=>{
    const p = PRODUCTS.find(x=>x.id===id);
    const qty = cart[id];
    if(!p || qty<=0) return;
    const row = document.createElement("div");
    row.style.display = "flex";
    row.style.alignItems = "center";
    row.style.justifyContent = "space-between";
    row.style.gap = "12px";
    row.innerHTML = `
      <span>${p.title} × ${qty} = ${fmtCOP(p.price*qty)}</span>
      <button class="btn danger" data-remove="${id}">Eliminar</button>
    `;
    list.appendChild(row);
    total += p.price*qty;
  });
  if(total===0) list.innerHTML = `<p style="color:#64748b">Tu carrito está vacío.</p>`;
  sum.innerHTML = `
    <div class="summary-actions">
      <h3>Total: ${fmtCOP(total)}</h3>
      <div class="summary-buttons">
        <button id="suggestBtn" class="btn" ${total===0?"disabled":""}>Sugerencias</button>
        <button id="clearCart" class="btn" ${total===0?"disabled":""}>Vaciar carrito</button>
        <a id="rentBtn" class="btn primary" ${total===0?"aria-disabled='true'":""} target="_blank" href="${whatsappLink()}">Solicitar alquiler</a>
      </div>
    </div>
  `;

  document.addEventListener("click", e=>{
    const del = e.target.closest("[data-remove]");
    if(del){
      const id = del.getAttribute("data-remove");
      if(cart[id]!=null){
        delete cart[id];
        saveCart();
        showCart();
        updateCartBadge();
      }
    }
  });

  const clear = document.getElementById("clearCart");
  if(clear) clear.addEventListener("click", ()=>{
    Object.keys(cart).forEach(k=>delete cart[k]);
    saveCart();
    showCart();
    updateCartBadge();
  });

  const suggest = document.getElementById("suggestBtn");
  if(suggest) suggest.addEventListener("click", ()=>{
    const cats = getCartCategories();
    if(cats.length===0){ showToast("Agrega productos para obtener sugerencias", true); return; }
    const ideas = buildIdeasByCategory(cats);
    openSuggestModal(ideas);
  });
}

function getCartCategories(){
  const set = new Set();
  Object.keys(cart).forEach(id=>{
    const p = PRODUCTS.find(x=>x.id===id);
    if(p) set.add(p.category);
  });
  return Array.from(set);
}

function buildIdeasByCategory(cats){
  const out = {};
  cats.forEach(c=>{ if(SUGGESTIONS[c]) out[c]=SUGGESTIONS[c]; });
  return out;
}

function openSuggestModal(ideas){
  const box = document.getElementById("suggestContent");
  const modal = document.getElementById("suggestModal");
  if(!box || !modal) return;
  box.innerHTML = "";
  Object.keys(ideas).forEach(cat=>{
    const card = document.createElement("div");
    card.className = "suggest-card";
    const h4 = document.createElement("h4");
    h4.textContent = cat.charAt(0).toUpperCase()+cat.slice(1);
    const ul = document.createElement("ul");
    ul.className = "suggest-list";
    ideas[cat].forEach(t=>{ const li=document.createElement("li"); li.textContent=t; ul.appendChild(li); });
    card.appendChild(h4); card.appendChild(ul);
    box.appendChild(card);
  });
  modal.hidden = false;
  modal.style.display = "flex";
}

function closeSuggestModal(){
  const modal = document.getElementById("suggestModal");
  if(!modal) return;
  modal.hidden = true;
  modal.style.display = "none";
}

function downloadSuggestionsPDF(ideas){
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF();
  const brand = BUSINESS.name || "Formaletas";
  const date = new Date().toLocaleDateString("es-CO");
  let y = 28;

  doc.setFillColor(37,99,235);
  doc.rect(0,0,210,22,"F");
  doc.setTextColor(255,255,255);
  doc.setFontSize(16);
  doc.text(brand + " — Sugerencias para tu proyecto", 14, 14);
  doc.setFontSize(11);
  doc.text(date, 196, 14, { align: "right" });
  if(BUSINESS.logo){ try{ doc.addImage(BUSINESS.logo,"PNG",172,5,28,12); }catch(e){} }

  doc.setTextColor(15,23,42);
  doc.setFontSize(12);

  Object.keys(ideas).forEach(cat=>{
    if(y > 270){ doc.addPage(); y = addHeader(doc, brand, date); }
    doc.setFillColor(241,245,249);
    doc.rect(12, y, 186, 8, "F");
    doc.setFont(undefined, "bold");
    doc.text(cat.charAt(0).toUpperCase()+cat.slice(1), 16, y+6);
    y += 12;
    doc.setFont(undefined, "normal");
    ideas[cat].forEach(t=>{
      const lines = doc.splitTextToSize("• " + t, 182);
      lines.forEach(line=>{
        if(y > 285){ doc.addPage(); y = addHeader(doc, brand, date); }
        doc.text(line, 16, y);
        y += 6;
      });
      y += 2;
    });
    y += 2;
  });

  const cats = Object.keys(ideas);
  const totalIdeas = cats.reduce((a,c)=>a+ideas[c].length,0);
  const resumen1 = `Incluye ${totalIdeas} ideas en ${cats.length} categoría(s): ${cats.map(c=>c.charAt(0).toUpperCase()+c.slice(1)).join(", ")}.`;
  const resumen2 = "Úsalas como guía para planear el encofrado, optimizar tiempos y mejorar terminaciones.";

  if(y > 250){ doc.addPage(); y = addHeader(doc, brand, date); }
  doc.setFillColor(241,245,249);
  doc.roundedRect(12, y, 186, 26, 3, 3, "F");
  doc.setFont(undefined, "bold");
  doc.text("Resumen", 16, y+8);
  doc.setFont(undefined, "normal");
  doc.text(doc.splitTextToSize(resumen1, 178), 16, y+16);
  y += 24;
  doc.text(doc.splitTextToSize(resumen2, 178), 16, y);
  y += 10;

  const snap = cartSnapshot();
  if(y > 230){ doc.addPage(); y = addHeader(doc, brand, date); }
  doc.setFont(undefined, "bold");
  doc.text("Resumen del carrito", 14, y+6);
  y += 10;
  doc.setFont(undefined, "normal");
  if(snap.lines.length){
    snap.lines.forEach(line=>{
      if(y > 285){ doc.addPage(); y = addHeader(doc, brand, date); }
      doc.text("• " + line, 16, y);
      y += 6;
    });
    if(y > 285){ doc.addPage(); y = addHeader(doc, brand, date); }
    doc.setFont(undefined, "bold");
    doc.text(`Total: ${fmtCOP(snap.total)}`, 16, y+4);
    y += 12;
  }else{
    doc.text("No hay productos en el carrito.", 16, y);
    y += 10;
  }

  if(y > 240){ doc.addPage(); y = addHeader(doc, brand, date); }
  doc.setDrawColor(226,232,240);
  doc.line(12, y, 198, y);
  y += 8;
  doc.setFontSize(11);
  doc.text(BUSINESS.email || "", 14, y);
  doc.text(BUSINESS.phone || "", 80, y);
  doc.text(BUSINESS.website || "", 150, y);

  const pageCount = doc.internal.getNumberOfPages();
  for(let i=1;i<=pageCount;i++){
    doc.setPage(i);
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(`Página ${i} de ${pageCount}`, 196, 290, { align:"right" });
  }

  doc.save("sugerencias-formaletas.pdf");
}

function addHeader(doc, brand, date){
  doc.setFillColor(37,99,235);
  doc.rect(0,0,210,22,"F");
  doc.setTextColor(255,255,255);
  doc.setFontSize(16);
  doc.text(brand + " — Sugerencias para tu proyecto", 14, 14);
  doc.setFontSize(11);
  doc.text(date, 196, 14, { align: "right" });
  doc.setTextColor(15,23,42);
  doc.setFontSize(12);
  return 28;
}

function init(){
  const y = document.getElementById("year");
  if(y) y.textContent = new Date().getFullYear();
  activeNav();
  ensureCartBadge();
  updateCartBadge();

  if(document.getElementById("productsGrid")) initCatalog();
  if(document.getElementById("cartItems")) showCart();

  const suggestClose = document.getElementById("suggestClose");
  const suggestPdf = document.getElementById("suggestPdf");
  const suggestModal = document.getElementById("suggestModal");
  if(suggestClose) suggestClose.addEventListener("click", closeSuggestModal);
  if(suggestModal) suggestModal.addEventListener("click", e=>{ if(e.target===suggestModal) closeSuggestModal(); });
  if(suggestPdf) suggestPdf.addEventListener("click", ()=>{
    const cats = getCartCategories();
    if(!cats.length){ showToast("Agrega productos para obtener sugerencias", true); return; }
    const ideas = buildIdeasByCategory(cats);
    downloadSuggestionsPDF(ideas);
  });
}

document.readyState==="loading" ? document.addEventListener("DOMContentLoaded", init) : init();
