const root = document.documentElement;
const siteHeader = document.getElementById("siteHeader");
const menuToggle = document.getElementById("menuToggle");
const siteNav = document.getElementById("siteNav");
const heroStage = document.getElementById("heroStage");
const revealElements = document.querySelectorAll(".reveal");
const launchForm = document.getElementById("launchForm");
const schoolIdInput = document.getElementById("schoolId");
const personaSelect = document.getElementById("persona");
const launchPreview = document.getElementById("launchPreview");
const copyLaunch = document.getElementById("copyLaunch");
const launchNote = document.getElementById("launchNote");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

const loginBaseUrl = "https://sms-system.replit.app/login";

function setHeaderState() {
  siteHeader.classList.toggle("is-scrolled", window.scrollY > 18);
}

function sanitizeSchoolId(value) {
  return value
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "_")
    .replace(/[^a-z0-9_-]/g, "");
}

function buildLaunchUrl() {
  const schoolId = sanitizeSchoolId(schoolIdInput.value);
  const persona = personaSelect.value;
  const url = new URL(loginBaseUrl);

  if (schoolId) {
    url.searchParams.set("tenant", schoolId);
  }

  if (persona) {
    url.searchParams.set("persona", persona);
  }

  url.searchParams.set("source", "smartcampus-website");

  return {
    schoolId,
    url: url.toString(),
  };
}

function updateLaunchPreview() {
  const { schoolId, url } = buildLaunchUrl();
  launchPreview.textContent = url;
  launchNote.textContent = schoolId
    ? `Opening the live login for ${schoolId}. If the field is not prefilled yet, use the same School ID again on the next screen.`
    : "Add a School ID to generate a cleaner launch link for each school.";
  launchNote.classList.remove("is-success");
}

function closeMobileNav() {
  siteNav.classList.remove("is-open");
  menuToggle.setAttribute("aria-expanded", "false");
}

menuToggle.addEventListener("click", () => {
  const isOpen = siteNav.classList.toggle("is-open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
});

siteNav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    if (window.innerWidth <= 900) {
      closeMobileNav();
    }
  });
});

window.addEventListener(
  "scroll",
  () => {
    setHeaderState();

    if (!reduceMotion.matches) {
      root.style.setProperty("--scroll-shift", `${window.scrollY * -0.12}px`);
    }
  },
  { passive: true }
);

setHeaderState();

if (!reduceMotion.matches) {
  heroStage.addEventListener("pointermove", (event) => {
    const bounds = heroStage.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;

    root.style.setProperty("--hero-tilt-x", `${y * -10}deg`);
    root.style.setProperty("--hero-tilt-y", `${x * 14}deg`);
  });

  heroStage.addEventListener("pointerleave", () => {
    root.style.setProperty("--hero-tilt-x", "0deg");
    root.style.setProperty("--hero-tilt-y", "0deg");
  });
}

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.18,
      rootMargin: "0px 0px -40px 0px",
    }
  );

  revealElements.forEach((element) => observer.observe(element));
} else {
  revealElements.forEach((element) => element.classList.add("is-visible"));
}

schoolIdInput.addEventListener("input", updateLaunchPreview);
personaSelect.addEventListener("change", updateLaunchPreview);
updateLaunchPreview();

launchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const { url } = buildLaunchUrl();
  window.open(url, "_blank", "noopener,noreferrer");
});

copyLaunch.addEventListener("click", async () => {
  const { url } = buildLaunchUrl();

  try {
    await navigator.clipboard.writeText(url);
    launchNote.textContent = "Launch URL copied. You can share it with any school team.";
    launchNote.classList.add("is-success");
  } catch (error) {
    launchNote.textContent = "Copy failed on this browser. Use the launch URL shown above.";
    launchNote.classList.remove("is-success");
  }
});

// ============================================
// ADVANCED ANIMATION EFFECTS
// ============================================

// 1. PARALLAX EFFECT - Background layers move at different speeds
class ParallaxEffect {
  constructor() {
    this.parallaxElements = document.querySelectorAll("[data-parallax]");
    this.init();
  }

  init() {
    this.parallaxElements.forEach((element) => {
      const speed = element.getAttribute("data-parallax") || "0.5";
      element.style.setProperty("--parallax-speed", speed);
    });

    window.addEventListener("scroll", () => this.updateParallax(), { passive: true });
  }

  updateParallax() {
    if (reduceMotion.matches) return;

    this.parallaxElements.forEach((element) => {
      const speed = parseFloat(element.getAttribute("data-parallax")) || 0.5;
      const rect = element.getBoundingClientRect();
      const elementY = rect.top + window.scrollY;
      const distance = window.scrollY - elementY;
      const offset = distance * speed;

      element.style.transform = `translateY(${offset}px)`;
    });
  }
}

// 2. SCROLL ANIMATION - Staggered animations triggered on scroll
class ScrollAnimation {
  constructor() {
    this.animatedElements = document.querySelectorAll("[data-animate]");
    this.init();
  }

  init() {
    if ("IntersectionObserver" in window) {
      const config = {
        threshold: 0.15,
        rootMargin: "0px 0px -60px 0px",
      };

      const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry, index) => {
          if (entry.isIntersecting) {
            const delay = entry.target.getAttribute("data-delay") || index * 0.1;
            setTimeout(() => {
              entry.target.classList.add("is-animated");
              observer.unobserve(entry.target);
            }, delay * 1000);
          }
        });
      }, config);

      this.animatedElements.forEach((el) => observer.observe(el));
    }
  }
}

// 3. BACKGROUND IMAGE ANIMATION - Animated background shifts
class BackgroundImageAnimation {
  constructor() {
    this.bgAnimElements = document.querySelectorAll("[data-bg-animate]");
    this.init();
  }

  init() {
    this.bgAnimElements.forEach((element) => {
      const duration = element.getAttribute("data-bg-duration") || "8s";
      element.style.setProperty("--bg-animation-duration", duration);
    });
  }
}

// 4. FLOATING EFFECT - Elements float up and down
class FloatingEffect {
  constructor() {
    this.floatingElements = document.querySelectorAll("[data-float]");
    this.init();
  }

  init() {
    if (reduceMotion.matches) return;

    this.floatingElements.forEach((element, index) => {
      const duration = 3 + index * 0.5;
      const delay = index * 0.2;
      element.style.animation = `float ${duration}s ease-in-out ${delay}s infinite`;
    });
  }
}

// 5. REVEAL ON SCROLL WITH STAGGER - Text reveals with cascading effect
class StaggerReveal {
  constructor() {
    this.staggerElements = document.querySelectorAll("[data-stagger]");
    this.init();
  }

  init() {
    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const children = entry.target.children;
              Array.from(children).forEach((child, index) => {
                child.style.animationDelay = `${index * 0.08}s`;
                child.classList.add("stagger-child");
              });
              entry.target.classList.add("stagger-parent");
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.2, rootMargin: "0px 0px -80px 0px" }
      );

      this.staggerElements.forEach((el) => observer.observe(el));
    }
  }
}

// 6. TEXT HIGHLIGHT ON SCROLL - Highlight text as you scroll past it
class ScrollHighlight {
  constructor() {
    this.highlightElements = document.querySelectorAll("[data-highlight-scroll]");
    this.init();
  }

  init() {
    window.addEventListener("scroll", () => this.updateHighlights(), { passive: true });
  }

  updateHighlights() {
    this.highlightElements.forEach((element) => {
      const rect = element.getBoundingClientRect();
      const progress = Math.max(0, Math.min(1, 1 - rect.top / window.innerHeight));
      element.style.setProperty("--scroll-progress", progress);
    });
  }
}

// 7. MOUSE GLOW EFFECT - Glow follows cursor
class MouseGlowEffect {
  constructor() {
    this.glowElements = document.querySelectorAll("[data-glow]");
    this.init();
  }

  init() {
    if (reduceMotion.matches) return;

    this.glowElements.forEach((element) => {
      element.addEventListener("pointermove", (e) => this.handleMouseMove(e, element));
      element.addEventListener("pointerleave", () => this.handleMouseLeave(element));
    });
  }

  handleMouseMove(event, element) {
    const rect = element.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    element.style.setProperty("--glow-x", `${x}px`);
    element.style.setProperty("--glow-y", `${y}px`);
    element.classList.add("glow-active");
  }

  handleMouseLeave(element) {
    element.classList.remove("glow-active");
  }
}

// ============================================
// CURSOR-RESPONSIVE SHAPE EFFECTS
// ============================================

// 8. CURSOR-TRACKING SHAPES - Organic shapes follow cursor proximity
class CursorTrackingShapes {
  constructor() {
    this.shapes = document.querySelectorAll("[data-cursor-follow]");
    this.mouseX = 0;
    this.mouseY = 0;
    this.init();
  }

  init() {
    if (reduceMotion.matches) return;

    document.addEventListener("pointermove", (e) => {
      this.mouseX = e.clientX;
      this.mouseY = e.clientY;
      this.updateShapes();
    });
  }

  updateShapes() {
    this.shapes.forEach((shape) => {
      const rect = shape.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;

      const distX = this.mouseX - centerX;
      const distY = this.mouseY - centerY;
      const distance = Math.hypot(distX, distY);
      const maxDistance = 150;

      if (distance < maxDistance) {
        const angle = Math.atan2(distY, distX);
        const force = (1 - distance / maxDistance) * 20;

        shape.style.setProperty("--cursor-x", `${Math.cos(angle) * force}px`);
        shape.style.setProperty("--cursor-y", `${Math.sin(angle) * force}px`);
      } else {
        shape.style.setProperty("--cursor-x", "0px");
        shape.style.setProperty("--cursor-y", "0px");
      }
    });
  }
}

// ============================================
// DEVICE CAPABILITY DETECTION
// ============================================

/**
 * Detects device capabilities and determines optimal animation settings
 * Considers: RAM, CPU cores, network type, screen size
 */
function getDeviceCapability() {
  const capabilities = {
    isLowEnd: false,
    deviceMemory: navigator.deviceMemory || 4,
    cpuCores: navigator.hardwareConcurrency || 2,
    networkType: navigator.connection?.effectiveType || '4g',
    screenWidth: window.innerWidth,
    isRetina: window.devicePixelRatio > 1.5
  };

  // Determine if device is low-end
  if (capabilities.deviceMemory < 4 || capabilities.cpuCores < 2) {
    capabilities.isLowEnd = true;
  }

  // Other reduced performance devices
  if (capabilities.networkType === '3g' || capabilities.networkType === '2g') {
    capabilities.isLowEnd = true;
  }

  // Mobile devices with small screens
  if (capabilities.screenWidth < 768 && capabilities.deviceMemory < 6) {
    capabilities.isLowEnd = true;
  }

  console.log('Device Capabilities:', capabilities);
  return capabilities;
}

// ============================================
// PARTICLES.JS INITIALIZATION
// ============================================

// Initialize particles with device-aware configuration
window.addEventListener('load', function() {
  if (typeof particlesJS !== 'undefined') {
    const device = getDeviceCapability();

    // Select appropriate config based on device capability
    const configFile = device.isLowEnd 
      ? 'particles-config-mobile.json' 
      : 'particles-config.json';

    particlesJS.load('particles-hero', configFile, function() {
      console.log(`Particles initialized (${device.isLowEnd ? 'low-end' : 'standard'} config)`);
    });
  }
});

// 10. ANIMATED DOTS NETWORK - Connected dots in organic shapes
class AnimatedDotsNetwork {
  constructor() {
    this.networks = document.querySelectorAll("[data-dots-network]");
    this.init();
  }

  init() {
    this.networks.forEach((network) => {
      const dotCount = network.getAttribute("data-dots-network") || "8";
      this.generateDots(network, parseInt(dotCount));
    });
  }

  generateDots(network, count) {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("class", "dots-network");
    svg.setAttribute("viewBox", "0 0 400 300");
    svg.setAttribute("preserveAspectRatio", "xMidYMid slice");

    // Create dots
    const dots = [];
    for (let i = 0; i < count; i++) {
      const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
      const x = Math.random() * 350 + 25;
      const y = Math.random() * 250 + 25;

      circle.setAttribute("cx", x);
      circle.setAttribute("cy", y);
      circle.setAttribute("r", "4");
      circle.setAttribute("class", "network-dot");

      svg.appendChild(circle);
      dots.push({ x, y });
    }

    // Create connecting lines
    dots.forEach((dot1, i) => {
      dots.forEach((dot2, j) => {
        if (i < j) {
          const dist = Math.hypot(dot2.x - dot1.x, dot2.y - dot1.y);
          if (dist < 150) {
            const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
            line.setAttribute("x1", dot1.x);
            line.setAttribute("y1", dot1.y);
            line.setAttribute("x2", dot2.x);
            line.setAttribute("y2", dot2.y);
            line.setAttribute("class", "network-line");
            svg.appendChild(line);
          }
        }
      });
    });

    network.appendChild(svg);
  }
}

// Initialize all animation effects with device-aware optimization
if (!reduceMotion.matches) {
  const device = getDeviceCapability();

  // All devices get lightweight scroll animations
  new ScrollAnimation();
  new CursorTrackingShapes();
  new AnimatedDotsNetwork();
  
  // Standard+ devices get full animation suite
  if (!device.isLowEnd) {
    new ParallaxEffect();
    new BackgroundImageAnimation();
    new FloatingEffect();
    new StaggerReveal();
    new ScrollHighlight();
    new MouseGlowEffect();
  } else {
    // Low-end devices skip CPU-intensive animations
    console.log('Low-end device detected - disabling heavy animations');
  }
}
