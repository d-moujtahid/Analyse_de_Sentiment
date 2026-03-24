// ======= DOM References =======
const textInput     = document.getElementById("textInput");
const charCount     = document.getElementById("charCount");
const analyzeBtn    = document.getElementById("analyzeBtn");
const btnText       = document.getElementById("btnText");
const btnSpinner    = document.getElementById("btnSpinner");
const resultCard    = document.getElementById("resultCard");
const resultsContainer = document.getElementById("resultsContainer");
const analyzedText  = document.getElementById("analyzedText");
const errorCard     = document.getElementById("errorCard");
const errorMsg      = document.getElementById("errorMsg");

// ======= Char counter =======
textInput.addEventListener("input", () => {
  charCount.textContent = textInput.value.length;
});

// ======= Example buttons =======
document.querySelectorAll(".ex-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    textInput.value = btn.dataset.text;
    charCount.textContent = textInput.value.length;
    textInput.focus();
  });
});

// ======= Helpers =======
function setLoading(on) {
  analyzeBtn.disabled = on;
  btnText.textContent = on ? "Analyse en cours..." : "Analyser";
  btnSpinner.classList.toggle("hidden", !on);
}

function showError(msg) {
  errorCard.classList.remove("hidden");
  errorMsg.textContent = msg;
  resultCard.classList.add("hidden");
}

function hideError() {
  errorCard.classList.add("hidden");
}

function getSentimentClass(label) {
  if (label.includes("Positif")) return "positive";
  if (label.includes("Négatif")) return "negative";
  return "neutral";
}

// ======= Render Results =======
function renderResults(data) {
  resultsContainer.innerHTML = "";

  // Top badge
  const top = data.results[0];
  const cls = getSentimentClass(top.label);
  const badge = document.createElement("div");
  badge.className = `top-badge ${cls}`;
  badge.textContent = `Sentiment dominant : ${top.label} (${top.score}%)`;
  resultsContainer.appendChild(badge);

  // Individual bars
  data.results.forEach(item => {
    const sentClass = getSentimentClass(item.label);
    const div = document.createElement("div");
    div.className = "result-item";
    div.innerHTML = `
      <div class="result-header">
        <span class="result-label">${item.label}</span>
        <span class="result-score">${item.score}%</span>
      </div>
      <div class="bar-bg">
        <div class="bar-fill ${sentClass}" style="width:0%" data-target="${item.score}"></div>
      </div>`;
    resultsContainer.appendChild(div);
  });

  // Animate bars after DOM insert
  requestAnimationFrame(() => {
    document.querySelectorAll(".bar-fill").forEach(bar => {
      bar.style.width = bar.dataset.target + "%";
    });
  });
}

// ======= Main Analyze =======
analyzeBtn.addEventListener("click", async () => {
  const text = textInput.value.trim();
  if (!text) { showError("Veuillez entrer un texte à analyser."); return; }

  hideError();
  setLoading(true);
  resultCard.classList.add("hidden");

  try {
    const resp = await fetch("/analyze", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
    });

    const data = await resp.json();

    if (!resp.ok || data.error) {
      showError(data.error || "Une erreur est survenue.");
      return;
    }

    analyzedText.textContent = `"${data.input}"`;
    renderResults(data);
    resultCard.classList.remove("hidden");
    resultCard.scrollIntoView({ behavior: "smooth", block: "nearest" });

  } catch (err) {
    showError("Impossible de contacter le serveur Flask.");
  } finally {
    setLoading(false);
  }
});

// Allow Enter to submit (Shift+Enter = new line)
textInput.addEventListener("keydown", e => {
  if (e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();
    analyzeBtn.click();
  }
});
