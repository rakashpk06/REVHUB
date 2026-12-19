
/* ==========================================
   REVHUB
   EXPLORE CARS
   Vehicle Discovery Functionality
========================================== */

document.addEventListener("DOMContentLoaded", () => {

    // ======================================
    // 1. INITIALIZE
    // ======================================

    const initIcons = () => {
        if (window.lucide) {
            lucide.createIcons();
        }
    };

    initIcons();

    // ======================================
    // 2. ELEMENTS
    // ======================================

    const searchInput = document.getElementById("carSearch");
    const brandFilter = document.getElementById("brandFilter");
    const driveFilter = document.getElementById("driveFilter");
    const sortFilter = document.getElementById("sortFilter");

    const vehicleGrid = document.getElementById("vehicleGrid");
    const resultsCount = document.getElementById("resultsCount");
    const noResults = document.getElementById("noResults");
    const resetButton = document.getElementById("resetFilters");

    const modal = document.getElementById("carDetailsModal");

    const cards = Array.from(
        document.querySelectorAll(".vehicle-card")
    );

    // ======================================
    // 3. VEHICLE DATABASE
    // ======================================

    const vehicles = cards.map(card => {

        const image = card.querySelector(".vehicle-image img");

        return {
            id: Number(card.querySelector(".details-button").dataset.vehicle),
            brand: card.dataset.brand,
            category: card.dataset.category,
            drive: card.dataset.drive,
            name: card.dataset.name,
            year: Number(card.dataset.year),
            hp: Number(card.dataset.hp),
            engine: card.dataset.engine,
            image: image.src,
            description: card.querySelector(".vehicle-subtitle").textContent
        };

    });

    // ======================================
    // 4. SEARCH AND FILTERING
    // ======================================

    let activeCategory = "all";

    function filterVehicles() {

        const search = searchInput.value.trim().toLowerCase();

        const brand = brandFilter.value;
        const drive = driveFilter.value;
        const sort = sortFilter.value;

        let filtered = vehicles.filter(vehicle => {

            const matchesSearch =
                vehicle.name.toLowerCase().includes(search) ||
                vehicle.brand.toLowerCase().includes(search) ||
                vehicle.engine.toLowerCase().includes(search) ||
                String(vehicle.year).includes(search);

            const matchesBrand =
                brand === "all" || vehicle.brand === brand;

            const matchesDrive =
                drive === "all" || vehicle.drive === drive;

            const matchesCategory =
                activeCategory === "all" ||
                vehicle.category === activeCategory;

            return (
                matchesSearch &&
                matchesBrand &&
                matchesDrive &&
                matchesCategory
            );

        });

        // ==================================
        // 5. SORTING
        // ==================================

        switch (sort) {

            case "hp-high":
                filtered.sort((a, b) => b.hp - a.hp);
                break;

            case "hp-low":
                filtered.sort((a, b) => a.hp - b.hp);
                break;

            case "year-new":
                filtered.sort((a, b) => b.year - a.year);
                break;

            case "year-old":
                filtered.sort((a, b) => a.year - b.year);
                break;

        }

        // ==================================
        // 6. UPDATE VEHICLE DISPLAY
        // ==================================

        cards.forEach(card => {

            const vehicleId = Number(
                card.querySelector(".details-button").dataset.vehicle
            );

            const visible = filtered.some(
                vehicle => vehicle.id === vehicleId
            );

            card.hidden = !visible;

        });

        resultsCount.textContent =
            String(filtered.length).padStart(2, "0");

        noResults.hidden = filtered.length !== 0;

        vehicleGrid.style.display =
            filtered.length === 0 ? "none" : "";

    }

    searchInput.addEventListener("input", filterVehicles);
    brandFilter.addEventListener("change", filterVehicles);
    driveFilter.addEventListener("change", filterVehicles);
    sortFilter.addEventListener("change", filterVehicles);


    // ======================================
    // 7. CATEGORY TABS
    // ======================================

    const categoryTabs = document.querySelectorAll(".category-tab");

    categoryTabs.forEach(tab => {

        tab.addEventListener("click", () => {

            categoryTabs.forEach(item => {
                item.classList.remove("active");
            });

            tab.classList.add("active");

            activeCategory = tab.dataset.category;

            filterVehicles();

        });

    });


    // ======================================
    // 8. RESET FILTERS
    // ======================================

    function resetFilters() {

        searchInput.value = "";
        brandFilter.value = "all";
        driveFilter.value = "all";
        sortFilter.value = "featured";

        activeCategory = "all";

        categoryTabs.forEach(tab => {
            tab.classList.toggle(
                "active",
                tab.dataset.category === "all"
            );
        });

        filterVehicles();

    }

    resetButton.addEventListener("click", resetFilters);


    // ======================================
    // 9. FAVORITE SYSTEM
    // ======================================

    const FAVORITES_KEY = "revhub_favorites";

    function getFavorites() {

        try {
            const saved = JSON.parse(
                localStorage.getItem(FAVORITES_KEY) || "[]"
            );

            return Array.isArray(saved) ? saved : [];

        } catch {
            return [];
        }

    }

    let favorites = getFavorites();

    function saveFavorites() {
        localStorage.setItem(
            FAVORITES_KEY,
            JSON.stringify(favorites)
        );
    }

    function updateFavoriteButtons() {

        document.querySelectorAll(".favorite-button").forEach(button => {

            const card = button.closest(".vehicle-card");

            const id = Number(
                card.querySelector(".details-button").dataset.vehicle
            );

            const isFavorite = favorites.includes(id);

            button.classList.toggle("is-favorite", isFavorite);

            button.setAttribute(
                "aria-pressed",
                String(isFavorite)
            );

        });

    }

    document.querySelectorAll(".favorite-button").forEach(button => {

        button.addEventListener("click", () => {

            const card = button.closest(".vehicle-card");

            const id = Number(
                card.querySelector(".details-button").dataset.vehicle
            );

            if (favorites.includes(id)) {

                favorites = favorites.filter(item => item !== id);

                showToast("Removed from favourites.");

            } else {

                favorites.push(id);

                showToast("Added to favourites!");

            }

            saveFavorites();
            updateFavoriteButtons();

        });

    });

    updateFavoriteButtons();


    // ======================================
    // 10. VEHICLE DETAILS MODAL
    // ======================================

    const modalImage = document.getElementById("modalImage");
    const modalTitle = document.getElementById("modalTitle");
    const modalDescription = document.getElementById("modalDescription");

    const modalYear = document.getElementById("modalYear");
    const modalEngine = document.getElementById("modalEngine");
    const modalDrive = document.getElementById("modalDrive");
    const modalHP = document.getElementById("modalHP");

    const modalAddGarage = document.getElementById("modalAddGarage");

    let selectedVehicle = null;

    function openVehicleDetails(vehicle) {

        selectedVehicle = vehicle;

        modalImage.src = vehicle.image;
        modalImage.alt = vehicle.name;

        modalTitle.textContent = vehicle.name;

        modalDescription.textContent =
            `${vehicle.description} Explore its ${vehicle.engine} engine and ${vehicle.drive} drivetrain configuration.`;

        modalYear.textContent = vehicle.year;
        modalEngine.textContent = vehicle.engine;
        modalDrive.textContent = vehicle.drive;
        modalHP.textContent = `${vehicle.hp} HP`;

        modal.hidden = false;

        document.body.style.overflow = "hidden";

    }

    document.querySelectorAll(".details-button").forEach(button => {

        button.addEventListener("click", () => {

            const id = Number(button.dataset.vehicle);

            const vehicle = vehicles.find(item => item.id === id);

            if (vehicle) {
                openVehicleDetails(vehicle);
            }

        });

    });


    // ======================================
    // 11. CLOSE MODAL
    // ======================================

    function closeModal() {

        modal.hidden = true;

        document.body.style.overflow = "";

        selectedVehicle = null;

    }

    modal.querySelectorAll("[data-close-modal]").forEach(button => {

        button.addEventListener("click", closeModal);

    });

    document.addEventListener("keydown", event => {

        if (event.key === "Escape" && !modal.hidden) {
            closeModal();
        }

    });


    // ======================================
    // 12. ADD VEHICLE TO MY GARAGE
    // ======================================

    const GARAGE_KEY = "revhub_vehicles";

    function getGarage() {

        try {

            const saved = localStorage.getItem(GARAGE_KEY);

            if (saved !== null) {

                const parsed = JSON.parse(saved);

                if (Array.isArray(parsed)) {
                    return parsed;
                }

            }

        } catch (error) {

            console.error("Garage loading error:", error);

        }

        return [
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

    }

    modalAddGarage.addEventListener("click", () => {

        if (!selectedVehicle) return;

        let garage = getGarage();

        const alreadyExists = garage.some(vehicle =>
            vehicle.name.toLowerCase() ===
            selectedVehicle.name.toLowerCase()
        );

        if (alreadyExists) {

            showToast("This vehicle is already in your garage.");

            return;

        }

        const newVehicle = {

            id: Date.now(),

            name: selectedVehicle.name,

            year: selectedVehicle.year,

            engine: selectedVehicle.engine,

            drivetrain: selectedVehicle.drive,

            hp: selectedVehicle.hp

        };

        garage.push(newVehicle);

        try {

            localStorage.setItem(
                GARAGE_KEY,
                JSON.stringify(garage)
            );

        } catch (error) {

            console.error("Garage saving error:", error);

            showToast("Unable to save vehicle.");

            return;

        }

        closeModal();

        showToast(`${selectedVehicle?.name || newVehicle.name} added to your garage!`);

    });


    // ======================================
    // 13. TOAST NOTIFICATIONS
    // ======================================

    function showToast(message) {

        const existing = document.querySelector(".explore-toast");

        if (existing) {
            existing.remove();
        }

        const toast = document.createElement("div");

        toast.className = "explore-toast";

        toast.textContent = message;

        toast.style.cssText = `
            position: fixed;
            bottom: 25px;
            right: 25px;
            z-index: 3000;
            padding: 15px 20px;
            background: #202328;
            color: #f4f3f0;
            border: 1px solid #f36b3f;
            border-radius: 7px;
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
    // 14. INITIALIZE PAGE
    // ======================================

    filterVehicles();

    console.log("REVHUB Explore Cars initialized.");

});
