const menuToggle = document.querySelector(".menu-toggle");
const primaryNav = document.getElementById("primary-nav");

if (menuToggle && primaryNav) {
    menuToggle.addEventListener("click", () => {
        const open = primaryNav.classList.toggle("open");
        menuToggle.setAttribute("aria-expanded", String(open));
    });

    primaryNav.querySelectorAll("a").forEach(link => link.addEventListener("click", () => {
        primaryNav.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
    }));
}

document.querySelectorAll(".nav nav a[data-page]").forEach(link => {
    if (link.dataset.page === document.body.dataset.page) {
        link.setAttribute("aria-current", "page");
    }
});
