import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';

export default function ShowroomCanvas({
  carColor = '#c0c0c0',      // Paint color (Silver is classic Mercedes AMG)
  headlightsOn = false,      // Toggle headlights
  underglowOn = true,        // Toggle underglow
  doorsOpen = false,         // Toggle gullwing doors
  scrollProgress = 0,        // 0 to 1 scroll position
  activeSection = 0          // Active page section
}) {
  const containerRef = useRef(null);
  const rendererRef = useRef(null);
  const sceneRef = useRef(null);
  const cameraRef = useRef(null);
  const carGroupRef = useRef(null);
  const roadGridRef = useRef(null);
  
  // Interaction states
  const mouseRef = useRef({ x: 0, y: 0, isDragging: false });
  const userRotationRef = useRef({ x: 0, y: 0 });
  const wheelGroupsRef = useRef([]);
  const leftDoorRef = useRef(null);
  const rightDoorRef = useRef(null);
  const underglowLightRef = useRef(null);
  const headlightLeftLightRef = useRef(null);
  const headlightRightLightRef = useRef(null);
  
  // Materials refs to dynamically update paint
  const paintMaterialRef = useRef(null);

  // Update car paint color when color prop changes
  useEffect(() => {
    if (paintMaterialRef.current) {
      paintMaterialRef.current.color.set(carColor);
      paintMaterialRef.current.emissive.set(carColor).multiplyScalar(0.04);
    }
  }, [carColor]);

  // Update headlights visibility
  useEffect(() => {
    if (headlightLeftLightRef.current && headlightRightLightRef.current) {
      headlightLeftLightRef.current.visible = headlightsOn;
      headlightRightLightRef.current.visible = headlightsOn;
    }
  }, [headlightsOn]);

  // Update underglow light visibility
  useEffect(() => {
    if (underglowLightRef.current) {
      underglowLightRef.current.visible = underglowOn;
    }
  }, [underglowOn]);

  useEffect(() => {
    if (!containerRef.current) return;

    // 1. Setup WebGL Renderer
    const width = containerRef.current.clientWidth;
    const height = containerRef.current.clientHeight;
    
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    
    containerRef.current.innerHTML = '';
    containerRef.current.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // 2. Setup Scene
    const scene = new THREE.Scene();
    sceneRef.current = scene;
    scene.fog = new THREE.FogExp2(0x050508, 0.06);

    // 3. Setup Camera
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 1.8, 7.5);
    cameraRef.current = camera;

    // 4. Studio Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.2);
    scene.add(ambientLight);

    // Main Overhead Soft Light
    const topLight = new THREE.DirectionalLight(0xffffff, 2.5);
    topLight.position.set(2, 7, 3);
    topLight.castShadow = true;
    topLight.shadow.mapSize.width = 1024;
    topLight.shadow.mapSize.height = 1024;
    topLight.shadow.bias = -0.001;
    scene.add(topLight);

    // Rim Lighting
    const rimLight = new THREE.DirectionalLight(0xffd700, 1.2);
    rimLight.position.set(-4, 4, -5);
    scene.add(rimLight);

    // Cyan Fill Light
    const fillLight = new THREE.DirectionalLight(0x00f3ff, 0.6);
    fillLight.position.set(4, 2, 3);
    scene.add(fillLight);

    // 5. Mercedes-Benz SLS AMG Procedural Modeling
    const carGroup = new THREE.Group();
    carGroupRef.current = carGroup;
    scene.add(carGroup);

    // --- CAR MATERIALS ---
    const paintMaterial = new THREE.MeshPhysicalMaterial({
      color: carColor,
      metalness: 0.95,
      roughness: 0.1,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
      reflectivity: 0.9,
      emissive: new THREE.Color(carColor).multiplyScalar(0.04)
    });
    paintMaterialRef.current = paintMaterial;

    const carbonMaterial = new THREE.MeshStandardMaterial({
      color: 0x151515,
      roughness: 0.5,
      metalness: 0.7
    });

    const chromeMaterial = new THREE.MeshStandardMaterial({
      color: 0xeeeeee,
      metalness: 0.98,
      roughness: 0.05
    });

    const glassMaterial = new THREE.MeshPhysicalMaterial({
      color: 0x0a0a0a,
      transparent: true,
      opacity: 0.8,
      roughness: 0.02,
      metalness: 0.95,
      transmission: 0.5,
      thickness: 0.4
    });

    const tireMaterial = new THREE.MeshStandardMaterial({
      color: 0x111111,
      roughness: 0.9
    });

    const lightGlowMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const taillightMat = new THREE.MeshBasicMaterial({ color: 0xff002a });

    // --- CAR GEOMETRY ---
    // Proportions: SLS AMG features an extremely long front hood and short cabin
    
    // 5a. Extended Front Chassis (Hood / Engine bay)
    const chassisGeo = new THREE.BoxGeometry(1.68, 0.38, 4.4);
    const chassis = new THREE.Mesh(chassisGeo, paintMaterial);
    chassis.position.set(0, 0.38, 0); // centered
    chassis.castShadow = true;
    chassis.receiveShadow = true;
    carGroup.add(chassis);

    // 5b. Sloping Mercedes Sports Hood
    const hoodGeo = new THREE.BoxGeometry(1.66, 0.22, 1.8);
    const hood = new THREE.Mesh(hoodGeo, paintMaterial);
    hood.position.set(0, 0.46, 1.3);
    hood.rotation.x = -0.05; // sloping forward
    hood.castShadow = true;
    carGroup.add(hood);

    // 5c. AMG Grille Assembly (Recessed black box with horizontal chrome bar)
    const grilleMeshGeo = new THREE.BoxGeometry(1.2, 0.25, 0.05);
    const grilleMeshMat = new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: 0.8 });
    const grille = new THREE.Mesh(grilleMeshGeo, grilleMeshMat);
    grille.position.set(0, 0.42, 2.21); // Front nose edge
    carGroup.add(grille);

    // Chrome Bar across grille
    const grilleBarGeo = new THREE.BoxGeometry(1.16, 0.03, 0.06);
    const grilleBar = new THREE.Mesh(grilleBarGeo, chromeMaterial);
    grilleBar.position.set(0, 0.42, 2.22);
    carGroup.add(grilleBar);

    // --- 3D MERCEDES-BENZ STAR LOGO ---
    const logoGroup = new THREE.Group();
    logoGroup.position.set(0, 0.42, 2.23); // centered on chrome bar
    carGroup.add(logoGroup);

    // Torus Ring
    const logoRingGeo = new THREE.TorusGeometry(0.08, 0.012, 8, 24);
    const logoRing = new THREE.Mesh(logoRingGeo, chromeMaterial);
    logoRing.rotation.y = 0; // facing forward
    logoGroup.add(logoRing);

    // Three spokes (0, 120, 240 degrees)
    for (let i = 0; i < 3; i++) {
      const spokeGroup = new THREE.Group();
      spokeGroup.rotation.z = (i * Math.PI * 2) / 3; // rotate spoke
      
      const spokeGeo = new THREE.BoxGeometry(0.014, 0.068, 0.014);
      const spoke = new THREE.Mesh(spokeGeo, chromeMaterial);
      spoke.position.y = 0.034; // offset from center
      spokeGroup.add(spoke);
      
      logoGroup.add(spokeGroup);
    }

    // 5d. AMG SLS Gullwing Cabin (Glass canopy sitting towards the rear)
    const cabinGeo = new THREE.BoxGeometry(1.18, 0.48, 1.6);
    const cabin = new THREE.Mesh(cabinGeo, glassMaterial);
    cabin.position.set(0, 0.72, -0.6); // shifted back
    cabin.castShadow = true;
    carGroup.add(cabin);

    // 5e. Left Gullwing Door (Pivots at the center roof line: x=-0.3, y=0.96)
    const leftDoorGroup = new THREE.Group();
    leftDoorGroup.position.set(-0.58, 0.96, -0.6); // Pivot at roof line
    carGroup.add(leftDoorGroup);
    leftDoorRef.current = leftDoorGroup;

    // Left Door Structure
    const doorBodyGeo = new THREE.BoxGeometry(0.06, 0.6, 1.25);
    const leftDoorBody = new THREE.Mesh(doorBodyGeo, paintMaterial);
    leftDoorBody.position.set(0, -0.3, 0); // Offset down from pivot
    leftDoorBody.castShadow = true;
    leftDoorGroup.add(leftDoorBody);

    // Left Door Window glass
    const doorWindowGeo = new THREE.BoxGeometry(0.05, 0.28, 1.0);
    const leftDoorWindow = new THREE.Mesh(doorWindowGeo, glassMaterial);
    leftDoorWindow.position.set(-0.01, -0.1, 0);
    leftDoorGroup.add(leftDoorWindow);

    // 5f. Right Gullwing Door (Pivots at the center roof line: x=0.58, y=0.96)
    const rightDoorGroup = new THREE.Group();
    rightDoorGroup.position.set(0.58, 0.96, -0.6);
    carGroup.add(rightDoorGroup);
    rightDoorRef.current = rightDoorGroup;

    const rightDoorBody = new THREE.Mesh(doorBodyGeo, paintMaterial);
    rightDoorBody.position.set(0, -0.3, 0);
    rightDoorBody.castShadow = true;
    rightDoorGroup.add(rightDoorBody);

    const rightDoorWindow = new THREE.Mesh(doorWindowGeo, glassMaterial);
    rightDoorWindow.position.set(0.01, -0.1, 0);
    rightDoorGroup.add(rightDoorWindow);

    // 5g. AMG Rear Wing (active spoiler flat on rear deck)
    const spoilerGeo = new THREE.BoxGeometry(1.4, 0.03, 0.34);
    const spoiler = new THREE.Mesh(spoilerGeo, carbonMaterial);
    spoiler.position.set(0, 0.58, -1.9);
    carGroup.add(spoiler);

    // 5h. Bi-Xenon Headlights
    const lightGeo = new THREE.CylinderGeometry(0.045, 0.045, 0.18, 12);
    lightGeo.rotateX(Math.PI / 2);
    
    const headlightL = new THREE.Mesh(lightGeo, lightGlowMat);
    headlightL.position.set(-0.68, 0.46, 2.16);
    carGroup.add(headlightL);

    const headlightR = headlightL.clone();
    headlightR.position.x = 0.68;
    carGroup.add(headlightR);

    // Spotlights casting actual light forward
    const spotlightL = new THREE.SpotLight(0xffffff, 20, 15, Math.PI / 5, 0.4, 1);
    spotlightL.position.set(-0.68, 0.46, 2.2);
    spotlightL.target.position.set(-0.68, 0.1, 8);
    spotlightL.visible = headlightsOn;
    carGroup.add(spotlightL);
    carGroup.add(spotlightL.target);
    headlightLeftLightRef.current = spotlightL;

    const spotlightR = new THREE.SpotLight(0xffffff, 20, 15, Math.PI / 5, 0.4, 1);
    spotlightR.position.set(0.68, 0.46, 2.2);
    spotlightR.target.position.set(0.68, 0.1, 8);
    spotlightR.visible = headlightsOn;
    carGroup.add(spotlightR);
    carGroup.add(spotlightR.target);
    headlightRightLightRef.current = spotlightR;

    // Tail light strip
    const tailLightLGeo = new THREE.BoxGeometry(0.4, 0.06, 0.04);
    const tailLightL = new THREE.Mesh(tailLightLGeo, taillightMat);
    tailLightL.position.set(-0.6, 0.52, -2.21);
    carGroup.add(tailLightL);

    const tailLightR = tailLightL.clone();
    tailLightR.position.x = 0.6;
    carGroup.add(tailLightR);

    // 5i. 4 Chrome Alloy Wheels
    const wheelPositions = [
      [-0.88, 0.35, 1.25],  // FL
      [0.88, 0.35, 1.25],   // FR
      [-0.88, 0.35, -1.35], // RL
      [0.88, 0.35, -1.35]   // RR
    ];

    const tireGeo = new THREE.CylinderGeometry(0.36, 0.36, 0.28, 24);
    tireGeo.rotateZ(Math.PI / 2);

    wheelGroupsRef.current = [];
    wheelPositions.forEach((pos) => {
      const wheelGroup = new THREE.Group();
      wheelGroup.position.set(pos[0], pos[1], pos[2]);
      carGroup.add(wheelGroup);
      wheelGroupsRef.current.push(wheelGroup);

      // Rubber Tire
      const tire = new THREE.Mesh(tireGeo, tireMaterial);
      tire.castShadow = true;
      wheelGroup.add(tire);

      // Chrome rim hub
      const rimGeo = new THREE.CylinderGeometry(0.25, 0.25, 0.29, 12);
      rimGeo.rotateZ(Math.PI / 2);
      const rim = new THREE.Mesh(rimGeo, chromeMaterial);
      wheelGroup.add(rim);

      // Mercedes Spokes (five-spoke alloy rim style)
      for (let s = 0; s < 5; s++) {
        const spokeGeo = new THREE.BoxGeometry(0.29, 0.22, 0.03);
        const spoke = new THREE.Mesh(spokeGeo, chromeMaterial);
        spoke.rotation.x = (s * Math.PI) / 2.5;
        wheelGroup.add(spoke);
      }
    });

    // 5j. Ambient Underglow Light
    const underglowLight = new THREE.PointLight(0x00f3ff, 5, 4, 1.5);
    underglowLight.position.set(0, -0.1, 0);
    underglowLight.visible = underglowOn;
    carGroup.add(underglowLight);
    underglowLightRef.current = underglowLight;

    // Underglow Plane
    const underglowPlaneGeo = new THREE.PlaneGeometry(2.2, 4.4);
    const underglowPlaneMat = new THREE.MeshBasicMaterial({
      color: 0x00f3ff,
      transparent: true,
      opacity: 0.12,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide
    });
    const underglowPlane = new THREE.Mesh(underglowPlaneGeo, underglowPlaneMat);
    underglowPlane.position.set(0, 0.01, 0);
    underglowPlane.rotation.x = Math.PI / 2;
    carGroup.add(underglowPlane);

    // 6. Neon Road Highway Grid
    const roadGroup = new THREE.Group();
    scene.add(roadGroup);
    roadGridRef.current = roadGroup;

    const gridHelper = new THREE.GridHelper(60, 40, 0x00f3ff, 0x1b283d);
    gridHelper.position.set(0, 0, 0);
    gridHelper.receiveShadow = true;
    roadGroup.add(gridHelper);

    // Shadow catcher ground
    const shadowPlaneGeo = new THREE.PlaneGeometry(60, 60);
    const shadowPlaneMat = new THREE.ShadowMaterial({ opacity: 0.45 });
    const shadowPlane = new THREE.Mesh(shadowPlaneGeo, shadowPlaneMat);
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = 0;
    shadowPlane.receiveShadow = true;
    scene.add(shadowPlane);

    // Cyber Highway Borders
    const tubeGeo = new THREE.BoxGeometry(0.12, 0.12, 80);
    const tubeMat = new THREE.MeshBasicMaterial({ color: 0x00f3ff });
    
    const borderL = new THREE.Mesh(tubeGeo, tubeMat);
    borderL.position.set(-6.5, 0.06, 0);
    roadGroup.add(borderL);

    const borderR = borderL.clone();
    borderR.position.x = 6.5;
    roadGroup.add(borderR);

    // 7. Track mouse drag events for Orbit Rotation
    const handleMouseDown = (e) => {
      mouseRef.current.isDragging = true;
      mouseRef.current.x = e.clientX;
      mouseRef.current.y = e.clientY;
    };

    const handleMouseMove = (e) => {
      if (!mouseRef.current.isDragging) return;
      const deltaX = e.clientX - mouseRef.current.x;
      const deltaY = e.clientY - mouseRef.current.y;
      
      userRotationRef.current.y += deltaX * 0.005;
      userRotationRef.current.x = Math.max(-0.2, Math.min(0.6, userRotationRef.current.x + deltaY * 0.005));
      
      mouseRef.current.x = e.clientX;
      mouseRef.current.y = e.clientY;
    };

    const handleMouseUp = () => {
      mouseRef.current.isDragging = false;
    };

    const domElement = renderer.domElement;
    domElement.addEventListener('mousedown', handleMouseDown);
    domElement.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);

    // 8. Animation & Render Loop
    let clock = new THREE.Clock();
    let animationFrameId;

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      const delta = clock.getDelta();
      const time = clock.getElapsedTime();

      // Subtle suspension bounce
      if (carGroup) {
        carGroup.position.y = Math.sin(time * 3.8) * 0.018;
        carGroup.rotation.z = Math.sin(time * 2.2) * 0.004;
      }

      // Wheels rotation & road speed
      let speed = 0;
      if (activeSection === 0) {
        speed = 2.4;
      } else if (activeSection === 1) {
        speed = 0.2;
      } else if (activeSection === 2) {
        speed = 0;
      } else if (activeSection === 3) {
        speed = 1.0;
      }

      if (wheelGroupsRef.current && wheelGroupsRef.current.length > 0) {
        wheelGroupsRef.current.forEach((w) => {
          w.rotation.x += speed * delta * 5.0;
        });
      }

      if (roadGroup) {
        roadGroup.position.z += speed * delta * 12.0;
        if (roadGroup.position.z > 30) {
          roadGroup.position.z = 0;
        }
      }

      // Open/close Gullwing doors (rotate outwards/upwards along the Z axis)
      if (leftDoorRef.current && rightDoorRef.current) {
        // Left gullwing door rotates Z negatively (swings up-left)
        // Right gullwing door rotates Z positively (swings up-right)
        const targetDoorAngle = doorsOpen ? 1.25 : 0.0;
        leftDoorRef.current.rotation.z += (-targetDoorAngle - leftDoorRef.current.rotation.z) * 0.08;
        rightDoorRef.current.rotation.z += (targetDoorAngle - rightDoorRef.current.rotation.z) * 0.08;
      }

      // Camera transitions
      let targetCamX = 0, targetCamY = 1.4, targetCamZ = 6.2;
      let targetCarRotY = 0;
      let targetCarRotX = 0;

      if (activeSection === 0) {
        targetCamX = 0;
        targetCamY = 1.2 + scrollProgress * 0.8;
        targetCamZ = 5.2 - scrollProgress * 0.5;
        targetCarRotY = Math.PI * 0.16 + (scrollProgress * Math.PI * 0.12);
        targetCarRotX = 0.02;
      }
      else if (activeSection === 1) {
        if (!mouseRef.current.isDragging) {
          userRotationRef.current.y += delta * 0.12;
        }
        targetCamX = 0;
        targetCamY = 1.5;
        targetCamZ = 5.0;
        targetCarRotY = userRotationRef.current.y;
        targetCarRotX = userRotationRef.current.x;
      }
      else if (activeSection === 2) {
        targetCamX = -1.3;
        targetCamY = 1.6;
        targetCamZ = 3.8;
        targetCarRotY = -Math.PI * 0.35; // Show off open gullwing doors
        targetCarRotX = 0.08;
      }
      else if (activeSection === 3) {
        targetCamX = 1.6;
        targetCamY = 2.2;
        targetCamZ = 6.0;
        targetCarRotY = Math.PI * 0.88; // Rear-quarter detail
        targetCarRotX = 0.05;
      }

      camera.position.x += (targetCamX - camera.position.x) * 0.08;
      camera.position.y += (targetCamY - camera.position.y) * 0.08;
      camera.position.z += (targetCamZ - camera.position.z) * 0.08;
      camera.lookAt(new THREE.Vector3(0, 0.4, 0));

      if (carGroup) {
        carGroup.rotation.y += (targetCarRotY - carGroup.rotation.y) * 0.08;
        carGroup.rotation.x += (targetCarRotX - carGroup.rotation.x) * 0.08;
      }

      if (underglowLight) {
        underglowLight.intensity = (underglowOn ? 6 : 0) + Math.sin(time * 6.5) * 1.5;
      }

      renderer.render(scene, camera);
    };

    animate();

    const handleResize = () => {
      if (!containerRef.current || !renderer || !camera) return;
      const w = containerRef.current.clientWidth;
      const h = containerRef.current.clientHeight;
      
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
      domElement.removeEventListener('mousedown', handleMouseDown);
      domElement.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      
      scene.traverse((object) => {
        if (!object.isMesh) return;
        object.geometry.dispose();
        if (Array.isArray(object.material)) {
          object.material.forEach((mat) => mat.dispose());
        } else {
          object.material.dispose();
        }
      });
      
      if (renderer.domElement && domElement.parentNode) {
        domElement.parentNode.removeChild(domElement);
      }
      renderer.dispose();
    };
  }, [activeSection]); 

  return (
    <div 
      ref={containerRef} 
      className="canvas-container" 
      style={{
        width: '100%',
        height: '100%',
        position: 'absolute',
        top: 0,
        left: 0,
        zIndex: 1,
        pointerEvents: activeSection === 1 ? 'auto' : 'none'
      }}
    />
  );
}
