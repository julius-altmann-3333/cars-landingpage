const $ = id => document.getElementById(id);

/* ------------------------------------------------------------------
   Storage keys — collection-sync.js on the main page reads the SAME
   key, so anything saved here shows up in the website collection.
------------------------------------------------------------------- */
const PROPERTIES_KEY = "maisonAureliaProperties";
const AGENCY_KEY = "maisonAureliaAgency";

const AGENCY_DEFAULTS = {
  name:"Maison Aurelia",
  tagline:"Exceptional residences for exceptional lives.",
  description:"Maison Aurelia represents rare architectural residences, private estates and exceptional properties across Germany.",
  phone:"+49 351 000 000",
  email:"private@maisonaurelia.com",
  office:"Dresden · Germany",
  logo:""
};

/* The four properties currently hard-coded in the website collection */
const SITE_PROPERTIES = [
  {
    id:"site-villa-07", name:"Villa No. 07", status:"Private Sale",
    city:"Berlin", district:"Grunewald", price:4950000, area:510, beds:6, baths:5,
    description:"", ref:"", published:true,
    image:"https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=900&q=80"
  },
  {
    id:"site-residence-aureum", name:"Residence Aureum", status:"New",
    city:"Munich", district:"Bogenhausen", price:3750000, area:365, beds:4, baths:4,
    description:"", ref:"", published:true,
    image:"https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?auto=format&fit=crop&w=900&q=80"
  },
  {
    id:"site-haus-alster", name:"Haus Alster", status:"Exclusive",
    city:"Hamburg", district:"Alster", price:5200000, area:440, beds:5, baths:4,
    description:"", ref:"", published:true,
    image:"https://images.unsplash.com/photo-1600566753051-f0b89df2dd90?auto=format&fit=crop&w=900&q=80"
  },
  {
    id:"site-villa-elan", name:"Villa Élan", status:"Private Sale",
    city:"Frankfurt", district:"Westend", price:4250000, area:390, beds:5, baths:4,
    description:"", ref:"", published:true,
    image:"https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=900&q=80"
  }
];

let currentImage = "";   // compressed data URL from an uploaded file

/* ---------------- storage helpers ---------------- */

function loadProperties() {
  try {
    const list = JSON.parse(localStorage.getItem(PROPERTIES_KEY));
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
}

function saveProperties(list) {
  localStorage.setItem(PROPERTIES_KEY, JSON.stringify(list));
}

function loadAgency() {
  try {
    return { ...AGENCY_DEFAULTS, ...(JSON.parse(localStorage.getItem(AGENCY_KEY)) || {}) };
  } catch {
    return { ...AGENCY_DEFAULTS };
  }
}

function saveAgency(data) {
  localStorage.setItem(AGENCY_KEY, JSON.stringify(data));
}

/* ---------------- small utilities ---------------- */

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&":"&amp;",
    "<":"&lt;",
    ">":"&gt;",
    '"':"&quot;",
    "'":"&#39;"
  })[char]);
}

function formatPrice(value) {
  return "€ " + Math.round(Number(value) || 0).toLocaleString("en-US");
}

function safeImage(src) {
  src = String(src || "");
  return /^(https?:|data:image\/|[\w./-])/i.test(src) ? src : "";
}

let toastTimer;
function toast(message) {
  const el = $("toast");
  el.textContent = message;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
}

/* ---------------- navigation ---------------- */

function showSection(sectionId) {
  document.querySelectorAll(".section").forEach(section => {
    section.classList.remove("active");
  });

  $(sectionId).classList.add("active");

  document.querySelectorAll(".sidebar a[data-section]").forEach(link => {
    link.classList.toggle("active", link.dataset.section === sectionId);
  });

  if(sectionId === "products") renderTable();
  if(sectionId === "overview") updateStats();
  if(sectionId === "agency") fillAgencyForm();

  window.scrollTo({top:0,behavior:"smooth"});
}

document.querySelectorAll(".sidebar a[data-section]").forEach(link => {
  link.addEventListener("click", e => {
    e.preventDefault();
    showSection(link.dataset.section);
  });
});

/* ---------------- overview ---------------- */

function updateStats() {
  const list = loadProperties();
  const total = list.reduce((sum,p) => sum + Number(p.price || 0), 0);

  $("totalProducts").textContent = list.length;
  $("totalPublished").textContent = list.filter(p => p.published).length;
  $("averagePrice").textContent = formatPrice(list.length ? total / list.length : 0);
  $("portfolioValue").textContent = formatPrice(total);
}

/* ---------------- property table ---------------- */

function renderTable() {
  const list = loadProperties();

  $("productTable").innerHTML = list.map(p => `
    <tr>
      <td>
        <img class="product-thumb" src="${escapeHTML(safeImage(p.image))}" alt="">
      </td>
      <td>
        <strong>${escapeHTML(p.name)}</strong>
        <div class="small muted">
          ${escapeHTML([p.city, p.district].filter(Boolean).join(" · "))}
          ${p.area ? " — " + escapeHTML(p.area) + " m²" : ""}
          ${p.ref ? " — Ref. " + escapeHTML(p.ref) : ""}
        </div>
      </td>
      <td>${p.status ? `<span class="badge badge-gold">${escapeHTML(p.status)}</span>` : ""}</td>
      <td>${formatPrice(p.price)}</td>
      <td>
        <span class="badge ${p.published ? "badge-gold" : "badge-draft"}">
          ${p.published ? "Published" : "Draft"}
        </span>
      </td>
      <td>
        <button class="btn btn-sm btn-outline-gold me-1" title="Edit"
          onclick="editProduct('${escapeHTML(p.id)}')">
          <i class="fa-solid fa-pen"></i>
        </button>
        <button class="btn btn-sm btn-outline-danger" title="Delete"
          onclick="deleteProduct('${escapeHTML(p.id)}')">
          <i class="fa-solid fa-trash"></i>
        </button>
      </td>
    </tr>
  `).join("");

  $("emptyProducts").classList.toggle("d-none", list.length > 0);
}

/* ---------------- form: image handling ---------------- */

function setPreview(src) {
  const img = $("imagePreview");
  if(src) {
    img.src = src;
    img.classList.remove("d-none");
  } else {
    img.removeAttribute("src");
    img.classList.add("d-none");
  }
}

function compressImage(file, maxSide = 1400, quality = 0.82) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();

    img.onload = () => {
      const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL("image/jpeg", quality));
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Image could not be read."));
    };

    img.src = url;
  });
}

$("productImage").addEventListener("change", async e => {
  const file = e.target.files[0];
  if(!file) return;

  if(!file.type.startsWith("image/")) {
    toast("Please select an image file.");
    e.target.value = "";
    return;
  }

  if(file.size > 10 * 1024 * 1024) {
    toast("Please choose an image smaller than 10 MB.");
    e.target.value = "";
    return;
  }

  try {
    currentImage = await compressImage(file);
    $("productImageUrl").value = "";
    setPreview(currentImage);
  } catch {
    toast("This image could not be processed.");
    e.target.value = "";
  }
});

$("productImageUrl").addEventListener("input", e => {
  currentImage = "";
  $("productImage").value = "";
  setPreview(safeImage(e.target.value.trim()));
});

/* ---------------- form: add / edit / delete ---------------- */

function newProduct() {
  resetForm();
  showSection("addProduct");
}

function resetForm() {
  $("productForm").reset();
  $("editId").value = "";
  $("formHeading").textContent = "Add New Property";
  setPreview("");
  currentImage = "";
}

$("productForm").addEventListener("submit", e => {
  e.preventDefault();

  const list = loadProperties();
  const editId = $("editId").value;
  const existing = list.find(p => String(p.id) === editId);

  const property = {
    id: editId || "p" + Date.now(),
    name: $("productName").value.trim(),
    city: $("productCity").value.trim(),
    district: $("productDistrict").value.trim(),
    price: Number($("productPrice").value),
    area: Number($("productArea").value),
    beds: $("productBeds").value === "" ? "" : Number($("productBeds").value),
    baths: $("productBaths").value === "" ? "" : Number($("productBaths").value),
    description: $("productDescription").value.trim(),
    status: $("productStatus").value,
    ref: $("productRef").value.trim(),
    published: $("productPublished").value === "yes",
    image: currentImage || safeImage($("productImageUrl").value.trim()) || ""
  };

  if(!property.name || !property.city ||
     !Number.isFinite(property.price) || property.price < 0 ||
     !Number.isFinite(property.area) || property.area < 0) {
    toast("Please complete all required fields.");
    return;
  }

  if(existing) {
    list[list.indexOf(existing)] = property;
  } else {
    list.push(property);
  }

  try {
    saveProperties(list);
  } catch {
    toast("Could not save. Browser storage is full — try a smaller image or an image URL.");
    return;
  }

  resetForm();
  updateStats();
  renderTable();
  showSection("products");
  toast("Property saved. It is now live in your collection.");
});

function editProduct(id) {
  const p = loadProperties().find(item => String(item.id) === String(id));
  if(!p) return;

  $("editId").value = p.id;
  $("productName").value = p.name || "";
  $("productCity").value = p.city || "";
  $("productDistrict").value = p.district || "";
  $("productPrice").value = p.price ?? "";
  $("productArea").value = p.area ?? "";
  $("productBeds").value = p.beds ?? "";
  $("productBaths").value = p.baths ?? "";
  $("productDescription").value = p.description || "";
  $("productStatus").value = p.status ?? "";
  $("productRef").value = p.ref || "";
  $("productPublished").value = p.published ? "yes" : "no";

  const image = p.image || "";
  if(image.startsWith("data:")) {
    currentImage = image;
    $("productImageUrl").value = "";
  } else {
    currentImage = "";
    $("productImageUrl").value = image;
  }
  $("productImage").value = "";
  setPreview(safeImage(image));

  $("formHeading").textContent = "Edit Property";
  showSection("addProduct");
}

function deleteProduct(id) {
  if(!confirm("Are you sure you want to delete this property?")) return;

  saveProperties(loadProperties().filter(p => String(p.id) !== String(id)));
  renderTable();
  updateStats();
  toast("Property deleted.");
}

/* ---------------- import / export ---------------- */

function loadSiteProperties() {
  const list = loadProperties();
  const known = new Set(list.map(p => p.id));
  const toAdd = SITE_PROPERTIES.filter(p => !known.has(p.id));

  if(!toAdd.length) {
    toast("The website properties are already in your list.");
    return;
  }

  saveProperties(list.concat(toAdd));
  updateStats();
  renderTable();
  toast(toAdd.length + " properties imported.");
}

function exportProperties() {
  /* Only published properties; uploaded images are embedded as data URLs. */
  const data = loadProperties().filter(p => p.published);
  const blob = new Blob([JSON.stringify(data, null, 2)], {type:"application/json"});
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "properties.json";
  a.click();
  URL.revokeObjectURL(a.href);
  toast("properties.json downloaded.");
}

$("importFile").addEventListener("change", e => {
  const file = e.target.files[0];
  if(!file) return;

  const reader = new FileReader();
  reader.onload = () => {
    try {
      const incoming = JSON.parse(reader.result);
      if(!Array.isArray(incoming)) throw new Error();

      const list = loadProperties();
      incoming.forEach(item => {
        if(!item || !item.name) return;
        item.id = item.id || "p" + Date.now() + Math.random().toString(36).slice(2,6);
        const index = list.findIndex(p => p.id === item.id);
        if(index === -1) list.push(item); else list[index] = item;
      });

      saveProperties(list);
      updateStats();
      renderTable();
      toast("Import complete.");
    } catch {
      toast("This file is not a valid properties.json.");
    }
    e.target.value = "";
  };
  reader.readAsText(file);
});

/* ---------------- agency ---------------- */

function fillAgencyForm() {
  const a = loadAgency();
  $("agencyName").value = a.name || "";
  $("agencyTagline").value = a.tagline || "";
  $("agencyDescription").value = a.description || "";
  $("agencyPhone").value = a.phone || "";
  $("agencyEmail").value = a.email || "";
  $("agencyOffice").value = a.office || "";
  $("agencyLogo").value = a.logo || "";
}

$("agencyForm").addEventListener("submit", e => {
  e.preventDefault();

  saveAgency({
    name:$("agencyName").value.trim(),
    tagline:$("agencyTagline").value.trim(),
    description:$("agencyDescription").value.trim(),
    phone:$("agencyPhone").value.trim(),
    email:$("agencyEmail").value.trim(),
    office:$("agencyOffice").value.trim(),
    logo:$("agencyLogo").value.trim()
  });

  toast("Agency information saved.");
});

/* ---------------- init ---------------- */

updateStats();
renderTable();
fillAgencyForm();
