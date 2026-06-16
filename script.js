const glow = document.querySelector(".cursor-glow");
const counters = document.querySelectorAll("[data-count]");
const reveals = document.querySelectorAll(".reveal");
const portfolio = document.querySelector(".portfolio");
const rail = document.querySelector(".video-rail");
const progressBar = document.querySelector(".progress-bar span");
const progressCurrent = document.querySelector(".progress-current");
const modal = document.querySelector(".video-modal");
const modalFrame = modal?.querySelector("iframe");
const closeModal = document.querySelector(".modal-close");
const testimonials = [...document.querySelectorAll(".testimonial")];
let testimonialIndex = 0;

const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

window.addEventListener("pointermove", (event) => {
  if (!glow) return;
  glow.style.left = `${event.clientX}px`;
  glow.style.top = `${event.clientY}px`;
});

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.18 }
);

reveals.forEach((element, index) => {
  element.style.transitionDelay = `${Math.min(index % 6, 5) * 70}ms`;
  revealObserver.observe(element);
});

const animateCounter = (element) => {
  const target = Number(element.dataset.count || 0);
  const duration = 1300;
  const start = performance.now();

  const tick = (now) => {
    const progress = clamp((now - start) / duration, 0, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    element.textContent = Math.round(target * eased).toString();
    if (progress < 1) requestAnimationFrame(tick);
  };

  requestAnimationFrame(tick);
};

const counterObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        counterObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.55 }
);

counters.forEach((counter) => counterObserver.observe(counter));

const updatePortfolio = () => {
  if (!portfolio || !rail || window.matchMedia("(max-width: 900px)").matches) return;

  const rect = portfolio.getBoundingClientRect();
  const scrollable = portfolio.offsetHeight - window.innerHeight;
  const progress = clamp(-rect.top / scrollable, 0, 1);
  const maxTranslate = rail.scrollWidth - (window.innerWidth * 0.62);
  rail.style.transform = `translate3d(${-maxTranslate * progress}px, 0, 0)`;
  progressBar.style.width = `${progress * 100}%`;
  progressCurrent.textContent = String(Math.min(5, Math.max(1, Math.ceil(progress * 5)))).padStart(2, "0");
};

window.addEventListener("scroll", updatePortfolio, { passive: true });
window.addEventListener("resize", updatePortfolio);
updatePortfolio();

document.querySelectorAll(".video-card").forEach((card) => {
  card.addEventListener("click", () => {
    if (!modal || !modalFrame) return;
    modalFrame.src = card.dataset.video || "";
    document.body.classList.add("modal-open");
    modal.showModal();
  });
});

closeModal?.addEventListener("click", () => {
  modal.close();
});

modal?.addEventListener("close", () => {
  if (modalFrame) modalFrame.src = "";
  document.body.classList.remove("modal-open");
});

const showTestimonial = (nextIndex) => {
  testimonials[testimonialIndex]?.classList.remove("active");
  testimonialIndex = (nextIndex + testimonials.length) % testimonials.length;
  testimonials[testimonialIndex]?.classList.add("active");
};

document.querySelector(".previous")?.addEventListener("click", () => showTestimonial(testimonialIndex - 1));
document.querySelector(".next")?.addEventListener("click", () => showTestimonial(testimonialIndex + 1));
setInterval(() => showTestimonial(testimonialIndex + 1), 6200);
