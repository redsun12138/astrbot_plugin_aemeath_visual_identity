const bridge = window.AstrBotPluginView;
const providerSelect = document.getElementById("provider");
const modelSelect = document.getElementById("model");
const saveButton = document.getElementById("save");
const status = document.getElementById("status");

let providers = [];
let currentProvider = "";
let currentModel = "";

function setStatus(text, error = false) {
  status.textContent = text || "";
  status.className = error ? "error" : "";
}

function fillProviders() {
  providerSelect.textContent = "";
  const empty = document.createElement("option");
  empty.value = "";
  empty.textContent = "使用视觉插件自己的生图配置";
  providerSelect.appendChild(empty);
  providers.forEach((provider) => {
    const option = document.createElement("option");
    option.value = provider.id;
    option.textContent = provider.name + "（" + provider.id + "）";
    providerSelect.appendChild(option);
  });
  providerSelect.value = currentProvider;
}

function fillModels() {
  modelSelect.textContent = "";
  const provider = providers.find((item) => item.id === providerSelect.value);
  const models = provider && Array.isArray(provider.models) ? provider.models : [];
  if (!models.length) {
    const option = document.createElement("option");
    option.value = "";
    option.textContent = "这个 Provider 没有返回模型列表";
    modelSelect.appendChild(option);
    modelSelect.disabled = true;
    return;
  }
  modelSelect.disabled = false;
  const empty = document.createElement("option");
  empty.value = "";
  empty.textContent = "不覆盖，使用视觉插件默认模型";
  modelSelect.appendChild(empty);
  models.forEach((model) => {
    const option = document.createElement("option");
    option.value = model;
    option.textContent = model;
    modelSelect.appendChild(option);
  });
  if (currentModel && !models.includes(currentModel)) {
    const option = document.createElement("option");
    option.value = currentModel;
    option.textContent = currentModel + "（当前配置，不在列表中）";
    modelSelect.appendChild(option);
  }
  modelSelect.value = currentModel || "";
}

async function load() {
  setStatus("读取中…");
  try {
    await bridge.ready();
    const data = await bridge.apiGet("image_settings");
    providers = Array.isArray(data.providers) ? data.providers : [];
    currentProvider = data.provider_id || "";
    currentModel = data.model || "";
    fillProviders();
    fillModels();
    setStatus(providers.length ? "" : "没有读取到已配置的 Provider");
  } catch (error) {
    setStatus("读取失败：" + (error.message || error), true);
  }
}

providerSelect.addEventListener("change", () => {
  currentProvider = providerSelect.value;
  currentModel = "";
  fillModels();
});

saveButton.addEventListener("click", async () => {
  saveButton.disabled = true;
  setStatus("保存中…");
  try {
    await bridge.apiPost("image_settings/save", {
      provider_id: providerSelect.value,
      model: modelSelect.value,
    });
    currentProvider = providerSelect.value;
    currentModel = modelSelect.value;
    setStatus("已保存");
  } catch (error) {
    setStatus("保存失败：" + (error.message || error), true);
  } finally {
    saveButton.disabled = false;
  }
});

load();
