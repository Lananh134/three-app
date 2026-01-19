"use client";
import React, { useEffect, useRef } from "react";
import * as THREE from "three";

export const Basic = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!canvasRef.current) return;

    const scene = new THREE.Scene(); //Tạo một Scene
    scene.background = new THREE.Color("black"); //Đặt màu nền cho scene (ví dụ: màu xám nhạt hoặc đen)
    const camera = new THREE.PerspectiveCamera( //Tao camera perspective (thị giác 3D)
      75,
      window.innerWidth / window.innerHeight, //Tỷ lệ khung hình (width/height)
      0.1, //Khoảng cách gần nhất camera nhìn thấy
      1000 //Khoảng cách xa nhất camera nhìn thấy
    );

    const renderer = new THREE.WebGLRenderer({
      canvas: canvasRef.current as HTMLCanvasElement, //Tạo renderer để vẽ scene lên canvas
    });
    renderer.setSize(window.innerWidth, window.innerHeight); //Đặt kích thước canvas bằng kích thước cửa sổ

    //Tạo 1 khối lập phương (BoxGeometry)
    const box = new THREE.BoxGeometry(1, 1, 1);
    const material = new THREE.MeshBasicMaterial({ color: "red" }); //Tạo material cho khối lập phương
    const mesh = new THREE.Mesh(box, material); //Tạo mesh cho khối lập phương
    scene.add(mesh); //Thêm mesh vào scene

    // Đặt camera để khối lập phương nằm chính giữa màn hình
    camera.position.set(0, 0, 2);
    camera.lookAt(0, 0, 0); // Nhìn về gốc tọa độ (nơi khối lập phương đang ở)

    const animate = () => {
      requestAnimationFrame(animate); //Gọi lại hàm mỗi frame (~60fps)
      mesh.rotation.x += 0.02; //Tăng góc xoay của khối lập phương
      mesh.rotation.y += 0.02; //Tăng góc xoay của khối lập phương
      mesh.rotation.z += 0.02; //Tăng góc xoay của khối lập phương
      renderer.render(scene, camera); //Vẽ scene lên canvas
    };
    animate();
  }, []);
  return (
    <canvas
      ref={canvasRef}
      style={{ width: "100%", height: "100vh", display: "block" }}
    />
  );
};
