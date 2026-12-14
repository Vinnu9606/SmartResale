
const explainForm = document.getElementById("explainForm");

explainForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const explainBtn = document.getElementById("explainBtn");
    const loading = document.getElementById("explainLoading");
    const error = document.getElementById("explainError");
    const result = document.getElementById("explainResult");

    error.classList.add("d-none");
    result.classList.add("d-none");

    loading.classList.remove("d-none");
    explainBtn.disabled = true;

    try {
        // Collect laptop details
        const laptopData = {
            brand: document.getElementById("brand").value,
            processor: document.getElementById("processor").value,
            ram_gb: Number(document.getElementById("ram").value),
            storage_gb: Number(document.getElementById("storage").value),
            age_years: Number(document.getElementById("age").value),
            condition: document.getElementById("condition").value,
            original_price: Number(
                document.getElementById("originalPrice").value
            )
        };

        // Call Python SHAP endpoint
        const response = await fetch("http://localhost:8001/explain", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(laptopData)
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({}));
            throw new Error(
                errorData.detail || "Unable to generate SHAP explanation."
            );
        }

        const data = await response.json();

        // Display prediction
        document.getElementById("predictedPrice").textContent =
            formatCurrency(data.predicted_resale_price);

        document.getElementById("baseValue").textContent =
            formatCurrency(data.base_value);

        // Display SHAP contributions
        displayExplanations(data.explanations);

        result.classList.remove("d-none");

    } catch (err) {
        error.textContent = err.message;
        error.classList.remove("d-none");

    } finally {
        loading.classList.add("d-none");
        explainBtn.disabled = false;
    }
});

function formatCurrency(value) {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 2
    }).format(value);
}

function displayExplanations(explanations) {

    const container = document.getElementById("explanationList");

    container.innerHTML = "";

    if (!Array.isArray(explanations) || explanations.length === 0) {
        container.textContent = "No feature explanations available.";
        return;
    }

    // Find the strongest SHAP contribution for scaling the bars
    const maxImpact = Math.max(
        ...explanations.map(item => Math.abs(item.impact)),
        1
    );

    explanations.forEach(item => {

        const positive = item.impact >= 0;

        const percentage = Math.max(
            1,
            (Math.abs(item.impact) / maxImpact) * 100
        );

        const row = document.createElement("div");
        row.className = "mb-4";

        const heading = document.createElement("div");
        heading.className =
            "d-flex justify-content-between align-items-center mb-2 flex-wrap gap-2";

        const feature = document.createElement("strong");
        feature.textContent = formatFeatureName(item.feature);

        const impact = document.createElement("span");
        impact.className = positive
            ? "text-success fw-bold"
            : "text-danger fw-bold";

        impact.textContent =
            (positive ? "+" : "") + formatCurrency(item.impact);

        heading.appendChild(feature);
        heading.appendChild(impact);

        const progress = document.createElement("div");
        progress.className = "progress";
        progress.style.height = "12px";

        const bar = document.createElement("div");
        bar.className = positive
            ? "progress-bar bg-success"
            : "progress-bar bg-danger";

        bar.style.width = percentage + "%";
        bar.setAttribute("role", "progressbar");
        bar.setAttribute("aria-valuenow", percentage);
        bar.setAttribute("aria-valuemin", "0");
        bar.setAttribute("aria-valuemax", "100");

        progress.appendChild(bar);

        const description = document.createElement("small");
        description.className = "text-muted d-block mt-1";
        description.textContent = positive
            ? "This feature pushes the predicted price upward."
            : "This feature pushes the predicted price downward.";

        row.appendChild(heading);
        row.appendChild(progress);
        row.appendChild(description);

        container.appendChild(row);
    });
}

function formatFeatureName(name) {

    return name
        .replace("categorical__", "")
        .replace("numerical__", "")
        .replaceAll("_", " ")
        .replace(/\b\w/g, letter => letter.toUpperCase());
}
