
// =====================================
// SMARTRESALE - AI PRICE PREDICTION
// =====================================

document.getElementById("predictionForm").addEventListener("submit", async function (event) {

    event.preventDefault();

    const brand = document.getElementById("brand").value;
    const processor = document.getElementById("processor").value;
    const ram = document.getElementById("ram").value;
    const storage = document.getElementById("storage").value;
    const age = document.getElementById("age").value;
    const condition = document.getElementById("condition").value;
    const originalPrice = document.getElementById("originalPrice").value;

    const result = document.getElementById("result");
    const loading = document.getElementById("loading");
    const error = document.getElementById("error");
    const predictBtn = document.querySelector(
        "#predictionForm button[type='submit']"
    );

    // Hide previous messages
    result.hidden = true;
    error.hidden = true;

    // Validate empty fields
    if (
        !brand || !processor || !ram || !storage ||
        age === "" || !condition || !originalPrice
    ) {
        error.textContent = "Please fill in all laptop details.";
        error.hidden = false;
        return;
    }

    // Validate numeric values
    if (
        Number(ram) <= 0 ||
        Number(storage) <= 0 ||
        Number(age) < 0 ||
        Number(age) > 15 ||
        Number(originalPrice) <= 0
    ) {
        error.textContent = "Please enter valid laptop details.";
        error.hidden = false;
        return;
    }

    // Data expected by the existing Java backend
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
    predictBtn.disabled = true;

    try {

        // Call Java Spring Boot backend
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
            throw new Error(
                "Prediction request failed: " + response.status
            );
        }

        const data = await response.json();

        const predictedPrice = Number(
            data.predicted_resale_price
        );

        if (
            !Number.isFinite(predictedPrice) ||
            predictedPrice <= 0
        ) {
            throw new Error("Invalid prediction received from server.");
        }

        // Display predicted price
        document.getElementById("predictedPrice").textContent =
            "₹" + predictedPrice.toLocaleString("en-IN");

        document.getElementById("predictionMessage").textContent =
            "Currency: " + (data.currency || "INR") +
            " | Powered by SmartResale AI";

        result.hidden = false;

    } catch (err) {

        console.error("Prediction error:", err);

        error.textContent =
            "Unable to predict price. Please check that Java and Python servers are running.";

        error.hidden = false;

    } finally {

        loading.hidden = true;
        predictBtn.disabled = false;

    }

});
