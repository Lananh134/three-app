"use client";
import React, { useRef, useEffect } from "react";
import * as THREE from "three";

export const Earth = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    /* ========== SCENE ========== */
    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#000");

    /* ========== CAMERA ========== */
    const camera = new THREE.PerspectiveCamera(
      75,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );
    camera.position.set(0, 5, 15);
    camera.lookAt(0, 0, 0);

    /* ========== RENDERER ========== */
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    containerRef.current.appendChild(renderer.domElement);

    /* ========== LIGHT ========== */
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 1);
    directionalLight.position.set(5, 10, 5);
    scene.add(directionalLight);

    /* ========== SUN ========== */
    const sunGeometry = new THREE.SphereGeometry(2, 32, 32);
    const sunMaterial = new THREE.MeshStandardMaterial({ color: 0xffcc00 });
    const sun = new THREE.Mesh(sunGeometry, sunMaterial);
    scene.add(sun);

    /* ========== EARTH ORBIT ========== */
    const earthOrbit = new THREE.Group();
    scene.add(earthOrbit);

    const earthGeometry = new THREE.SphereGeometry(1, 32, 32);
    const earthMaterial = new THREE.MeshStandardMaterial({ color: 0x2266ff });
    const earth = new THREE.Mesh(earthGeometry, earthMaterial);
    earth.position.x = 6;
    earthOrbit.add(earth);

    /* ========== MOON ORBIT ========== */
    const moonOrbit = new THREE.Group();
    earth.add(moonOrbit);

    const moonGeometry = new THREE.SphereGeometry(0.4, 32, 32);
    const moonMaterial = new THREE.MeshStandardMaterial({ color: 0xaaaaaa });
    const moon = new THREE.Mesh(moonGeometry, moonMaterial);
    moon.position.x = 2;
    moonOrbit.add(moon);

    /* ========== AXES (DEBUG) ========== */
    const axesHelper = new THREE.AxesHelper(10);
    scene.add(axesHelper);

    /* ========== ANIMATION ========== */
    const animate = () => {
      requestAnimationFrame(animate);

      sun.rotation.y += 0.003;
      earthOrbit.rotation.y += 0.01;
      earth.rotation.y += 0.02;
      moonOrbit.rotation.y += 0.04;

      renderer.render(scene, camera);
    };
    animate();

    /* ========== RESIZE ========== */
    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };

    window.addEventListener("resize", handleResize);

    /* ========== CLEANUP ========== */
    return () => {
      window.removeEventListener("resize", handleResize);
      containerRef.current?.removeChild(renderer.domElement);
      renderer.dispose();
    };
  }, []);

  return <div ref={containerRef} />;
};

export default Earth;
