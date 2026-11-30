const displayInput = document.getElementById("displayInput");
const expressionText = document.getElementById("expressionText");
const memoryBadge = document.getElementById("memoryBadge");
const angleBadge = document.getElementById("angleBadge");
const scientificPad = document.getElementById("scientificPad");
const modeToggle = document.getElementById("modeToggle");
const themeToggle = document.getElementById("themeToggle");
const themeIcon = document.getElementById("themeIcon");
const themeLabel = document.getElementById("themeLabel");
const historyList = document.getElementById("historyList");
const clearHistoryBtn = document.getElementById("clearHistoryBtn");
const copyBtn = document.getElementById("copyBtn");

let currentValue = "0";
let savedExpression = "";
let memoryValue = 0;
let isDegree = true;
let justEvaluated = false;
let historyItems = [];

function updateDisplay() {
  displayInput.value = currentValue;
  expressionText.textContent = savedExpression;
  memoryBadge.hidden = memoryValue === 0;
  angleBadge.textContent = isDegree ? "DEG" : "RAD";
}

function appendToken(token) {
  if (currentValue === "Error") {
    currentValue = "0";
  }

  // If a result was just calculated and user types a number, function, constant, or '(', start fresh
  const startsFresh = /^(?:[0-9.(πe]|sin\(|cos\(|tan\(|√\(|log\(|ln\()$/.test(token);
  if (justEvaluated && startsFresh) {
    currentValue = "";
    savedExpression = "";
  }
  justEvaluated = false;

  if (currentValue === "0" && token !== "." && !/^[+\-×÷^)]$/.test(token)) {
    currentValue = token;
  } else {
    currentValue += token;
  }

  updateDisplay();
}

function clearAll() {
  currentValue = "0";
  savedExpression = "";
  justEvaluated = false;
  updateDisplay();
}

function backspace() {
  if (currentValue === "Error" || currentValue.length <= 1) {
    currentValue = "0";
    updateDisplay();
    return;
  }

  const funcMatch = currentValue.match(/(sin\(|cos\(|tan\(|log\(|ln\(|√\()$/);
  if (funcMatch) {
    currentValue = currentValue.slice(0, -funcMatch[0].length) || "0";
  } else {
    currentValue = currentValue.slice(0, -1) || "0";
  }
  updateDisplay();
}

function toggleSign() {
  if (currentValue === "0" || currentValue === "Error") return;
  if (currentValue.startsWith("-")) {
    currentValue = currentValue.slice(1);
  } else {
    currentValue = "-" + currentValue;
  }
  updateDisplay();
}

function applyPercent() {
  const num = Number(currentValue);
  if (Number.isFinite(num)) {
    currentValue = formatNumber(num / 100);
    updateDisplay();
  } else {
    appendToken("/100");
  }
}

function factorial(n) {
  if (!Number.isInteger(n) || n < 0 || n > 170) return NaN;
  let res = 1;
  for (let i = 2; i <= n; i++) res *= i;
  return res;
}

function applyUnaryInstant(type) {
  // Evaluate current expression first if needed
  if (currentValue === "Error") return;
  const val = evaluateRawString(currentValue);
  if (!Number.isFinite(val)) {
    currentValue = "Error";
    updateDisplay();
    return;
  }

  let res;
  let label;
  if (type === "square") {
    res = val * val;
    label = `(${currentValue})²`;
  } else if (type === "inv") {
    res = val === 0 ? NaN : 1 / val;
    label = `1/(${currentValue})`;
  } else if (type === "fact") {
    res = factorial(val);
    label = `${val}!`;
  }

  if (!Number.isFinite(res)) {
    currentValue = "Error";
    savedExpression = label;
  } else {
    const formatted = formatNumber(res);
    addHistory(label, formatted);
    savedExpression = `${label} =`;
    currentValue = formatted;
    justEvaluated = true;
  }
  updateDisplay();
}

function formatNumber(num) {
  if (!Number.isFinite(num)) return "Error";
  if (Math.abs(num) < 1e-13) return "0";
  const rounded = Math.round((num + Number.EPSILON) * 1e10) / 1e10;
  return String(rounded);
}

function evaluateRawString(rawInput) {
  let expr = rawInput.trim();

  // Auto-close missing closing parentheses
  const openCount = (expr.match(/\(/g) || []).length;
  const closeCount = (expr.match(/\)/g) || []).length;
  if (openCount > closeCount) {
    expr += ")".repeat(openCount - closeCount);
  }

  // Handle implicit multiplication like 2π, 2(3), ) (, 3sin(30)
  expr = expr
    .replace(/(\d)(π|e|\(|sin\(|cos\(|tan\(|log\(|ln\(|√\()/g, "$1*$2")
    .replace(/(\)|π|e)(\d|\(|π|e|sin\(|cos\(|tan\(|log\(|ln\(|√\()/g, "$1*$2");

  // Replace display symbols with JS math helpers
  expr = expr
    .replace(/×/g, "*")
    .replace(/÷/g, "/")
    .replace(/−/g, "-")
    .replace(/\^/g, "**")
    .replace(/π/g, "Math.PI")
    .replace(/\be\b/g, "Math.E")
    .replace(/√\(/g, "Math.sqrt(")
    .replace(/log\(/g, "Math.log10(")
    .replace(/ln\(/g, "Math.log(")
    .replace(/sin\(/g, "__sin(")
    .replace(/cos\(/g, "__cos(")
    .replace(/tan\(/g, "__tan(");

  const __sin = (x) => Math.sin(isDegree ? (x * Math.PI) / 180 : x);
  const __cos = (x) => Math.cos(isDegree ? (x * Math.PI) / 180 : x);
  const __tan = (x) => {
    const rad = isDegree ? (x * Math.PI) / 180 : x;
    return Math.abs(Math.cos(rad)) < 1e-12 ? NaN : Math.tan(rad);
  };

  try {
    const fn = new Function("__sin", "__cos", "__tan", `"use strict"; return (${expr});`);
    const result = fn(__sin, __cos, __tan);
    return typeof result === "number" && Number.isFinite(result) ? result : NaN;
  } catch {
    return NaN;
  }
}

function evaluateExpression() {
  const raw = currentValue.trim();
  if (!raw || raw === "Error") return;

  // Auto-close parentheses for display consistency
  const openCount = (raw.match(/\(/g) || []).length;
  const closeCount = (raw.match(/\)/g) || []).length;
  const displayExpr = openCount > closeCount ? raw + ")".repeat(openCount - closeCount) : raw;

  const result = evaluateRawString(displayExpr);
  if (!Number.isFinite(result)) {
    currentValue = "Error";
    savedExpression = displayExpr;
  } else {
    const formatted = formatNumber(result);
    const hasTrig = /(sin|cos|tan)\(/.test(displayExpr);
    const historyLabel = hasTrig ? `${displayExpr} [${isDegree ? "DEG" : "RAD"}]` : displayExpr;
    addHistory(historyLabel, formatted);
    savedExpression = `${displayExpr} =`;
    currentValue = formatted;
    justEvaluated = true;
  }

  updateDisplay();
}

function handleMemory(action) {
  const currentNum = evaluateRawString(currentValue);
  switch (action) {
    case "MC":
      memoryValue = 0;
      break;
    case "MR":
      if (memoryValue !== 0) {
        currentValue = formatNumber(memoryValue);
        justEvaluated = true;
      }
      break;
    case "M+":
      if (Number.isFinite(currentNum)) memoryValue += currentNum;
      break;
    case "M-":
      if (Number.isFinite(currentNum)) memoryValue -= currentNum;
      break;
  }
  updateDisplay();
}

function addHistory(expr, res) {
  historyItems.unshift({ expr, res });
  if (historyItems.length > 30) historyItems.pop();
  renderHistory();
}

function renderHistory() {
  historyList.innerHTML = "";
  if (historyItems.length === 0) {
    historyList.innerHTML = `<li class="history-empty">No calculations yet. Click any item to reuse.</li>`;
    return;
  }

  historyItems.forEach((item) => {
    const li = document.createElement("li");
    li.className = "history-item";
    li.innerHTML = `
      <div class="history-expr">${item.expr}</div>
      <div class="history-res">= ${item.res}</div>
    `;
    li.addEventListener("click", () => {
      currentValue = item.res;
      savedExpression = item.expr;
      justEvaluated = true;
      updateDisplay();
    });
    historyList.appendChild(li);
  });
}

clearHistoryBtn.addEventListener("click", () => {
  historyItems = [];
  renderHistory();
});

// Button delegation
document.addEventListener("click", (e) => {
  const btn = e.target.closest(".btn");
  if (!btn) return;

  if (btn.dataset.insert !== undefined) {
    appendToken(btn.dataset.insert);
  } else if (btn.dataset.mem) {
    handleMemory(btn.dataset.mem);
  } else if (btn.dataset.action) {
    const act = btn.dataset.action;
    if (act === "clear") clearAll();
    else if (act === "backspace") backspace();
    else if (act === "sign") toggleSign();
    else if (act === "percent") applyPercent();
    else if (act === "equals") evaluateExpression();
    else if (act === "square" || act === "inv" || act === "fact") applyUnaryInstant(act);
    else if (act === "angle") {
      isDegree = !isDegree;
      updateDisplay();
    } else if (act === "copy") {
      navigator.clipboard?.writeText(currentValue).catch(() => {});
      const prev = copyBtn.textContent;
      copyBtn.textContent = "Copied!";
      setTimeout(() => {
        copyBtn.textContent = prev;
      }, 1000);
    }
  }
});

// Click DEG/RAD badge directly on screen too
angleBadge.addEventListener("click", () => {
  isDegree = !isDegree;
  updateDisplay();
});

// Toggle Scientific Mode
modeToggle.addEventListener("click", () => {
  const isHidden = scientificPad.hidden;
  scientificPad.hidden = !isHidden;
  modeToggle.classList.toggle("active", isHidden);
});

// Toggle Theme
themeToggle.addEventListener("click", () => {
  const html = document.documentElement;
  const next = html.getAttribute("data-theme") === "light" ? "dark" : "light";
  html.setAttribute("data-theme", next);
  themeIcon.textContent = next === "light" ? "🌙" : "☀️";
  themeLabel.textContent = next === "light" ? "Dark" : "Light";
});

// Keyboard support
document.addEventListener("keydown", (e) => {
  if (e.key >= "0" && e.key <= "9") appendToken(e.key);
  else if (e.key === "+") appendToken("+");
  else if (e.key === "-") appendToken("−");
  else if (e.key === "*") appendToken("×");
  else if (e.key === "/") {
    e.preventDefault();
    appendToken("÷");
  } else if (e.key === "^") appendToken("^");
  else if (e.key === "." || e.key === "(" || e.key === ")") appendToken(e.key);
  else if (e.key === "Enter" || e.key === "=") {
    e.preventDefault();
    evaluateExpression();
  } else if (e.key === "Backspace") {
    backspace();
  } else if (e.key === "Escape") {
    clearAll();
  } else if (e.key === "%") {
    applyPercent();
  }
});

updateDisplay();
