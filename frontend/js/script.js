
// =====================================
// AI PRICE PREDICTION
// =====================================

async function predictPrice() {

    const brand = document.getElementById("brand").value;
    const processor = document.getElementById("processor").value;
    const ram = document.getElementById("ram").value;
    const storage = document.getElementById("storage").value;
    const age = document.getElementById("age").value;
    const condition = document.getElementById("condition").value;
    const originalPrice = document.getElementById("originalPrice").value;
    const askingPrice = document.getElementById("askingPrice").value;

    const result = document.getElementById("result");
    const dealResult = document.getElementById("dealResult");
    const predictBtn = document.getElementById("predictBtn");

    // Validate empty fields
    if (
        !brand || !processor || !ram || !storage ||
        age === "" || !condition || !originalPrice || !askingPrice
    ) {
        result.classList.remove("d-none");
        result.textContent = "Please fill in all laptop details.";
        dealResult.classList.add("d-none");
        return;
    }

    // Validate numeric values
    if (
        Number(ram) <= 0 ||
        Number(storage) <= 0 ||
        Number(age) < 0 ||
        Number(age) > 15 ||
        Number(originalPrice) <= 0 ||
        Number(askingPrice) <= 0
    ) {
        result.classList.remove("d-none");
        result.textContent = "Please enter valid laptop details.";
        dealResult.classList.add("d-none");
        return;
    }

    // Data sent to Python ML model through Java backend
    const laptopData = {
        brand: brand,
        processor: processor,
        ram_gb: Number(ram),
        storage_gb: Number(storage),
        age_years: Number(age),
        condition: condition,
        original_price: Number(originalPrice)
    };

    result.classList.remove("d-none");
    result.textContent = "Predicting resale price... Please wait.";

    dealResult.classList.add("d-none");
    predictBtn.disabled = true;

    try {

        // Call Java Spring Boot backend
        const response = await fetch("http://localhost:8080/api/predict", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(laptopData)
        });

        if (!response.ok) {
            throw new Error("Prediction request failed: " + response.status);
        }

        const data = await response.json();
        const predictedPrice = Number(data.predicted_resale_price);

        if (!Number.isFinite(predictedPrice) || predictedPrice <= 0) {
            throw new Error("Invalid prediction received from server.");
        }

        const sellerPrice = Number(askingPrice);

        // Display AI predicted resale price
        result.innerHTML = `
            <h4>AI Predicted Resale Price</h4>
            <h2 class="text-success">
                ₹${predictedPrice.toLocaleString("en-IN")}
            </h2>
            <p>Currency: ${data.currency || "INR"}</p>
            <p>Powered by SmartResale AI</p>
        `;

        // SMART DEAL SCORING
        const difference = predictedPrice - sellerPrice;
        const discountPercentage =
            (difference / predictedPrice) * 100;

        let dealStatus = "";
        let dealDescription = "";
        let dealClass = "";

        if (sellerPrice <= predictedPrice * 0.90) {
            dealStatus = "GOOD DEAL";
            dealDescription = "The asking price is at least 10% below the AI estimated value.";
            dealClass = "text-success";
        } else if (sellerPrice <= predictedPrice) {
            dealStatus = "FAIR DEAL";
            dealDescription = "The asking price is within the AI estimated value.";
            dealClass = "text-warning";
        } else {
            dealStatus = "OVERPRICED";
            dealDescription = "The seller is asking more than the AI estimated value.";
            dealClass = "text-danger";
        }

        // Display deal evaluation
        dealResult.classList.remove("d-none");

        if (difference >= 0) {

            dealResult.innerHTML = `
                <h4>Smart Deal Score</h4>
                <h3 class="${dealClass}">${dealStatus}</h3>

                <p><strong>Seller Asking Price:</strong>
                ₹${sellerPrice.toLocaleString("en-IN")}</p>

                <p><strong>AI Estimated Value:</strong>
                ₹${predictedPrice.toLocaleString("en-IN")}</p>

                <p><strong>Potential Savings:</strong>
                <span class="text-success">
                ₹${difference.toLocaleString("en-IN", {
                    maximumFractionDigits: 2
                })}
                </span></p>

                <p><strong>Discount:</strong>
                ${discountPercentage.toFixed(2)}%</p>

                <p>${dealDescription}</p>
                <small>Deal score is based on a rule-based comparison, not a separate ML model.</small>
            `;

        } else {

            dealResult.innerHTML = `
                <h4>Smart Deal Score</h4>
                <h3 class="${dealClass}">${dealStatus}</h3>

                <p><strong>Seller Asking Price:</strong>
                ₹${sellerPrice.toLocaleString("en-IN")}</p>

                <p><strong>AI Estimated Value:</strong>
                ₹${predictedPrice.toLocaleString("en-IN")}</p>

                <p><strong>Amount Above Estimated Value:</strong>
                <span class="text-danger">
                ₹${Math.abs(difference).toLocaleString("en-IN", {
                    maximumFractionDigits: 2
                })}
                </span></p>

                <p>${dealDescription}</p>
                <small>Deal score is based on a rule-based comparison, not a separate ML model.</small>
            `;
        }

    } catch (error) {

        console.error("Prediction error:", error);

        result.classList.remove("d-none");
        result.textContent =
            "Unable to predict price. Please check that Java and Python servers are running.";

        dealResult.classList.add("d-none");

    } finally {

        predictBtn.disabled = false;

    }
}


// =====================================
// PRODUCT COMPARISON FEATURE
// =====================================

async function compareLaptops() {

    const result = document.getElementById("comparisonResult");
    const compareBtn = document.getElementById("compareBtn");

    // Safely display user-entered text
    function escapeHTML(value) {

        return String(value).replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[char]);

    }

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

            original_price: Number(
                document.getElementById("originalPrice" + suffix).value
            )

        };

    }

    const laptopA = getLaptopData("A");
    const laptopB = getLaptopData("B");

    // Validate both laptops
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

    result.classList.remove("d-none");

    if (!isValid(laptopA) || !isValid(laptopB)) {

        result.textContent =
            "Please enter both laptop names and fill in all specifications correctly.";

        return;

    }

    compareBtn.disabled = true;
    compareBtn.textContent = "Comparing...";

    result.innerHTML =
        "<h5>AI is comparing both laptops. Please wait...</h5>";

    try {

        // Send prediction requests for both laptops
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

        // Format currency
        const formatPrice = price =>
            "₹" + price.toLocaleString("en-IN", {
                maximumFractionDigits: 2
            });

        // Check whether model names are identical
        const sameModel =
            laptopA.model.toLowerCase() === laptopB.model.toLowerCase();

        // Specifications to compare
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
                name: "Laptop Age",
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

        // Find different specifications
        const differences = specifications.filter(spec =>
            laptopA[spec.key] !== laptopB[spec.key]
        );

        const identicalSpecifications = differences.length === 0;

        // Generate comparison table
        const tableRows = specifications.map(spec => {

            const valueA = spec.value(laptopA);
            const valueB = spec.value(laptopB);

            const isDifferent =
                laptopA[spec.key] !== laptopB[spec.key];

            return `
                <tr class="${isDifferent ? "table-warning" : ""}">

                    <th>${spec.name}</th>

                    <td>${escapeHTML(valueA)}</td>

                    <td>${escapeHTML(valueB)}</td>

                </tr>
            `;

        }).join("");

        // AI Recommendation
        let recommendation = "";

        if (priceA > priceB) {

            recommendation =
                `${laptopA.model} has the higher predicted resale value.`;

        } else if (priceB > priceA) {

            recommendation =
                `${laptopB.model} has the higher predicted resale value.`;

        } else {

            recommendation =
                "Both laptops have the same predicted resale value.";

        }

        const modelA = escapeHTML(laptopA.model);
        const modelB = escapeHTML(laptopB.model);

        // Comparison status
        let comparisonMessage = "";

        if (identicalSpecifications) {

            comparisonMessage = `
                <div class="alert alert-success text-center">
                    <h5>✓ Identical Specifications</h5>
                    Both laptops have identical specifications.
                </div>
            `;

        } else if (sameModel) {

            comparisonMessage = `
                <div class="alert alert-info text-center">
                    <h5>Same Laptop Model - Different Specifications</h5>
                    ${differences.length} specification(s) differ.
                    The differences are highlighted in yellow.
                </div>
            `;

        } else {

            comparisonMessage = `
                <div class="alert alert-primary text-center">
                    <h5>Different Laptop Models</h5>
                    ${differences.length} specification(s) differ.
                    The differences are highlighted in yellow.
                </div>
            `;

        }

        // Display comparison results
        result.innerHTML = `

            <h3 class="text-center mb-4">
                Laptop Comparison Results
            </h3>

            ${comparisonMessage}

            <div class="table-responsive">

                <table class="table table-bordered text-center align-middle">

                    <thead class="table-dark">

                        <tr>

                            <th>Specifications</th>

                            <th>${modelA}</th>

                            <th>${modelB}</th>

                        </tr>

                    </thead>

                    <tbody>

                        ${tableRows}

                        <tr class="${priceA !== priceB ? "table-warning" : "table-success"}">

                            <th>AI Predicted Resale Price</th>

                            <td>
                                <strong>${formatPrice(priceA)}</strong>
                            </td>

                            <td>
                                <strong>${formatPrice(priceB)}</strong>
                            </td>

                        </tr>

                    </tbody>

                </table>

            </div>

            <div class="text-center mt-3">

                <small>
                    <span class="badge bg-warning text-dark">
                        Yellow
                    </span>
                    indicates different values.
                </small>

            </div>

            <div class="recommendation-box text-center mt-4">

                <h4>AI Recommendation</h4>

                <h5 class="text-success">
                    ${escapeHTML(recommendation)}
                </h5>

                <p>
                    Predicted resale price difference:

                    <strong>
                        ${formatPrice(Math.abs(priceA - priceB))}
                    </strong>
                </p>

                <small>
                    Recommendation is based on AI-predicted resale value,
                    not a complete assessment of performance or purchase deal quality.
                </small>

            </div>

        `;

    } catch (error) {

        console.error("Comparison error:", error);

        result.innerHTML = `
            <h5 class="text-danger">
                Unable to compare laptops.
            </h5>

            <p>
                Please check that both Java and Python servers are running.
            </p>
        `;

    } finally {

        compareBtn.disabled = false;
        compareBtn.textContent = "Compare Laptops";

    }

}
