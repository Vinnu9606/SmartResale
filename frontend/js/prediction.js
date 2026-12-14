document.getElementById("predictionForm").addEventListener("submit", async function (event) {
    event.preventDefault();

    const loading = document.getElementById("loading");
    const result = document.getElementById("result");
    const error = document.getElementById("error");

    loading.hidden = false;
    result.hidden = true;
    error.hidden = true;

    const laptopData = {
        brand: document.getElementById("brand").value,
        processor: document.getElementById("processor").value,
        ram: Number(document.getElementById("ram").value),
        storage: Number(document.getElementById("storage").value),
        age: Number(document.getElementById("age").value),
        condition: document.getElementById("condition").value,
        original_price: Number(document.getElementById("originalPrice").value)
    };

    try {
        const response = await fetch("http://localhost:8080/api/predict", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(laptopData)
        });

        if (!response.ok) {
            throw new Error("Prediction request failed. Check whether Java backend is running.");
        }

        const data = await response.json();

        const price = Number(data.predicted_resale_price);

        if (!Number.isFinite(price)) {
            throw new Error("The backend did not return a valid predicted price.");
        }

        document.getElementById("predictedPrice").textContent =
            "₹" + price.toLocaleString("en-IN");

        document.getElementById("predictionMessage").textContent =
            "Your laptop's estimated resale value is based on its specifications and condition.";

        result.hidden = false;

    } catch (err) {
        error.textContent = err.message;
        error.hidden = false;
    } finally {
        loading.hidden = true;
    }
});