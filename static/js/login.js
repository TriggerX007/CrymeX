document.addEventListener("DOMContentLoaded", function () {

    const publicBtn = document.getElementById("publicBtn");
    const govBtn = document.getElementById("govBtn");
    const roleInput = document.getElementById("roleInput");

    publicBtn.addEventListener("click", function () {
        window.location.href = "/login/public";
    });

    govBtn.addEventListener("click", function () {
        govBtn.classList.add("active");
        publicBtn.classList.remove("active");
        roleInput.value = "government";
    });

});
