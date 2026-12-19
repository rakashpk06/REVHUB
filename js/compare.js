
document.addEventListener("DOMContentLoaded", () => {

    const firstSelect = document.getElementById("carOne");
    const secondSelect = document.getElementById("carTwo");
    const compareBtn = document.getElementById("compareBtn");
    const resetBtn = document.getElementById("resetCompare");
    const result = document.getElementById("comparisonResult");

    const vehicles = [
        {
            id: 1,
            name: "Mitsubishi Evo IX MR",
            year: 2006,
            engine: "4G63T",
            displacement: "2.0L Turbo",
            hp: 320,
            drive: "AWD",
            transmission: "6-Speed Manual",
            category: "JDM",
            image: "https://images.unsplash.com/photo-1614200187524-dc4b892acf16?auto=format&fit=crop&w=900&q=85"
        },
        {
            id: 2,
            name: "Subaru WRX STI",
            year: 2015,
            engine: "EJ25",
            displacement: "2.5L Turbo",
            hp: 305,
            drive: "AWD",
            transmission: "6-Speed Manual",
            category: "JDM",
            image: "https://images.unsplash.com/photo-1626668893632-6f3a4466d22f?auto=format&fit=crop&w=900&q=85"
        },
        {
            id: 3,
            name: "Nissan GT-R R35",
            year: 2017,
            engine: "VR38DETT",
            displacement: "3.8L Twin Turbo",
            hp: 565,
            drive: "AWD",
            transmission: "6-Speed DCT",
            category: "Sports",
            image: "https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=900&q=85"
        },
        {
            id: 4,
            name: "Toyota GR Supra",
            year: 2021,
            engine: "B58",
            displacement: "3.0L Turbo",
            hp: 382,
            drive: "RWD",
            transmission: "8-Speed Automatic",
            category: "Sports",
            image: "https://images.unsplash.com/photo-1617531653332-bd46c24f2068?auto=format&fit=crop&w=900&q=85"
        },
        {
            id: 5,
            name: "Honda Civic Type R",
            year: 2023,
            engine: "K20C1",
            displacement: "2.0L Turbo",
            hp: 315,
            drive: "FWD",
            transmission: "6-Speed Manual",
            category: "JDM",
            image: "https://images.unsplash.com/photo-1606611013016-969c19ba27bb?auto=format&fit=crop&w=900&q=85"
        },
        {
            id: 6,
            name: "Nissan GT-R Nismo",
            year: 2020,
            engine: "VR38DETT",
            displacement: "3.8L Twin Turbo",
            hp: 600,
            drive: "AWD",
            transmission: "6-Speed DCT",
            category: "Supercar",
            image: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=900&q=85"
        }
    ];

    // Populate selectors

    function populateSelectors() {

        vehicles.forEach(vehicle => {

            const option1 = new Option(
                vehicle.name,
                vehicle.id
            );

            const option2 = new Option(
                vehicle.name,
                vehicle.id
            );

            firstSelect.add(option1);
            secondSelect.add(option2);

        });

        firstSelect.value = "1";
        secondSelect.value = "2";

    }

    populateSelectors();


    // Render comparison

    function compareVehicles() {

        const first = vehicles.find(
            vehicle => vehicle.id === Number(firstSelect.value)
        );

        const second = vehicles.find(
            vehicle => vehicle.id === Number(secondSelect.value)
        );

        if (!first || !second) {
            alert("Please select both vehicles.");
            return;
        }

        if (first.id === second.id) {
            alert("Please select two different vehicles.");
            return;
        }

        document.getElementById("firstColumn").textContent =
            first.name.toUpperCase();

        document.getElementById("secondColumn").textContent =
            second.name.toUpperCase();


        // Vehicle preview

        document.getElementById("comparisonVehicles").innerHTML = `
            <div class="comparison-car">
                <img src="${first.image}" alt="${first.name}">
                <h3>${first.name}</h3>
                <p>${first.year} · ${first.category}</p>
            </div>

            <div class="comparison-car">
                <img src="${second.image}" alt="${second.name}">
                <h3>${second.name}</h3>
                <p>${second.year} · ${second.category}</p>
            </div>
        `;


        // Specification table

        const specifications = [
            ["Manufacturing year", first.year, second.year, "higher"],
            ["Engine", first.engine, second.engine, "none"],
            ["Displacement", first.displacement, second.displacement, "none"],
            ["Horsepower", first.hp + " HP", second.hp + " HP", "numeric"],
            ["Drivetrain", first.drive, second.drive, "none"],
            ["Transmission", first.transmission, second.transmission, "none"]
        ];

        const rows = document.getElementById("comparisonRows");

        rows.replaceChildren();

        specifications.forEach(spec => {

            const tr = document.createElement("tr");

            const label = document.createElement("td");
            label.textContent = spec[0];

            const value1 = document.createElement("td");
            value1.textContent = spec[1];

            const value2 = document.createElement("td");
            value2.textContent = spec[2];

            if (spec[3] === "numeric") {

                if (first.hp > second.hp) {
                    value1.classList.add("winner");
                } else {
                    value2.classList.add("winner");
                }

            }

            if (spec[3] === "higher" && first.year !== second.year) {

                if (first.year > second.year) {
                    value1.classList.add("winner");
                } else {
                    value2.classList.add("winner");
                }

            }

            tr.append(label, value1, value2);
            rows.appendChild(tr);

        });


        // Comparison verdict

        const hpDifference = Math.abs(first.hp - second.hp);

        let verdict;

        if (first.hp > second.hp) {
            verdict = `${first.name} leads by ${hpDifference} HP in the power comparison.`;
        } else if (second.hp > first.hp) {
            verdict = `${second.name} leads by ${hpDifference} HP in the power comparison.`;
        } else {
            verdict = "Both vehicles have equal horsepower.";
        }

        document.getElementById("comparisonVerdict").innerHTML =
            `<strong>PERFORMANCE INSIGHT</strong><br>${verdict}
            <br>Specifications shown are illustrative reference data. Actual output can vary by market, model year and vehicle configuration.`;

        result.hidden = false;

        result.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

    }


    compareBtn.addEventListener("click", compareVehicles);


    // Reset

    resetBtn.addEventListener("click", () => {

        firstSelect.value = "1";
        secondSelect.value = "2";

        result.hidden = true;

    });


    // Print

    document.getElementById("printComparison")
        .addEventListener("click", () => {
            window.print();
        });


    console.log("REVHUB Comparison initialized.");

});
