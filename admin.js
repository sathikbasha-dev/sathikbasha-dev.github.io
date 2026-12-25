const API_BASE = "https://portfolio-api.sathikbashaj8.workers.dev";
const TOKEN_KEY = "portfolio_admin_token";
const collections = ["employment", "projects", "skills", "certifications"];
let portfolioData = { profile: null, employment: [], projects: [], skills: [], certifications: [] };

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

function setMessage(element, message, isError = false) {
  if (!element) return;
  element.textContent = message;
  element.style.color = isError ? "#ff9aa5" : "";
}

function token() {
  return sessionStorage.getItem(TOKEN_KEY);
}

async function api(path, options = {}) {
  const headers = { "Content-Type": "application/json", ...(options.headers || {}) };
  if (token()) headers.Authorization = `Bearer ${token()}`;
  const response = await fetch(API_BASE + path, { ...options, headers });
  const result = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(result.error || `Request failed (${response.status})`);
  return result;
}

function showApp() {
  $("#login-screen").hidden = true;
  $("#app").hidden = false;
}

function showLogin() {
  $("#app").hidden = true;
  $("#login-screen").hidden = false;
}

function showSection(name) {
  $$(".page-section").forEach(section => section.hidden = section.id !== `section-${name}`);
  $$(".nav-item").forEach(button => button.classList.toggle("active", button.dataset.section === name));
  const titles = { overview: "Overview", profile: "Profile", employment: "Employment", projects: "Projects", skills: "Technical skills", certifications: "Certifications" };
  $("#page-title").textContent = titles[name] || "Overview";
}

function formObject(form) {
  const data = {};
  for (const [key, value] of new FormData(form).entries()) {
    if (key === "id") continue;
    data[key] = value;
  }
  $$('input[type="checkbox"]', form).forEach(input => {
    data[input.name] = input.checked ? 1 : 0;
  });
  return data;
}

function fillForm(form, item) {
  for (const input of $$("[name]", form)) {
    if (input.name === "id") input.value = item.id || "";
    else if (input.type === "checkbox") input.checked = Boolean(Number(item[input.name]));
    else input.value = item[input.name] ?? "";
  }
  form.scrollIntoView({ behavior: "smooth", block: "center" });
}

function clearForm(form) {
  form.reset();
  const id = $('[name="id"]', form);
  if (id) id.value = "";
  setMessage($(".form-message", form), "");
}

function renderCollection(collection) {
  const container = document.getElementById(`${collection}-list`);
  const records = portfolioData[collection] || [];
  container.replaceChildren();

  if (!records.length) {
    const empty = document.createElement("p");
    empty.className = "empty-state";
    empty.textContent = "No records yet. Use the form above to add your first item.";
    container.append(empty);
    return;
  }

  records.forEach(item => {
    const row = document.createElement("div");
    row.className = "record-item";
    const details = document.createElement("div");
    const title = document.createElement("strong");
    const subtitle = document.createElement("small");
    const titleValue = item.company || item.name || item.skill_name || "Untitled";
    const subtitleValue = collection === "employment"
      ? [item.designation, item.client, item.start_date, item.is_current ? "Current" : item.end_date].filter(Boolean).join(" · ")
      : collection === "skills"
        ? item.category
        : collection === "certifications"
          ? [item.issuer, item.issue_date, item.expiry_date].filter(Boolean).join(" · ")
          : [item.start_date, item.end_date, item.technologies].filter(Boolean).join(" · ");
    title.textContent = titleValue;
    subtitle.textContent = subtitleValue || "Details not provided";
    details.append(title, subtitle);

    const actions = document.createElement("div");
    actions.className = "record-actions";
    const edit = document.createElement("button");
    edit.type = "button";
    edit.textContent = "Edit";
    edit.addEventListener("click", () => fillForm(document.getElementById(`${collection}-form`), item));
    const remove = document.createElement("button");
    remove.type = "button";
    remove.textContent = "Delete";
    remove.className = "delete-button";
    remove.addEventListener("click", async () => {
      if (!confirm(`Delete "${titleValue}"? This cannot be undone.`)) return;
      try {
        await api(`/api/admin/${collection}/${item.id}`, { method: "DELETE" });
        await loadData();
        notify("Record deleted.");
      } catch (error) { notify(error.message, true); }
    });
    actions.append(edit, remove);
    row.append(details, actions);
    container.append(row);
  });
}

function updateOverview() {
  collections.forEach(name => {
    document.getElementById(`count-${name}`).textContent = (portfolioData[name] || []).length;
  });
}

async function loadData() {
  portfolioData = await api("/api/public");
  const profile = portfolioData.profile || {};
  const profileForm = $("#profile-form");
  for (const input of $$("[name]", profileForm)) input.value = profile[input.name] || "";
  collections.forEach(renderCollection);
  updateOverview();
}

function notify(message, isError = false) {
  const element = $("#global-message");
  element.textContent = message;
  element.style.color = isError ? "#ff9aa5" : "";
  element.classList.add("show");
  clearTimeout(notify.timer);
  notify.timer = setTimeout(() => element.classList.remove("show"), 3500);
}

async function startSession() {
  try {
    await api("/api/admin/me");
    showApp();
    await loadData();
    showSection("overview");
  } catch {
    sessionStorage.removeItem(TOKEN_KEY);
    showLogin();
  }
}

$("#login-form").addEventListener("submit", async event => {
  event.preventDefault();
  const button = $('button[type="submit"]', event.currentTarget);
  button.disabled = true;
  setMessage($("#login-message"), "Signing in...");
  try {
    const result = await api("/api/login", {
      method: "POST",
      body: JSON.stringify({ password: $("#admin-password").value })
    });
    sessionStorage.setItem(TOKEN_KEY, result.token);
    $("#admin-password").value = "";
    await startSession();
  } catch (error) {
    setMessage($("#login-message"), error.message, true);
  } finally {
    button.disabled = false;
  }
});

$("#side-nav").addEventListener("click", event => {
  const button = event.target.closest("[data-section]");
  if (button) showSection(button.dataset.section);
});

$("#logout-button").addEventListener("click", () => {
  sessionStorage.removeItem(TOKEN_KEY);
  showLogin();
  setMessage($("#login-message"), "You have signed out.");
});

$("#profile-form").addEventListener("submit", async event => {
  event.preventDefault();
  const form = event.currentTarget;
  const message = $("#profile-message");
  try {
    await api("/api/admin/profile", { method: "PUT", body: JSON.stringify(formObject(form)) });
    setMessage(message, "Profile saved successfully.");
    await loadData();
  } catch (error) { setMessage(message, error.message, true); }
});

collections.forEach(collection => {
  const form = document.getElementById(`${collection}-form`);
  form.addEventListener("submit", async event => {
    event.preventDefault();
    const data = formObject(form);
    const id = $('[name="id"]', form).value;
    if (collection === "employment") data.is_current = Number(data.is_current || 0);
    try {
      await api(`/api/admin/${collection}${id ? `/${id}` : ""}`, {
        method: id ? "PUT" : "POST",
        body: JSON.stringify(data)
      });
      clearForm(form);
      await loadData();
      notify(id ? "Changes saved." : "Record added.");
    } catch (error) {
      setMessage($(".form-message", form), error.message, true);
    }
  });
  $(".cancel-edit", form).addEventListener("click", () => clearForm(form));
});

if (token()) startSession();
else showLogin();