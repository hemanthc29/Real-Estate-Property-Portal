/* Real Estate Property Portal - Unified JavaScript */

const API_BASE = "http://127.0.0.1:8000";

// --- State Management ---
const AppState = {
  currentUser: JSON.parse(localStorage.getItem("re_user")) || null,
  properties: [],
  agents: [],
  bookings: [],
  inquiries: [],
  wishlist: JSON.parse(localStorage.getItem("re_wishlist")) || [],
  compareList: JSON.parse(localStorage.getItem("re_compare")) || []
};

// Toast Notifications
function showToast(message, type = "success") {
  const container = document.getElementById("toast-container") || createToastContainer();
  const toast = document.createElement("div");
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `
    <span style="font-size: 1.2rem;">${type === 'success' ? '✓' : '⚠️'}</span>
    <span>${message}</span>
  `;
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = "0";
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}

function createToastContainer() {
  const container = document.createElement("div");
  container.id = "toast-container";
  container.className = "toast-container";
  document.body.appendChild(container);
  return container;
}

// --- Navigation Header Dynamic Setup ---
function setupNavbar() {
  const navContainer = document.querySelector(".nav-links");
  if (!navContainer) return;

  const currentPath = window.location.pathname.split("/").pop() || "index.html";

  const userLink = AppState.currentUser
    ? `<a href="customer_dashboard.html" class="${currentPath === 'customer_dashboard.html' ? 'active' : ''}">Dashboard (${AppState.currentUser.full_name.split(' ')[0]})</a>
       <a href="#" onclick="logoutUser(event)">Logout</a>`
    : `<a href="login.html" class="${currentPath === 'login.html' ? 'active' : ''}">Login</a>
       <a href="register.html" class="btn btn-primary btn-sm">Register</a>`;

  navContainer.innerHTML = `
    <li><a href="index.html" class="${currentPath === 'index.html' ? 'active' : ''}">Home</a></li>
    <li><a href="properties.html" class="${currentPath === 'properties.html' ? 'active' : ''}">Properties</a></li>
    <li><a href="bookings.html" class="${currentPath === 'bookings.html' ? 'active' : ''}">Book Visit</a></li>
    <li><a href="inquiries.html" class="${currentPath === 'inquiries.html' ? 'active' : ''}">Inquiries</a></li>
    <li><a href="admin_dashboard.html" class="${currentPath === 'admin_dashboard.html' ? 'active' : ''}">Admin</a></li>
    <li>${userLink}</li>
  `;
}

function logoutUser(e) {
  if (e) e.preventDefault();
  localStorage.removeItem("re_user");
  AppState.currentUser = null;
  showToast("Logged out successfully");
  setTimeout(() => window.location.href = "login.html", 1000);
}

// --- API Service Calls ---

async function fetchAPI(endpoint, options = {}) {
  try {
    const res = await fetch(`${API_BASE}${endpoint}`, {
      headers: { "Content-Type": "application/json" },
      ...options
    });
    if (!res.ok) {
      const errData = await res.json().catch(() => ({ error: "Request failed" }));
      throw new Error(errData.error || `HTTP Error ${res.status}`);
    }
    return await res.json();
  } catch (err) {
    console.error(`API Error (${endpoint}):`, err);
    showToast(err.message, "error");
    throw err;
  }
}

// Customer APIs
const CustomerService = {
  getAll: () => fetchAPI("/customers/"),
  add: (data) => fetchAPI("/customers/add/", { method: "POST", body: JSON.stringify(data) }),
  update: (id, data) => fetchAPI(`/customers/update/${id}/`, { method: "PUT", body: JSON.stringify(data) }),
  delete: (id) => fetchAPI(`/customers/delete/${id}/`, { method: "DELETE" })
};

// Property APIs
const PropertyService = {
  getAll: () => fetchAPI("/properties/"),
  add: (data) => fetchAPI("/properties/add/", { method: "POST", body: JSON.stringify(data) }),
  update: (id, data) => fetchAPI(`/properties/update/${id}/`, { method: "PUT", body: JSON.stringify(data) }),
  delete: (id) => fetchAPI(`/properties/delete/${id}/`, { method: "DELETE" })
};

// Agent APIs
const AgentService = {
  getAll: () => fetchAPI("/agents/"),
  add: (data) => fetchAPI("/agents/add/", { method: "POST", body: JSON.stringify(data) }),
  update: (id, data) => fetchAPI(`/agents/update/${id}/`, { method: "PUT", body: JSON.stringify(data) }),
  delete: (id) => fetchAPI(`/agents/delete/${id}/`, { method: "DELETE" })
};

// Booking APIs
const BookingService = {
  getAll: () => fetchAPI("/bookings/"),
  add: (data) => fetchAPI("/bookings/add/", { method: "POST", body: JSON.stringify(data) }),
  update: (id, data) => fetchAPI(`/bookings/update/${id}/`, { method: "PUT", body: JSON.stringify(data) }),
  delete: (id) => fetchAPI(`/bookings/delete/${id}/`, { method: "DELETE" })
};

// Inquiry APIs
const InquiryService = {
  getAll: () => fetchAPI("/inquiries/"),
  add: (data) => fetchAPI("/inquiries/add/", { method: "POST", body: JSON.stringify(data) }),
  update: (id, data) => fetchAPI(`/inquiries/update/${id}/`, { method: "PUT", body: JSON.stringify(data) }),
  delete: (id) => fetchAPI(`/inquiries/delete/${id}/`, { method: "DELETE" })
};

// --- Wishlist & Compare Helpers ---
function toggleWishlist(propertyId, event) {
  if (event) event.stopPropagation();
  const index = AppState.wishlist.indexOf(propertyId);
  if (index > -1) {
    AppState.wishlist.splice(index, 1);
    showToast("Removed from Wishlist");
  } else {
    AppState.wishlist.push(propertyId);
    showToast("Added to Wishlist");
  }
  localStorage.setItem("re_wishlist", JSON.stringify(AppState.wishlist));
  renderPageSpecifics();
}

function toggleCompare(propertyId, event) {
  if (event) event.stopPropagation();
  const index = AppState.compareList.indexOf(propertyId);
  if (index > -1) {
    AppState.compareList.splice(index, 1);
    showToast("Removed from comparison");
  } else {
    if (AppState.compareList.length >= 3) {
      showToast("You can compare up to 3 properties at a time", "error");
      return;
    }
    AppState.compareList.push(propertyId);
    showToast("Added to comparison");
  }
  localStorage.setItem("re_compare", JSON.stringify(AppState.compareList));
  renderCompareBar();
  renderPageSpecifics();
}

function renderCompareBar() {
  let bar = document.getElementById("compare-bar");
  if (!AppState.compareList.length) {
    if (bar) bar.remove();
    return;
  }
  if (!bar) {
    bar = document.createElement("div");
    bar.id = "compare-bar";
    bar.className = "compare-bar";
    document.body.appendChild(bar);
  }
  bar.innerHTML = `
    <span>Compare Properties (${AppState.compareList.length}/3)</span>
    <button class="btn btn-primary btn-sm" onclick="openCompareModal()">Compare Now</button>
    <button class="btn btn-outline btn-sm" onclick="clearCompare()">Clear</button>
  `;
}

function clearCompare() {
  AppState.compareList = [];
  localStorage.setItem("re_compare", JSON.stringify([]));
  renderCompareBar();
  renderPageSpecifics();
}

function openCompareModal() {
  const selected = AppState.properties.filter(p => AppState.compareList.includes(p.property_id));
  if (!selected.length) return;

  const modal = document.getElementById("compare-modal") || createCompareModal();
  const content = modal.querySelector(".modal-body");

  content.innerHTML = `
    <div style="display: grid; grid-template-columns: repeat(${selected.length}, 1fr); gap: 1.5rem; text-align: center;">
      ${selected.map(p => `
        <div style="background: rgba(15,23,42,0.8); padding: 1rem; border-radius: 8px; border: 1px solid var(--border-color);">
          <img src="${p.image_url}" style="width:100%; height:130px; object-fit:cover; border-radius:6px; margin-bottom:0.75rem;">
          <h4 style="font-size:1rem; margin-bottom:0.5rem;">${p.property_title}</h4>
          <p style="color:var(--accent); font-weight:800; font-size:1.2rem;">₹${Number(p.price).toLocaleString('en-IN')}</p>
          <div style="margin-top:1rem; font-size:0.85rem; color:var(--text-muted); display:flex; flex-direction:column; gap:0.4rem; text-align:left;">
            <div><strong>Type:</strong> ${p.property_type}</div>
            <div><strong>Location:</strong> ${p.location}</div>
            <div><strong>Bedrooms:</strong> ${p.bedrooms} BHK</div>
            <div><strong>Bathrooms:</strong> ${p.bathrooms}</div>
            <div><strong>Area:</strong> ${p.area_sqft} sq.ft</div>
            <div><strong>Status:</strong> ${p.status}</div>
          </div>
        </div>
      `).join('')}
    </div>
  `;
  modal.classList.add("active");
}

function createCompareModal() {
  const modal = document.createElement("div");
  modal.id = "compare-modal";
  modal.className = "modal";
  modal.innerHTML = `
    <div class="modal-content" style="max-width:850px;">
      <button class="modal-close" onclick="this.closest('.modal').classList.remove('active')">&times;</button>
      <h3 style="margin-bottom:1.5rem; font-size:1.4rem;">Property Comparison</h3>
      <div class="modal-body"></div>
    </div>
  `;
  document.body.appendChild(modal);
  return modal;
}

// --- Render Helper for Cards ---
function renderPropertyCard(prop) {
  const isWishlisted = AppState.wishlist.includes(prop.property_id);
  const isCompared = AppState.compareList.includes(prop.property_id);

  const statusClass = prop.status.toLowerCase() === 'available' ? 'badge-available'
                    : prop.status.toLowerCase() === 'sold' ? 'badge-sold' : 'badge-rented';

  return `
    <div class="property-card" onclick="window.location.href='property_details.html?id=${prop.property_id}'">
      <div class="card-img-wrapper">
        <img src="${prop.image_url}" alt="${prop.property_title}" onerror="this.src='https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=800&q=80'">
        <span class="badge ${statusClass}">${prop.status}</span>
        <span class="badge-type">${prop.property_type}</span>
        <button class="wishlist-btn ${isWishlisted ? 'active' : ''}" onclick="toggleWishlist(${prop.property_id}, event)">♥</button>
      </div>
      <div class="card-content">
        <div class="card-price">₹${Number(prop.price).toLocaleString('en-IN')}</div>
        <h3 class="card-title">${prop.property_title}</h3>
        <div class="card-location">📍 ${prop.location}</div>
        <div class="card-specs">
          <span>🛏 ${prop.bedrooms} Beds</span>
          <span>🛁 ${prop.bathrooms} Baths</span>
          <span>📐 ${prop.area_sqft} sqft</span>
        </div>
        <div class="card-actions">
          <a href="property_details.html?id=${prop.property_id}" class="btn btn-outline btn-sm" style="flex:1;">View Details</a>
          <button class="btn ${isCompared ? 'btn-accent' : 'btn-outline'} btn-sm" onclick="toggleCompare(${prop.property_id}, event)">
            ${isCompared ? 'Comparing' : 'Compare'}
          </button>
        </div>
      </div>
    </div>
  `;
}

// --- Dynamic Page Renderers ---
async function renderPageSpecifics() {
  const path = window.location.pathname.split("/").pop() || "index.html";

  if (path === "index.html" || path === "") {
    await initHomePage();
  } else if (path === "properties.html") {
    await initPropertiesPage();
  } else if (path === "property_details.html") {
    await initPropertyDetailsPage();
  } else if (path === "bookings.html") {
    await initBookingsPage();
  } else if (path === "inquiries.html") {
    await initInquiriesPage();
  } else if (path === "customer_dashboard.html") {
    await initCustomerDashboard();
  } else if (path === "admin_dashboard.html") {
    await initAdminDashboard();
  } else if (path === "login.html") {
    initLoginPage();
  } else if (path === "register.html") {
    initRegisterPage();
  }
}

// --- Page Specific Implementations ---

// 1. Home Page
async function initHomePage() {
  try {
    AppState.properties = await PropertyService.getAll();
    const grid = document.getElementById("featured-properties-grid");
    if (grid) {
      const featured = AppState.properties.slice(0, 6);
      grid.innerHTML = featured.map(renderPropertyCard).join("");
    }
  } catch (err) {
    console.error("Home initialization error", err);
  }
}

// Global Property Filter Trigger
function handleSearch(e) {
  if (e) e.preventDefault();
  const location = document.getElementById("search-location")?.value.toLowerCase() || "";
  const type = document.getElementById("search-type")?.value || "";
  const maxPrice = document.getElementById("search-price")?.value || "";

  window.location.href = `properties.html?location=${encodeURIComponent(location)}&type=${encodeURIComponent(type)}&price=${encodeURIComponent(maxPrice)}`;
}

// 2. Properties Page (Listings & Filter)
async function initPropertiesPage() {
  try {
    AppState.properties = await PropertyService.getAll();
    
    // Parse URL search params
    const params = new URLSearchParams(window.location.search);
    const filterLoc = (params.get("location") || "").toLowerCase();
    const filterType = params.get("type") || "";
    const filterPrice = params.get("price") ? Number(params.get("price")) : null;

    // Pre-fill filter inputs if available
    if (document.getElementById("filter-location")) document.getElementById("filter-location").value = params.get("location") || "";
    if (document.getElementById("filter-type")) document.getElementById("filter-type").value = filterType;
    if (document.getElementById("filter-price")) document.getElementById("filter-price").value = params.get("price") || "";

    applyPropertiesFilter(filterLoc, filterType, filterPrice);
  } catch (err) {
    console.error("Properties page load failed", err);
  }
}

function applyPropertiesFilter(loc, type, maxPrice) {
  let filtered = AppState.properties;

  if (loc) {
    filtered = filtered.filter(p => p.location.toLowerCase().includes(loc) || p.property_title.toLowerCase().includes(loc));
  }
  if (type) {
    filtered = filtered.filter(p => p.property_type === type);
  }
  if (maxPrice) {
    filtered = filtered.filter(p => p.price <= maxPrice);
  }

  const grid = document.getElementById("properties-grid");
  const count = document.getElementById("properties-count");

  if (count) count.textContent = `${filtered.length} Properties Found`;
  if (grid) {
    if (filtered.length === 0) {
      grid.innerHTML = `<div style="grid-column: 1/-1; text-align:center; padding:3rem; color:var(--text-muted);">No properties match your filter criteria.</div>`;
    } else {
      grid.innerHTML = filtered.map(renderPropertyCard).join("");
    }
  }
}

// 3. Property Details Page
async function initPropertyDetailsPage() {
  const params = new URLSearchParams(window.location.search);
  const propId = Number(params.get("id")) || 201;

  try {
    const properties = await PropertyService.getAll();
    const prop = properties.find(p => p.property_id === propId) || properties[0];
    const agents = await AgentService.getAll();
    const assignedAgent = agents[0] || { agent_name: "Anil Kumar", phone: "9876541230", email: "anil@realestate.com" };

    const titleEl = document.getElementById("detail-title");
    const locationEl = document.getElementById("detail-location");
    const priceEl = document.getElementById("detail-price");
    const imgEl = document.getElementById("detail-img");
    const specsEl = document.getElementById("detail-specs");
    const agentEl = document.getElementById("detail-agent");

    if (titleEl) titleEl.textContent = prop.property_title;
    if (locationEl) locationEl.textContent = `📍 ${prop.location}`;
    if (priceEl) priceEl.textContent = `₹${Number(prop.price).toLocaleString('en-IN')}`;
    if (imgEl) imgEl.src = prop.image_url;

    if (specsEl) {
      specsEl.innerHTML = `
        <div class="feature-box"><span>Type</span><strong>${prop.property_type}</strong></div>
        <div class="feature-box"><span>Bedrooms</span><strong>${prop.bedrooms} BHK</strong></div>
        <div class="feature-box"><span>Bathrooms</span><strong>${prop.bathrooms}</strong></div>
        <div class="feature-box"><span>Area</span><strong>${prop.area_sqft} sqft</strong></div>
        <div class="feature-box"><span>Status</span><strong>${prop.status}</strong></div>
      `;
    }

    if (agentEl) {
      agentEl.innerHTML = `
        <div class="agent-avatar">${assignedAgent.agent_name.charAt(0)}</div>
        <div>
          <h4 style="font-size:1.1rem; color:var(--text-main);">${assignedAgent.agent_name}</h4>
          <p style="font-size:0.85rem; color:var(--text-muted);">${assignedAgent.specialization || 'Real Estate Consultant'} (${assignedAgent.experience || 5}+ yrs exp)</p>
          <p style="font-size:0.85rem; color:var(--accent); margin-top:0.2rem;">📞 ${assignedAgent.phone} | ✉️ ${assignedAgent.email}</p>
        </div>
      `;
    }

    // Set quick action parameters
    window.currentPropertyDetails = { prop, agent: assignedAgent };

  } catch (err) {
    console.error("Failed loading details", err);
  }
}

// 4. Bookings Page
async function initBookingsPage() {
  const params = new URLSearchParams(window.location.search);
  const defaultPropTitle = params.get("property") || "Luxury 3BHK Apartment";

  const propInput = document.getElementById("booking-property-title");
  if (propInput) propInput.value = defaultPropTitle;

  if (AppState.currentUser) {
    const custInput = document.getElementById("booking-customer-name");
    if (custInput) custInput.value = AppState.currentUser.full_name;
  }

  // Load existing bookings
  await loadBookingsList();
}

async function loadBookingsList() {
  try {
    const bookings = await BookingService.getAll();
    const container = document.getElementById("bookings-list");
    if (container) {
      container.innerHTML = bookings.map(b => `
        <div style="background:var(--bg-card); padding:1.2rem; border-radius:8px; border:1px solid var(--border-color); margin-bottom:1rem;">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:0.5rem;">
            <strong style="color:var(--text-main);">${b.property_title}</strong>
            <span class="badge ${b.booking_status.toLowerCase() === 'completed' ? 'badge-available' : 'badge-rented'}">${b.booking_status}</span>
          </div>
          <p style="font-size:0.9rem; color:var(--text-muted);">Visitor: ${b.customer_name} | Agent: ${b.agent_name}</p>
          <p style="font-size:0.85rem; color:var(--primary); margin-top:0.4rem;">📅 ${b.visit_date} at 🕒 ${b.visit_time}</p>
        </div>
      `).join("");
    }
  } catch (err) {
    console.error("Error loading bookings", err);
  }
}

async function handleBookingSubmit(e) {
  e.preventDefault();
  const data = {
    customer_name: document.getElementById("booking-customer-name").value,
    property_title: document.getElementById("booking-property-title").value,
    visit_date: document.getElementById("booking-visit-date").value,
    visit_time: document.getElementById("booking-visit-time").value,
    agent_name: document.getElementById("booking-agent-name")?.value || "Anil Kumar",
    booking_status: "Scheduled"
  };

  try {
    await BookingService.add(data);
    showToast("Visit scheduled successfully!");
    document.getElementById("booking-form").reset();
    await loadBookingsList();
  } catch (err) {
    showToast("Failed to schedule visit", "error");
  }
}

// 5. Inquiries Page
async function initInquiriesPage() {
  const params = new URLSearchParams(window.location.search);
  const defaultPropTitle = params.get("property") || "Luxury 3BHK Apartment";

  const propInput = document.getElementById("inquiry-property-title");
  if (propInput) propInput.value = defaultPropTitle;

  if (AppState.currentUser) {
    const custInput = document.getElementById("inquiry-customer-name");
    if (custInput) custInput.value = AppState.currentUser.full_name;
  }

  await loadInquiriesList();
}

async function loadInquiriesList() {
  try {
    const inquiries = await InquiryService.getAll();
    const container = document.getElementById("inquiries-list");
    if (container) {
      container.innerHTML = inquiries.map(i => `
        <div style="background:var(--bg-card); padding:1.2rem; border-radius:8px; border:1px solid var(--border-color); margin-bottom:1rem;">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:0.5rem;">
            <strong style="color:var(--text-main);">${i.property_title}</strong>
            <span class="badge ${i.response_status.toLowerCase() === 'responded' ? 'badge-available' : 'badge-rented'}">${i.response_status}</span>
          </div>
          <p style="font-size:0.9rem; color:var(--text-main); margin-bottom:0.5rem;">"${i.message}"</p>
          <p style="font-size:0.8rem; color:var(--text-muted);">Submitted by ${i.customer_name} on ${i.inquiry_date}</p>
        </div>
      `).join("");
    }
  } catch (err) {
    console.error("Error loading inquiries", err);
  }
}

async function handleInquirySubmit(e) {
  e.preventDefault();
  const data = {
    customer_name: document.getElementById("inquiry-customer-name").value,
    property_title: document.getElementById("inquiry-property-title").value,
    message: document.getElementById("inquiry-message").value,
    inquiry_date: new Date().toISOString().split("T")[0],
    response_status: "Pending"
  };

  try {
    await InquiryService.add(data);
    showToast("Inquiry submitted successfully!");
    document.getElementById("inquiry-form").reset();
    await loadInquiriesList();
  } catch (err) {
    showToast("Failed to submit inquiry", "error");
  }
}

// 6. Customer Dashboard
async function initCustomerDashboard() {
  if (!AppState.currentUser) {
    showToast("Please login to view dashboard", "error");
    setTimeout(() => window.location.href = "login.html", 1000);
    return;
  }

  const welcomeName = document.getElementById("dashboard-user-name");
  if (welcomeName) welcomeName.textContent = AppState.currentUser.full_name;

  try {
    // Saved Properties
    const allProperties = await PropertyService.getAll();
    const saved = allProperties.filter(p => AppState.wishlist.includes(p.property_id));
    const savedGrid = document.getElementById("saved-properties-grid");
    if (savedGrid) {
      savedGrid.innerHTML = saved.length 
        ? saved.map(renderPropertyCard).join("") 
        : `<p style="color:var(--text-muted); grid-column:1/-1;">No saved properties in your wishlist yet.</p>`;
    }

    // Bookings
    const allBookings = await BookingService.getAll();
    const userBookings = allBookings.filter(b => b.customer_name.toLowerCase() === AppState.currentUser.full_name.toLowerCase());
    const bookingsList = document.getElementById("customer-bookings");
    if (bookingsList) {
      bookingsList.innerHTML = userBookings.length ? userBookings.map(b => `
        <tr style="border-bottom:1px solid var(--border-color);">
          <td>${b.booking_id}</td>
          <td>${b.property_title}</td>
          <td>${b.visit_date} at ${b.visit_time}</td>
          <td>${b.agent_name}</td>
          <td><span class="badge badge-available">${b.booking_status}</span></td>
        </tr>
      `).join("") : `<tr><td colspan="5" style="text-align:center; color:var(--text-muted);">No bookings found.</td></tr>`;
    }

    // Inquiries
    const allInquiries = await InquiryService.getAll();
    const userInquiries = allInquiries.filter(i => i.customer_name.toLowerCase() === AppState.currentUser.full_name.toLowerCase());
    const inquiriesList = document.getElementById("customer-inquiries");
    if (inquiriesList) {
      inquiriesList.innerHTML = userInquiries.length ? userInquiries.map(i => `
        <tr style="border-bottom:1px solid var(--border-color);">
          <td>${i.inquiry_id}</td>
          <td>${i.property_title}</td>
          <td>${i.message}</td>
          <td>${i.inquiry_date}</td>
          <td><span class="badge badge-rented">${i.response_status}</span></td>
        </tr>
      `).join("") : `<tr><td colspan="5" style="text-align:center; color:var(--text-muted);">No inquiries found.</td></tr>`;
    }

  } catch (err) {
    console.error("Dashboard error", err);
  }
}

// 7. Admin Dashboard (Full CRUD)
async function initAdminDashboard() {
  await loadAdminCustomers();
  await loadAdminProperties();
  await loadAdminAgents();
  await loadAdminBookings();
  await loadAdminInquiries();
}

function switchAdminTab(tabName) {
  document.querySelectorAll(".tab-btn").forEach(btn => btn.classList.remove("active"));
  document.querySelectorAll(".tab-content").forEach(content => content.classList.remove("active"));

  document.querySelector(`[onclick="switchAdminTab('${tabName}')"]`)?.classList.add("active");
  document.getElementById(`admin-tab-${tabName}`)?.classList.add("active");
}

// Customers Table & CRUD
async function loadAdminCustomers() {
  try {
    const customers = await CustomerService.getAll();
    const tbody = document.getElementById("admin-customers-tbody");
    if (tbody) {
      tbody.innerHTML = customers.map(c => `
        <tr>
          <td>${c.customer_id}</td>
          <td>${c.full_name}</td>
          <td>${c.email}</td>
          <td>${c.phone}</td>
          <td>${c.city}</td>
          <td>
            <button class="btn btn-outline btn-sm" onclick="deleteCustomerAdmin(${c.customer_id})">Delete</button>
          </td>
        </tr>
      `).join("");
    }
  } catch (err) {}
}

async function deleteCustomerAdmin(id) {
  if (confirm(`Are you sure you want to delete Customer #${id}?`)) {
    await CustomerService.delete(id);
    showToast("Customer deleted");
    await loadAdminCustomers();
  }
}

// Properties Table & CRUD
async function loadAdminProperties() {
  try {
    const properties = await PropertyService.getAll();
    const tbody = document.getElementById("admin-properties-tbody");
    if (tbody) {
      tbody.innerHTML = properties.map(p => `
        <tr>
          <td>${p.property_id}</td>
          <td>${p.property_title}</td>
          <td>${p.property_type}</td>
          <td>${p.location}</td>
          <td>₹${Number(p.price).toLocaleString('en-IN')}</td>
          <td><span class="badge ${p.status.toLowerCase() === 'available' ? 'badge-available' : 'badge-rented'}">${p.status}</span></td>
          <td>
            <button class="btn btn-outline btn-sm" onclick="deletePropertyAdmin(${p.property_id})">Delete</button>
          </td>
        </tr>
      `).join("");
    }
  } catch (err) {}
}

async function deletePropertyAdmin(id) {
  if (confirm(`Are you sure you want to delete Property #${id}?`)) {
    await PropertyService.delete(id);
    showToast("Property deleted");
    await loadAdminProperties();
  }
}

async function handleAddPropertyAdmin(e) {
  e.preventDefault();
  const data = {
    property_id: Number(document.getElementById("admin-prop-id").value),
    property_title: document.getElementById("admin-prop-title").value,
    property_type: document.getElementById("admin-prop-type").value,
    location: document.getElementById("admin-prop-location").value,
    price: Number(document.getElementById("admin-prop-price").value),
    bedrooms: Number(document.getElementById("admin-prop-beds").value),
    bathrooms: Number(document.getElementById("admin-prop-baths").value),
    area_sqft: Number(document.getElementById("admin-prop-area").value),
    status: document.getElementById("admin-prop-status").value,
    image_url: document.getElementById("admin-prop-img").value || "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=800&q=80"
  };

  try {
    await PropertyService.add(data);
    showToast("Property added successfully!");
    document.getElementById("admin-add-property-form").reset();
    document.getElementById("add-property-modal").classList.remove("active");
    await loadAdminProperties();
  } catch (err) {
    showToast("Failed to add property", "error");
  }
}

// Agents Table & CRUD
async function loadAdminAgents() {
  try {
    const agents = await AgentService.getAll();
    const tbody = document.getElementById("admin-agents-tbody");
    if (tbody) {
      tbody.innerHTML = agents.map(a => `
        <tr>
          <td>${a.agent_id}</td>
          <td>${a.agent_name}</td>
          <td>${a.phone}</td>
          <td>${a.email}</td>
          <td>${a.experience} yrs</td>
          <td>${a.specialization}</td>
          <td>
            <button class="btn btn-outline btn-sm" onclick="deleteAgentAdmin(${a.agent_id})">Delete</button>
          </td>
        </tr>
      `).join("");
    }
  } catch (err) {}
}

async function deleteAgentAdmin(id) {
  if (confirm(`Are you sure you want to delete Agent #${id}?`)) {
    await AgentService.delete(id);
    showToast("Agent deleted");
    await loadAdminAgents();
  }
}

async function handleAddAgentAdmin(e) {
  e.preventDefault();
  const data = {
    agent_id: Number(document.getElementById("admin-agent-id").value),
    agent_name: document.getElementById("admin-agent-name").value,
    phone: document.getElementById("admin-agent-phone").value,
    email: document.getElementById("admin-agent-email").value,
    experience: Number(document.getElementById("admin-agent-exp").value),
    specialization: document.getElementById("admin-agent-spec").value
  };

  try {
    await AgentService.add(data);
    showToast("Agent added successfully!");
    document.getElementById("admin-add-agent-form").reset();
    document.getElementById("add-agent-modal").classList.remove("active");
    await loadAdminAgents();
  } catch (err) {
    showToast("Failed to add agent", "error");
  }
}

// Bookings Table
async function loadAdminBookings() {
  try {
    const bookings = await BookingService.getAll();
    const tbody = document.getElementById("admin-bookings-tbody");
    if (tbody) {
      tbody.innerHTML = bookings.map(b => `
        <tr>
          <td>${b.booking_id}</td>
          <td>${b.customer_name}</td>
          <td>${b.property_title}</td>
          <td>${b.visit_date} ${b.visit_time}</td>
          <td>${b.agent_name}</td>
          <td>${b.booking_status}</td>
          <td>
            <button class="btn btn-outline btn-sm" onclick="deleteBookingAdmin(${b.booking_id})">Delete</button>
          </td>
        </tr>
      `).join("");
    }
  } catch (err) {}
}

async function deleteBookingAdmin(id) {
  if (confirm(`Delete Booking #${id}?`)) {
    await BookingService.delete(id);
    showToast("Booking deleted");
    await loadAdminBookings();
  }
}

// Inquiries Table
async function loadAdminInquiries() {
  try {
    const inquiries = await InquiryService.getAll();
    const tbody = document.getElementById("admin-inquiries-tbody");
    if (tbody) {
      tbody.innerHTML = inquiries.map(i => `
        <tr>
          <td>${i.inquiry_id}</td>
          <td>${i.customer_name}</td>
          <td>${i.property_title}</td>
          <td>${i.message}</td>
          <td>${i.response_status}</td>
          <td>
            <button class="btn btn-accent btn-sm" onclick="updateInquiryStatus(${i.inquiry_id}, 'Responded')">Respond</button>
            <button class="btn btn-outline btn-sm" onclick="deleteInquiryAdmin(${i.inquiry_id})">Delete</button>
          </td>
        </tr>
      `).join("");
    }
  } catch (err) {}
}

async function updateInquiryStatus(id, newStatus) {
  try {
    const inquiries = await InquiryService.getAll();
    const inq = inquiries.find(i => i.inquiry_id === id);
    if (inq) {
      inq.response_status = newStatus;
      await InquiryService.update(id, inq);
      showToast(`Inquiry #${id} updated to ${newStatus}`);
      await loadAdminInquiries();
    }
  } catch (err) {}
}

async function deleteInquiryAdmin(id) {
  if (confirm(`Delete Inquiry #${id}?`)) {
    await InquiryService.delete(id);
    showToast("Inquiry deleted");
    await loadAdminInquiries();
  }
}

// 8. Auth Pages (Login & Register)
function initLoginPage() {
  const form = document.getElementById("login-form");
  if (!form) return;
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = document.getElementById("login-email").value;
    const pass = document.getElementById("login-password").value;

    try {
      const customers = await CustomerService.getAll();
      const user = customers.find(c => c.email === email && c.password === pass);

      if (user) {
        AppState.currentUser = user;
        localStorage.setItem("re_user", JSON.stringify(user));
        showToast(`Welcome back, ${user.full_name}!`);
        setTimeout(() => window.location.href = "customer_dashboard.html", 1000);
      } else {
        showToast("Invalid email or password", "error");
      }
    } catch (err) {
      showToast("Login failed", "error");
    }
  });
}

function initRegisterPage() {
  const form = document.getElementById("register-form");
  if (!form) return;
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const data = {
      customer_id: Number(document.getElementById("reg-id").value) || Math.floor(100 + Math.random() * 900),
      full_name: document.getElementById("reg-name").value,
      email: document.getElementById("reg-email").value,
      phone: document.getElementById("reg-phone").value,
      city: document.getElementById("reg-city").value,
      password: document.getElementById("reg-password").value
    };

    try {
      await CustomerService.add(data);
      AppState.currentUser = data;
      localStorage.setItem("re_user", JSON.stringify(data));
      showToast("Registration successful!");
      setTimeout(() => window.location.href = "customer_dashboard.html", 1000);
    } catch (err) {
      showToast("Registration failed", "error");
    }
  });
}

// Global Initialization on DOM Load
document.addEventListener("DOMContentLoaded", () => {
  setupNavbar();
  renderCompareBar();
  renderPageSpecifics();
});
