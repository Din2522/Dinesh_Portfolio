document.addEventListener("DOMContentLoaded", () => {
    if (window.lucide) {
        window.lucide.createIcons();
    }

    const menuToggle = document.querySelector(".menu-toggle");
    const mobileNav = document.querySelector(".mobile-nav");

    menuToggle?.addEventListener("click", () => {
        const open = mobileNav.classList.toggle("open");
        menuToggle.setAttribute("aria-expanded", String(open));
        menuToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
        mobileNav.setAttribute("aria-hidden", String(!open));
        document.body.classList.toggle("menu-open", open);
        menuToggle.innerHTML = `<i data-lucide="${open ? "x" : "menu"}"></i>`;
        window.lucide?.createIcons();
    });

    mobileNav?.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => {
            mobileNav.classList.remove("open");
            menuToggle?.setAttribute("aria-expanded", "false");
            mobileNav.setAttribute("aria-hidden", "true");
            document.body.classList.remove("menu-open");
            if (menuToggle) {
                menuToggle.innerHTML = '<i data-lucide="menu"></i>';
                window.lucide?.createIcons();
            }
        });
    });

    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add("visible");
                revealObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12 });

    document.querySelectorAll(".reveal").forEach((element) => revealObserver.observe(element));

    const navbar = document.querySelector("#navbar");
    const sectionLinks = [...document.querySelectorAll(".desktop-nav a")];
    const sections = sectionLinks
        .map((link) => document.querySelector(link.getAttribute("href")))
        .filter(Boolean);

    const updatePageState = () => {
        navbar?.classList.toggle("scrolled", window.scrollY > 40);
        let current = "";
        sections.forEach((section) => {
            if (window.scrollY >= section.offsetTop - 180) current = section.id;
        });
        sectionLinks.forEach((link) => {
            link.classList.toggle("active", link.getAttribute("href") === `#${current}`);
        });
    };

    window.addEventListener("scroll", updatePageState, { passive: true });
    updatePageState();

    const canTilt = window.matchMedia("(pointer:fine)").matches && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (canTilt) {
        document.querySelectorAll("[data-tilt]").forEach((element) => {
            element.addEventListener("mousemove", (event) => {
                const rect = element.getBoundingClientRect();
                const x = (event.clientX - rect.left) / rect.width - .5;
                const y = (event.clientY - rect.top) / rect.height - .5;
                element.style.transform = `perspective(900px) rotateX(${y * -7}deg) rotateY(${x * 7}deg)`;
            });
            element.addEventListener("mouseleave", () => {
                element.style.transform = "";
            });
        });
    }

    document.getElementById("year").textContent = new Date().getFullYear();
});

const canvas = document.getElementById("particleCanvas");
const context = canvas?.getContext("2d");

if (canvas && context) {
    let width = 0;
    let height = 0;
    let particles = [];
    let pointer = { x: -1000, y: -1000 };
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const resize = () => {
        const ratio = Math.min(window.devicePixelRatio || 1, 2);
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = width * ratio;
        canvas.height = height * ratio;
        canvas.style.width = `${width}px`;
        canvas.style.height = `${height}px`;
        context.setTransform(ratio, 0, 0, ratio, 0, 0);
        const count = Math.min(65, Math.floor(width / 22));
        particles = Array.from({ length: count }, () => ({
            x: Math.random() * width,
            y: Math.random() * height,
            vx: (Math.random() - .5) * .12,
            vy: (Math.random() - .5) * .12,
            size: Math.random() * 1.2 + .4
        }));
    };

    const draw = () => {
        context.clearRect(0, 0, width, height);
        particles.forEach((particle, index) => {
            if (!reduceMotion) {
                particle.x += particle.vx;
                particle.y += particle.vy;
            }
            if (particle.x < -10) particle.x = width + 10;
            if (particle.x > width + 10) particle.x = -10;
            if (particle.y < -10) particle.y = height + 10;
            if (particle.y > height + 10) particle.y = -10;

            context.beginPath();
            context.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
            context.fillStyle = "rgba(72,215,255,.42)";
            context.fill();

            for (let next = index + 1; next < particles.length; next++) {
                const other = particles[next];
                const dx = particle.x - other.x;
                const dy = particle.y - other.y;
                const distance = Math.hypot(dx, dy);
                if (distance < 115) {
                    context.beginPath();
                    context.moveTo(particle.x, particle.y);
                    context.lineTo(other.x, other.y);
                    context.strokeStyle = `rgba(72,215,255,${(1 - distance / 115) * .055})`;
                    context.stroke();
                }
            }

            const pointerDistance = Math.hypot(particle.x - pointer.x, particle.y - pointer.y);
            if (pointerDistance < 130) {
                context.beginPath();
                context.moveTo(particle.x, particle.y);
                context.lineTo(pointer.x, pointer.y);
                context.strokeStyle = `rgba(154,114,255,${(1 - pointerDistance / 130) * .12})`;
                context.stroke();
            }
        });
        if (!reduceMotion) requestAnimationFrame(draw);
    };

    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", (event) => {
        pointer = { x: event.clientX, y: event.clientY };
    }, { passive: true });
    resize();
    draw();
}
