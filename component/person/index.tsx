"use client";

import React, { useRef, useEffect } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

export const Person = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null); //Tham chiếu đến canvas element
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);//Lưu các đối tượng để cleanup sau
  const controlsRef = useRef<OrbitControls | null>(null);
  const animationFrameRef = useRef<number | null>(null);

  useEffect(() => {
    if (!canvasRef.current) return;

    // Tạo scene với nền trắng
    const scene = new THREE.Scene();//Container chứa các đối tượng 3D
    scene.background = new THREE.Color("white");

    // Tạo camera
    const fov = 75;//Góc nhìn (field of view) tính bằng độ
    const aspect = window.innerWidth / window.innerHeight;//Tỷ lệ khung hình (width/height)
    const near = 0.1;//Khoảng cách gần nhất camera nhìn thấy
    const far = 50;//Khoảng cách xa nhất camera nhìn thấy
    const camera = new THREE.PerspectiveCamera(fov, aspect, near, far);//Tạo camera perspective (thị giác 3D)
    camera.position.set(0, 2, 5);//Đặt vị trí camera (x, y, z)

    // Tạo renderer
    const renderer = new THREE.WebGLRenderer({//Tạo renderer để vẽ scene lên canvas
      canvas: canvasRef.current,
      antialias: true,//Tạo hiệu ứng blur cho các đường nét
    });
    renderer.setSize(window.innerWidth, window.innerHeight);//Đặt kích thước canvas bằng kích thước cửa sổ
    rendererRef.current = renderer;

    // Tạo OrbitControls
    const controls = new OrbitControls(camera, renderer.domElement);//Tạo OrbitControls để quay camera quanh scene
    controls.target.set(0, 2, 0);//Đặt vị trí target (điểm quanh đó camera quay)
    controls.update();//Cập nhật OrbitControls
    controlsRef.current = controls;//Lưu OrbitControls để cleanup sau

    // Thêm ánh sáng
    const addLight = (position: [number, number, number]) => {
      const color = 0xffffff;//Màu sắc ánh sáng
      const intensity = 1;
      const light = new THREE.DirectionalLight(color, intensity);//Tạo ánh sáng directional (song song)
      light.position.set(...position);//Đặt vị trí ánh sáng
      scene.add(light);//Thêm ánh sáng vào scene
    };
    addLight([-3, 1, 1]);
    addLight([2, 1, 0.5]);

    // Tạo label canvas
    const makeLabelCanvas = (size: number, name: string) => {
      const borderSize = 2;//Kích thước viền
      const ctx = document//Tạo canvas 2D
        .createElement("canvas")
        .getContext("2d") as CanvasRenderingContext2D;
      const font = `${size}px bold sans-serif`;//Đặt font cho canvas
      ctx.font = font;
      // measure how long the name will be
      const doubleBorderSize = borderSize * 2;//Kích thước viền x2
      const width = ctx.measureText(name).width + doubleBorderSize;//Kích thước width của canvas
      const height = size + doubleBorderSize;//Kích thước height của canvas
      ctx.canvas.width = width;
      ctx.canvas.height = height;//Đặt kích thước canvas

      // need to set font again after resizing canvas
      ctx.font = font;
      ctx.textBaseline = "top";//Đặt baseline cho canvas

      ctx.fillStyle = "blue";//Đặt màu sắc cho canvas
      ctx.fillRect(0, 0, width, height);//Vẽ hình chữ nhật
      ctx.fillStyle = "white";//Đặt màu sắc cho canvas
      ctx.fillText(name, borderSize, borderSize);//Vẽ text

      return ctx.canvas;//Trả về canvas
    };

    // Tạo geometry
    const bodyRadiusTop = 0.4;//Kích thước radius top của body
    const bodyRadiusBottom = 0.2;//Kích thước radius bottom của body
    const bodyHeight = 2;//Kích thước height của body
    const bodyRadialSegments = 6;//Số lượng segments của body
    const bodyGeometry = new THREE.CylinderGeometry(//Tạo geometry cho body
      bodyRadiusTop,
      bodyRadiusBottom,
      bodyHeight,
      bodyRadialSegments
    );

    const headRadius = bodyRadiusTop * 0.8;//Kích thước radius của head
    const headLonSegments = 12;//Số lượng segments của head
    const headLatSegments = 5;//Số lượng segments của head
    const headGeometry = new THREE.SphereGeometry(//Tạo geometry cho head
      headRadius,
      headLonSegments,
      headLatSegments//Tạo geometry cho label
    );

    const labelGeometry = new THREE.PlaneGeometry(1, 1);//Tạo geometry cho label

    // Tạo person
    const makePerson = (
      x: number,
      size: number,
      name: string,
      color: string
    ) => {
      const canvas = makeLabelCanvas(size, name);//Tạo canvas cho label
      const texture = new THREE.CanvasTexture(canvas); //Chuyển canvas 2D thành texture 3D
      // because our canvas is likely not a power of 2
      // in both dimensions set the filtering appropriately.
      texture.minFilter = THREE.LinearFilter; //Lọc texture mượt
      texture.wrapS = THREE.ClampToEdgeWrapping; //Không lặp texture
      texture.wrapT = THREE.ClampToEdgeWrapping; //Không lặp texture

      const labelMaterial = new THREE.MeshBasicMaterial({
        map: texture,
        side: THREE.DoubleSide,
        transparent: true,
      });
      const bodyMaterial = new THREE.MeshPhongMaterial({
        color,
        flatShading: true, //Tạo hiệu ứng low-poly
      });

      const root = new THREE.Object3D();//Container nhóm body, head, label
      root.position.x = x;//Đặt vị trí ngang

      const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
      root.add(body);
      body.position.y = bodyHeight / 2;//Đặt body sao cho đáy ở y=0

      const head = new THREE.Mesh(headGeometry, bodyMaterial);
      root.add(head);
      head.position.y = bodyHeight + headRadius * 1.1;

      const label = new THREE.Mesh(labelGeometry, labelMaterial);
      root.add(label);
      label.position.y = bodyHeight * (4 / 5);//Đặt label ở 4/5 chiều cao body
      label.position.z = bodyRadiusTop * 1.01;

      // if units are meters then 0.01 here makes size
      // of the label into centimeters.
      const labelBaseScale = 0.01;
      label.scale.x = canvas.width * labelBaseScale;//Scale label theo kích thước canvas
      label.scale.y = canvas.height * labelBaseScale;//Scale label theo kích thước canvas

      scene.add(root);//Thêm container vào scene
      return root;
    };

    // Tạo 3 person ở các vị trí x = -3, 0, 3
    makePerson(-3, 32, "Purple People Eater", "purple");
    makePerson(0, 32, "Green Machine", "green");
    makePerson(3, 32, "Red Menace", "red");

    // Animation loop
    const animate = () => {
      animationFrameRef.current = requestAnimationFrame(animate);// Gọi lại hàm mỗi frame (~60fps)
      controls.update();//Cập nhật OrbitControls
      renderer.render(scene, camera);//Vẽ scene lên canvas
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
