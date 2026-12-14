/* Configure these two values from your Supabase project settings. */
const SUPABASE_URL = "https://mmbjmqkkktutdfdagadf.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_o2q0VCzv6L7svrXwwYbcXA_XP9-np_X";

const configured = SUPABASE_URL.startsWith("https://") && !SUPABASE_URL.includes("YOUR_") && !SUPABASE_ANON_KEY.includes("YOUR_");
const db = configured ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;

const $ = (id) => document.getElementById(id);
const state = { items: [], user: null, channel: null, toastTimer: null };

function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, c => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;" }[c]));
}
function notify(message) {
  $("toast").textContent = message;
  $("toast").classList.add("show");
  clearTimeout(state.toastTimer);
  state.toastTimer = setTimeout(() => $("toast").classList.remove("show"), 2600);
}
function setConnection(online, text) {
  $("connection").className = `connection ${online ? "online" : "offline"}`;
  $("connection").lastChild.textContent = ` ${text}`;
}
function updateStats(items) {
  $("total-count").textContent = items.length;
  $("blackice-count").textContent = items.filter(x => x.rarity === "Black Ice").length;
  $("category-count").textContent = new Set(items.map(x => x.category)).size;
}
function visibleItems() {
  const q = $("search").value.trim().toLowerCase();
  const category = $("category-filter").value;
  const rarity = $("rarity-filter").value;
  return state.items.filter(item => {
    const haystack = [item.name, item.category, item.rarity, item.weapon_operator, item.notes].join(" ").toLowerCase();
    return (!q || haystack.includes(q)) && (!category || item.category === category) && (!rarity || item.rarity === rarity);
  });
}
function render() {
  const items = visibleItems();
  $("result-count").textContent = items.length;
  updateStats(state.items);
  if (!items.length) {
    const hasAny = state.items.length > 0;
    $("item-grid").innerHTML = `<div class="empty-state"><div class="empty-icon">R6</div><h3>${hasAny ? "No matching items" : "Your collection is empty"}</h3><p>${hasAny ? "Try another search or filter." : (state.user ? "Use “Add item” to start building your collection." : "The collection owner has not added any items yet.")}</p></div>`;
    return;
  }
  $("item-grid").innerHTML = items.map(item => {
    const image = item.image_url ? `<img src="${escapeHtml(item.image_url)}" alt="" loading="lazy" onerror="this.remove()">` : "";
    const actions = state.user ? `<div class="card-actions"><button class="small-button" data-edit="${item.id}">Edit</button><button class="small-button" data-delete="${item.id}">Remove</button></div>` : "";
    return `<article class="item-card"><div class="item-image">${image}<span class="image-placeholder">R6</span></div><div class="item-info"><div class="item-topline"><span class="tag">${escapeHtml(item.rarity)}</span><span class="item-meta">${escapeHtml(item.category)}</span></div><h3>${escapeHtml(item.name)}</h3><p class="item-meta">${escapeHtml(item.weapon_operator || "PC collection")}</p>${item.notes ? `<p class="item-notes">${escapeHtml(item.notes)}</p>` : ""}${actions}</div></article>`;
  }).join("");
  // Hide the fallback lettering when an image successfully loads.
  $("item-grid").querySelectorAll(".item-image img").forEach(img => img.addEventListener("load", () => { const fallback = img.parentElement.querySelector(".image-placeholder"); if (fallback) fallback.style.display = "none"; }));
}
async function loadItems(showMessage = false) {
  if (!db) {
    setConnection(false, "Setup required");
    $("item-grid").innerHTML = `<div class="empty-state"><div class="empty-icon">R6</div><h3>Connect your database</h3><p>Add your Supabase URL and public anon/publishable key in app.js, then reload.</p></div>`;
    return;
  }
  const { data, error } = await db.from("items").select("*").order("created_at", { ascending: false });
  if (error) {
    setConnection(false, "Database error");
    console.error(error);
    if (showMessage) notify("Could not load collection. Check your Supabase setup.");
    return;
  }
  state.items = data || [];
  setConnection(true, "Live");
  render();
}
function updateAuthUI() {
  $("login-open").classList.toggle("hidden", !!state.user);
  $("logout").classList.toggle("hidden", !state.user);
  let add = $("add-item");
  if (state.user && !add) {
    add = document.createElement("button");
    add.id = "add-item"; add.className = "button button-primary"; add.textContent = "+ Add item";
    $("item-grid").before(add);
    add.addEventListener("click", () => openItem());
  } else if (!state.user && add) add.remove();
  render();
}
async function refreshUser() {
  if (!db) return;
  const { data } = await db.auth.getSession();
  state.user = data.session?.user || null;
  updateAuthUI();
}
function openItem(item = null) {
  $("item-form").reset();
  $("item-error").textContent = "";
  $("item-id").value = item?.id || "";
  $("item-name").value = item?.name || "";
  $("item-category").value = item?.category || "Weapon Skin";
  $("item-rarity").value = item?.rarity || "Black Ice";
  $("item-weapon").value = item?.weapon_operator || "";
  $("item-image").value = item?.image_url || "";
  $("item-notes").value = item?.notes || "";
  $("item-dialog-title").textContent = item ? "Edit item" : "Add an item";
  $("item-dialog").showModal();
}
async function saveItem(event) {
  event.preventDefault();
  if (!db || !state.user) return;
  const id = $("item-id").value;
  const payload = {
    name: $("item-name").value.trim(),
    category: $("item-category").value,
    rarity: $("item-rarity").value,
    weapon_operator: $("item-weapon").value.trim() || null,
    image_url: $("item-image").value.trim() || null,
    notes: $("item-notes").value.trim() || null
  };
  $("item-error").textContent = "";
  const query = id
    ? db.from("items").update(payload).eq("id", id)
    : db.from("items").insert({ ...payload, owner_id: state.user.id });
  const { error } = await query;
  if (error) { $("item-error").textContent = error.message; return; }
  $("item-dialog").close();
  notify(id ? "Item updated." : "Item added.");
  await loadItems();
}
async function removeItem(id) {
  if (!confirm("Remove this item from the public collection?")) return;
  const { error } = await db.from("items").delete().eq("id", id);
  if (error) { notify("Could not remove item: " + error.message); return; }
  notify("Item removed.");
  await loadItems();
}
async function start() {
  ["search","category-filter","rarity-filter"].forEach(id => $(id).addEventListener(id === "search" ? "input" : "change", render));
  document.querySelectorAll("[data-close]").forEach(el => el.addEventListener("click", () => el.closest("dialog").close()));
  $("login-open").addEventListener("click", () => $("login-dialog").showModal());
  $("login-form").addEventListener("submit", async event => {
    event.preventDefault();
    $("login-error").textContent = "";
    const { error } = await db.auth.signInWithPassword({ email: $("email").value, password: $("password").value });
    if (error) { $("login-error").textContent = error.message; return; }
    $("login-dialog").close(); notify("Signed in."); await refreshUser();
  });
  $("logout").addEventListener("click", async () => { await db.auth.signOut(); state.user = null; updateAuthUI(); notify("Signed out."); });
  $("item-form").addEventListener("submit", saveItem);
  $("item-grid").addEventListener("click", event => {
    const edit = event.target.closest("[data-edit]");
    const del = event.target.closest("[data-delete]");
    if (edit) openItem(state.items.find(x => String(x.id) === edit.dataset.edit));
    if (del) removeItem(del.dataset.delete);
  });
  if (!db) { await loadItems(); return; }
  await refreshUser();
  await loadItems();
  db.auth.onAuthStateChange((_event, session) => {
    state.user = session?.user || null;
    updateAuthUI();
  });
  // Realtime subscription: updates made elsewhere are reflected without refreshing.
  state.channel = db.channel("public-items-changes")
    .on("postgres_changes", { event: "*", schema: "public", table: "items" }, () => loadItems())
    .subscribe(status => {
      if (status === "SUBSCRIBED") setConnection(true, "Live");
    });
}
start();
