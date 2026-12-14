
const fraudForm = document.getElementById("fraudForm");

fraudForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    const fraudBtn = document.getElementById("fraudBtn");
    const fraudLoading = document.getElementById("fraudLoading");
    const fraudError = document.getElementById("fraudError");
    const fraudResult = document.getElementById("fraudResult");

    // Hide previous messages
    fraudError.classList.add("d-none");
    fraudResult.classList.add("d-none");

    // Show loading
    fraudLoading.classList.remove("d-none");
    fraudBtn.disabled = true;

    // Collect laptop details
    const laptopData = {
        brand: document.getElementById("brand").value,
        processor: document.getElementById("processor").value,
        ram_gb: Number(document.getElementById("ram").value),
        storage_gb: Number(document.getElementById("storage").value),
        age_years: Number(document.getElementById("age").value),
        condition: document.getElementById("condition").value,
        original_price: Number(document.getElementById("originalPrice").value),
        asking_price: Number(document.getElementById("askingPrice").value)
    };

    try {

        // Call Python Fraud Detection API
        const response = await fetch(
            "http://localhost:8001/fraud-detect",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(laptopData)
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.detail || "Fraud detection request failed."
            );
        }

        // Display result
        const fraudStatus = document.getElementById("fraudStatus");
        const fraudMessage = document.getElementById("fraudMessage");
        const anomalyScore = document.getElementById("anomalyScore");
        const detectionStatus = document.getElementById("detectionStatus");
        const fraudWarning = document.getElementById("fraudWarning");

        fraudStatus.textContent = data.status;
        fraudMessage.textContent = data.message;

        anomalyScore.textContent =
            Number(data.anomaly_score).toFixed(4);

        detectionStatus.textContent =
            data.is_suspicious ? "SUSPICIOUS" : "NORMAL";

        fraudWarning.textContent = data.warning;

        // Change result appearance
        if (data.is_suspicious) {

            fraudStatus.className = "fw-bold text-danger";
            detectionStatus.className = "text-danger";

        } else {

            fraudStatus.className = "fw-bold text-success";
            detectionStatus.className = "text-success";

        }

        fraudResult.classList.remove("d-none");

    } catch (error) {

        fraudError.textContent =
            "Error: " + error.message +
            " Please make sure the Python API is running.";

        fraudError.classList.remove("d-none");

    } finally {

        fraudLoading.classList.add("d-none");
        fraudBtn.disabled = false;

    }

});
