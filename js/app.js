const grid = document.getElementById("productGrid");
const productModal = document.getElementById("productModal");
const productDetail = document.getElementById("productDetail");
const cartDrawer = document.getElementById("cartDrawer");
const checkoutModal = document.getElementById("checkoutModal");
let activeFilter = "All";
let cart = JSON.parse(localStorage.getItem("phonehub-cart") || "[]");
let currentUser = JSON.parse(
  localStorage.getItem("phonehub-current-user") || "null",
);

let sharedState = {
  users: JSON.parse(localStorage.getItem("phonehub-users") || "[]"),
  orders: JSON.parse(localStorage.getItem("phonehub-orders") || "[]"),
  activities: JSON.parse(localStorage.getItem("phonehub-activities") || "[]"),
  notifications: JSON.parse(
    localStorage.getItem("phonehub-notifications") || "[]",
  ),
};

const money = (n) => "UGX " + Number(n).toLocaleString("en-US");
const getUsers = () =>
  sharedState.users ||
  JSON.parse(localStorage.getItem("phonehub-users") || "[]");
const getOrders = () =>
  sharedState.orders ||
  JSON.parse(localStorage.getItem("phonehub-orders") || "[]");
const getActivities = () =>
  sharedState.activities ||
  JSON.parse(localStorage.getItem("phonehub-activities") || "[]");

const isChristmasMonth = () => false;
const christmasPrice = (price) => Number(price);

const getCartQuantity = () => cart.reduce((sum, item) => sum + item.qty, 0);
const getCartSubtotal = () =>
  cart.reduce(
    (sum, item) =>
      sum + products.find((p) => p.id === item.id).price * item.qty,
    0,
  );
const getBulkDiscount = () => 0;
const getCartTotal = () => getCartSubtotal();

const phoneMarkup = (p, extra = "") =>
  p.image
    ? `<div class="real-phone ${extra}"><img src="${p.image}" alt="${p.brand} ${p.name}" loading="lazy"><span class="real-phone-finish">${p.finish}</span></div>`
    : `<div class="phone-model ${extra}"><div class="phone-back" style="background:${p.color}"><div class="camera-island"><i></i><i></i><i></i><b></b></div><span class="phone-logo">PH</span></div><div class="phone-front"><div class="screen-wallpaper ${p.wallpaper}"></div><div class="dynamic-island"></div><div class="screen-time">9:41</div></div><div class="phone-side"></div></div>`;

function renderProducts() {
  let list = products.filter(
    (p) => activeFilter === "All" || p.brand === activeFilter,
  );
  const sort = document.getElementById("sortSelect").value;
  if (sort === "low") list.sort((a, b) => a.price - b.price);
  if (sort === "high") list.sort((a, b) => b.price - a.price);
  grid.innerHTML = list
    .map((p) => {
      const price = christmasPrice(p.price);
      const holidayLabel = "";
      return `<article class="product-card" data-id="${p.id}" tabindex="0" aria-label="View ${p.name}">
    <div class="product-art"><span class="product-tag">${p.tag}</span>${phoneMarkup(p)}</div>
    <div class="product-info"><span class="product-brand">${p.brand}</span><h3>${p.name}</h3><p class="product-short">${p.finish} | ${p.ram} RAM | ${p.storage}</p><div class="product-bottom"><strong class="product-price">${money(price)}</strong><span class="view-product">View details</span></div>${holidayLabel}</div></article>`;
    })
    .join("");
  grid.querySelectorAll(".product-card").forEach((card) => {
    card.addEventListener("click", () => openProduct(Number(card.dataset.id)));
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter") openProduct(Number(card.dataset.id));
    });
  });
}

function openProduct(id) {
  const p = products.find((x) => x.id === id);
  if (!p) return;
  productDetail.innerHTML = `<div class="detail-layout"><div><div class="detail-stage">${phoneMarkup(p, "detail-phone")}</div><p class="detail-controls">3D VIEW | Tap pause to inspect.</p><div style="text-align:center"><button class="filter-tab" id="pauseSpin">Pause rotation</button></div></div><div class="detail-copy"><span class="product-brand">${p.brand} | ${p.tag}</span><h2>${p.name}</h2><div class="detail-price">${money(p.price)}</div><p class="detail-description">${p.description}</p><div class="spec-grid">${[
    ["Display", p.screen],
    ["Resolution", p.resolution],
    ["Processor", p.processor],
    ["RAM", p.ram],
    ["Storage", p.storage],
    ["Rear camera", p.camera],
    ["Selfie camera", p.selfie],
    ["Battery", p.battery],
    ["Charging", p.charging],
    ["Operating system", p.os],
  ]
    .map(
      ([a, b]) => `<div class="spec-item"><small>${a}</small><b>${b}</b></div>`,
    )
    .join(
      "",
    )}</div><b style="font-size:11px">Key features</b><ul class="detail-features">${p.features.map((f) => `<li>${f}</li>`).join("")}</ul><div class="detail-actions"><input class="quantity-input" id="detailQty" type="number" min="1" max="10" value="1" aria-label="Quantity"><button class="button button-dark" id="addFromDetail">Add to cart</button></div></div></div>`;
  productModal.classList.add("open");
  productModal.setAttribute("aria-hidden", "false");
  document.getElementById("pauseSpin").addEventListener("click", (e) => {
    const model = productDetail.querySelector(".detail-phone");
    model.classList.toggle("paused");
    e.target.textContent = model.classList.contains("paused")
      ? "Resume rotation"
      : "Pause rotation";
  });
  document.getElementById("addFromDetail").addEventListener("click", () => {
    const qty = Math.max(
      1,
      Math.min(10, Number(document.getElementById("detailQty").value) || 1),
    );
    addToCart(id, qty);
    closeProduct();
  });
}
function closeProduct() {
  productModal.classList.remove("open");
  productModal.setAttribute("aria-hidden", "true");
}
function saveCart() {
  localStorage.setItem("phonehub-cart", JSON.stringify(cart));
  renderCart();
}
function addToCart(id, qty = 1) {
  const found = cart.find((x) => x.id === id);
  if (found) found.qty = Math.min(99, found.qty + qty);
  else cart.push({ id, qty });
  const product = products.find((p) => p.id === id);
  logActivity(
    "Cart update",
    `${qty} × ${product?.name || "Unknown phone"} added to cart`,
  );
  saveCart();
  toast("Added to your cart");
}
function renderCart() {
  const count = cart.reduce((s, x) => s + x.qty, 0);
  document.getElementById("cartCount").textContent = count;
  const items = document.getElementById("cartItems");
  if (!cart.length) {
    items.innerHTML =
      '<div class="empty-cart">Your cart is empty.<br>Explore the collection to find your phone.</div>';
  } else
    items.innerHTML = cart
      .map((item) => {
        const p = products.find((x) => x.id === item.id);
        const unitPrice = christmasPrice(p.price);
        return `<div class="cart-row"><div class="cart-thumb">P</div><div><b>${p.name}</b><small>${item.qty} × ${money(unitPrice)}</small><button data-remove="${p.id}">Remove</button></div><strong style="font-size:10px">${money(unitPrice * item.qty)}</strong></div>`;
      })
      .join("");
  items.querySelectorAll("[data-remove]").forEach((b) =>
    b.addEventListener("click", () => {
      cart = cart.filter((x) => x.id !== Number(b.dataset.remove));
      saveCart();
    }),
  );
  const subtotal = getCartSubtotal();
  const discount = getBulkDiscount();
  const quantity = getCartQuantity();
  document.getElementById("cartSubtotal").textContent = money(subtotal);
  const bulkNotice = document.getElementById("cartBulkOffer");
  if (bulkNotice) {
    bulkNotice.hidden = false;
    bulkNotice.textContent =
      "VIP Upgrade Offer: Free same-day insured delivery, on-the-spot WhatsApp & data transfer, and trade-in support.";
  }
  document.getElementById("cartTotal").textContent = money(subtotal - discount);
}
function toast(message) {
  const t = document.getElementById("toast");
  t.textContent = message;
  t.classList.add("show");
  setTimeout(() => t.classList.remove("show"), 2200);
}
function openCart() {
  cartDrawer.classList.add("open");
  cartDrawer.setAttribute("aria-hidden", "false");
}
function closeCart() {
  cartDrawer.classList.remove("open");
  cartDrawer.setAttribute("aria-hidden", "true");
}

function ensureWallet(user) {
  if (typeof user.walletBalance !== "number") user.walletBalance = 10000000;
  const users = getUsers();
  const i = users.findIndex((u) => u.email === user.email);
  if (i >= 0) users[i] = { ...users[i], ...user };
  else users.push(user);
  sharedState.users = users;
  localStorage.setItem("phonehub-users", JSON.stringify(users));
  localStorage.setItem("phonehub-current-user", JSON.stringify(user));
  saveSharedAction("user", user);
  return user;
}
function updateAccountUi() {
  const button = document.getElementById("accountButton");
  if (currentUser) {
    button.textContent = `My Dashboard | ${money(currentUser.walletBalance)}`;
  } else {
    button.textContent = "Log in";
  }
}

function openLogin() {
  document.getElementById("loginModal").classList.add("open");
}
function closeLogin() {
  document.getElementById("loginModal").classList.remove("open");
}

document.getElementById("filterTabs").addEventListener("click", (e) => {
  const b = e.target.closest("[data-filter]");
  if (!b) return;
  activeFilter = b.dataset.filter;
  document
    .querySelectorAll(".filter-tab")
    .forEach((x) => x.classList.toggle("active", x === b));
  renderProducts();
});
document
  .getElementById("sortSelect")
  .addEventListener("change", renderProducts);
document.getElementById("openCart").addEventListener("click", openCart);
document.getElementById("closeCart").addEventListener("click", closeCart);
document.getElementById("closeProduct").addEventListener("click", closeProduct);
productModal.addEventListener("click", (e) => {
  if (e.target === productModal) closeProduct();
});
document.getElementById("checkoutButton").addEventListener("click", () => {
  if (!cart.length) {
    toast("Your cart is empty");
    return;
  }
  if (!currentUser) {
    closeCart();
    openLogin();
    toast("Log in to create a virtual payment");
    return;
  }
  closeCart();
  renderCheckout();
  checkoutModal.classList.add("open");
  checkoutModal.setAttribute("aria-hidden", "false");
});
document.getElementById("closeCheckout").addEventListener("click", () => {
  checkoutModal.classList.remove("open");
  checkoutModal.setAttribute("aria-hidden", "true");
});
checkoutModal.addEventListener("click", (e) => {
  if (e.target === checkoutModal) {
    checkoutModal.classList.remove("open");
    checkoutModal.setAttribute("aria-hidden", "true");
  }
});

function renderCheckout() {
  const discount = getBulkDiscount();
  const subtotal = getCartSubtotal();
  const total = getCartTotal();
  document.getElementById("walletAmount").textContent = money(
    currentUser.walletBalance,
  );
  document.getElementById("checkoutTotal").textContent = money(total);
  const bulkOffer = document.getElementById("checkoutBulkOffer");
  if (bulkOffer) {
    bulkOffer.hidden = false;
    bulkOffer.textContent =
      "VIP Upgrade: Free same-day insured delivery, on-the-spot WhatsApp & data transfer, and trade-in support.";
  }
  document.getElementById("checkoutName").value = currentUser.name || "";
  document.getElementById("checkoutPhone").value = currentUser.phone || "";
}

document.getElementById("checkoutForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(e.target));
  const subtotal = getCartSubtotal();
  const discount = getBulkDiscount();
  const total = getCartTotal();
  if (total > currentUser.walletBalance) {
    toast("Insufficient virtual wallet balance");
    return;
  }
  const deliveryDate = new Date();
  deliveryDate.setHours(deliveryDate.getHours() + 6);
  currentUser.walletBalance -= total;
  ensureWallet(currentUser);
  updateAccountUi();
  const order = {
    reference: "PH" + Date.now().toString().slice(-7),
    customer: {
      name: data.name,
      phone: data.phone,
      location: data.location,
      email: currentUser.email,
    },
    items: cart.map((i) => ({ ...i })),
    total,
    subtotal,
    discount,
    bulkOffer:
      "VIP Upgrade: insured same-day delivery, WhatsApp/data transfer and trade-in support",
    createdAt: new Date().toISOString(),
    deliveryDate: deliveryDate.toISOString(),
    status: "Waiting for Admin Approval",
    approvalStatus: "Pending Approval",
    receivedStatus: "Not Received",
  };
  const orders = getOrders();
  orders.push(order);
  sharedState.orders = orders;
  localStorage.setItem("phonehub-orders", JSON.stringify(orders));
  saveSharedAction("order", order);
  cart = [];
  saveCart();
  e.target.reset();
  document.getElementById("orderSuccess").hidden = false;
  document.getElementById("orderSuccess").innerHTML =
    `<b>Order submitted</b><br>Reference: ${order.reference}<br>Thank you, ${data.name}.<br><b>Status: Waiting for Admin Approval</b><br>Your order will remain pending until an administrator reviews and approves it. The confirmation email address is ${order.customer.email}.`;

  saveSharedAction("notification", {
    email: order.customer.email,
    subject: `PHONEHUB order ${order.reference} received`,
    message: `Your order is waiting for admin approval. Reference: ${order.reference}. You can track approval and confirm receipt from your Customer Dashboard.`,
    createdAt: new Date().toISOString(),
  });
  renderAdmin();
});

document.getElementById("loginForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(e.target));
  const email = data.email.trim().toLowerCase();

  if (email === "admin@phonehub.com" && data.password === "admin123") {
    sessionStorage.setItem("phonehub-admin-auth", "true");
    closeLogin();
    e.target.reset();
    openAdminModal();
    logActivity("Admin login", "Administrator opened the dashboard");
    return;
  }

  const users = getUsers();
  let user = users.find((u) => u.email.toLowerCase() === email);
  if (!user) {
    user = {
      name: data.name || email.split("@")[0],
      email,
      phone: "",
      walletBalance: 10000000,
    };
  }
  currentUser = ensureWallet(user);
  updateAccountUi();
  closeLogin();
  logActivity("User login", `${user.name} (${user.email}) logged in`);
  e.target.reset();
  toast("Login successful. Your virtual wallet is ready");
});
document.getElementById("closeLogin").addEventListener("click", closeLogin);
document.getElementById("accountButton").addEventListener("click", () => {
  if (currentUser) {
    openCustomerDashboard();
  } else openLogin();
});

const openAdminModal = () => {
  const modal = document.getElementById("adminModal");
  const authenticated =
    sessionStorage.getItem("phonehub-admin-auth") === "true";
  document.getElementById("adminLogin").hidden = authenticated;
  document.getElementById("adminDashboard").hidden = !authenticated;
  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
  if (authenticated) renderAdmin();
};
const closeAdminModal = () => {
  const modal = document.getElementById("adminModal");
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
};

function openHiddenAdminAccess() {
  const params = new URLSearchParams(window.location.search);
  if (params.has("admin") || window.location.hash.toLowerCase() === "#admin") {
    openAdminModal();
  }
}

window.addEventListener("keydown", (e) => {
  if (e.ctrlKey && e.altKey && e.key.toLowerCase() === "a") {
    e.preventDefault();
    openAdminModal();
  }
});

window.addEventListener("hashchange", openHiddenAdminAccess);

document.getElementById("adminLoginForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(e.target));
  if (data.username === "admin" && data.password === "admin123") {
    sessionStorage.setItem("phonehub-admin-auth", "true");
    document.getElementById("adminLogin").hidden = true;
    document.getElementById("adminDashboard").hidden = false;
    renderAdmin();
  } else toast("Invalid admin credentials");
});
document
  .getElementById("closeAdmin")
  .addEventListener("click", closeAdminModal);

document.getElementById("adminModal").addEventListener("click", (e) => {
  if (e.target === document.getElementById("adminModal")) closeAdminModal();
});

document.getElementById("logoutAdmin").addEventListener("click", () => {
  sessionStorage.removeItem("phonehub-admin-auth");
  document.getElementById("adminLogin").hidden = false;
  document.getElementById("adminDashboard").hidden = true;
  closeAdminModal();
});

function renderAdmin() {
  const orders = getOrders();
  document.getElementById("adminOrdersCount").textContent = orders.length;
  document.getElementById("adminRevenue").textContent = money(
    orders
      .filter((o) => o.paymentStatus === "Paid")
      .reduce((s, o) => s + o.total, 0),
  );
  document.getElementById("adminPaidCount").textContent = orders.filter(
    (o) => o.paymentStatus === "Paid",
  ).length;
  document.getElementById("adminUsersCount").textContent = getUsers().length;
  document.getElementById("adminTableBody").innerHTML = orders.length
    ? orders
        .slice()
        .reverse()
        .map((o) => {
          const approval =
            o.approvalStatus ||
            (o.status === "Confirmed" ? "Approved" : "Pending Approval");
          const receipt = o.receivedStatus || "Not Received";
          const actions =
            approval === "Pending Approval"
              ? `<button class="account-button" data-approve-order="${o.reference}" type="button">Approve</button> <button class="account-button" data-reject-order="${o.reference}" type="button">Reject</button>`
              : `<span>${approval}</span>`;
          return `<tr><td>${o.reference}</td><td>${o.customer.name}<br><small>${o.customer.email}</small></td><td>${money(o.total)}</td><td>${o.status}<br><small>${approval}</small></td><td>${o.paymentStatus}</td><td>${new Date(o.deliveryDate).toLocaleDateString("en-UG")}</td><td>${receipt}${o.receiptMessage ? `<br><small>${o.receiptMessage}</small>` : ""}</td><td>${actions}</td></tr>`;
        })
        .join("")
    : '<tr><td colspan="8">No orders yet.</td></tr>';

  document.querySelectorAll("[data-approve-order]").forEach((button) => {
    button.addEventListener("click", () =>
      approveOrder(button.dataset.approveOrder),
    );
  });
  document.querySelectorAll("[data-reject-order]").forEach((button) => {
    button.addEventListener("click", () =>
      rejectOrder(button.dataset.rejectOrder),
    );
  });

  const activities = getActivities();
  document.getElementById("adminActivityBody").innerHTML = activities.length
    ? activities
        .slice()
        .reverse()
        .map(
          (activity) =>
            `<tr><td>${new Date(activity.createdAt).toLocaleString("en-UG")}</td><td>${activity.action}</td><td>${activity.details}</td></tr>`,
        )
        .join("")
    : '<tr><td colspan="3">No website activity yet.</td></tr>';
}

const logActivity = (action, details = "") => {
  const activity = {
    action,
    details,
    createdAt: new Date().toISOString(),
  };
  const activities = getActivities();
  activities.push(activity);
  sharedState.activities = activities.slice(-200);
  localStorage.setItem(
    "phonehub-activities",
    JSON.stringify(sharedState.activities),
  );
  saveSharedAction("activity", activity);
};

document.getElementById("searchToggle").addEventListener("click", () => {
  const q = prompt("Search by phone brand or model:");
  if (q) {
    logActivity("Website search", `Searched for "${q}"`);
    const found = products.find((p) =>
      (p.brand + " " + p.name).toLowerCase().includes(q.toLowerCase()),
    );
    if (found) openProduct(found.id);
    else toast("No matching phone found");
  }
});

async function loadSharedState() {
  try {
    const response = await fetch("/api/store", { cache: "no-store" });
    if (!response.ok) return false;
    const state = await response.json();
    if (!state || typeof state !== "object") return false;
    sharedState = {
      users: Array.isArray(state.users) ? state.users : [],
      orders: Array.isArray(state.orders) ? state.orders : [],
      activities: Array.isArray(state.activities) ? state.activities : [],
      notifications: Array.isArray(state.notifications)
        ? state.notifications
        : [],
    };
    localStorage.setItem("phonehub-users", JSON.stringify(sharedState.users));
    localStorage.setItem("phonehub-orders", JSON.stringify(sharedState.orders));
    localStorage.setItem(
      "phonehub-activities",
      JSON.stringify(sharedState.activities),
    );
    localStorage.setItem(
      "phonehub-notifications",
      JSON.stringify(sharedState.notifications),
    );
    renderAdmin();
    return true;
  } catch (_error) {
    return false;
  }
}

async function saveSharedAction(action, payload) {
  try {
    const response = await fetch("/api/store", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, payload }),
    });
    if (!response.ok) return false;
    await response.json();
    await loadSharedState();
    return true;
  } catch (_error) {
    return false;
  }
}

renderProducts();
renderCart();
updateAccountUi();

const menuToggle = document.getElementById("menuToggle");
const mainNav = document.querySelector(".main-nav");
if (menuToggle && mainNav) {
  menuToggle.addEventListener("click", () => {
    mainNav.classList.toggle("open");
  });
  mainNav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => mainNav.classList.remove("open"));
  });
}

loadSharedState();
setInterval(loadSharedState, 15000);
openHiddenAdminAccess();

const openCustomerDashboard = () => {
  if (!currentUser) {
    openLogin();
    return;
  }

  const modal = document.getElementById("customerModal");
  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");

  const email = currentUser.email.toLowerCase();
  const orders = getOrders().filter(
    (order) => (order.customer?.email || "").toLowerCase() === email,
  );
  const active = orders.filter((order) =>
    ["Confirmed", "Processing", "Out for delivery"].includes(order.status),
  );
  const targets = orders.length >= 5 ? 2 : orders.length >= 3 ? 1 : 0;

  document.getElementById("customerWallet").textContent = money(
    currentUser.walletBalance,
  );
  document.getElementById("customerOrderCount").textContent = orders.length;
  document.getElementById("customerActiveCount").textContent = active.length;
  document.getElementById("customerOfferCount").textContent = targets;

  document.getElementById("customerOrdersBody").innerHTML = orders.length
    ? orders
        .slice()
        .reverse()
        .map((order) => {
          const itemCount = (order.items || []).reduce(
            (sum, item) => sum + item.qty,
            0,
          );
          return `<tr><td><b>${order.reference}</b></td><td>${new Date(order.createdAt).toLocaleDateString("en-UG")}</td><td>${itemCount} phone(s)</td><td>${money(order.total)}</td><td>${order.approvalStatus || order.status}<br><small>${order.receivedStatus || "Not Received"}</small></td><td>${new Date(order.deliveryDate).toLocaleDateString("en-UG")}</td>${order.approvalStatus === "Approved" && order.receivedStatus !== "Received by Customer" ? `<td><button class="account-button" data-confirm-received="${order.reference}" type="button">Confirm received</button></td>` : `<td>${order.receivedStatus === "Received by Customer" ? "Confirmed" : "—"}</td>`}</tr>`;
        })
        .join("")
    : '<tr><td colspan="7">No orders yet. Explore the collection to place your first order.</td></tr>';

  document.querySelectorAll("[data-confirm-received]").forEach((button) => {
    button.addEventListener("click", () =>
      confirmReceived(button.dataset.confirmReceived),
    );
  });

  const offers = [];
  offers.push(
    "VIP UPGRADE: Free same-day insured delivery and on-the-spot setup on every order.",
  );
  if (orders.length >= 3)
    offers.push(
      "LOYALTY: You reached the 3-order hit target. Unlock the next offer at 5 orders.",
    );
  if (orders.length >= 5)
    offers.push("HIT TARGET: 5-order customer offer unlocked.");

  const notifications = active.length
    ? active.map(
        (order) =>
          `Order ${order.reference}: ${order.status}. Expected delivery ${new Date(order.deliveryDate).toLocaleDateString("en-UG")}.`,
      )
    : ["No active orders right now."];

  document.getElementById("customerNotifications").innerHTML =
    `<p><b>Offers</b></p>${offers.map((offer) => `<div style="margin-bottom:8px">• ${offer}</div>`).join("")}<p><b>Order updates</b></p>${notifications.map((note) => `<div style="margin-bottom:8px">• ${note}</div>`).join("")}`;
};

const closeCustomerDashboard = () => {
  const modal = document.getElementById("customerModal");
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
};

document
  .getElementById("closeCustomer")
  .addEventListener("click", closeCustomerDashboard);
document.getElementById("customerModal").addEventListener("click", (event) => {
  if (event.target === document.getElementById("customerModal")) {
    closeCustomerDashboard();
  }
});
document.getElementById("logoutCustomer").addEventListener("click", () => {
  if (currentUser)
    logActivity(
      "User logout",
      `${currentUser.name} (${currentUser.email}) logged out`,
    );
  currentUser = null;
  localStorage.removeItem("phonehub-current-user");
  updateAccountUi();
  closeCustomerDashboard();
  toast("Logged out");
});

async function approveOrder(reference) {
  const order = getOrders().find((item) => item.reference === reference);
  if (!order) return;
  order.approvalStatus = "Approved";
  order.approvedAt = new Date().toISOString();
  order.status = "Processing";
  localStorage.setItem("phonehub-orders", JSON.stringify(getOrders()));
  await saveSharedAction("approve_order", { reference });
  await saveSharedAction("notification", {
    email: order.customer.email,
    subject: `PHONEHUB order ${reference} approved`,
    message: `Good news! Your PHONEHUB order ${reference} has been approved by the administrator and is now processing.`,
    createdAt: new Date().toISOString(),
  });
  logActivity(
    "Order approved",
    `${reference} approved for ${order.customer.email}`,
  );
  await loadSharedState();
  toast("Order approved and customer notified");
}

async function rejectOrder(reference) {
  const order = getOrders().find((item) => item.reference === reference);
  if (!order) return;
  order.approvalStatus = "Rejected";
  order.status = "Cancelled";
  localStorage.setItem("phonehub-orders", JSON.stringify(getOrders()));
  await saveSharedAction("reject_order", { reference });
  await saveSharedAction("notification", {
    email: order.customer.email,
    subject: `PHONEHUB order ${reference} update`,
    message: `Your PHONEHUB order ${reference} was not approved. Please contact the VIP Concierge for assistance.`,
    createdAt: new Date().toISOString(),
  });
  logActivity(
    "Order rejected",
    `${reference} rejected for ${order.customer.email}`,
  );
  await loadSharedState();
  toast("Order rejected and customer notified");
}

async function confirmReceived(reference) {
  const order = getOrders().find((item) => item.reference === reference);
  if (!order) return;
  const message =
    "The customer confirmed that the phone was received successfully.";
  order.receivedStatus = "Received by Customer";
  order.receivedAt = new Date().toISOString();
  order.receiptMessage = message;
  order.status = "Completed";
  localStorage.setItem("phonehub-orders", JSON.stringify(getOrders()));
  await saveSharedAction("confirm_received", { reference, message });
  await saveSharedAction("notification", {
    email: order.customer.email,
    subject: `PHONEHUB delivery confirmation for ${reference}`,
    message: `Thank you. Your confirmation for order ${reference} has been sent to the PHONEHUB administrator.`,
    createdAt: new Date().toISOString(),
  });
  logActivity(
    "Customer confirmed receipt",
    `${reference} received successfully`,
  );
  await loadSharedState();
  openCustomerDashboard();
  toast("Delivery confirmation sent to the admin");
}

document.querySelectorAll("[data-confirm-received]").forEach((button) => {
  button.addEventListener("click", () =>
    confirmReceived(button.dataset.confirmReceived),
  );
});
