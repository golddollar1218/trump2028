(() => {
  "use strict";

  // Update when the official pair / contract is live
  const CONFIG = {
    contract: "0x9bd0a4f60b5a0443e99a7e5774e6e45bd341d08d",
    dexChain: "robinhood",
    dexPair: "0x9bd0a4f60b5a0443e99a7e5774e6e45bd341d08d",
  };

  const header = document.getElementById("header");
  const nav = document.getElementById("nav");
  const navToggle = document.getElementById("navToggle");
  const contractEl = document.getElementById("contractAddress");
  const copyBtn = document.getElementById("copyCa");
  const dexEmbed = document.getElementById("dexEmbed");
  const jacketStage = document.getElementById("jacketStage");
  const canvas = document.getElementById("fxCanvas");

  if (contractEl) {
    contractEl.textContent = CONFIG.contract || "TBA";
  }

  if (dexEmbed) {
    const path = CONFIG.dexPair
      ? `${CONFIG.dexChain}/${CONFIG.dexPair}`
      : CONFIG.dexChain;
    dexEmbed.src = `https://dexscreener.com/${path}?embed=1&theme=dark&trades=0&info=0`;
  }

  // Header scroll
  const onScrollHeader = () => {
    if (!header) return;
    header.classList.toggle("scrolled", window.scrollY > 20);
  };
  onScrollHeader();
  window.addEventListener("scroll", onScrollHeader, { passive: true });

  // Mobile nav
  if (navToggle && nav) {
    navToggle.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      navToggle.classList.toggle("open", open);
      navToggle.setAttribute("aria-expanded", String(open));
      navToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      document.body.style.overflow = open ? "hidden" : "";
    });

    nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        nav.classList.remove("open");
        navToggle.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
        document.body.style.overflow = "";
      });
    });
  }

  // Active nav
  const sections = [...document.querySelectorAll("section[id]")];
  const navLinks = [...document.querySelectorAll(".nav a[href^='#']")];

  const setActiveNav = () => {
    const y = window.scrollY + 140;
    let current = sections[0]?.id;
    for (const section of sections) {
      if (section.offsetTop <= y) current = section.id;
    }
    navLinks.forEach((link) => {
      link.classList.toggle("active", link.getAttribute("href") === `#${current}`);
    });
  };
  setActiveNav();
  window.addEventListener("scroll", setActiveNav, { passive: true });

  // Copy contract
  if (copyBtn && contractEl) {
    copyBtn.addEventListener("click", async () => {
      const value = contractEl.textContent.trim();
      try {
        await navigator.clipboard.writeText(value);
        copyBtn.textContent = "Copied";
        copyBtn.classList.add("copied");
        setTimeout(() => {
          copyBtn.textContent = "Copy";
          copyBtn.classList.remove("copied");
        }, 1600);
      } catch {
        copyBtn.textContent = "Failed";
        setTimeout(() => {
          copyBtn.textContent = "Copy";
        }, 1600);
      }
    });
  }

  // Reveal on scroll
  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const delay = Number(entry.target.dataset.delay || 0);
          setTimeout(() => entry.target.classList.add("in"), delay);
          io.unobserve(entry.target);
        });
      },
      { threshold: 0.14, rootMargin: "0px 0px -8% 0px" }
    );
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("in"));
  }

  // Jacket tilt
  if (jacketStage && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const max = 10;
    jacketStage.addEventListener("pointermove", (e) => {
      const rect = jacketStage.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;
      jacketStage.style.transform = `rotateX(${(-y * max).toFixed(2)}deg) rotateY(${(x * max).toFixed(2)}deg)`;
    });
    jacketStage.addEventListener("pointerleave", () => {
      jacketStage.style.transform = "rotateX(0deg) rotateY(0deg)";
    });
  }

  // Canvas particles — chrome dust / leather spark
  if (canvas && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const ctx = canvas.getContext("2d");
    let width = 0;
    let height = 0;
    let particles = [];
    let raf = 0;

    const resize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      const count = Math.min(70, Math.floor((width * height) / 22000));
      particles = Array.from({ length: count }, () => spawn(true));
    };

    const spawn = (randomY = false) => ({
      x: Math.random() * width,
      y: randomY ? Math.random() * height : height + Math.random() * 40,
      r: Math.random() * 1.6 + 0.3,
      vx: (Math.random() - 0.5) * 0.35,
      vy: -Math.random() * 0.45 - 0.1,
      a: Math.random() * 0.35 + 0.05,
      life: Math.random() * 1,
    });

    const tick = () => {
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.life += 0.002;
        if (p.y < -10 || p.x < -20 || p.x > width + 20 || p.life > 1.4) {
          particles[i] = spawn(false);
          continue;
        }
        ctx.beginPath();
        ctx.fillStyle = `rgba(210, 210, 215, ${p.a})`;
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      raf = requestAnimationFrame(tick);
    };

    resize();
    tick();
    window.addEventListener("resize", resize, { passive: true });
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        cancelAnimationFrame(raf);
      } else {
        raf = requestAnimationFrame(tick);
      }
    });
  }

  // Parallax light on hero beams via mouse
  const beams = document.querySelector(".hero-beams");
  if (beams && window.matchMedia("(pointer: fine)").matches) {
    window.addEventListener(
      "pointermove",
      (e) => {
        const x = (e.clientX / window.innerWidth) * 100;
        const y = (e.clientY / window.innerHeight) * 100;
        beams.style.background = `
          conic-gradient(from 210deg at ${70 + x * 0.08}% ${15 + y * 0.05}%, transparent 0deg, rgba(220,220,225,0.1) 18deg, transparent 42deg),
          linear-gradient(115deg, transparent 55%, rgba(180,175,165,0.05) 70%, transparent 85%)
        `;
      },
      { passive: true }
    );
  }
})();
