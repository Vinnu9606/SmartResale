
document.getElementById("comparisonForm").addEventListener("submit", async function (event) {

    event.preventDefault();

    const result = document.getElementById("comparisonResult");
    const error = document.getElementById("comparisonError");
    const loading = document.getElementById("comparisonLoading");
    const button = document.getElementById("compareBtn");

    result.hidden = true;
    error.hidden = true;

    // Read laptop details
    function getLaptopData(suffix) {

        return {
            model: document.getElementById("model" + suffix).value.trim(),
            brand: document.getElementById("brand" + suffix).value,
            processor: document.getElementById("processor" + suffix).value,
            ram_gb: Number(document.getElementById("ram" + suffix).value),
            storage_gb: Number(document.getElementById("storage" + suffix).value),
            age_years: Number(document.getElementById("age" + suffix).value),
            condition: document.getElementById("condition" + suffix).value,
            original_price: Number(document.getElementById("originalPrice" + suffix).value)
        };

    }

    const laptopA = getLaptopData("A");
    const laptopB = getLaptopData("B");

    // Validate details
    function isValid(laptop) {

        return (
            laptop.model &&
            laptop.brand &&
            laptop.processor &&
            laptop.ram_gb > 0 &&
            laptop.storage_gb > 0 &&
            Number.isFinite(laptop.age_years) &&
            laptop.age_years >= 0 &&
            laptop.age_years <= 15 &&
            laptop.condition &&
            Number.isFinite(laptop.original_price) &&
            laptop.original_price > 0
        );

    }

    if (!isValid(laptopA) || !isValid(laptopB)) {
        error.textContent = "Please fill in all laptop details correctly.";
        error.hidden = false;
        return;
    }

    // Escape user-entered text before displaying it in HTML
    function escapeHTML(value) {

        return String(value).replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[char]);

    }

    const formatPrice = price =>
        "₹" + price.toLocaleString("en-IN", {
            maximumFractionDigits: 2
        });

    button.disabled = true;
    loading.hidden = false;

    try {

        // Request AI predictions for both laptops
        const [responseA, responseB] = await Promise.all([

            fetch("http://localhost:8080/api/predict", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    brand: laptopA.brand,
                    processor: laptopA.processor,
                    ram_gb: laptopA.ram_gb,
                    storage_gb: laptopA.storage_gb,
                    age_years: laptopA.age_years,
                    condition: laptopA.condition,
                    original_price: laptopA.original_price
                })
            }),

            fetch("http://localhost:8080/api/predict", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    brand: laptopB.brand,
                    processor: laptopB.processor,
                    ram_gb: laptopB.ram_gb,
                    storage_gb: laptopB.storage_gb,
                    age_years: laptopB.age_years,
                    condition: laptopB.condition,
                    original_price: laptopB.original_price
                })
            })

        ]);

        if (!responseA.ok || !responseB.ok) {
            throw new Error("Prediction request failed.");
        }

        const dataA = await responseA.json();
        const dataB = await responseB.json();

        const priceA = Number(dataA.predicted_resale_price);
        const priceB = Number(dataB.predicted_resale_price);

        if (
            !Number.isFinite(priceA) || priceA <= 0 ||
            !Number.isFinite(priceB) || priceB <= 0
        ) {
            throw new Error("Invalid prediction received.");
        }

        // Compare specifications
        const specifications = [
            {
                name: "Brand",
                key: "brand",
                value: laptop => laptop.brand
            },
            {
                name: "Processor",
                key: "processor",
                value: laptop => laptop.processor
            },
            {
                name: "RAM",
                key: "ram_gb",
                value: laptop => laptop.ram_gb + " GB"
            },
            {
                name: "Storage",
                key: "storage_gb",
                value: laptop => laptop.storage_gb >= 1024
                    ? (laptop.storage_gb / 1024) + " TB"
                    : laptop.storage_gb + " GB"
            },
            {
                name: "Age",
                key: "age_years",
                value: laptop => laptop.age_years + " Years"
            },
            {
                name: "Condition",
                key: "condition",
                value: laptop => laptop.condition
            },
            {
                name: "Original Price",
                key: "original_price",
                value: laptop => formatPrice(laptop.original_price)
            }
        ];

        // Find differences
        const differences = specifications.filter(spec =>
            laptopA[spec.key] !== laptopB[spec.key]
        );

        // Build comparison table
        const rows = specifications.map(spec => {

            const valueA = spec.value(laptopA);
            const valueB = spec.value(laptopB);

            const different =
                laptopA[spec.key] !== laptopB[spec.key];

            return `
                <tr class="${different ? "table-warning" : ""}">
                    <th>${spec.name}</th>
                    <td>${escapeHTML(valueA)}</td>
                    <td>${escapeHTML(valueB)}</td>
                </tr>
            `;

        }).join("");

        // Compare names without treating them as specifications
        const sameModel =
            laptopA.model.toLowerCase() === laptopB.model.toLowerCase();

        let statusMessage;

        if (differences.length === 0) {

            statusMessage = `
                <div class="alert alert-success text-center">
                    Both laptops have identical specifications.
                </div>
            `;

        } else if (sameModel) {

            statusMessage = `
                <div class="alert alert-info text-center">
                    <h5>Same Laptop Model – Different Specifications</h5>
                    ${differences.length} specification(s) differ.
                    Differences are highlighted in yellow.
                </div>
            `;

        } else {

            statusMessage = `
                <div class="alert alert-primary text-center">
                    <h5>Different Laptop Models</h5>
                    ${differences.length} specification(s) differ.
                    Differences are highlighted in yellow.
                </div>
            `;

        }

        // AI resale value recommendation
        let recommendation;

        if (priceA > priceB) {
            recommendation =
                laptopA.model + " has the higher predicted resale value.";
        } else if (priceB > priceA) {
            recommendation =
                laptopB.model + " has the higher predicted resale value.";
        } else {
            recommendation =
                "Both laptops have the same predicted resale value.";
        }

        // Display results
        result.innerHTML = `

            <h3 class="text-center mb-4">
                Laptop Comparison Results
            </h3>

            ${statusMessage}

            <div class="table-responsive">

                <table class="table table-bordered text-center align-middle">

                    <thead class="table-dark">
                        <tr>
                            <th>Specifications</th>
                            <th>${escapeHTML(laptopA.model)}</th>
                            <th>${escapeHTML(laptopB.model)}</th>
                        </tr>
                    </thead>

                    <tbody>

                        ${rows}

                        <tr class="${priceA !== priceB ? "table-warning" : "table-success"}">
                            <th>AI Predicted Resale Price</th>
                            <td><strong>${formatPrice(priceA)}</strong></td>
                            <td><strong>${formatPrice(priceB)}</strong></td>
                        </tr>

                    </tbody>

                </table>

            </div>

            <p class="text-center">
                <span class="badge bg-warning text-dark">
                    Yellow
                </span>
                indicates different values.
            </p>

            <div class="card shadow-sm p-4 mt-4 text-center">

                <h4>AI Recommendation</h4>

                <h5 class="text-success mt-2">
                    ${escapeHTML(recommendation)}
                </h5>

                <p>
                    Predicted resale value difference:
                    <strong>${formatPrice(Math.abs(priceA - priceB))}</strong>
                </p>

                <small class="text-muted">
                    This recommendation compares predicted resale values.
                    It does not independently determine which laptop is the better purchase.
                </small>

            </div>

        `;

        result.hidden = false;

    } catch (err) {

        console.error("Comparison error:", err);

        error.textContent =
            "Unable to compare laptops. Please check that Java and Python servers are running.";

        error.hidden = false;

    } finally {

        loading.hidden = true;
        button.disabled = false;

    }

});
