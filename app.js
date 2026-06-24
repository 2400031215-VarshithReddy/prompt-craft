/**
 * PromptCraft // Core Application Logic
 * Premium AI Prompt Engineering IDE
 */

// --- Default Templates for Seeding ---
const DEFAULT_TEMPLATES = [
    {
        id: "tpl-1",
        title: "Personal Coding Coach",
        content: "You are an elite software engineering mentor specializing in {{language}}.\n\nExplain the following code segment to a developer with {{experience_level}} experience:\n```{{language}}\n{{code_segment}}\n```\n\nProvide:\n1. A high-level overview of what the code does.\n2. Line-by-line explanation of core logic.\n3. Identify at least 2 potential bugs or performance bottlenecks.\n4. Write a refactored version that is more elegant, robust, and readable.",
        tags: ["programming", "learning", "code-review"],
        variables: {
            language: "JavaScript",
            experience_level: "junior developer",
            code_segment: "function findFirstUnique(arr) {\n  for (let i = 0; i < arr.length; i++) {\n    let count = 0;\n    for (let j = 0; j < arr.length; j++) {\n      if (arr[i] === arr[j]) count++;\n    }\n    if (count === 1) return arr[i];\n  }\n  return null;\n}"
        },
        updatedAt: new Date(2026, 5, 24, 18, 0, 0).toISOString()
    },
    {
        id: "tpl-2",
        title: "Product Marketing Copywriter",
        content: "Act as a world-class copywriter specializing in persuasive sales copy.\n\nCreate a compelling {{marketing_format}} for a product named \"{{product_name}}\".\nThe primary target audience is {{target_audience}}.\nWrite in a {{tone_style}} tone of voice.\n\nHighlight these features/benefits:\n{{key_features}}\n\nStructure the copy using the AIDA framework (Attention, Interest, Desire, Action). Include a strong call-to-action (CTA) urging them to: {{call_to_action}}.",
        tags: ["marketing", "writing", "sales"],
        variables: {
            marketing_format: "landing page hero section & features table",
            product_name: "AuraFlow Productivity Suite",
            target_audience: "remote tech professionals prone to burnout",
            tone_style: "empathetic but highly professional and energetic",
            key_features: "- Automated glassmorphic focus cycles\n- Built-in low-frequency binaural wave generator\n- Interactive habit matrix streaks",
            call_to_action: "Start a 14-day free trial (no credit card required)"
        },
        updatedAt: new Date(2026, 5, 24, 19, 0, 0).toISOString()
    },
    {
        id: "tpl-3",
        title: "SQL Query Architect",
        content: "You are an expert database administrator. Write a clean, optimized SQL query for {{database_engine}}.\n\nI have the following schema:\n{{table_schema}}\n\nTask: Write a query to solve the following business question:\n\"{{business_question}}\"\n\nFormat the SQL cleanly. Following the query, explain the approach and explain if any indexes would be beneficial to speed up execution.",
        tags: ["database", "sql", "backend"],
        variables: {
            database_engine: "PostgreSQL 16",
            table_schema: "CREATE TABLE users (\n  id SERIAL PRIMARY KEY,\n  email VARCHAR(255) UNIQUE,\n  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP\n);\n\nCREATE TABLE orders (\n  id SERIAL PRIMARY KEY,\n  user_id INT REFERENCES users(id),\n  amount DECIMAL(10,2),\n  status VARCHAR(50),\n  ordered_at TIMESTAMP\n);",
            business_question: "Find the top 5 users by total order value in the last 30 days who have made more than 3 orders.",
            active_variables: ""
        },
        updatedAt: new Date(2026, 5, 24, 20, 0, 0).toISOString()
    }
];

// --- State Management ---
let templates = [];
let activeTemplateId = "";
let saveTimeout = null;

// --- DOM Elements ---
const elTemplateList = document.getElementById("template-list");
const elTemplateTitle = document.getElementById("template-title");
const elTemplateTags = document.getElementById("template-tags");
const elPromptTemplate = document.getElementById("prompt-template");
const elVariableForm = document.getElementById("variable-form");
const elNoVariablesNotice = document.getElementById("no-variables-notice");
const elVarsCount = document.getElementById("vars-count");
const elCompiledPreview = document.getElementById("compiled-preview");
const elTerminalOutput = document.getElementById("terminal-output");
const elRunStatus = document.getElementById("run-status");
const elRunMeta = document.getElementById("run-meta");
const elSavedStatus = document.getElementById("saved-status");

// Buttons
const btnNew = document.getElementById("new-btn");
const btnSave = document.getElementById("save-btn");
const btnDelete = document.getElementById("delete-btn");
const btnExport = document.getElementById("export-btn");
const btnImport = document.getElementById("import-file");
const btnCopy = document.getElementById("copy-btn");
const btnRun = document.getElementById("run-btn");
const btnSettingsToggle = document.getElementById("settings-toggle");

// Settings Modal elements
const settingsModal = document.getElementById("settings-modal");
const btnModalClose = document.getElementById("modal-close");
const btnSettingsSave = document.getElementById("settings-save");
const btnSettingsReset = document.getElementById("settings-reset");
const inputGeminiKey = document.getElementById("gemini-key");
const selectGeminiModel = document.getElementById("gemini-model");
const inputSystemInstruction = document.getElementById("system-instruction");
const checkboxMockMode = document.getElementById("mock-mode");
const toggleKeyVisibility = document.getElementById("toggle-key-visibility");
const searchInput = document.getElementById("search-input");

// --- Initialization ---
document.addEventListener("DOMContentLoaded", () => {
    loadSettings();
    initializeTemplates();
    setupEventListeners();
    renderTemplateList();
    loadTemplate(activeTemplateId);
});

// --- Settings ---
function loadSettings() {
    inputGeminiKey.value = localStorage.getItem("promptcraft_api_key") || "";
    selectGeminiModel.value = localStorage.getItem("promptcraft_model") || "gemini-2.5-flash";
    inputSystemInstruction.value = localStorage.getItem("promptcraft_system_instruction") || "You are a helpful and concise AI prompt engineering assistant.";
    
    const mock = localStorage.getItem("promptcraft_mock_mode");
    checkboxMockMode.checked = mock === null ? true : mock === "true";
    updateMockStatusText();
}

function updateMockStatusText() {
    const textEl = document.getElementById("mock-status-text");
    if (checkboxMockMode.checked) {
        textEl.textContent = "Mock simulator active";
        textEl.style.color = "var(--color-primary)";
    } else {
        textEl.textContent = "Live Gemini API active";
        textEl.style.color = "var(--color-success)";
    }
}

function saveSettings() {
    localStorage.setItem("promptcraft_api_key", inputGeminiKey.value.trim());
    localStorage.setItem("promptcraft_model", selectGeminiModel.value);
    localStorage.setItem("promptcraft_system_instruction", inputSystemInstruction.value.trim());
    localStorage.setItem("promptcraft_mock_mode", checkboxMockMode.checked);
    
    settingsModal.classList.remove("open");
    showToast("Settings updated successfully!", "success");
}

function resetAllLocalStorage() {
    if (confirm("Are you sure you want to clear all templates and reset PromptCraft? This action cannot be undone.")) {
        localStorage.clear();
        showToast("Local storage cleared! Reloading...", "warning");
        setTimeout(() => location.reload(), 1500);
    }
}

// --- Templates Management ---
function initializeTemplates() {
    const stored = localStorage.getItem("promptcraft_templates");
    if (stored) {
        try {
            templates = JSON.parse(stored);
        } catch (e) {
            console.error("Error parsing templates, seeding defaults", e);
            templates = [...DEFAULT_TEMPLATES];
        }
    } else {
        templates = [...DEFAULT_TEMPLATES];
        localStorage.setItem("promptcraft_templates", JSON.stringify(templates));
    }
    
    activeTemplateId = localStorage.getItem("promptcraft_active_id");
    if (!activeTemplateId || !templates.some(t => t.id === activeTemplateId)) {
        activeTemplateId = templates.length > 0 ? templates[0].id : "";
    }
}

function saveTemplatesToStorage() {
    localStorage.setItem("promptcraft_templates", JSON.stringify(templates));
    localStorage.setItem("promptcraft_active_id", activeTemplateId);
}

function renderTemplateList(query = "") {
    elTemplateList.innerHTML = "";
    const filtered = templates.filter(t => {
        const titleMatch = t.title.toLowerCase().includes(query.toLowerCase());
        const tagsMatch = t.tags.some(tag => tag.toLowerCase().includes(query.toLowerCase()));
        return titleMatch || tagsMatch;
    });

    if (filtered.length === 0) {
        elTemplateList.innerHTML = `<div class="empty-state" style="padding: 20px 0;">No templates found</div>`;
        return;
    }

    filtered.forEach(t => {
        const li = document.createElement("li");
        li.className = `template-item ${t.id === activeTemplateId ? 'active' : ''}`;
        li.dataset.id = t.id;
        
        const date = new Date(t.updatedAt);
        const formattedDate = `${date.getMonth() + 1}/${date.getDate()}`;
        
        let tagsHtml = "";
        if (t.tags && t.tags.length > 0) {
            tagsHtml = t.tags.slice(0, 2).map(tag => `<span class="tag-mini">${tag}</span>`).join("");
        }

        li.innerHTML = `
            <div class="template-item-name">${escapeHTML(t.title || "Untitled")}</div>
            <div class="template-item-meta">
                <div class="template-item-tags">${tagsHtml}</div>
                <div class="template-item-time">${formattedDate}</div>
            </div>
        `;
        
        li.addEventListener("click", () => {
            if (activeTemplateId !== t.id) {
                // Save current before switching
                forceSave();
                activeTemplateId = t.id;
                saveTemplatesToStorage();
                renderTemplateList(query);
                loadTemplate(t.id);
            }
        });
        
        elTemplateList.appendChild(li);
    });
}

function loadTemplate(id) {
    const tpl = templates.find(t => t.id === id);
    if (!tpl) return;
    
    elTemplateTitle.value = tpl.title;
    elTemplateTags.value = tpl.tags ? tpl.tags.join(", ") : "";
    elPromptTemplate.value = tpl.content;
    
    // Clear status
    setSavedStatus(true);
    
    // Process variables
    updateVariablesUI(tpl.variables || {});
}

function createNewTemplate() {
    forceSave();
    
    const newId = "tpl-" + Date.now();
    const newTpl = {
        id: newId,
        title: "Untitled Prompt",
        content: "You are a {{role}}.\nWrite a story about {{topic}}.",
        tags: ["draft"],
        variables: {
            role: "creative novelist",
            topic: "a quantum mechanics engine built in 1890"
        },
        updatedAt: new Date().toISOString()
    };
    
    templates.unshift(newTpl);
    activeTemplateId = newId;
    saveTemplatesToStorage();
    renderTemplateList();
    loadTemplate(newId);
    showToast("New template created", "success");
    elTemplateTitle.focus();
}

function deleteActiveTemplate() {
    if (templates.length <= 1) {
        showToast("You must keep at least one template.", "warning");
        return;
    }
    
    if (confirm(`Are you sure you want to delete "${elTemplateTitle.value}"?`)) {
        templates = templates.filter(t => t.id !== activeTemplateId);
        activeTemplateId = templates[0].id;
        saveTemplatesToStorage();
        renderTemplateList();
        loadTemplate(activeTemplateId);
        showToast("Template deleted", "danger");
    }
}

// --- Variable Parsing & Merging ---
function extractVariables(text) {
    const regex = /\{\{([a-zA-Z0-9_-]+)\}\}/g;
    const matches = [];
    let match;
    while ((match = regex.exec(text)) !== null) {
        if (!matches.includes(match[1])) {
            matches.push(match[1]);
        }
    }
    return matches;
}

function updateVariablesUI(savedValues = {}) {
    const text = elPromptTemplate.value;
    const variables = extractVariables(text);
    
    elVarsCount.textContent = `${variables.length} found`;
    
    // Keep reference of current input values from screen before clearing
    const currentValues = {};
    const inputs = elVariableForm.querySelectorAll("input");
    inputs.forEach(input => {
        currentValues[input.name] = input.value;
    });

    // Clear form
    elVariableForm.innerHTML = "";
    
    if (variables.length === 0) {
        elNoVariablesNotice.style.display = "flex";
        elVarsCount.style.backgroundColor = "rgba(255, 255, 255, 0.05)";
        elVarsCount.style.color = "var(--text-muted)";
    } else {
        elNoVariablesNotice.style.display = "none";
        elVarsCount.style.backgroundColor = "rgba(0, 242, 254, 0.1)";
        elVarsCount.style.color = "var(--color-primary)";
        
        variables.forEach(v => {
            const group = document.createElement("div");
            group.className = "variable-group";
            
            // Prefer input values on screen, fallback to database saved, fallback to empty string
            const value = currentValues[v] !== undefined ? currentValues[v] : (savedValues[v] !== undefined ? savedValues[v] : "");
            
            group.innerHTML = `
                <label for="var-${v}">${v.replace(/_/g, " ")}</label>
                <input type="text" id="var-${v}" name="${v}" value="${escapeHTML(value)}" placeholder="Enter value for ${v}...">
            `;
            
            // Recompile preview on variable input change
            group.querySelector("input").addEventListener("input", compilePreview);
            
            elVariableForm.appendChild(group);
        });
    }
    
    compilePreview();
}

function compilePreview() {
    const text = elPromptTemplate.value;
    const regex = /\{\{([a-zA-Z0-9_-]+)\}\}/g;
    
    // Map of active variables on form
    const varValues = {};
    const inputs = elVariableForm.querySelectorAll("input");
    inputs.forEach(input => {
        varValues[input.name] = input.value;
    });
    
    let htmlContent = escapeHTML(text);
    
    // Re-compile HTML with colored spans for visualization
    const variables = extractVariables(text);
    variables.forEach(v => {
        const val = varValues[v];
        const placeholderPattern = `\\{\\{${v}\\}\\}`;
        const searchRegex = new RegExp(placeholderPattern, 'g');
        
        if (val && val.trim() !== "") {
            htmlContent = htmlContent.replace(searchRegex, `<span class="preview-highlight-var">${escapeHTML(val)}</span>`);
        } else {
            htmlContent = htmlContent.replace(searchRegex, `<span class="preview-empty-var">{{${v}}}</span>`);
        }
    });
    
    elCompiledPreview.innerHTML = htmlContent;
}

function getCompiledPromptText() {
    let text = elPromptTemplate.value;
    const inputs = elVariableForm.querySelectorAll("input");
    inputs.forEach(input => {
        const key = input.name;
        const val = input.value;
        const placeholderPattern = `{{${key}}}`;
        text = text.replaceAll(placeholderPattern, val);
    });
    return text;
}

// --- Auto Saving ---
function triggerAutoSave() {
    setSavedStatus(false);
    if (saveTimeout) clearTimeout(saveTimeout);
    saveTimeout = setTimeout(forceSave, 1000);
}

function forceSave() {
    if (saveTimeout) clearTimeout(saveTimeout);
    
    const active = templates.find(t => t.id === activeTemplateId);
    if (!active) return;
    
    active.title = elTemplateTitle.value.trim() || "Untitled Prompt";
    active.content = elPromptTemplate.value;
    
    // Process tags
    const tagsRaw = elTemplateTags.value;
    active.tags = tagsRaw ? tagsRaw.split(",").map(t => t.trim()).filter(t => t !== "") : [];
    
    // Process variable values
    const currentValues = {};
    const inputs = elVariableForm.querySelectorAll("input");
    inputs.forEach(input => {
        currentValues[input.name] = input.value;
    });
    active.variables = currentValues;
    active.updatedAt = new Date().toISOString();
    
    saveTemplatesToStorage();
    setSavedStatus(true);
    
    // Re-render sidebar without triggering selection reload
    const searchQuery = searchInput.value;
    renderTemplateList(searchQuery);
}

function setSavedStatus(isSaved) {
    if (isSaved) {
        elSavedStatus.textContent = "Saved";
        elSavedStatus.className = "saved-status badge badge-success";
        elSavedStatus.style.opacity = "0.7";
    } else {
        elSavedStatus.textContent = "Saving...";
        elSavedStatus.className = "saved-status badge saving";
        elSavedStatus.style.opacity = "1";
    }
}

// --- API Execution & Terminal Simulator ---
async function runPrompt() {
    const compiledText = getCompiledPromptText();
    
    if (!compiledText.trim()) {
        showToast("Cannot execute an empty prompt.", "danger");
        return;
    }

    // Set Loading UI
    btnRun.disabled = true;
    elRunStatus.querySelector(".status-indicator").className = "status-indicator active";
    elRunStatus.querySelector(".status-text").textContent = "Executing...";
    elRunMeta.textContent = "";
    
    elTerminalOutput.classList.remove("empty");
    elTerminalOutput.innerHTML = `
        <div class="system-msg">> Initializing runtime environment...</div>
        <div class="system-msg">> Assembling instruction parameters...</div>
        <div class="system-msg">> Connecting to active LLM engine...</div>
        <div class="system-msg">> Injecting compiled prompt stack...</div>
        <div class="system-msg">> Generating streaming completion tokens...</div>
        <div id="terminal-cursor" class="system-msg" style="margin-top: 8px;">⏳ Awaiting response stream...</div>
    `;
    
    const startTime = performance.now();
    const isMock = checkboxMockMode.checked;
    
    if (isMock) {
        // Run Mock simulation
        setTimeout(() => {
            const cursor = document.getElementById("terminal-cursor");
            if (cursor) cursor.remove();
            
            const elapsed = ((performance.now() - startTime) / 1000).toFixed(2);
            const responseText = generateMockResponse(compiledText);
            
            elTerminalOutput.innerHTML += `
                <div class="ai-response">
                    ${parseMarkdown(responseText)}
                </div>
            `;
            
            elTerminalOutput.scrollTop = elTerminalOutput.scrollHeight;
            btnRun.disabled = false;
            elRunStatus.querySelector(".status-indicator").className = "status-indicator success";
            elRunStatus.querySelector(".status-text").textContent = "Success";
            elRunMeta.textContent = `200 OK | ${elapsed}s | Mock Engine`;
            showToast("Simulation complete", "success");
        }, 1500);
    } else {
        // Run Live Gemini API
        const key = inputGeminiKey.value.trim();
        if (!key) {
            showToast("API Key is missing! Check settings or activate Simulation Mode.", "danger");
            elTerminalOutput.innerHTML = `
                <div class="error-msg">Error: API Key Not Found.</div>
                <div class="error-msg">To execute live queries, open Settings at the bottom left and enter a valid Gemini API Key. Alternately, toggle Simulation Mode back on.</div>
            `;
            btnRun.disabled = false;
            elRunStatus.querySelector(".status-indicator").className = "status-indicator error";
            elRunStatus.querySelector(".status-text").textContent = "Auth Error";
            return;
        }
        
        const model = selectGeminiModel.value;
        const systemInstruction = inputSystemInstruction.value.trim();
        
        try {
            const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    contents: [{
                        parts: [{ text: compiledText }]
                    }],
                    systemInstruction: systemInstruction ? {
                        parts: [{ text: systemInstruction }]
                    } : undefined,
                    generationConfig: {
                        temperature: 0.7
                    }
                })
            });
            
            const cursor = document.getElementById("terminal-cursor");
            if (cursor) cursor.remove();
            
            const elapsed = ((performance.now() - startTime) / 1000).toFixed(2);
            
            if (!response.ok) {
                const errorData = await response.json();
                console.error(errorData);
                const message = errorData.error?.message || "Unknown API Error";
                throw new Error(`${response.status} ${response.statusText} - ${message}`);
            }
            
            const data = await response.json();
            const responseText = data.candidates?.[0]?.content?.parts?.[0]?.text || "Empty response from model.";
            
            elTerminalOutput.innerHTML += `
                <div class="ai-response">
                    ${parseMarkdown(responseText)}
                </div>
            `;
            
            elTerminalOutput.scrollTop = elTerminalOutput.scrollHeight;
            btnRun.disabled = false;
            elRunStatus.querySelector(".status-indicator").className = "status-indicator success";
            elRunStatus.querySelector(".status-text").textContent = "Success";
            elRunMeta.textContent = `200 OK | ${elapsed}s | ${model}`;
            showToast("Execution complete", "success");
            
        } catch (error) {
            console.error(error);
            const cursor = document.getElementById("terminal-cursor");
            if (cursor) cursor.remove();
            
            elTerminalOutput.innerHTML += `
                <div class="error-msg">Runtime Exception: ${escapeHTML(error.message)}</div>
                <div class="error-msg">Tip: Double check your API key, internet connection, and check if the chosen model is supported by your key.</div>
            `;
            btnRun.disabled = false;
            elRunStatus.querySelector(".status-indicator").className = "status-indicator error";
            elRunStatus.querySelector(".status-text").textContent = "Execution Failed";
            showToast("Query failed", "danger");
        }
    }
}

// --- Import / Export ---
function exportTemplates() {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(templates, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `promptcraft-backup-${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    showToast("Backup JSON file generated", "success");
}

function handleImport(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const imported = JSON.parse(e.target.result);
            if (!Array.isArray(imported)) {
                throw new Error("JSON is not a template array");
            }
            
            // Basic validation
            const valid = imported.every(item => item.id && item.title && item.content);
            if (!valid) {
                throw new Error("Invalid format structure. Templates must contain id, title, and content.");
            }
            
            // Merge templates, filtering duplicates by ID
            const existingIds = templates.map(t => t.id);
            const newTemplates = imported.filter(t => !existingIds.includes(t.id));
            
            if (newTemplates.length === 0) {
                showToast("All imported templates already exist.", "warning");
                return;
            }
            
            templates = [...newTemplates, ...templates];
            saveTemplatesToStorage();
            activeTemplateId = newTemplates[0].id;
            renderTemplateList();
            loadTemplate(activeTemplateId);
            showToast(`Imported ${newTemplates.length} new templates!`, "success");
            
        } catch (error) {
            alert("Error importing file: " + error.message);
            showToast("Import failed", "danger");
        }
    };
    reader.readAsText(file);
}

// --- Utilities ---
function escapeHTML(str) {
    return str
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

function parseMarkdown(md) {
    let html = escapeHTML(md);
    
    // Parse code blocks (```lang code ```)
    const codeBlockRegex = /```(?:[a-zA-Z0-9+#-]+)?\n([\s\S]*?)```/g;
    html = html.replace(codeBlockRegex, (match, code) => {
        return `<pre><code>${code}</code></pre>`;
    });
    
    // Parse inline code (`code`)
    html = html.replace(/`([^`\n]+)`/g, '<code>$1</code>');
    
    // Parse Headings
    html = html.replace(/^### (.*$)/gim, '<h3>$1</h3>');
    html = html.replace(/^## (.*$)/gim, '<h2>$1</h2>');
    html = html.replace(/^# (.*$)/gim, '<h1>$1</h1>');
    
    // Parse Blockquotes
    html = html.replace(/^\> (.*$)/gim, '<blockquote>$1</blockquote>');
    
    // Parse lists (unordered)
    html = html.replace(/^\s*-\s+(.*$)/gim, '<li>$1</li>');
    html = html.replace(/^\s*\*\s+(.*$)/gim, '<li>$1</li>');
    // Wrap lists (rough approximation but works very well for standard markdown chunks)
    html = html.replace(/(<li>.*<\/li>)/gs, '<ul>$1</ul>');
    
    // Fix paragraphs (convert double breaks to paragraphs)
    html = html.split(/\n{2,}/).map(paragraph => {
        if (paragraph.startsWith('<h') || paragraph.startsWith('<pre') || paragraph.startsWith('<ul') || paragraph.startsWith('<blockquote')) {
            return paragraph;
        }
        return `<p>${paragraph.replace(/\n/g, '<br>')}</p>`;
    }).join('');

    return html;
}

function showToast(message, type = "info") {
    const container = document.getElementById("toast-container");
    const toast = document.createElement("div");
    toast.className = `toast toast-${type}`;
    
    let icon = "";
    if (type === "success") icon = "✓";
    else if (type === "danger") icon = "✗";
    else if (type === "warning") icon = "⚠";
    else icon = "ℹ";
    
    toast.innerHTML = `<span>${icon}</span> <span>${message}</span>`;
    container.appendChild(toast);
    
    setTimeout(() => {
        toast.style.opacity = "0";
        toast.style.transform = "translateY(20px)";
        toast.style.transition = "all 0.3s ease";
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

function generateMockResponse(prompt) {
    const lower = prompt.toLowerCase();
    
    if (lower.includes("code") || lower.includes("mentor") || lower.includes("javascript") || lower.includes("python")) {
        return `# Mentorship Code Review Response\n\nI have carefully reviewed the provided snippet. Here is my breakdown and recommendations:\n\n## 1. Algorithmic Overview\nThe algorithm calculates unique/first unique values by comparing each element against every other element in a nested structure. This leads to a time complexity of **O(N²)**, which is highly inefficient for larger arrays.\n\n## 2. Refactored Solution\nWe can optimize this to **O(N)** time complexity using a single pass with a Hash Map (\`Set\` or Map accumulator) to keep track of element frequencies:\n\n\`\`\`javascript\nfunction findFirstUnique(arr) {\n  const frequencyMap = new Map();\n  \n  // Phase 1: Aggregate counts\n  for (const item of arr) {\n    frequencyMap.set(item, (frequencyMap.get(item) || 0) + 1);\n  }\n  \n  // Phase 2: Find the first item with frequency count of 1\n  for (const item of arr) {\n    if (frequencyMap.get(item) === 1) return item;\n  }\n  \n  return null;\n}\n\`\`\`\n\n## 3. Improvements\n> **Performance Tip:** By swapping the nested loop for a Hash Map, execution time drops from seconds to milliseconds for arrays larger than 10,000 items. Memory space increases to O(N) to hold unique occurrences, which is an extremely favorable tradeoff in modern architectures.`;
    }
    
    if (lower.includes("marketing") || lower.includes("copywriter") || lower.includes("auraflow")) {
        return `# Copywriting Framework: AIDA Matrix\n\nHere is your high-converting product marketing copy customized for the requested variables:\n\n### ⚡ Attention\nAre you trading your mental well-being for productivity? In a world of notifications, true focus has become a luxury. Meet **AuraFlow Productivity Suite**—the workspace engineered to restore your focus flow.\n\n### 💡 Interest\nDesigned for remote professionals who feel the warning signs of burnout, AuraFlow integrates focus cycles with soothing binaural soundwaves and gamified habit building. No complex setup, no heavy installations. Just clear, uninterrupted mental clarity in a beautiful glassmorphic panel.\n\n### 🎯 Desire\nImagine finishing your workday with energy to spare. With AuraFlow:\n- **Automated Glassmorphic Focus Cycles:** Align your focus seamlessly without jarring alert tones.\n- **Built-in Low Frequency Binaural Wave Generator:** Programmatically synthesize calming frequencies in the browser.\n- **Interactive Habit Matrix:** Reward yourself with daily consistency streaks.\n\n### 🚀 Action\nDon't let burnout dictate your output. **Start a 14-day free trial (no credit card required)** today and build a smarter working routine.`;
    }
    
    if (lower.includes("sql") || lower.includes("database") || lower.includes("schema")) {
        return `# SQL Architecture & Query Design\n\nHere is the optimized SQL query based on your PostgreSQL 16 schema definition:\n\n\`\`\`sql\nSELECT \n  u.id AS user_id,\n  u.email,\n  SUM(o.amount) AS total_order_value,\n  COUNT(o.id) AS total_orders\nFROM users u\nJOIN orders o ON u.id = o.user_id\nWHERE o.ordered_at >= NOW() - INTERVAL '30 days'\nGROUP BY u.id, u.email\nHAVING COUNT(o.id) > 3\nORDER BY total_order_value DESC\nLIMIT 5;\n\`\`\`\n\n## Performance Optimization Insights\n\nTo ensure this query executes under 10ms as orders grow to millions of rows, you should create the following indexes:\n\n- **Compound Index on Orders Table:**\n  \`\`\`sql\n  CREATE INDEX idx_orders_user_date ON orders(user_id, ordered_at) INCLUDE (amount);\n  \`\`\`\n  *Explanation:* This supports the join constraint, filters on the last 30 days date range, and includes the amount column to allow an **Index Only Scan**, preventing the planner from needing to fetch raw rows from disk.`;
    }
    
    return `# Compiled Response Simulation\n\nThank you for executing this prompt! Here is your custom simulated response based on the parameters provided.\n\n### Prompt Output\n- **Length:** ${prompt.length} characters\n- **Words:** ${prompt.split(/\s+/).length} words\n\n### Compiled Content Preview\n> "${prompt.slice(0, 150)}..."\n\n*Note: To replace this simulation with real-time AI reasoning, please enter your Gemini API Key in Settings.*`;
}

// --- Event Listeners Setup ---
function setupEventListeners() {
    // Search input
    searchInput.addEventListener("input", (e) => {
        renderTemplateList(e.target.value);
    });
    
    // Inputs triggering auto-save
    elTemplateTitle.addEventListener("input", triggerAutoSave);
    elTemplateTags.addEventListener("input", triggerAutoSave);
    elPromptTemplate.addEventListener("input", () => {
        updateVariablesUI();
        triggerAutoSave();
    });
    
    // Buttons
    btnNew.addEventListener("click", createNewTemplate);
    btnSave.addEventListener("click", forceSave);
    btnDelete.addEventListener("click", deleteActiveTemplate);
    btnExport.addEventListener("click", exportTemplates);
    btnImport.addEventListener("change", handleImport);
    
    btnCopy.addEventListener("click", () => {
        const text = getCompiledPromptText();
        navigator.clipboard.writeText(text).then(() => {
            showToast("Compiled prompt copied to clipboard!", "success");
        }).catch(err => {
            console.error("Copy failed", err);
            showToast("Copy to clipboard failed", "danger");
        });
    });
    
    btnRun.addEventListener("click", runPrompt);
    
    // Keyboard shortcuts (Ctrl+S / Cmd+S)
    document.addEventListener("keydown", (e) => {
        if ((e.ctrlKey || e.metaKey) && e.key === "s") {
            e.preventDefault();
            forceSave();
            showToast("Prompt template saved!", "success");
        }
    });

    // Settings Modal toggles
    btnSettingsToggle.addEventListener("click", () => {
        settingsModal.classList.add("open");
    });
    
    btnModalClose.addEventListener("click", () => {
        settingsModal.classList.remove("open");
    });
    
    settingsModal.addEventListener("click", (e) => {
        if (e.target === settingsModal) {
            settingsModal.classList.remove("open");
        }
    });
    
    btnSettingsSave.addEventListener("click", saveSettings);
    btnSettingsReset.addEventListener("click", resetAllLocalStorage);
    
    toggleKeyVisibility.addEventListener("click", () => {
        if (inputGeminiKey.type === "password") {
            inputGeminiKey.type = "text";
            toggleKeyVisibility.textContent = "Hide";
        } else {
            inputGeminiKey.type = "password";
            toggleKeyVisibility.textContent = "Show";
        }
    });
    
    checkboxMockMode.addEventListener("change", () => {
        updateMockStatusText();
    });
}
