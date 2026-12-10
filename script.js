// If your frontend and backend are hosted on different domains, put your backend URL here.
// Example: const API_BASE_URL = "https://your-api.onrender.com";
const API_BASE_URL = "https://website-1-ddc2.onrender.com";

let destinations = [
  {name:"Dubai",country:"United Arab Emirates",flag:"🇦🇪",region:"Middle East",type:"City • Luxury",cost:{budget:75,moderate:160,luxury:380},spots:["Burj Khalifa","Dubai Mall","Al Fahidi Historic District","Dubai Marina","Desert Safari"],image:"https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=900&q=80"},
  {name:"Paris",country:"France",flag:"🇫🇷",region:"Europe",type:"Art • Romance",cost:{budget:100,moderate:210,luxury:480},spots:["Eiffel Tower","Louvre Museum","Montmartre","Notre-Dame area","Seine River"],image:"https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=900&q=80"},
  {name:"Bali",country:"Indonesia",flag:"🇮🇩",region:"Island",type:"Beach • Nature",cost:{budget:45,moderate:105,luxury:260},spots:["Uluwatu Temple","Tegallalang Rice Terrace","Ubud Art Market","Nusa Dua Beach","Mount Batur"],image:"https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=900&q=80"},
  {name:"Tokyo",country:"Japan",flag:"🇯🇵",region:"Asia",type:"Food • Culture",cost:{budget:85,moderate:180,luxury:420},spots:["Senso-ji Temple","Shibuya Crossing","Meiji Shrine","teamLab Planets","Tsukiji Outer Market"],image:"https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?auto=format&fit=crop&w=900&q=80"},
  {name:"India",country:"India",flag:"🇮🇳",region:"Asia",type:"Culture • Heritage",cost:{budget:35,moderate:85,luxury:220},spots:["Taj Mahal, Agra","Jaipur Amber Fort","Varanasi Ghats","Kerala Backwaters","New Delhi Red Fort"],image:"https://images.unsplash.com/photo-1524492412937-b28074a5d7da?auto=format&fit=crop&w=900&q=80"},
  {name:"Maldives",country:"Maldives",flag:"🇲🇻",region:"Island",type:"Island • Relax",cost:{budget:110,moderate:260,luxury:700},spots:["Malé Old Friday Mosque","Maafushi Island","Bikini Beach","Banana Reef","Vaadhoo Island"],image:"https://images.unsplash.com/photo-1514282401047-d79a71a590e8?auto=format&fit=crop&w=900&q=80"},
  {name:"Nepal",country:"Nepal",flag:"🇳🇵",region:"Asia",type:"Mountains • Adventure",cost:{budget:40,moderate:95,luxury:240},spots:["Phewa Lake, Pokhara","Sarangkot Viewpoint","Boudhanath Stupa","Pashupatinath Temple","Nagarkot"],image:"https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=900&q=80"},
  {name:"Thailand",country:"Thailand",flag:"🇹🇭",region:"Asia",type:"Food • Beaches",cost:{budget:45,moderate:110,luxury:280},spots:["Grand Palace, Bangkok","Wat Arun","Phi Phi Islands","Railay Beach","Chiang Mai Night Bazaar"],image:"https://images.unsplash.com/photo-1528181304800-259b08848526?auto=format&fit=crop&w=900&q=80"},
  {name:"Singapore",country:"Singapore",flag:"🇸🇬",region:"Asia",type:"City • Family",cost:{budget:90,moderate:190,luxury:430},spots:["Gardens by the Bay","Marina Bay Sands","Sentosa Island","Singapore Zoo","Chinatown"],image:"https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=900&q=80"},
  {name:"Switzerland",country:"Switzerland",flag:"🇨🇭",region:"Europe",type:"Alpine • Nature",cost:{budget:130,moderate:260,luxury:600},spots:["Jungfraujoch","Lake Lucerne","Interlaken","Zermatt & Matterhorn","Chapel Bridge"],image:"https://images.unsplash.com/photo-1531366936337-7c912a4589a7?auto=format&fit=crop&w=900&q=80"},
  {name:"Turkey",country:"Türkiye",flag:"🇹🇷",region:"Europe",type:"History • Food",cost:{budget:55,moderate:130,luxury:320},spots:["Hagia Sophia","Blue Mosque","Cappadocia","Grand Bazaar","Pamukkale"],image:"https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?auto=format&fit=crop&w=900&q=80"},
  {name:"Bangladesh",country:"Bangladesh",flag:"🇧🇩",region:"Asia",type:"Nature • Culture",cost:{budget:25,moderate:60,luxury:150},spots:["Sundarbans","Cox’s Bazar","Srimangal Tea Gardens","Sajek Valley","Saint Martin’s Island"],image:"assets/bangladesh-tea-garden.jpg"},
  {name:"Egypt",country:"Egypt",flag:"🇪🇬",region:"Middle East",type:"History • Ancient Wonders",cost:{budget:40,moderate:100,luxury:260},spots:["Giza Pyramids","Egyptian Museum","Karnak Temple","Valley of the Kings","Nile River"],image:"assets/egypt-temple.jpg"}
];

const grid = document.getElementById("destinationGrid");
const destinationSelect = document.getElementById("destination");
const form = document.getElementById("travelForm");
const resultSection = document.getElementById("resultSection");

function renderDestinations(filter="all"){
  const visible = destinations.filter(d => filter==="all" || d.region===filter);
  grid.innerHTML = visible.map(d => `
    <article class="destination-card">
      <div class="destination-photo"><img src="${d.image}" alt="${d.name}" loading="lazy" onerror="this.onerror=null;this.src='https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=900&q=80'"><span class="destination-region">${d.flag} ${d.region}</span></div>
      <div class="destination-copy"><h3>${d.name}</h3><p>${d.type}</p>
      <div class="destination-spots">Top spots: ${d.spots.slice(0,3).join(" · ")}</div>
      <button class="destination-use" type="button" data-destination="${d.name}">Plan this trip →</button></div>
    </article>`).join("");
}
renderDestinations();
destinations.forEach(d => {
  const option=document.createElement("option");
  option.value=d.name; option.textContent=`${d.flag} ${d.name} — ${d.country}`;
  destinationSelect.appendChild(option);
});

document.getElementById("destinationFilters").addEventListener("click",e=>{
  const btn=e.target.closest("[data-filter]"); if(!btn)return;
  document.querySelectorAll(".filter-chip").forEach(x=>x.classList.toggle("active",x===btn));
  renderDestinations(btn.dataset.filter);
});
grid.addEventListener("click",e=>{
  const btn=e.target.closest("[data-destination]"); if(!btn)return;
  destinationSelect.value=btn.dataset.destination;
  document.getElementById("planner").scrollIntoView({behavior:"smooth"});
});

function escapeHTML(value){
  return String(value ?? "").replace(/[&<>"']/g, ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
}
const FX_TO_USD = { USD: 1, BDT: 122, INR: 87, EUR: 0.92, GBP: 0.78 };
const CURRENCY_SYMBOL = { USD: "$", BDT: "৳", INR: "₹", EUR: "€", GBP: "£" };
let displayCurrency = "USD";
function money(value, currency=displayCurrency){
  const amount=Number(value);
  if(!Number.isFinite(amount)) return "Check locally";
  const converted = currency === "USD" ? amount : amount * (FX_TO_USD[currency] || 1);
  return `${CURRENCY_SYMBOL[currency] || "$"}${Math.round(converted).toLocaleString("en-US")}`;
}
function renderAIPlan(data, destination, days, travelers, style, budget){
  displayCurrency = document.getElementById("currency")?.value || "USD";
  const usdTotal=Number(data.budget?.totalEstimate);
  const usdPerPerson=Number(data.budget?.perPersonEstimate);
  const origin=document.getElementById("originCity")?.value.trim() || "Not specified";
  document.getElementById("resultTitle").textContent=data.tripTitle || `${destination.name}, ${destination.country}`;
  document.getElementById("resultSubtitle").textContent=data.summary || `${days} days · ${travelers} traveler(s) · ${style} · ${budget}`;
  const breakdown=Array.isArray(data.budget?.breakdown)?data.budget.breakdown:[];
  const perDay=Number.isFinite(usdTotal)?usdTotal/days:NaN;
  document.getElementById("summaryGrid").innerHTML=`
    <div class="summary-card"><span>Estimated trip total · ${displayCurrency}</span><strong>${money(usdTotal)}</strong><small>Original estimate: ${money(usdTotal,"USD")}</small></div>
    <div class="summary-card"><span>Per person · ${displayCurrency}</span><strong>${money(usdPerPerson)}</strong></div>
    <div class="summary-card"><span>Average per day · ${displayCurrency}</span><strong>${money(perDay)}</strong></div>
    <div class="summary-card"><span>Trip size</span><strong>${days} days · ${travelers} people</strong></div>`;
  const budgetHTML=`<div class="day-card budget-card"><h4>💰 Estimated cost breakdown · ${displayCurrency}</h4>
    ${breakdown.map(item=>`<div class="budget-line"><span>${escapeHTML(item.category)}${item.notes?` — ${escapeHTML(item.notes)}`:""}</span><strong>${money(item.amount)}</strong></div>`).join("")}
    <p class="budget-note">Approximate AI estimates converted using built-in exchange rates, not live FX. Confirm prices before booking.</p></div>`;
  const daysHTML=(Array.isArray(data.itinerary)?data.itinerary:[]).map((day,index)=>{
    const activities=Array.isArray(day.activities)?day.activities:[];
    return `<article class="day-card"><h4>Day ${escapeHTML(day.day || index+1)} · ${escapeHTML(day.title || "Explore")}</h4>
      ${activities.map(a=>`<p><strong>${escapeHTML(a.time || "Suggested time")}: ${escapeHTML(a.place || "Activity")}</strong> — ${escapeHTML(a.description || "")}</p>`).join("")}
      ${day.estimatedDailyCost!=null?`<div class="spot-list"><span>Estimated daily cost: ${money(day.estimatedDailyCost)}</span></div>`:""}</article>`;
  }).join("");
  const tips=Array.isArray(data.travelTips)?data.travelTips:[];
  const savings=Array.isArray(data.savingTips)?data.savingTips:[];
  const packing=Array.isArray(data.packingChecklist)?data.packingChecklist:[];
  const visa=data.visaAndEntryNote || "Check official government sources for current visa and entry requirements.";
  document.getElementById("extraResults").innerHTML=`
    <article class="extra-card"><span>✈️</span><div><small>Starting city</small><strong>${escapeHTML(origin)}</strong><p>${document.getElementById("includeFlights")?.checked?"Flight estimate requested (not live)":"Flights excluded"}</p></div></article>
    <article class="extra-card"><span>🧾</span><div><small>Average daily group cost</small><strong>${money(perDay)}</strong><p>Estimated average for all travelers</p></div></article>
    <article class="extra-card"><span>💡</span><div><small>Money-saving ideas</small><strong>${savings.length} suggestions</strong><p>Ways to reduce trip costs</p></div></article>`;
  document.getElementById("itinerary").innerHTML=budgetHTML+daysHTML+
    (savings.length?`<div class="day-card"><h4>💡 Smart ways to save money</h4>${savings.map(t=>`<p>• ${escapeHTML(t)}</p>`).join("")}</div>`:"")+
    (tips.length?`<div class="day-card"><h4>✦ Helpful travel tips</h4>${tips.map(t=>`<p>• ${escapeHTML(t)}</p>`).join("")}</div>`:"")+
    (packing.length?`<div class="day-card"><h4>🎒 Packing checklist</h4><div class="checklist-grid">${packing.map(t=>`<label><input type="checkbox"><span>${escapeHTML(t)}</span></label>`).join("")}</div></div>`:"")+
    `<div class="day-card"><h4>🛂 Visa & entry reminder</h4><p>${escapeHTML(visa)}</p><p class="budget-note">Visa rules depend on passport nationality. Verify with official immigration sources.</p></div>`+
    (data.disclaimer?`<div class="day-card"><h4>Important estimate notes</h4><p>${escapeHTML(data.disclaimer)}</p></div>`:"");
  const mapQuery=encodeURIComponent(`${destination.name}, ${destination.country}`);
  document.getElementById("mapFrame").src=`https://www.google.com/maps?q=${mapQuery}&output=embed`;
  document.getElementById("mapLink").href=`https://www.google.com/maps/search/?api=1&query=${mapQuery}`;
  resultSection.hidden=false;
  resultSection.scrollIntoView({behavior:"smooth",block:"start"});
}

form.addEventListener("submit",async e=>{
  e.preventDefault();
  const destination=destinations.find(d=>d.name===destinationSelect.value);
  const days=Number(document.getElementById("days").value);
  const travelers=Number(document.getElementById("travelers").value);
  if(!destination){showToast("Please choose a destination.");return;}
  if(!Number.isInteger(days)||days<1||days>14||!Number.isInteger(travelers)||travelers<1||travelers>20){showToast("Please check trip duration and traveler count.");return;}
  const interests=[...document.querySelectorAll(".interest-options input:checked")].map(x=>x.value);
  const submitButton=form.querySelector('button[type="submit"]');
  const originalText=submitButton.innerHTML;
  submitButton.disabled=true;
  submitButton.innerHTML="✦ Creating your AI itinerary…";
  try{
    const response=await fetch(`${API_BASE_URL}/api/plan`,{
      method:"POST",
      headers:{"Content-Type":"application/json"},
      body:JSON.stringify({
        destination:destination.name,
        country:destination.country,
        days,
        travelers,
        budget:document.getElementById("budget").value,
        travelStyle:document.getElementById("travelStyle").value,
        originCity:document.getElementById("originCity")?.value.trim() || "",
        includeFlights:document.getElementById("includeFlights")?.checked ?? false,
        interests
      })
    });
    const payload=await response.json().catch(()=>({}));
    if(!response.ok) throw new Error(payload.error || "Could not create your itinerary. Please try again.");
    renderAIPlan(payload,destination,days,travelers,document.getElementById("travelStyle").value,document.getElementById("budget").value);
  }catch(error){
    console.error(error);
    showToast(error.message || "Could not connect to the AI server.");
  }finally{
    submitButton.disabled=false;
    submitButton.innerHTML=originalText;
  }
});

document.getElementById("printPlan").addEventListener("click",()=>window.print());

// Secure server-backed authentication: HttpOnly cookie, server-side password hashing and OTP verification.
const modal=document.getElementById("loginModal"), authForm=document.getElementById("authForm"), loginButton=document.getElementById("loginOpen");
let authMode="login", pendingEmail="";
function openModal(){modal.hidden=false;document.body.style.overflow="hidden";initGoogleSignIn();}
function closeModal(){modal.hidden=true;document.body.style.overflow="";}
function authView(id){["authEntry","otpForm","forgotForm","resetForm","dashboardView"].forEach(x=>document.getElementById(x).hidden=x!==id);}
function setMessage(id,text,success=false){const el=document.getElementById(id);el.textContent=text;el.className=success?"auth-message success":"auth-message";}
async function api(path,payload={}){
  const r=await fetch(`${API_BASE_URL}${path}`,{method:"POST",credentials:"include",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)});
  const type=r.headers.get("content-type")||"", data=type.includes("application/json")?await r.json():{};
  if(!r.ok)throw new Error(data.error||`Server returned ${r.status}. Check backend deployment.`);
  if(!type.includes("application/json"))throw new Error("The API did not return JSON. Check Netlify API redirect.");
  return data;
}
loginButton.addEventListener("click",openModal); document.getElementById("loginClose").addEventListener("click",closeModal);
modal.addEventListener("click",e=>{if(e.target===modal)closeModal();});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!modal.hidden)closeModal();});
document.querySelectorAll(".auth-tab").forEach(tab=>tab.addEventListener("click",()=>{
  authMode=tab.dataset.mode;document.querySelectorAll(".auth-tab").forEach(t=>t.classList.toggle("active",t===tab));
  document.getElementById("nameField").hidden=authMode!=="signup";document.getElementById("authName").required=authMode==="signup";
  document.getElementById("authPassword").autocomplete=authMode==="signup"?"new-password":"current-password";
  document.getElementById("authSubmit").textContent=authMode==="signup"?"Create account →":"Log in →";
  document.getElementById("forgotOpen").hidden=authMode==="signup";setMessage("authMessage","");
}));
authForm.addEventListener("submit",async e=>{
  e.preventDefault();const button=document.getElementById("authSubmit");button.disabled=true;setMessage("authMessage","");
  try{
    const payload={email:document.getElementById("authEmail").value.trim(),password:document.getElementById("authPassword").value};
    if(authMode==="signup")payload.name=document.getElementById("authName").value.trim();
    const data=await api(`/api/auth/${authMode}`,payload);
    if(authMode==="signup"&&data.verificationRequired){pendingEmail=data.email;document.getElementById("otpCode").value="";authView("otpForm");setMessage("otpMessage",data.message,true);return;}
    finishLogin(data.user);
  }catch(error){setMessage("authMessage",error.message);}finally{button.disabled=false;}
});
document.getElementById("otpForm").addEventListener("submit",async e=>{e.preventDefault();const b=e.submitter;b.disabled=true;try{const d=await api("/api/auth/verify-email",{email:pendingEmail,code:document.getElementById("otpCode").value.trim()});finishLogin(d.user);}catch(err){setMessage("otpMessage",err.message);}finally{b.disabled=false;}});
document.getElementById("backToAuth").addEventListener("click",()=>authView("authEntry"));
document.getElementById("forgotOpen").addEventListener("click",()=>{document.getElementById("forgotEmail").value=document.getElementById("authEmail").value;authView("forgotForm");});
document.getElementById("backToLogin").addEventListener("click",()=>authView("authEntry"));
document.getElementById("forgotForm").addEventListener("submit",async e=>{e.preventDefault();const b=e.submitter;b.disabled=true;pendingEmail=document.getElementById("forgotEmail").value.trim();try{const d=await api("/api/auth/forgot-password",{email:pendingEmail});setMessage("forgotMessage",d.message,true);}catch(err){setMessage("forgotMessage",err.message);}finally{b.disabled=false;}});
document.getElementById("showResetForm").addEventListener("click",()=>{document.getElementById("resetCode").value="";authView("resetForm");});
document.getElementById("resetForm").addEventListener("submit",async e=>{e.preventDefault();const b=e.submitter;b.disabled=true;try{const d=await api("/api/auth/reset-password",{email:pendingEmail,code:document.getElementById("resetCode").value.trim(),password:document.getElementById("newPassword").value});setMessage("resetMessage",d.message,true);setTimeout(()=>authView("authEntry"),1400);}catch(err){setMessage("resetMessage",err.message);}finally{b.disabled=false;}});
function finishLogin(user){setMessage("authMessage",`Welcome, ${user.name}!`,true);showToast(`Welcome, ${user.name}!`);updateAuthUI(user);authView("dashboardView");document.getElementById("dashboardGreeting").textContent=`Welcome, ${user.name}`;document.getElementById("dashboardEmail").textContent=user.email;document.getElementById("securityNote").hidden=true;if(user.role==="admin"&&!document.getElementById("adminNavLink")){const a=document.createElement("a");a.id="adminNavLink";a.href="/admin.html";a.textContent="Admin Dashboard";document.getElementById("mainNav").append(a);}}
function updateAuthUI(user){loginButton.textContent=user?user.name:"Log in";if(!user)document.getElementById("adminNavLink")?.remove();}
document.getElementById("logoutButton").addEventListener("click",async()=>{try{await fetch(`${API_BASE_URL}/api/auth/logout`,{method:"POST",credentials:"include"});updateAuthUI(null);authView("authEntry");closeModal();showToast("You have been logged out.");}catch{showToast("Could not log out. Please try again.");}});
function initGoogleSignIn(){const cfg=window.TRAVELAI_CONFIG||{}, host=document.getElementById("googleSignInButton");if(!host||host.dataset.ready==="1"||!cfg.googleClientId||cfg.googleClientId.includes("PASTE_YOUR"))return;const start=()=>{if(!window.google?.accounts?.id)return;window.google.accounts.id.initialize({client_id:cfg.googleClientId,callback:async response=>{try{const d=await api("/api/auth/google",{credential:response.credential});finishLogin(d.user);}catch(e){setMessage("authMessage",e.message);authView("authEntry");}}});window.google.accounts.id.renderButton(host,{theme:"outline",size:"large",shape:"rectangular",text:"continue_with",width:340});host.dataset.ready="1";};if(window.google?.accounts?.id)start();else setTimeout(start,900);}
(async()=>{try{const r=await fetch(`${API_BASE_URL}/api/auth/me`,{credentials:"include"});if(r.ok){const d=await r.json();updateAuthUI(d.user);}}catch{}})();
function showToast(message){
  const toast=document.getElementById("toast");toast.textContent=message;toast.classList.add("show");
  setTimeout(()=>toast.classList.remove("show"),2800);
}
document.getElementById("menuToggle").addEventListener("click",()=>document.getElementById("mainNav").classList.toggle("open"));
document.querySelectorAll(".main-nav a").forEach(a=>a.addEventListener("click",()=>document.getElementById("mainNav").classList.remove("open")));


// Interactive road map (Leaflet) with global place search and TravelAI destinations.
(async function initTravelMap(){
  const mapElement = document.getElementById("worldMap");
  const picker = document.getElementById("countryPicker");
  const info = document.getElementById("countryInfo");
  const destinationList = document.getElementById("countryDestinations");
  const searchInput = document.getElementById("earthSearch");
  const searchButton = document.getElementById("earthSearchBtn");
  const suggestions = document.getElementById("earthPlaceSuggestions");
  if (!mapElement || !picker || !info || !searchButton || !window.L) return;

  // Keep admin-managed destinations available in the map and planner.
  try {
    const response = await fetch(`${API_BASE_URL}/api/destinations`);
    if (response.ok) {
      const payload = await response.json();
      const managed = (payload.destinations || []).map(d => ({
        name:d.name, country:d.country, flag:"📍", region:d.region||"Other",
        type:"Admin added", cost:{budget:0,moderate:0,luxury:0},
        spots:String(d.attractions||"").split(",").map(x=>x.trim()).filter(Boolean),
        image:d.image_url||"https://images.unsplash.com/photo-150053085085?auto=format&fit=crop&w=900&q=80",
        description:d.description||"", latitude:d.latitude==null?null:Number(d.latitude),
        longitude:d.longitude==null?null:Number(d.longitude)
      }));
      const names = new Set(managed.map(d=>`${d.name.toLowerCase()}|${d.country.toLowerCase()}`));
      destinations = destinations.filter(d=>!names.has(`${d.name.toLowerCase()}|${d.country.toLowerCase()}`)).concat(managed);
      renderDestinations();
      destinationSelect.replaceChildren(new Option("Choose a destination",""));
      destinations.forEach(d=>destinationSelect.add(new Option(`${d.flag||"📍"} ${d.name} — ${d.country}`,d.name)));
    }
  } catch(error){ console.warn("Admin destinations could not be loaded:",error); }

  mapElement.classList.remove("earth-planet-view");
  mapElement.innerHTML = "";
  const map = L.map(mapElement, { zoomControl:true, scrollWheelZoom:true }).setView([20, 0], 2);
  let activeTileLayer = null;
  let tileErrors = 0;
  const esriTiles = L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}", {
    maxZoom:19, attribution:"Tiles © Esri — Sources: Esri, HERE, Garmin, OpenStreetMap contributors, and the GIS user community"
  });
  const cartoTiles = L.tileLayer("https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png", {
    subdomains:"abcd", maxZoom:20, attribution:"© OpenStreetMap contributors © CARTO"
  });
  function useTileLayer(layer){
    if(activeTileLayer) map.removeLayer(activeTileLayer);
    activeTileLayer=layer; tileErrors=0; layer.addTo(map);
    layer.on("tileerror",()=>{
      tileErrors++;
      if(tileErrors>=5 && activeTileLayer===esriTiles){
        console.warn("Esri map tiles unavailable; switching to CARTO basemap.");
        useTileLayer(cartoTiles);
      }
    });
  }
  useTileLayer(esriTiles);
  L.control.scale({imperial:false}).addTo(map);
  let activeMarker = null;
  let activePopup = null;

  const countryCoords = {
    "Bangladesh":[23.8103,90.4125],"Japan":[35.6895,139.6917],"United Arab Emirates":[25.2048,55.2708],
    "France":[48.8566,2.3522],"Indonesia":[-8.4095,115.1889],"India":[20.5937,78.0421],
    "Maldives":[4.1755,73.5093],"Nepal":[28.2096,83.9856],"Thailand":[13.7563,100.5018],
    "Singapore":[1.3521,103.8198],"Switzerland":[46.6863,7.4474],"Türkiye":[41.0082,28.9784],
    "Turkey":[39.9334,32.8597],"Egypt":[30.0444,31.2357],"United States":[39.8283,-98.5795],
    "United Kingdom":[51.5072,-0.1276],"Italy":[41.9028,12.4964],"Spain":[40.4168,-3.7038],
    "Australia":[-33.8688,151.2093],"Canada":[45.4215,-75.6972],"China":[39.9042,116.4074],
    "Brazil":[-15.7801,-47.9292],"Germany":[52.52,13.405],"South Korea":[37.5665,126.978],
    "Saudi Arabia":[24.7136,46.6753],"New Zealand":[-36.8485,174.7633],"South Africa":[-26.2041,28.0473],
    "Greece":[37.9838,23.7275],"Russia":[55.7558,37.6173],"Mexico":[19.4326,-99.1332]
  };

  const curatedPlaces = [];
  destinations.forEach(d=>{
    curatedPlaces.push({label:d.name,query:`${d.name}, ${d.country}`,country:d.country,kind:"destination",coords:Number.isFinite(d.latitude)&&Number.isFinite(d.longitude)?[d.latitude,d.longitude]:null});
    (d.spots||[]).forEach(spot=>curatedPlaces.push({label:spot,query:`${spot}, ${d.country}`,country:d.country,kind:"attraction"}));
  });
  [
    ["Dhaka","Bangladesh",[23.8103,90.4125]],["Chattogram","Bangladesh",[22.3569,91.7832]],["Sylhet","Bangladesh",[24.8949,91.8687]],["Cox's Bazar","Bangladesh",[21.4272,92.0058]],
    ["Kuala Lumpur","Malaysia",[3.139,101.6869]],["Penang","Malaysia",[5.4141,100.3288]],["New York City","United States",[40.7128,-74.006]],["Los Angeles","United States",[34.0522,-118.2437]],
    ["London","United Kingdom",[51.5072,-0.1276]],["Rome","Italy",[41.9028,12.4964]],["Venice","Italy",[45.4408,12.3155]],["Barcelona","Spain",[41.3874,2.1686]],["Madrid","Spain",[40.4168,-3.7038]],
    ["Amsterdam","Netherlands",[52.3676,4.9041]],["Berlin","Germany",[52.52,13.405]],["Munich","Germany",[48.1351,11.582]],["Istanbul","Türkiye",[41.0082,28.9784]],["Cappadocia","Türkiye",[38.6431,34.8289]],
    ["Doha","Qatar",[25.2854,51.531]],["Riyadh","Saudi Arabia",[24.7136,46.6753]],["Mecca","Saudi Arabia",[21.3891,39.8579]],["Sydney","Australia",[-33.8688,151.2093]],["Melbourne","Australia",[-37.8136,144.9631]],
    ["Seoul","South Korea",[37.5665,126.978]],["Osaka","Japan",[34.6937,135.5023]],["Kyoto","Japan",[35.0116,135.7681]],["Beijing","China",[39.9042,116.4074]],["Shanghai","China",[31.2304,121.4737]],
    ["Kathmandu","Nepal",[27.7172,85.324]],["Pokhara","Nepal",[28.2096,83.9856]],["Bangkok","Thailand",[13.7563,100.5018]],["Phuket","Thailand",[7.8804,98.3923]],["Hanoi","Vietnam",[21.0278,105.8342]],
    ["Ho Chi Minh City","Vietnam",[10.8231,106.6297]],["Manila","Philippines",[14.5995,120.9842]],["Cairo","Egypt",[30.0444,31.2357]],["Cape Town","South Africa",[-33.9249,18.4241]],
    ["Rio de Janeiro","Brazil",[-22.9068,-43.1729]],["Toronto","Canada",[43.6532,-79.3832]],["Vancouver","Canada",[49.2827,-123.1207]],["Athens","Greece",[37.9838,23.7275]],
    ["Prague","Czechia",[50.0755,14.4378]],["Vienna","Austria",[48.2082,16.3738]],["Lisbon","Portugal",[38.7223,-9.1393]],["Eiffel Tower","France",[48.8584,2.2945]],["Burj Khalifa","United Arab Emirates",[25.1972,55.2744]],
    ["Taj Mahal","India",[27.1751,78.0421]],["Statue of Liberty","United States",[40.6892,-74.0445]],["Big Ben","United Kingdom",[51.5007,-0.1246]],["Mount Fuji","Japan",[35.3606,138.7274]]
  ].forEach(([label,country,coords])=>curatedPlaces.push({label,query:`${label}, ${country}`,country,kind:"place",coords}));

  function refreshSuggestions(){
    if(!suggestions)return;
    const values=[...new Set([...curatedPlaces.map(p=>p.label),...Object.keys(countryCoords),...[...picker.options].map(o=>o.value).filter(Boolean)])].sort((a,b)=>a.localeCompare(b));
    suggestions.replaceChildren(...values.map(value=>{const option=document.createElement("option");option.value=value;return option;}));
  }
  function updateInfo(title,subtitle,icon="📍",eyebrow="SEARCH RESULT"){
    info.querySelector(".country-info-icon").textContent=icon;
    info.querySelector(".eyebrow").textContent=eyebrow;
    info.querySelector("h3").textContent=title;
    info.querySelector("p").textContent=subtitle;
  }
  function showOnMap(lat,lon,title,subtitle=""){
    if(!Number.isFinite(lat)||!Number.isFinite(lon)) throw new Error("This place did not return valid map coordinates.");
    map.setView([lat,lon],lat===23.8103&&lon===90.4125?7:13,{animate:true,duration:1.1});
    if(activeMarker)map.removeLayer(activeMarker);
    activeMarker=L.marker([lat,lon]).addTo(map);
    const popup=document.createElement("div");
    const strong=document.createElement("strong");strong.textContent=title;
    popup.appendChild(strong);
    if(subtitle){const small=document.createElement("div");small.textContent=subtitle;small.style.marginTop="4px";popup.appendChild(small);}
    activeMarker.bindPopup(popup).openPopup();
    mapElement.scrollIntoView({behavior:"smooth",block:"center"});
  }
  function updateCountryPanel(name){
    const matching=destinations.filter(d=>(d.country||"").toLowerCase()===name.toLowerCase());
    updateInfo(name,matching.length?`${matching.length} TravelAI destination${matching.length>1?"s":""} currently available in this country.`:"Country selected. Search for a city or attraction to explore it on the map.","🌍","SELECTED COUNTRY");
    destinationList.replaceChildren();
    matching.forEach(d=>{
      const button=document.createElement("button");button.type="button";button.className="country-destination";
      const title=document.createElement("strong");title.textContent=`${d.flag||"📍"} ${d.name}`;
      const subtitle=document.createElement("small");subtitle.textContent=(d.spots||[]).slice(0,3).join(" · ")||"Explore destination";
      button.append(title,subtitle);
      button.addEventListener("click",()=>{
        destinationSelect.value=d.name;
        if(Number.isFinite(d.latitude)&&Number.isFinite(d.longitude))showOnMap(d.latitude,d.longitude,d.name,d.country);
        else searchPlace(`${d.name}, ${d.country}`);
        document.getElementById("planner").scrollIntoView({behavior:"smooth"});
      });
      destinationList.appendChild(button);
    });
  }

  function normalizePhoton(data,query){
    const q=query.trim().toLowerCase();
    return (data.features||[]).map(f=>{
      const p=f.properties||{};const coords=f.geometry?.coordinates||[];
      const name=p.name||p.city||p.district||p.state||query;
      const placeCountry=p.country||"";
      const label=[name,p.state,p.country].filter((v,i,a)=>v&&a.indexOf(v)===i).join(", ");
      return {lat:Number(coords[1]),lon:Number(coords[0]),name:label||name,country:placeCountry,exact:String(name).toLowerCase()===q,type:p.type||p.osm_value||"place"};
    }).filter(x=>Number.isFinite(x.lat)&&Number.isFinite(x.lon)).sort((a,b)=>Number(b.exact)-Number(a.exact));
  }
  async function geocode(query){
    let photonError=null;
    try{
      const response=await fetch(`https://photon.komoot.io/api/?q=${encodeURIComponent(query)}&limit=10&lang=en`,{headers:{Accept:"application/json"}});
      if(!response.ok)throw new Error(`Place search returned ${response.status}`);
      const results=normalizePhoton(await response.json(),query);
      if(results.length)return results;
    }catch(error){photonError=error;console.warn("Photon search failed; trying fallback",error);}
    try{
      const response=await fetch(`https://nominatim.openstreetmap.org/search?format=jsonv2&addressdetails=1&limit=8&q=${encodeURIComponent(query)}`,{headers:{Accept:"application/json"}});
      if(!response.ok)throw new Error(`Fallback search returned ${response.status}`);
      const data=await response.json();
      return data.map(item=>({lat:Number(item.lat),lon:Number(item.lon),name:item.name||item.display_name?.split(",")[0]||query,country:item.address?.country||"",type:item.type||"place"})).filter(x=>Number.isFinite(x.lat)&&Number.isFinite(x.lon));
    }catch(error){console.warn("Fallback geocoder failed",error);throw new Error(photonError?"Place search is temporarily unavailable. Please try again shortly.":"Could not find this place. Try adding its country name.");}
  }
  async function searchPlace(query){
    const q=(query||"").trim();if(!q){showToast("Type a city, country or place first.");return;}
    searchButton.disabled=true;searchButton.textContent="Searching…";
    try{
      const countryName=Object.keys(countryCoords).find(n=>n.toLowerCase()===q.toLowerCase());
      if(countryName){const [lat,lon]=countryCoords[countryName];picker.value=countryName;updateCountryPanel(countryName);showOnMap(lat,lon,countryName,"Country overview");showToast(`Showing ${countryName}`);return;}
      const curated=curatedPlaces.find(p=>p.label.toLowerCase()===q.toLowerCase())||curatedPlaces.find(p=>p.label.toLowerCase().includes(q.toLowerCase())&&q.length>=4);
      if(curated?.coords){showOnMap(curated.coords[0],curated.coords[1],curated.label,curated.country);updateInfo(curated.label,`Located in ${curated.country}. The map is centred on this place.`);showToast(`Showing ${curated.label}`);return;}
      const query=curated?.query||q;
      const results=await geocode(query);
      if(!results.length)throw new Error("No matching place found. Try adding the country name.");
      const place=results[0];
      showOnMap(place.lat,place.lon,place.name||q,place.country);
      updateInfo(place.name||q,place.country?`Located in ${place.country}. Zoom and drag the map to explore nearby places.`:"The map is centred on your searched location. Zoom and drag to explore.");
      if(place.country){const option=[...picker.options].find(o=>o.value.toLowerCase()===place.country.toLowerCase());if(option)picker.value=option.value;}
      showToast(`Showing ${place.name||q}`);
    }catch(error){showToast(error.message||"Could not find that place.");}
    finally{searchButton.disabled=false;searchButton.textContent="Show on map ↗";}
  }

  picker.replaceChildren(new Option("Choose a destination country…",""));
  Object.keys(countryCoords).sort((a,b)=>a.localeCompare(b)).forEach(name=>picker.add(new Option(name,name)));
  // Add every country name from the world-atlas list when the dataset is reachable.
  try{
    const response=await fetch("https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json");
    if(response.ok){const topo=await response.json();const names=(topo.objects?.countries?.geometries||[]).map(g=>g.properties?.name).filter(Boolean);
      const existing=new Set([...picker.options].map(o=>o.value));names.sort((a,b)=>a.localeCompare(b)).forEach(n=>{if(!existing.has(n))picker.add(new Option(n,n));});}
  }catch(error){console.warn("Could not load extended country names",error);}
  refreshSuggestions();
  picker.addEventListener("change",()=>{const name=picker.value;if(!name)return;updateCountryPanel(name);if(countryCoords[name])showOnMap(countryCoords[name][0],countryCoords[name][1],name,"Country overview");else searchPlace(name);});
  searchButton.textContent="Show on map ↗";
  searchButton.addEventListener("click",()=>searchPlace(searchInput.value));
  searchInput.addEventListener("keydown",event=>{if(event.key==="Enter"){event.preventDefault();searchPlace(searchInput.value);}});
  // Search and display a location when a user double-clicks the map.
  map.on("dblclick",async event=>{try{const results=await geocode(`${event.latlng.lat.toFixed(4)}, ${event.latlng.lng.toFixed(4)}`);if(results[0]){showOnMap(event.latlng.lat,event.latlng.lng,results[0].name,"Selected map location");updateInfo(results[0].name,"You selected this point on the map.");}}catch(error){console.warn(error);}});
  setTimeout(()=>map.invalidateSize(),250);
  window.addEventListener("resize",()=>map.invalidateSize());
  window.TravelAIMap={search:searchPlace,show:(lat,lon,title)=>showOnMap(lat,lon,title||"Trip location")};
})();
