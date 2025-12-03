/* script.js
   - sample client-side app: sample reports, search, submit report with preview
   - updates charts with Plotly (sample random values for demo)
*/

/* ---------- Sample dataset ---------- */
let reports = [
  { id: 1, category:"Garbage", location:"Main Market", desc:"Overflowing trash near shop 12", status:"Pending", img:"https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400&q=60"},
  { id: 2, category:"Road", location:"College Road", desc:"Large pothole by bus stop", status:"In Progress", img:"https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=400&q=60"},
  { id: 3, category:"Water", location:"Gokul Nagar", desc:"Blocked drain causing water logging", status:"Pending", img:"https://images.unsplash.com/photo-1581579185205-0b6c8b6b13d6?auto=format&fit=crop&w=400&q=60"},
  { id: 4, category:"Garbage", location:"Bus Stand", desc:"Open dumping behind market", status:"Resolved", img:"https://images.unsplash.com/photo-1534081333815-ae5019106622?auto=format&fit=crop&w=400&q=60"}
];

let nextId = 5;

/* ---------- DOM references ---------- */
const reportsFeed = document.getElementById("reportsFeed");
const alertList = document.getElementById("alertList");
const searchBox = document.getElementById("searchBox");
const reportBtn = document.getElementById("reportBtn");
const heroReport = document.getElementById("heroReport");
const modal = document.getElementById("modal");
const modalClose = document.getElementById("modalClose");
const modalCancel = document.getElementById("modalCancel");
const reportForm = document.getElementById("reportForm");
const photoInput = document.getElementById("photoInput");
const preview = document.getElementById("preview");

/* ---------- initialize ---------- */
document.getElementById("year").textContent = new Date().getFullYear();
renderReports();
renderCharts();
setInterval(renderCharts, 4000); // demo auto-update

/* ---------- UI events ---------- */
reportBtn.addEventListener("click", openModal);
heroReport.addEventListener("click", openModal);
modalClose.addEventListener("click", closeModal);
modalCancel.addEventListener("click", closeModal);

searchBox.addEventListener("input", () => {
  const q = searchBox.value.trim().toLowerCase();
  renderReports(q);
});

/* open/close modal */
function openModal(){
  modal.classList.add("open");
}
function closeModal(){
  modal.classList.remove("open");
  reportForm.reset();
  preview.innerHTML = "";
}

/* photo preview */
photoInput.addEventListener("change", (e) => {
  preview.innerHTML = "";
  const file = e.target.files[0];
  if(!file) return;
  const url = URL.createObjectURL(file);
  const img = document.createElement("img");
  img.src = url;
  preview.appendChild(img);
});

/* handle submission */
reportForm.addEventListener("submit", (ev) => {
  ev.preventDefault();
  const category = document.getElementById("category").value;
  const location = document.getElementById("location").value.trim();
  const desc = document.getElementById("desc").value.trim();
  let imgURL = "";

  // if a file selected, use a temporary object-url (client-only)
  if(photoInput.files && photoInput.files[0]){
    imgURL = URL.createObjectURL(photoInput.files[0]);
  } else {
    // fallback placeholder
    imgURL = "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=400&q=60";
  }

  const report = {
    id: nextId++,
    category, location, desc,
    status: "Pending",
    img: imgURL
  };
  reports.unshift(report); // newest first
  renderReports();
  renderCharts();
  closeModal();
});

/* ---------- render reports feed ---------- */
function renderReports(query = "") {
  reportsFeed.innerHTML = "";
  const filtered = reports.filter(r => {
    if(!query) return true;
    return r.location.toLowerCase().includes(query) || r.category.toLowerCase().includes(query) || r.desc.toLowerCase().includes(query);
  });

  filtered.forEach(r => {
    const div = document.createElement("div");
    div.className = "report-card";

    div.innerHTML = `
      <img class="report-thumb" src="${r.img}" alt="thumb" />
      <div class="report-body">
        <div class="report-meta">${r.category} • ${r.location} • <span style="color:${statusColor(r.status)}">${r.status}</span></div>
        <div class="report-desc">${r.desc}</div>
      </div>
      <div style="text-align:right">
        <button class="btn small" onclick="markResolved(${r.id})">✓ Resolve</button>
      </div>
    `;
    reportsFeed.appendChild(div);
  });

  if(filtered.length === 0){
    reportsFeed.innerHTML = `<div style="padding:20px;background:#fff;border-radius:10px;border:1px solid rgba(0,0,0,0.04)">No reports found.</div>`;
  }

  updateAlerts();
}

/* mark resolved (demo only) */
function markResolved(id){
  const rep = reports.find(r => r.id === id);
  if(rep) rep.status = "Resolved";
  renderReports();
  renderCharts();
}

/* ---------- alerts ---------- */
function updateAlerts(){
  alertList.innerHTML = "";
  const high = reports.filter(r => r.category === "Garbage" && r.status !== "Resolved");
  if(high.length === 0){
    alertList.innerHTML = "<li style='color:#276a34;font-weight:600'>✔ All clear — no critical reports</li>";
    return;
  }
  high.slice(0,6).forEach(r => {
    const li = document.createElement("li");
    li.textContent = `🗑 ${r.location} — ${r.desc}`;
    alertList.appendChild(li);
  });
}

/* ---------- CHARTS (Plotly) ---------- */
function renderCharts(){
  // aggregate by area for demo
  const areas = {};
  reports.forEach(r => {
    if(!areas[r.location]) areas[r.location] = { garbage:0, air: Math.floor(Math.random()*200)+20, traffic: Math.floor(Math.random()*80) };
    if(r.category === "Garbage") areas[r.location].garbage += 80; // demo contribution
  });

  const keys = Object.keys(areas).slice(0,8);
  const garbageVals = keys.map(k => areas[k].garbage);
  const airVals = keys.map(k => areas[k].air);
  const trafficVals = keys.map(k => areas[k].traffic);

  // garbage bar
  Plotly.react("garbageChart", [{
    x: keys, y: garbageVals, type: 'bar',
    marker: { color: garbageVals.map(v => v > 200 ? '#FF6B6B' : '#4CAF50') }
  }], {
    margin:{t:30,l:40,r:20,b:60}, paper_bgcolor:'rgba(0,0,0,0)', plot_bgcolor:'rgba(0,0,0,0)',
    yaxis:{title:'Intensity'}, xaxis:{tickangle:-20}
  }, {displayModeBar:false, responsive:true});

  // air line
  Plotly.react("airChart", [{
    x: keys, y: airVals, mode:'lines+markers', line:{color:'#1E88E5',width:3}
  }], {
    margin:{t:30,l:40,r:20,b:60}, paper_bgcolor:'rgba(0,0,0,0)', plot_bgcolor:'rgba(0,0,0,0)',
    yaxis:{title:'PM2.5'}
  }, {displayModeBar:false, responsive:true});

  // traffic
  Plotly.react("trafficChart", [{
    x: keys, y: trafficVals, type:'bar',
    marker:{ color: trafficVals.map(v => v>60 ? '#FF9F43' : '#A8E6A1') }
  }], {
    margin:{t:30,l:40,r:20,b:60}, paper_bgcolor:'rgba(0,0,0,0)', plot_bgcolor:'rgba(0,0,0,0)',
    yaxis:{title:'Traffic Index'}
  }, {displayModeBar:false, responsive:true});
}

/* ---------- small helpers ---------- */
function statusColor(s){
  if(s==="Resolved") return "#2E7D32";
  if(s==="In Progress") return "#F0AD4E";
  return "#B12D2D";
}
