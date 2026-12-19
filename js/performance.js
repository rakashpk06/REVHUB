
document.addEventListener("DOMContentLoaded", () => {

    const form = document.getElementById("performanceForm");

    form.addEventListener("submit", event => {

        event.preventDefault();

        const name = document.getElementById("perfCar").value.trim();
        const hp = Number(document.getElementById("perfHP").value);
        const torque = Number(document.getElementById("perfTorque").value);
        const weight = Number(document.getElementById("perfWeight").value);
        const drive = document.getElementById("perfDrive").value;

        if (
            !name ||
            !Number.isFinite(hp) || hp <= 0 || hp > 10000 ||
            !Number.isFinite(torque) || torque <= 0 || torque > 10000 ||
            !Number.isFinite(weight) || weight < 100 || weight > 10000
        ) {
            alert("Please enter valid vehicle specifications.");
            return;
        }

        // Power to weight
        const powerWeight = (hp / (weight / 1000));

        // Torque to weight
        const torqueWeight = torque / (weight / 1000);

        // Approximate quarter-mile ET model
        const weightPounds = weight * 2.20462;

        const quarterMile =
            5.825 * Math.pow(weightPounds / hp, 1 / 3);

        // Simplified indicative 0-100 km/h estimate.
        // Not a validated vehicle performance model.
        const driveFactor = {
            AWD: 1,
            RWD: 1.08,
            FWD: 1.15
        };

        const zeroToHundred =
            Math.pow(weight / hp, 0.55) *
            2.05 *
            driveFactor[drive];

        // Classification
        let classification;

        if (powerWeight >= 400) {
            classification = "HYPER PERFORMANCE";
        } else if (powerWeight >= 300) {
            classification = "EXTREME PERFORMANCE";
        } else if (powerWeight >= 200) {
            classification = "HIGH PERFORMANCE";
        } else if (powerWeight >= 120) {
            classification = "SPORT PERFORMANCE";
        } else {
            classification = "STANDARD PERFORMANCE";
        }

        // Update results
        document.getElementById("performanceVehicle").textContent = name;

        document.getElementById("powerWeight").textContent =
            powerWeight.toFixed(1);

        document.getElementById("zeroToHundred").textContent =
            zeroToHundred.toFixed(2);

        document.getElementById("quarterMile").textContent =
            quarterMile.toFixed(2);

        document.getElementById("torqueWeight").textContent =
            torqueWeight.toFixed(1);

        document.getElementById("performanceClass").textContent =
            classification;

        console.log("REVHUB Performance calculation completed.");

    });

    console.log("REVHUB Performance Lab initialized.");

});
