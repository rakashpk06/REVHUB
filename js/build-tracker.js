
document.addEventListener("DOMContentLoaded", () => {
    const STORAGE_KEY = "revhub_builds";

    const buildList = document.getElementById("buildList");
    const emptyBuild = document.getElementById("emptyBuild");
    const modal = document.getElementById("buildModal");
    const form = document.getElementById("buildForm");
    const filter = document.getElementById("categoryFilter");

    const fields = {
        id: document.getElementById("editBuildId"),
        vehicle: document.getElementById("vehicleName"),
        name: document.getElementById("modName"),
        category: document.getElementById("modCategory"),
        cost: document.getElementById("modCost"),
        status: document.getElementById("modStatus"),
        notes: document.getElementById("modNotes")
    };

    let builds = [];

    try {
        builds = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
        if (!Array.isArray(builds)) builds = [];
    } catch {
        builds = [];
    }

    const money = amount =>
        "LKR " + Number(amount || 0).toLocaleString("en-LK");

    function save() {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(builds));
    }

    function escapeHTML(value) {
        return String(value ?? "").replace(/[&<>"']/g, char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        })[char]);
    }

    function render() {
        const filtered = filter.value === "all"
            ? builds
            : builds.filter(item => item.category === filter.value);

        document.getElementById("totalMods").textContent = builds.length;
        document.getElementById("totalInvestment").textContent =
            money(builds.reduce((sum, item) => sum + Number(item.cost || 0), 0));

        document.getElementById("completedMods").textContent =
            builds.filter(item => item.status === "Completed").length;

        document.getElementById("plannedMods").textContent =
            builds.filter(item => item.status === "Planned").length;

        emptyBuild.hidden = filtered.length !== 0;
        buildList.innerHTML = "";

        filtered.forEach(item => {
            const card = document.createElement("article");
            card.className = "build-item";

            const statusClass = item.status.toLowerCase().replace(/\s+/g, "-");

            card.innerHTML = `
                <div>
                    <div class="build-meta">
                        <span class="build-tag">${escapeHTML(item.category)}</span>
                        <span class="build-status ${statusClass}">
                            ${escapeHTML(item.status)}
                        </span>
                    </div>
                    <h3>${escapeHTML(item.name)}</h3>
                    <p><i data-lucide="car-front"></i> ${escapeHTML(item.vehicle)}</p>
                    ${item.notes ? `<p>${escapeHTML(item.notes)}</p>` : ""}
                    <div class="build-cost">${money(item.cost)}</div>
                </div>
                <div class="build-actions">
                    <button type="button" data-edit="${item.id}" aria-label="Edit modification">
                        <i data-lucide="pencil"></i>
                    </button>
                    <button type="button" data-delete="${item.id}" aria-label="Delete modification">
                        <i data-lucide="trash-2"></i>
                    </button>
                </div>
            `;

            buildList.appendChild(card);
        });

        if (window.lucide) window.lucide.createIcons();
    }

    function openModal(item = null) {
        form.reset();
        fields.id.value = "";

        document.getElementById("modalTitle").textContent =
            item ? "Edit Modification" : "Add Modification";

        if (item) {
            fields.id.value = item.id;
            fields.vehicle.value = item.vehicle;
            fields.name.value = item.name;
            fields.category.value = item.category;
            fields.cost.value = item.cost;
            fields.status.value = item.status;
            fields.notes.value = item.notes || "";
        }

        modal.classList.add("show");
    }

    function closeModal() {
        modal.classList.remove("show");
    }

    document.getElementById("addBuildBtn").addEventListener("click", () => openModal());
    document.getElementById("emptyAddBtn").addEventListener("click", () => openModal());
    document.getElementById("closeBuildModal").addEventListener("click", closeModal);

    modal.addEventListener("click", event => {
        if (event.target === modal) closeModal();
    });

    document.addEventListener("keydown", event => {
        if (event.key === "Escape") closeModal();
    });

    form.addEventListener("submit", event => {
        event.preventDefault();

        const existingId = fields.id.value;

        const record = {
            id: existingId || String(Date.now()),
            vehicle: fields.vehicle.value.trim(),
            name: fields.name.value.trim(),
            category: fields.category.value,
            cost: Number(fields.cost.value),
            status: fields.status.value,
            notes: fields.notes.value.trim()
        };

        if (!record.vehicle || !record.name || record.cost < 0) return;

        if (existingId) {
            builds = builds.map(item =>
                item.id === existingId ? record : item
            );
        } else {
            builds.unshift(record);
        }

        save();
        render();
        closeModal();
    });

    buildList.addEventListener("click", event => {
        const editButton = event.target.closest("[data-edit]");
        const deleteButton = event.target.closest("[data-delete]");

        if (editButton) {
            const item = builds.find(item => item.id === editButton.dataset.edit);
            if (item) openModal(item);
        }

        if (deleteButton) {
            const id = deleteButton.dataset.delete;
            if (!confirm("Delete this modification?")) return;

            builds = builds.filter(item => item.id !== id);
            save();
            render();
        }
    });

    filter.addEventListener("change", render);

    render();
});
