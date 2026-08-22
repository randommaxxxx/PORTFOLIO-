import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import {
  Menu,
  X,
  ArrowUpRight,
  Github,
  Instagram,
  Mail,
  Phone,
  ArrowDown,
} from "lucide-react";

/* ------------------------------------------------------------------ */
/* DATA                                                                */
/* ------------------------------------------------------------------ */

const NAV_LINKS = [
  { label: "Work", href: "#work" },
  { label: "About", href: "#about" },
  { label: "Contact", href: "#contact" },
];

const SKILLS = [
  "TypeScript",
  "React",
  "Node.js",
  "Three.js",
  "PostgreSQL",
  "GraphQL",
  "AWS",
  "Docker",
  "Python",
  "Rust",
];

const PROJECTS = [
  {
    file: "project_01",
    title: "Omizer",
    description:
      "Finds idle AWS and Azure servers draining your cloud budget, shows the real cost, and shuts them down with one click or a weekend auto-schedule.",
    stack: ["Python", "AWS", "Android"],
    url: "https://github.com/randommaxxxx/Omizer",
  },
  {
    file: "project_02",
    title: "HELFIN",
    description:
      "An AI-powered personal finance and financial health advisor.",
    stack: ["Python", "AI/ML"],
    url: "https://github.com/randommaxxxx/HELFIN",
  },
  {
    file: "project_03",
    title: "AegisLedger",
    description:
      "Privacy-preserving enterprise RAG with real-time data lineage and a quality firewall, built as a native desktop and Android app.",
    stack: ["RAG", "Desktop", "Android"],
    url: "https://github.com/randommaxxxx/AEGISLEDGER-",
  },
];

/* ------------------------------------------------------------------ */
/* REVEAL — small IntersectionObserver wrapper for scroll-in animation */
/* ------------------------------------------------------------------ */

function Reveal({ children, delay = 0, className = "" }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          io.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: visible ? 1 : 0,
        filter: visible ? "blur(0)" : "blur(16px)",
        transform: visible ? "translateY(0)" : "translateY(32px)",
        transition: `opacity 0.9s ease-out ${delay}ms, filter 0.9s ease-out ${delay}ms, transform 0.9s ease-out ${delay}ms`,
      }}
    >
      {children}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 3D SCROLL-DRIVEN SCENE                                              */
/* ------------------------------------------------------------------ */

function useScrollScene(canvasRef, sectionCount) {
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ACCENT = 0x7c8cff;
    const BG = 0x050506;

    let width = window.innerWidth;
    let height = window.innerHeight;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(BG, 0.045);

    const camera = new THREE.PerspectiveCamera(60, width / height, 0.1, 200);

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(BG, 1);

    /* -- path the camera flies along, one waypoint per section -- */
    const waypoints = [
      new THREE.Vector3(0, 0, 10), // hero
      new THREE.Vector3(3, 1.2, -6), // about
      new THREE.Vector3(-3, -1, -22), // work
      new THREE.Vector3(2, 0.5, -34), // work (project 2)
      new THREE.Vector3(-2, 1, -46), // work (project 3)
      new THREE.Vector3(0, 0, -60), // contact
    ];
    const curve = new THREE.CatmullRomCurve3(waypoints, false, "catmullrom", 0.4);

    /* -- ambient starfield -- */
    const starGeo = new THREE.BufferGeometry();
    const STAR_COUNT = 800;
    const starPos = new Float32Array(STAR_COUNT * 3);
    for (let i = 0; i < STAR_COUNT; i++) {
      starPos[i * 3] = (Math.random() - 0.5) * 120;
      starPos[i * 3 + 1] = (Math.random() - 0.5) * 120;
      starPos[i * 3 + 2] = (Math.random() - 0.5) * 120 - 30;
    }
    starGeo.setAttribute("position", new THREE.BufferAttribute(starPos, 3));
    const starMat = new THREE.PointsMaterial({
      color: 0x384056,
      size: 0.06,
      transparent: true,
      opacity: 0.7,
    });
    scene.add(new THREE.Points(starGeo, starMat));

    /* -- "dependency graph": nodes + connecting lines along the tube -- */
    const NODE_COUNT = 220;
    const nodePositions = [];
    for (let i = 0; i < NODE_COUNT; i++) {
      const t = i / NODE_COUNT;
      const base = curve.getPointAt(t);
      const jitter = new THREE.Vector3(
        (Math.random() - 0.5) * 6,
        (Math.random() - 0.5) * 6,
        (Math.random() - 0.5) * 4
      );
      nodePositions.push(base.clone().add(jitter));
    }

    const nodeGeo = new THREE.BufferGeometry();
    const nodeArr = new Float32Array(NODE_COUNT * 3);
    nodePositions.forEach((p, i) => {
      nodeArr[i * 3] = p.x;
      nodeArr[i * 3 + 1] = p.y;
      nodeArr[i * 3 + 2] = p.z;
    });
    nodeGeo.setAttribute("position", new THREE.BufferAttribute(nodeArr, 3));
    const nodeMat = new THREE.PointsMaterial({
      color: ACCENT,
      size: 0.09,
      transparent: true,
      opacity: 0.85,
    });
    scene.add(new THREE.Points(nodeGeo, nodeMat));

    const linePositions = [];
    for (let i = 0; i < nodePositions.length; i++) {
      for (let j = i + 1; j < nodePositions.length; j++) {
        if (nodePositions[i].distanceTo(nodePositions[j]) < 2.2) {
          linePositions.push(
            nodePositions[i].x,
            nodePositions[i].y,
            nodePositions[i].z,
            nodePositions[j].x,
            nodePositions[j].y,
            nodePositions[j].z
          );
        }
      }
    }
    const lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute(
      "position",
      new THREE.BufferAttribute(new Float32Array(linePositions), 3)
    );
    const lineMat = new THREE.LineBasicMaterial({
      color: ACCENT,
      transparent: true,
      opacity: 0.12,
    });
    scene.add(new THREE.LineSegments(lineGeo, lineMat));

    /* -- landmark shapes, one near each waypoint -- */
    const landmarks = [];
    waypoints.forEach((p, i) => {
      if (i === 0) return; // skip hero point, keep it open
      const geo =
        i % 2 === 0
          ? new THREE.IcosahedronGeometry(1.1, 0)
          : new THREE.TorusKnotGeometry(0.8, 0.22, 90, 12);
      const mat = new THREE.MeshBasicMaterial({
        color: ACCENT,
        wireframe: true,
        transparent: true,
        opacity: 0.5,
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.copy(p).add(new THREE.Vector3(0, 0, 1.5));
      scene.add(mesh);
      landmarks.push(mesh);
    });

    /* -- scroll progress -- */
    let progress = 0;
    const getScrollProgress = () => {
      const max = document.body.scrollHeight - window.innerHeight;
      return max > 0 ? window.scrollY / max : 0;
    };

    const onScroll = () => {
      progress = getScrollProgress();
    };
    window.addEventListener("scroll", onScroll, { passive: true });

    const onResize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };
    window.addEventListener("resize", onResize);

    let raf;
    const clock = new THREE.Clock();
    const animate = () => {
      const t = Math.min(Math.max(progress, 0), 0.999);
      const pos = curve.getPointAt(t);
      const lookAhead = curve.getPointAt(Math.min(t + 0.02, 0.999));
      camera.position.lerp(pos, 0.15);
      camera.lookAt(lookAhead);

      const elapsed = clock.getElapsedTime();
      landmarks.forEach((m, i) => {
        m.rotation.x = elapsed * 0.15 + i;
        m.rotation.y = elapsed * 0.1 + i;
      });

      renderer.render(scene, camera);
      raf = requestAnimationFrame(animate);
    };
    animate();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      renderer.dispose();
      starGeo.dispose();
      starMat.dispose();
      nodeGeo.dispose();
      nodeMat.dispose();
      lineGeo.dispose();
      lineMat.dispose();
      landmarks.forEach((m) => {
        m.geometry.dispose();
        m.material.dispose();
      });
    };
  }, [canvasRef, sectionCount]);
}

/* ------------------------------------------------------------------ */
/* PAGE                                                                */
/* ------------------------------------------------------------------ */

export default function Portfolio() {
  const canvasRef = useRef(null);
  const [menuOpen, setMenuOpen] = useState(false);
  useScrollScene(canvasRef, 4);

  return (
    <div className="relative w-full min-h-screen bg-[#050506] text-white">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap');

        .portfolio-root { font-family: 'Inter', sans-serif; }
        .mono { font-family: 'JetBrains Mono', monospace; }

        .liquid-glass {
          background: rgba(255, 255, 255, 0.02);
          background-blend-mode: luminosity;
          -webkit-backdrop-filter: blur(6px);
          backdrop-filter: blur(6px);
          border: none;
          box-shadow: inset 0 1px 1px rgba(255, 255, 255, 0.08);
          position: relative;
        }
        .liquid-glass::before {
          content: "";
          position: absolute;
          inset: 0;
          border-radius: inherit;
          padding: 1.2px;
          background: linear-gradient(
            180deg,
            rgba(255, 255, 255, 0.4) 0%,
            rgba(255, 255, 255, 0.1) 25%,
            rgba(255, 255, 255, 0) 45%,
            rgba(255, 255, 255, 0) 65%,
            rgba(255, 255, 255, 0.1) 85%,
            rgba(255, 255, 255, 0.4) 100%
          );
          -webkit-mask: linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0);
          -webkit-mask-composite: xor;
          mask-composite: exclude;
          pointer-events: none;
        }

        .accent { color: #a5b0ff; }
        .vignette {
          background: radial-gradient(ellipse at center, transparent 40%, rgba(5,5,6,0.75) 100%);
        }

        @media (prefers-reduced-motion: reduce) {
          * { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; }
        }
      `}</style>

      <div className="portfolio-root relative">
        {/* FIXED 3D CANVAS */}
        <canvas ref={canvasRef} className="fixed inset-0 w-full h-full z-0" />
        {/* Vignette for legibility over the scene */}
        <div className="fixed inset-0 z-[1] pointer-events-none vignette" />

        {/* NAV */}
        <nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-4 sm:px-6 md:px-12 py-4 md:py-6">
          <span className="mono text-sm tracking-widest">RAYMOND_MJ</span>

          <div className="hidden md:flex items-center gap-8">
            {NAV_LINKS.map((l) => (
              <a
                key={l.label}
                href={l.href}
                className="mono text-xs tracking-wider text-gray-300 hover:text-white transition-colors"
              >
                {l.label}
              </a>
            ))}
          </div>

          <button
            onClick={() => setMenuOpen((o) => !o)}
            className="liquid-glass md:hidden w-10 h-10 rounded-full flex items-center justify-center"
            aria-label="Toggle menu"
          >
            {menuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </nav>

        {menuOpen && (
          <div className="fixed top-[64px] left-4 right-4 z-40 liquid-glass rounded-2xl p-3 md:hidden">
            {NAV_LINKS.map((l) => (
              <a
                key={l.label}
                href={l.href}
                onClick={() => setMenuOpen(false)}
                className="mono block py-3 px-3 rounded-lg text-sm hover:bg-white/5 transition-colors"
              >
                {l.label}
              </a>
            ))}
          </div>
        )}

        {/* HERO */}
        <section className="relative z-10 min-h-screen flex flex-col justify-end px-4 sm:px-6 md:px-12 pb-16 md:pb-24">
          <Reveal>
            <h1
              className="mt-4 text-4xl sm:text-6xl md:text-7xl font-normal leading-[1.05]"
              style={{ letterSpacing: "-0.03em" }}
            >
              Raymond MJ
            </h1>
          </Reveal>
          <Reveal delay={200}>
            <p className="mt-4 text-base sm:text-lg md:text-xl text-gray-400 max-w-xl">
              AI &amp; Data Science student building fast, thoughtful
              products — from real-time systems to the interfaces people
              trust.
            </p>
          </Reveal>
          <Reveal delay={300}>
            <div className="mt-8 flex items-center gap-2 text-xs text-gray-500 mono">
              <ArrowDown size={14} className="animate-bounce" />
              <span>scroll to explore</span>
            </div>
          </Reveal>

          <Reveal delay={400}>
            <a
              href="https://github.com/randommaxxxx"
              target="_blank"
              rel="noopener noreferrer"
              className="liquid-glass group mt-6 flex items-center justify-between gap-4 rounded-2xl px-5 sm:px-8 py-4 sm:py-6 hover:bg-white/5 transition-colors max-w-2xl"
            >
              <div className="flex items-center gap-4">
                <Github size={28} className="flex-shrink-0" />
                <div>
                  <p className="text-sm sm:text-base font-medium">Raymond MJ on GitHub</p>
                  <p className="mono text-xs text-gray-500">github.com/randommaxxxx</p>
                </div>
              </div>
              <ArrowUpRight
                size={22}
                className="flex-shrink-0 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1"
              />
            </a>
          </Reveal>
        </section>

        {/* ABOUT */}
        <section
          id="about"
          className="relative z-10 min-h-screen flex flex-col justify-center px-4 sm:px-6 md:px-12 py-24"
        >
          <div className="max-w-2xl">
            <Reveal>
              <h2 className="mt-4 text-2xl sm:text-4xl font-normal" style={{ letterSpacing: "-0.02em" }}>
                Still learning, still shipping.
              </h2>
            </Reveal>
            <Reveal delay={200}>
              <p className="mt-6 text-gray-400 leading-relaxed">
                I'm a B.Tech student in Artificial Intelligence &amp; Data
                Science at Jyothi Engineering College, Thrissur. I care most
                about the parts users never see — the systems that stay fast
                under load, the code that's easy to change six months later.
                Lately that's meant real-time infrastructure, developer
                tooling, and the occasional dive into 3D on the web.
              </p>
            </Reveal>
            <Reveal delay={300}>
              <div className="mt-8 flex flex-wrap gap-2">
                {SKILLS.map((s) => (
                  <span
                    key={s}
                    className="liquid-glass mono text-xs px-3 py-1.5 rounded-full text-gray-300"
                  >
                    {s}
                  </span>
                ))}
              </div>
            </Reveal>
          </div>
        </section>

        {/* WORK */}
        <section
          id="work"
          className="relative z-10 min-h-[150vh] flex flex-col justify-center gap-16 md:gap-24 px-4 sm:px-6 md:px-12 py-24"
        >
          {PROJECTS.map((p, i) => (
            <Reveal key={p.title} delay={i * 100}>
              <div className="liquid-glass rounded-2xl p-6 md:p-10 max-w-2xl">
                <span className="mono text-xs text-gray-500">{p.file}</span>
                <h3 className="mt-2 text-2xl md:text-3xl font-normal" style={{ letterSpacing: "-0.02em" }}>
                  {p.title}
                </h3>
                <p className="mt-3 text-gray-400 leading-relaxed">{p.description}</p>
                <div className="mt-5 flex flex-wrap gap-2">
                  {p.stack.map((s) => (
                    <span key={s} className="mono text-xs text-gray-400 border border-white/10 rounded-full px-3 py-1">
                      {s}
                    </span>
                  ))}
                </div>
                <a
                  href={p.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-6 inline-flex items-center gap-1.5 text-sm hover:text-gray-300 transition-colors"
                >
                  View on GitHub <ArrowUpRight size={16} />
                </a>
              </div>
            </Reveal>
          ))}
        </section>

        {/* CONTACT */}
        <section
          id="contact"
          className="relative z-10 min-h-screen flex flex-col justify-center px-4 sm:px-6 md:px-12 py-24"
        >
          <Reveal>
            <h2
              className="mt-4 text-3xl sm:text-5xl md:text-6xl font-normal max-w-2xl"
              style={{ letterSpacing: "-0.03em" }}
            >
              Let's build something worth shipping.
            </h2>
          </Reveal>
          <Reveal delay={100}>
            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href="https://mail.google.com/mail/?view=cm&fs=1&to=randomcomusic44@gmail.com"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 bg-white text-black rounded-full font-medium px-6 py-3 hover:bg-gray-200 transition-colors"
              >
                <Mail size={18} />
                <span>randomcomusic44@gmail.com</span>
              </a>
              <a
                href="tel:+918138068223"
                className="liquid-glass flex items-center gap-2 rounded-full font-medium px-6 py-3"
              >
                <Phone size={18} />
                <span>+91 81380 68223</span>
              </a>
              <a
                href="https://github.com/randommaxxxx"
                target="_blank"
                rel="noopener noreferrer"
                className="liquid-glass flex items-center justify-center w-12 h-12 rounded-full"
                aria-label="GitHub"
              >
                <Github size={18} />
              </a>
              <a
                href="https://www.instagram.com/_itsrandom__"
                target="_blank"
                rel="noopener noreferrer"
                className="liquid-glass flex items-center justify-center w-12 h-12 rounded-full"
                aria-label="Instagram"
              >
                <Instagram size={18} />
              </a>
            </div>
          </Reveal>
          <Reveal delay={300}>
            <p className="mt-16 mono text-xs text-gray-600">
              © {new Date().getFullYear()} Raymond MJ. Built with React &amp; Three.js.
            </p>
          </Reveal>
        </section>
      </div>
    </div>
  );
}
