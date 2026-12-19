
document.addEventListener("DOMContentLoaded", () => {

    const KEY = "revhub_vehicles";

    const defaults = [
        {id:1,name:"Mitsubishi Evo IX MR",year:2006,engine:"4G63T",drivetrain:"AWD",hp:320},
        {id:2,name:"Subaru WRX STI",year:2015,engine:"EJ25",drivetrain:"AWD",hp:305},
        {id:3,name:"Nissan GT-R",year:2017,engine:"VR38DETT",drivetrain:"AWD",hp:565}
    ];

    function loadVehicles() {
        try {
            const saved = localStorage.getItem(KEY);
            if (saved !== null) {
                const parsed = JSON.parse(saved);
                if (Array.isArray(parsed)) return parsed;
            }
        } catch (error) {
            console.error("Garage loading failed", error);
        }
        localStorage.setItem(KEY, JSON.stringify(defaults));
        return [...defaults];
    }

    let vehicles = loadVehicles();

    const grid = document.getElementById("managedGarage");
    const search = document.getElementById("garageSearch");
    const sort = document.getElementById("garageSort");
    const empty = document.getElementById("garageEmpty");

    function save() {
        localStorage.setItem(KEY, JSON.stringify(vehicles));
    }

    function updateStats() {
        const total = vehicles.reduce((sum, v) => sum + Number(v.hp), 0);

        document.getElementById("garageCount").textContent =
            String(vehicles.length).padStart(2,"0");

        document.getElementById("garageHP").textContent =
            total.toLocaleString();

        document.getElementById("garageAverage").textContent =
            vehicles.length ? Math.round(total / vehicles.length) : 0;

        document.getElementById("garageStatus").textContent =
            vehicles.length ? "ACTIVE" : "EMPTY";
    }

    function render() {
        const query = search.value.toLowerCase().trim();
        let list = vehicles.filter(v =>
            v.name.toLowerCase().includes(query) ||
            v.engine.toLowerCase().includes(query)
        );

        if (sort.value === "hp") list.sort((a,b) => b.hp-a.hp);
        if (sort.value === "year") list.sort((a,b) => b.year-a.year);
        if (sort.value === "name") list.sort((a,b) => a.name.localeCompare(b.name));

        grid.replaceChildren();

        list.forEach(vehicle => {
            const card = document.createElement("article");
            card.className = "managed-car";

            const top = document.createElement("div");
            top.className = "managed-car-top";

            const tag = document.createElement("span");
            tag.textContent = "GARAGE VEHICLE";

            const icon = document.createElement("i");
            icon.setAttribute("data-lucide","car-front");
            top.append(tag,icon);

            const body = document.createElement("div");
            body.className = "managed-car-body";

            const heading = document.createElement("h3");
            heading.textContent = vehicle.name;

            const description = document.createElement("p");
            description.textContent = `${vehicle.year} · ${vehicle.engine}`;

            const specs = document.createElement("div");
            specs.className = "managed-car-specs";

            [vehicle.drivetrain, `${vehicle.hp} HP`].forEach(value => {
                const span = document.createElement("span");
                span.textContent = value;
                specs.appendChild(span);
            });

            const footer = document.createElement("div");
            footer.className = "managed-car-footer";

            const power = document.createElement("div");
            const hp = document.createElement("strong");
            hp.textContent = vehicle.hp;
            const unit = document.createElement("small");
            unit.textContent = " HP";
            power.append(hp,unit);

            const actions = document.createElement("div");
            actions.className = "garage-card-actions";

            const edit = document.createElement("button");
            edit.type = "button";
            edit.title = "Edit vehicle";
            edit.setAttribute("aria-label","Edit vehicle");
            edit.innerHTML = '<i data-lucide="pencil"></i>';

            edit.addEventListener("click", () => editVehicle(vehicle.id));

            const remove = document.createElement("button");
            remove.type = "button";
            remove.title = "Delete vehicle";
            remove.setAttribute("aria-label","Delete vehicle");
            remove.innerHTML = '<i data-lucide="trash-2"></i>';

            remove.addEventListener("click", () => deleteVehicle(vehicle.id));

            actions.append(edit,remove);
            footer.append(power,actions);
            body.append(heading,description,specs,footer);
            card.append(top,body);
            grid.appendChild(card);
        });

        empty.hidden = vehicles.length !== 0 && list.length !== 0;

        if (vehicles.length !== 0 && list.length === 0) {
            const message = document.createElement("p");
            message.textContent = "No matching vehicles found.";
            message.style.color = "#858990";
            grid.appendChild(message);
        }

        updateStats();

        if (window.lucide) lucide.createIcons();
    }

    function addVehicle() {
        const name = prompt("Vehicle name:");
        if (!name || !name.trim()) return;

        const year = Number(prompt("Manufacturing year:", "2020"));
        const engine = prompt("Engine:", "Turbo");
        const drivetrain = prompt("Drivetrain (AWD, RWD, FWD):", "AWD");
        const hp = Number(prompt("Horsepower:", "300"));

        if (
            !Number.isInteger(year) || year < 1900 ||
            year > new Date().getFullYear()+1 ||
            !engine?.trim() ||
            !["AWD","RWD","FWD","4WD"].includes(drivetrain?.toUpperCase()) ||
            !Number.isInteger(hp) || hp < 1 || hp > 10000
        ) {
            alert("Invalid vehicle information. Please try again.");
            return;
        }

        vehicles.push({
            id: Date.now(),
            name: name.trim(),
            year,
            engine: engine.trim(),
            drivetrain: drivetrain.toUpperCase(),
            hp
        });

        save();
        render();
    }

    function editVehicle(id) {
        const vehicle = vehicles.find(v => v.id === id);
        if (!vehicle) return;

        const name = prompt("Vehicle name:",vehicle.name);
        if (!name || !name.trim()) return;

        const hp = Number(prompt("Horsepower:",vehicle.hp));
        if (!Number.isInteger(hp) || hp < 1 || hp > 10000) {
            alert("Please enter valid horsepower.");
            return;
        }

        vehicle.name = name.trim();
        vehicle.hp = hp;

        save();
        render();
    }

    function deleteVehicle(id) {
        const vehicle = vehicles.find(v => v.id === id);
        if (!vehicle) return;

        if (!confirm(`Remove ${vehicle.name} from your garage?`)) return;

        vehicles = vehicles.filter(v => v.id !== id);
        save();
        render();
    }

    document.getElementById("garageAddBtn").addEventListener("click",addVehicle);
    document.getElementById("emptyAddBtn").addEventListener("click",addVehicle);

    search.addEventListener("input",render);
    sort.addEventListener("change",render);

    render();

    console.log("REVHUB Garage initialized.");
});
