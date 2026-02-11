"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import SmoothScroll from "@/components/SmoothScroll";
import StartOverlay from "@/components/StartOverlay";
import Scene from "@/components/Scene";
import ProjectGallery from "@/components/ProjectGallery";
// MiniInteraction removed

function FadeSection({
  children,
  setRef,
}: {
  children: React.ReactNode;
  setRef?: (el: HTMLElement | null) => void;
}) {
  return (
    <section
      ref={(el) => {
        setRef?.(el);
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: 18, filter: "blur(6px)" }}
        whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
        viewport={{ amount: 0.25, once: false }}
        transition={{ duration: 0.7, ease: "easeOut" }}
        className="min-h-screen flex items-center justify-center px-6 md:px-12"
      >
        {children}
      </motion.div>
    </section>
  );
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-3xl rounded-2xl border border-white/12 bg-black/60 p-7 md:p-8 backdrop-blur-lg shadow-[0_14px_70px_rgba(0,0,0,0.70)] text-white">
      <p className="text-xs tracking-[0.28em] text-white/60">SECTION</p>
      <h2 className="mt-3 text-2xl md:text-3xl font-semibold text-white drop-shadow-[0_2px_18px_rgba(0,0,0,0.65)]">
        {title}
      </h2>
      <div className="mt-4 text-[15px] md:text-base text-white/85 leading-relaxed drop-shadow-[0_2px_14px_rgba(0,0,0,0.65)]">
        {children}
      </div>
    </div>
  );
}

export default function Home() {
  const [started, setStarted] = useState(false);

  // audio starts OFF by default
  const [soundOn, setSoundOn] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // active section index for bot (0..5)
  const [activeSection, setActiveSection] = useState(0);

  // Store section elements
  const sectionEls = useRef<Array<HTMLElement | null>>([]);

  const sectionNames = useMemo(
    () => ["Hero", "About", "Experience", "Projects", "Gallery", "Contact"],
    []
  );

  // Create audio once
  useEffect(() => {
    if (!audioRef.current) {
      const a = new Audio("/audio/dublin-rain.mp3");
      a.loop = true;
      a.preload = "auto";
      a.volume = 0.35;
      audioRef.current = a;
    }
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = "";
        audioRef.current = null;
      }
    };
  }, []);

  // Control audio
  useEffect(() => {
    const a = audioRef.current;
    if (!a) return;

    if (soundOn) {
      a.play().catch(() => {});
    } else {
      a.pause();
      a.currentTime = 0;
    }
  }, [soundOn]);

  // Observe which section is active
  useEffect(() => {
    const els = sectionEls.current.filter(Boolean) as HTMLElement[];
    if (!els.length) return;

    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => (b.intersectionRatio ?? 0) - (a.intersectionRatio ?? 0))[0];

        if (!visible) return;

        const idx = els.findIndex((el) => el === visible.target);
        if (idx >= 0) setActiveSection(idx);
      },
      { threshold: [0.25, 0.35, 0.5, 0.65] }
    );

    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <>
      <StartOverlay onStart={() => setStarted(true)} />

      {/* Sound toggle (starts OFF) */}
      <button
        type="button"
        className="fixed right-4 top-4 z-[10000] rounded-xl border border-white/12 bg-black/55 px-4 py-3 text-sm text-white/85 backdrop-blur-md hover:bg-black/70"
        onClick={() => setSoundOn((v) => !v)}
        aria-label="Toggle ambient sound"
      >
        {soundOn ? "Sound: ON" : "Sound: OFF"}
      </button>

      {/* Optional label */}
      <div className="fixed left-4 top-4 z-[10000] text-xs text-white/45">
        {sectionNames[activeSection]}
      </div>

      <SmoothScroll>
        <div className="bg-black">
          {/* Scene receives activeSection */}
          <Scene activeSection={activeSection} />

          <div className="relative -mt-[70vh] pb-24 space-y-20">
            {/* HERO */}
            <FadeSection
              setRef={(el) => {
                sectionEls.current[0] = el;
              }}
            >
              <div className="mx-auto w-full max-w-4xl text-white">
                <p className="text-xs tracking-[0.28em] text-white/60">DUBLIN • IRELAND</p>
                <h1 className="mt-3 text-4xl md:text-6xl font-semibold tracking-tight drop-shadow-[0_2px_22px_rgba(0,0,0,0.7)]">
                  Piyush Kumar
                </h1>
                <p className="mt-4 text-white/80 max-w-2xl drop-shadow-[0_2px_14px_rgba(0,0,0,0.65)]">
                  Cloud & Software Engineer with 3+ years of experience designing and operating
                  production-grade cloud infrastructure and DevOps pipelines. I specialize in
                  automation, reliability, and secure cloud-native systems across AWS, Azure, and GCP.
                </p>
                <p className="mt-3 text-white/60">Stamp 1G • Open to Cloud / DevOps / Platform roles</p>

                <div className="mt-7 flex flex-wrap gap-3">
                  <a
                    className="rounded-xl bg-white text-black px-4 py-2 text-sm font-medium hover:opacity-90"
                    href="https://www.linkedin.com/in/piyush-kumar-7b0b461b0/"
                    target="_blank"
                    rel="noreferrer"
                  >
                    LinkedIn
                  </a>
                  <a
                    className="rounded-xl border border-white/15 bg-white/5 px-4 py-2 text-sm text-white/85 hover:bg-white/10"
                    href="https://github.com/piyush15081999"
                    target="_blank"
                    rel="noreferrer"
                  >
                    GitHub
                  </a>
                </div>
              </div>
            </FadeSection>

            {/* ABOUT */}
            <FadeSection
              setRef={(el) => {
                sectionEls.current[1] = el;
              }}
            >
              <Card title="About">
                <p>
                  I’m a Cloud & Software Engineer with hands-on experience designing, deploying, and operating
                  cloud infrastructure in enterprise environments. I’ve owned CI/CD pipelines, production Linux
                  systems, and cloud automation workflows, with a strong focus on uptime, security, and operational simplicity.
                </p>
                <p className="mt-3">
                  During my MSc in Cloud Computing in Dublin, I deepened my focus on cloud security, DevOps automation,
                  and ML-driven intrusion detection, building systems that were deployed and monitored on AWS & Azure.
                </p>
              </Card>
            </FadeSection>

            {/* EXPERIENCE */}
            <FadeSection
              setRef={(el) => {
                sectionEls.current[2] = el;
              }}
            >
              <Card title="Experience">
                <div>
                  <p className="font-semibold text-white">Engineer – Cloud & Infrastructure Services</p>
                  <p className="text-sm text-white/60">LTIMindtree · Aug 2021 – Dec 2023</p>
                  <ul className="mt-3 list-disc list-inside space-y-1 text-white/85">
                    <li>Managed and optimized cloud infrastructure for 200+ enterprise clients, improving uptime to 99.9%</li>
                    <li>Designed and automated CI/CD pipelines using Jenkins and GitHub Actions, reducing deployment time by ~30% and improving release reliability.</li>
                    <li>Provided L2/L3 production support, resolving ~95% of incidents within SLA and working directly on root-cause fixes.</li>
                    <li>Worked in high-availability production environments where stability, speed, and clear incident response were critical.</li>
                    <li>Worked across AWS and Azure environments following DevOps best practices</li>
                  </ul>
                </div>

                <div className="mt-6">
                  <p className="font-semibold text-white">Cloud Intern</p>
                  <p className="text-sm text-white/60">MedTourEasy</p>
                  <ul className="mt-3 list-disc list-inside space-y-1 text-white/85">
                    <li>Collaborated with the cloud team to understand real-world cloud architectures</li>
                    <li>Contributed to documentation and cloud best practices</li>
                  </ul>
                </div>
              </Card>
            </FadeSection>

            {/* PROJECTS */}
            <FadeSection
              setRef={(el) => {
                sectionEls.current[3] = el;
              }}
            >
              <Card title="Projects">
                <div className="space-y-5">
                  <div>
                    <p className="font-semibold text-white">ML-based Intrusion Detection System (AWS)</p>
                    <p className="text-white/85 mt-2">
                      Built an ML-based Intrusion Detection System using the CICIDS2017 dataset, deployed on AWS EC2 with a Flask API and React dashboard.
                      Integrated VPC Flow Logs and CloudWatch to provide real-time security visibility and alerting.
                    </p>
                  </div>

                  <div>
                    <p className="font-semibold text-white">AI Document Assistant for PDFs (Python, LLMs, Ollama)</p>
                    <p className="text-white/85 mt-2">
                      Built a local-first AI document assistant to ingest and query PDFs using natural language.
                      Implemented page-aware extraction, chunking with overlap, and embeddings-based semantic search (FAISS),
                      with local LLM inference via Ollama to avoid external APIs and preserve data privacy.
                    </p>
                  </div>

                  <div>
                    <p className="font-semibold text-white">AWS-deployed Web Platform</p>
                    <p className="text-white/85 mt-2">
                      Designed and deployed multiple cloud-based web platforms on AWS using EC2, S3, Elastic Beanstalk, and CI/CD pipelines.
                      Built and supported serverless components with AWS Lambda.
                    </p>
                  </div>
                </div>
              </Card>
            </FadeSection>

            {/* GALLERY ✅ FIXED: ref callback returns void */}
            <div
              ref={(el) => {
                sectionEls.current[4] = el;
              }}
            >
              <ProjectGallery />
            </div>

            {/* CONTACT */}
            <FadeSection
              setRef={(el) => {
                sectionEls.current[5] = el;
              }}
            >
              <Card title="Contact">
                <p className="text-white/85">
                  I'm open to Cloud, DevOps or Platform Engineering roles and happy to discuss opportunities.
                </p>

                <p className="mt-4 text-white/85">
                  Email:{" "}
                  <a
                    href="mailto:piyushkumar15081999@gmail.com"
                    className="underline text-white/95"
                  >
                    piyushkumar15081999@gmail.com
                  </a>
                </p>

                <p className="mt-2 text-white/85">
                  Phone:{" "}
                  <a href="https://wa.me/qr/NJMI45EUDCNRC1" className="underline text-white/95">
                    +353 899586825
                  </a>
                </p>

                <p className="mt-2 text-white/85">
                  LinkedIn:{" "}
                  <a
                    className="underline text-white/95"
                    href="https://www.linkedin.com/in/piyush-kumar-7b0b461b0/"
                    target="_blank"
                    rel="noreferrer"
                  >
                    Piyush_Kumar
                  </a>
                </p>

                <p className="mt-2 text-white/85">
                  GitHub:{" "}
                  <a
                    className="underline text-white/95"
                    href="https://github.com/piyush15081999"
                    target="_blank"
                    rel="noreferrer"
                  >
                    piyush15081999
                  </a>
                </p>
              </Card>
            </FadeSection>

            <div className="mx-auto max-w-6xl px-6 md:px-12 text-xs text-white/40">
              {started ? "Experience running." : "Press Start to begin."}
            </div>
          </div>
        </div>
      </SmoothScroll>
    </>
  );
}
