
/* ==========================================
   REVHUB
   Automotive Intelligence Platform
   Application Logic
========================================== */

document.addEventListener("DOMContentLoaded", () => {

    // ======================================
    // 1. INITIALIZE APPLICATION
    // ======================================

    const initIcons = () => {
        if (window.lucide) {
            lucide.createIcons();
        }
    };

    initIcons();


    // ======================================
    // 2. CURRENT DATE
    // ======================================

    const dateElement = document.getElementById("currentDate");

    if (dateElement) {
        dateElement.textContent = new Date().toLocaleDateString(
            "en-US",
            {
                weekday: "short",
                day: "numeric",
                month: "short",
                year: "numeric"
            }
        );
    }


    // ======================================
    // 3. MOBILE SIDEBAR
    // ======================================

    const sidebar = document.getElementById("sidebar");
    const menuToggle = document.getElementById("menuToggle");

    if (sidebar && menuToggle) {

        menuToggle.addEventListener("click", () => {
            sidebar.classList.toggle("open");
        });

        document.addEventListener("click", (event) => {

            const clickedInsideSidebar = sidebar.contains(event.target);
            const clickedMenu = menuToggle.contains(event.target);

            if (
                window.innerWidth <= 800 &&
                !clickedInsideSidebar &&
                !clickedMenu
            ) {
                sidebar.classList.remove("open");
            }

        });

    }


    // ======================================
    // 4. DEFAULT GARAGE DATA
    // ======================================

    const defaultVehicles = [
        {
            id: 1,
            name: "Mitsubishi Evo IX MR",
            year: 2006,
            engine: "4G63T",
            drivetrain: "AWD",
            hp: 320
        },

        {
            id: 2,
            name: "Subaru WRX STI",
            year: 2015,
            engine: "EJ25",
            drivetrain: "AWD",
            hp: 305
        },

        {
            id: 3,
            name: "Nissan GT-R",
            year: 2017,
            engine: "VR38DETT",
            drivetrain: "AWD",
            hp: 565
        }
    ];


    // ======================================
    // 5. LOCAL STORAGE
    // ======================================

    const STORAGE_KEY = "revhub_vehicles";

    function getVehicles() {

        try {
            const saved = localStorage.getItem(STORAGE_KEY);

            if (saved !== null) {
                const vehicles = JSON.parse(saved);

                if (Array.isArray(vehicles)) {
                    return vehicles;
                }
            }

        } catch (error) {
            console.error("Unable to load garage:", error);
        }

        return [...defaultVehicles];
    }

    let vehicles = getVehicles();

    function saveVehicles() {

        try {
            localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(vehicles)
            );

        } catch (error) {
            console.error("Unable to save garage:", error);
            showToast("Unable to save vehicle data.");
        }

    }


    // ======================================
    // 6. DASHBOARD STATISTICS
    // ======================================

    function updateDashboard() {

        const vehicleCount = document.getElementById("vehicleCount");

        if (vehicleCount) {
            vehicleCount.textContent =
                String(vehicles.length).padStart(2, "0");
        }

        const totalHP = vehicles.reduce(
            (total, vehicle) => total + Number(vehicle.hp || 0),
            0
        );

        const hpElement = document.querySelectorAll(
            ".metric-value h2"
        )[1];

        if (hpElement) {
            hpElement.textContent = totalHP.toLocaleString("en-US");
        }

        renderGarage();

    }


    // ======================================
    // 7. RENDER GARAGE
    // ======================================

    function renderGarage() {

        const garageList = document.querySelector(".garage-list");

        if (!garageList) return;

        garageList.replaceChildren();

        if (vehicles.length === 0) {

            const empty = document.createElement("p");

            empty.textContent = "Your garage is empty. Add your first vehicle!";

            empty.style.cssText =
                "color:#858990;padding:25px 0;font-size:12px;";

            garageList.appendChild(empty);

            return;
        }

        vehicles.slice(0, 5).forEach((vehicle, index) => {

            const row = document.createElement("div");
            row.className = "garage-row";

            const number = document.createElement("div");
            number.className = "garage-number";
            number.textContent = String(index + 1).padStart(2, "0");

            const iconBox = document.createElement("div");
            iconBox.className = "garage-car-icon";

            const icon = document.createElement("i");
            icon.setAttribute("data-lucide", "car-front");

            iconBox.appendChild(icon);

            const info = document.createElement("div");
            info.className = "garage-car-info";

            const name = document.createElement("h3");
            name.textContent = vehicle.name;

            const details = document.createElement("p");
            details.textContent =
                `${vehicle.year} / ${vehicle.engine} / ${vehicle.drivetrain}`;

            info.append(name, details);

            const power = document.createElement("div");
            power.className = "garage-power";

            const hp = document.createElement("strong");
            hp.textContent = vehicle.hp;

            const unit = document.createElement("span");
            unit.textContent = "HP";

            power.append(hp, unit);

            const arrow = document.createElement("i");
            arrow.setAttribute("data-lucide", "chevron-right");
            arrow.className = "row-arrow";

            row.append(
                number,
                iconBox,
                info,
                power,
                arrow
            );

            garageList.appendChild(row);

        });

        initIcons();

    }


    // ======================================
    // 8. TOAST NOTIFICATIONS
    // ======================================

    function showToast(message) {

        const existing = document.querySelector(".revhub-toast");

        if (existing) {
            existing.remove();
        }

        const toast = document.createElement("div");

        toast.className = "revhub-toast";
        toast.textContent = message;

        toast.style.cssText = `
            position: fixed;
            bottom: 25px;
            right: 25px;
            z-index: 9999;
            background: #202328;
            color: #f4f3f0;
            border: 1px solid #f36b3f;
            border-radius: 7px;
            padding: 15px 20px;
            font-size: 12px;
            box-shadow: 0 10px 35px rgba(0,0,0,.4);
            animation: fadeUp .3s ease;
        `;

        document.body.appendChild(toast);

        setTimeout(() => {
            toast.remove();
        }, 3000);

    }


    // ======================================
    // 9. ADD VEHICLE MODAL
    // ======================================

    const addCarBtn = document.getElementById("addCarBtn");

    function createVehicleModal() {

        const overlay = document.createElement("div");

        overlay.className = "vehicle-modal-overlay";

        overlay.style.cssText = `
            position: fixed;
            inset: 0;
            z-index: 1000;
            background: rgba(0,0,0,.78);
            display: grid;
            place-items: center;
            padding: 18px;
            backdrop-filter: blur(7px);
        `;

        const modal = document.createElement("div");

        modal.style.cssText = `
            width: 100%;
            max-width: 450px;
            max-height: 90vh;
            overflow-y: auto;
            padding: 28px;
            background: #17191d;
            border: 1px solid #34383e;
            border-radius: 10px;
            color: #f4f3f0;
        `;

        modal.innerHTML = `
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:22px">
                <div>
                    <p style="color:#f36b3f;font-size:9px;letter-spacing:1.5px;margin-bottom:8px">
                        YOUR COLLECTION
                    </p>
                    <h2 style="font-size:21px">Add a vehicle</h2>
                </div>

                <button type="button" class="close-modal"
                    style="background:none;border:none;color:#aaa;font-size:24px">
                    ×
                </button>
            </div>

            <form id="vehicleForm">

                <label>Vehicle name</label>
                <input name="name" placeholder="e.g. Mitsubishi Evo IX MR" required maxlength="70">

                <label>Manufacturing year</label>
                <input name="year" type="number" min="1900" max="${new Date().getFullYear() + 1}" placeholder="2006" required>

                <label>Engine</label>
                <input name="engine" placeholder="e.g. 4G63T" required maxlength="30">

                <label>Drivetrain</label>
                <select name="drivetrain" required>
                    <option value="FWD">FWD</option>
                    <option value="RWD">RWD</option>
                    <option value="AWD" selected>AWD</option>
                    <option value="4WD">4WD</option>
                </select>

                <label>Horsepower (HP)</label>
                <input name="hp" type="number" min="1" max="10000" placeholder="320" required>

                <button type="submit" class="submit-vehicle">
                    SAVE TO GARAGE
                </button>

            </form>
        `;

        const formStyle = document.createElement("style");

        formStyle.textContent = `
            .vehicle-modal-overlay label {
                display:block;
                color:#aaa;
                font-size:11px;
                margin:16px 0 7px;
            }

            .vehicle-modal-overlay input,
            .vehicle-modal-overlay select {
                display:block;
                width:100%;
                padding:12px;
                border:1px solid #34383e;
                border-radius:5px;
                background:#101216;
                color:#f4f3f0;
                font:12px 'DM Sans',sans-serif;
                outline:none;
            }

            .vehicle-modal-overlay input:focus,
            .vehicle-modal-overlay select:focus {
                border-color:#f36b3f;
            }

            .submit-vehicle {
                width:100%;
                padding:14px;
                margin-top:23px;
                border:0;
                border-radius:5px;
                background:#f36b3f;
                color:white;
                font-size:10px;
                font-weight:700;
                letter-spacing:1px;
                cursor:pointer;
            }

            .submit-vehicle:hover {
                background:#ff8056;
            }
        `;

        document.head.appendChild(formStyle);
        overlay.appendChild(modal);
        document.body.appendChild(overlay);

        const closeModal = () => {
            overlay.remove();
            formStyle.remove();
        };

        modal.querySelector(".close-modal")
            .addEventListener("click", closeModal);

        overlay.addEventListener("click", (event) => {
            if (event.target === overlay) {
                closeModal();
            }
        });

        document.addEventListener("keydown", function escapeHandler(event) {

            if (event.key === "Escape" && overlay.isConnected) {
                closeModal();
                document.removeEventListener("keydown", escapeHandler);
            }

        });

        const form = document.getElementById("vehicleForm");

        form.addEventListener("submit", (event) => {

            event.preventDefault();

            const formData = new FormData(form);

            const vehicle = {
                id: Date.now(),
                name: formData.get("name").trim(),
                year: Number(formData.get("year")),
                engine: formData.get("engine").trim(),
                drivetrain: formData.get("drivetrain"),
                hp: Number(formData.get("hp"))
            };

            if (
                !vehicle.name ||
                !vehicle.engine ||
                !Number.isInteger(vehicle.year) ||
                vehicle.year < 1900 ||
                vehicle.year > new Date().getFullYear() + 1 ||
                !Number.isFinite(vehicle.hp) ||
                vehicle.hp < 1 ||
                vehicle.hp > 10000
            ) {
                showToast("Please enter valid vehicle details.");
                return;
            }

            vehicles.push(vehicle);

            saveVehicles();
            updateDashboard();

            closeModal();

            showToast(`${vehicle.name} added to your garage!`);

        });

    }


    if (addCarBtn) {

        addCarBtn.addEventListener("click", () => {
            createVehicleModal();
        });

    }


    // ======================================
    // 10. NOTIFICATION BUTTON
    // ======================================

    const notificationButton = document.querySelector(
        ".notification-button"
    );

    if (notificationButton) {

        notificationButton.addEventListener("click", () => {
            showToast("You're all caught up. No new notifications.");
        });

    }


    // ======================================
    // 11. INITIAL DASHBOARD RENDER
    // ======================================

    updateDashboard();

    console.log("REVHUB initialized successfully.");

});
