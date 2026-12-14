
const negotiationForm = document.getElementById("negotiationForm");

negotiationForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    const btn = document.getElementById("negotiationBtn");
    const loading = document.getElementById("negotiationLoading");
    const errorBox = document.getElementById("negotiationError");
    const resultBox = document.getElementById("negotiationResult");

    errorBox.classList.add("d-none");
    resultBox.classList.add("d-none");

    loading.classList.remove("d-none");
    btn.disabled = true;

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

    const askingPrice = Number(
        document.getElementById("askingPrice").value
    );

    try {

        // Get predicted resale price from Python API
        const response = await fetch(
            "http://localhost:8001/predict",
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
                data.detail || "Price prediction failed."
            );
        }

        const predictedPrice = Number(data.predicted_resale_price);

        if (!Number.isFinite(predictedPrice) || predictedPrice <= 0) {
            throw new Error("Invalid predicted resale price received.");
        }

        // Rule-based negotiation calculations
        const openingOffer = Math.min(
            askingPrice,
            Math.round(predictedPrice * 0.85)
        );

        const targetPrice = Math.min(
            askingPrice,
            Math.round(predictedPrice * 0.90)
        );

        const maximumPrice = Math.min(
            askingPrice,
            Math.round(predictedPrice)
        );

        const money = value =>
            new Intl.NumberFormat("en-IN", {
                style: "currency",
                currency: "INR",
                maximumFractionDigits: 0
            }).format(value);

        // Display prices
        document.getElementById("predictedPrice").textContent =
            money(predictedPrice);

        document.getElementById("openingOffer").textContent =
            money(openingOffer);

        document.getElementById("targetPrice").textContent =
            money(targetPrice);

        document.getElementById("maximumPrice").textContent =
            money(maximumPrice);


        // Generate negotiation advice
        let advice = "";

        if (askingPrice <= targetPrice) {

            advice =
                "The seller's asking price is already within or below " +
                "your target range. You may negotiate slightly lower, " +
                "but compare the price with the laptop's actual condition.";

        } else if (askingPrice <= maximumPrice) {

            advice =
                "The asking price is above your target price but within " +
                "the model's estimated resale value. Start with the opening " +
                "offer and negotiate toward your target.";

        } else {

            advice =
                "The seller's asking price is higher than the predicted " +
                "resale value. Explain your offer politely and consider " +
                "walking away if the seller will not negotiate.";
        }

        document.getElementById("negotiationAdvice").textContent =
            advice;


        // Generate message for seller
        const sellerMessage =
            `Hello, I am interested in buying your ${laptopData.brand} laptop. ` +
            `Based on its specifications, age and condition, my estimated ` +
            `value is around ${money(predictedPrice)}. ` +
            `Would you consider ${money(openingOffer)}? ` +
            `I am open to discussing a reasonable price. Thank you!`;

        document.getElementById("sellerMessage").textContent =
            sellerMessage;


        // Negotiation tips
        const tips = [
            "Check the laptop physically before making payment.",
            "Test the battery, keyboard, display, ports and charger.",
            "Ask for the original bill and warranty details, if available.",
            "Compare prices of similar used laptops.",
            "Use the opening offer as a starting point, not a guaranteed price.",
            "Do not pay more than you are comfortable with."
        ];

        const tipsList = document.getElementById("negotiationTips");

        tipsList.replaceChildren();

        tips.forEach(tip => {
            const li = document.createElement("li");
            li.textContent = tip;
            tipsList.appendChild(li);
        });


        // Store message for copy button
        document.getElementById("copyMessageBtn").onclick =
            async function () {

                try {
                    await navigator.clipboard.writeText(sellerMessage);

                    this.textContent = "Message Copied!";

                } catch (error) {
                    alert("Could not copy automatically. Please select and copy the message.");
                }
            };


        resultBox.classList.remove("d-none");

    } catch (error) {

        errorBox.textContent =
            "Error: " + error.message +
            " Make sure your Python API is running on port 8001.";

        errorBox.classList.remove("d-none");

    } finally {

        loading.classList.add("d-none");
        btn.disabled = false;

    }

});
