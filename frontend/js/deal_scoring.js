
// =====================================
// SMARTRESALE - SMART DEAL SCORING
// =====================================

document.getElementById("dealForm").addEventListener("submit", async function (event) {

    event.preventDefault();

    const brand = document.getElementById("brand").value;
    const processor = document.getElementById("processor").value;
    const ram = document.getElementById("ram").value;
    const storage = document.getElementById("storage").value;
    const age = document.getElementById("age").value;
    const condition = document.getElementById("condition").value;
    const originalPrice = document.getElementById("originalPrice").value;
    const askingPrice = document.getElementById("askingPrice").value;

    const result = document.getElementById("dealResult");
    const loading = document.getElementById("dealLoading");
    const error = document.getElementById("dealError");
    const button = document.getElementById("dealBtn");

    result.hidden = true;
    error.hidden = true;

    // Validate details
    if (
        !brand || !processor || !ram || !storage ||
        age === "" || !condition ||
        !originalPrice || !askingPrice
    ) {
        error.textContent = "Please fill in all laptop details.";
        error.hidden = false;
        return;
    }

    if (
        Number(ram) <= 0 ||
        Number(storage) <= 0 ||
        Number(age) < 0 ||
        Number(age) > 15 ||
        Number(originalPrice) <= 0 ||
        Number(askingPrice) <= 0 ||
        !Number.isFinite(Number(originalPrice)) ||
        !Number.isFinite(Number(askingPrice))
    ) {
        error.textContent = "Please enter valid laptop details.";
        error.hidden = false;
        return;
    }

    // Existing backend request format
    const laptopData = {
        brand: brand,
        processor: processor,
        ram_gb: Number(ram),
        storage_gb: Number(storage),
        age_years: Number(age),
        condition: condition,
        original_price: Number(originalPrice)
    };

    loading.hidden = false;
    button.disabled = true;

    try {

        // Get AI estimated resale price
        const response = await fetch(
            "http://localhost:8080/api/predict",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(laptopData)
            }
        );

        if (!response.ok) {
            throw new Error("Prediction request failed: " + response.status);
        }

        const data = await response.json();

        const predictedPrice = Number(data.predicted_resale_price);
        const sellerPrice = Number(askingPrice);

        if (
            !Number.isFinite(predictedPrice) ||
            predictedPrice <= 0
        ) {
            throw new Error("Invalid prediction received.");
        }

        // Calculate deal score
        const difference = predictedPrice - sellerPrice;
        const discountPercentage =
            (difference / predictedPrice) * 100;

        let dealStatus;
        let dealDescription;
        let dealClass;

        if (sellerPrice <= predictedPrice * 0.90) {

            dealStatus = "GOOD DEAL";
            dealDescription =
                "The asking price is at least 10% below the AI estimated value.";
            dealClass = "text-success";

        } else if (sellerPrice <= predictedPrice) {

            dealStatus = "FAIR DEAL";
            dealDescription =
                "The asking price is within the AI estimated value.";
            dealClass = "text-warning";

        } else {

            dealStatus = "OVERPRICED";
            dealDescription =
                "The seller is asking more than the AI estimated value.";
            dealClass = "text-danger";

        }

        const formatPrice = value =>
            "₹" + value.toLocaleString("en-IN", {
                maximumFractionDigits: 2
            });

        // Display results
        result.innerHTML = `

            <div class="card border-0 bg-light p-4 text-center">

                <h4>Smart Deal Score</h4>

                <h2 class="${dealClass} fw-bold mt-2">
                    ${dealStatus}
                </h2>

                <p class="text-muted">
                    ${dealDescription}
                </p>

                <hr>

                <div class="row g-3">

                    <div class="col-md-6">
                        <p class="mb-1">AI Estimated Value</p>
                        <h4 class="text-success">
                            ${formatPrice(predictedPrice)}
                        </h4>
                    </div>

                    <div class="col-md-6">
                        <p class="mb-1">Seller Asking Price</p>
                        <h4>
                            ${formatPrice(sellerPrice)}
                        </h4>
                    </div>

                </div>

                <hr>

                ${
                    difference >= 0
                    ? `
                        <p>
                            <strong>Potential Savings:</strong>
                            <span class="text-success fw-bold">
                                ${formatPrice(difference)}
                            </span>
                        </p>
                        <p>
                            <strong>Discount:</strong>
                            ${discountPercentage.toFixed(2)}%
                        </p>
                    `
                    : `
                        <p>
                            <strong>Amount Above Estimated Value:</strong>
                            <span class="text-danger fw-bold">
                                ${formatPrice(Math.abs(difference))}
                            </span>
                        </p>
                    `
                }

                <small class="text-muted">
                    This score uses a rule-based comparison with the
                    AI-predicted price. It is not a separate ML model.
                </small>

            </div>

        `;

        result.hidden = false;

    } catch (err) {

        console.error("Deal scoring error:", err);

        error.textContent =
            "Unable to analyze deal. Please check that Java and Python servers are running.";

        error.hidden = false;

    } finally {

        loading.hidden = true;
        button.disabled = false;

    }

});
