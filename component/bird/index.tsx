"use client";

import React, { useRef, useEffect } from "react";
import { OBJLoader } from "three/addons/loaders/OBJLoader.js";
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import {MTLLoader} from 'three/addons/loaders/MTLLoader.js';

export const Bird = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const modelRef = useRef<THREE.Group | null>(null);

  useEffect(() => {
    if (!canvasRef.current) return;

    // Tạo scene với nền trắng
    const scene = new THREE.Scene();
    scene.background = new THREE.Color("white");

    // Tạo camera
    const fov = 75;
    const aspect = window.innerWidth / window.innerHeight;
    const near = 0.02;
    const far = 1000;
    const camera = new THREE.PerspectiveCamera(fov, aspect, near, far);
    camera.position.set(0, 0, 5);

    // Tạo renderer
    const renderer = new THREE.WebGLRenderer({
      canvas: canvasRef.current,
      antialias: true,
    });
    renderer.setSize(window.innerWidth, window.innerHeight);
    rendererRef.current = renderer;

    // Tạo OrbitControls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controlsRef.current = controls;

    // Thêm ánh sáng
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(5, 5, 5);
    scene.add(directionalLight);
   
    // Load OBJ model
   // Load MTL + OBJ model
const mtlLoader = new MTLLoader();
mtlLoader.load(
  "/bugatti.mtl",
  (materials) => {
    materials.preload();

    const objLoader = new OBJLoader();
    objLoader.setMaterials(materials);

    objLoader.load(
      "/bugatti.obj",
      (object) => {
        // Bounding box ban đầu
        const box = new THREE.Box3().setFromObject(object);
        const center = box.getCenter(new THREE.Vector3());
        const size = box.getSize(new THREE.Vector3());

        // Center model về gốc tọa độ
        object.position.set(-center.x, -center.y, -center.z);

        // Scale model
        const maxDim = Math.max(size.x, size.y, size.z);
        const desiredSize = 100;
        const scale = desiredSize / maxDim;
        object.scale.set(scale, scale, scale);

        // Bounding box sau scale
        const scaledBox = new THREE.Box3().setFromObject(object);
        const scaledSize = scaledBox.getSize(new THREE.Vector3());
        const scaledMaxDim = Math.max(
          scaledSize.x,
          scaledSize.y,
          scaledSize.z
        );

        scene.add(object);
        modelRef.current = object;

        // Camera fit model
        const fovRad = (camera.fov * Math.PI) / 180;
        const distance = scaledMaxDim / (2 * Math.tan(fovRad / 2));
        const padding = 1.5;

        camera.position.set(0, 0, distance * padding);
        camera.lookAt(0, 0, 0);

        controls.target.set(0, 0, 0);
        controls.update();
      },
      undefined,
      (error) => {
        console.error("Error loading OBJ:", error);
      }
    );
  },
  undefined,
  (error) => {
    console.error("Error loading MTL:", error);
  }
);


    // Animation loop
    const animate = () => {
      animationFrameRef.current = requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    };

    animate();

    // Xử lý resize window
    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };

    window.addEventListener("resize", handleResize);

    // Cleanup
    return () => {
      window.removeEventListener("resize", handleResize);
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      if (controlsRef.current) {
        controlsRef.current.dispose();
      }
      if (rendererRef.current) {
        rendererRef.current.dispose();
      }
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{ width: "100%", height: "100vh", display: "block" }}
    /> 
  );
};
