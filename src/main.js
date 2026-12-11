import { WebGLRenderer, Scene, PerspectiveCamera, RectAreaLight, SphereGeometry, MeshStandardMaterial, PointLight, InstancedMesh, Object3D, Vector3, DoubleSide, Box3 } from "three";
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const renderer = new WebGLRenderer();
const canvas = renderer.domElement;

canvas.style.cssText = `
  position: fixed;
  inset: 0;
  width: 100%;
  height: 100%;
`;

document.body.appendChild(renderer.domElement);

const scene = new Scene();

/* ------------------ CAMERA ------------------ */
const camera = new PerspectiveCamera();
const controls = new OrbitControls(camera, renderer.domElement);
controls.minPolarAngle = Math.PI / 3;
controls.maxPolarAngle = Math.PI / 2;
controls.minAzimuthAngle = Math.PI / 3;
controls.maxAzimuthAngle = -Math.PI / 1.2;
controls.minDistance = 5;
controls.maxDistance = 27;

/* ------------------ LUCIOLES ------------------ */
const fireflies = () => {
  const firefliesCount = 10;
  const fireflyShape = new SphereGeometry( 0.03, 15, 15 );
  const fireflyLightningMaterial = new MeshStandardMaterial({
    color: 0x1a1a00,
    emissive: 0xd4ff33,
    emissiveIntensity: 3.5,
    toneMapped: false 
  });
  // const fireflyLight = new PointLight(0xd4ff33, 0.8, 2.5, 2);
  const fireflies = new InstancedMesh( fireflyShape, fireflyLightningMaterial, firefliesCount );
  // fireflies.add(fireflyLight);

  const fireflyLights = [];
  for (let i = 0; i < firefliesCount; i++) {
    const fireflyLight = new PointLight(0xd4ff33, 0.3, 2.5, 2);
    fireflies.add(fireflyLight);
    fireflyLights.push(fireflyLight);
  }

  const blankObject = new Object3D();

  const firefliesDatas = [];

  for (let i = 0; i < firefliesCount; i++) {
    const position = new Vector3(Math.random(), Math.random() * (2.5 - 0.2) + 0.2, Math.random());

    firefliesDatas.push({
      position,
      // Déplacement horizontal : entre 0.2 et 2.6
      amplitudeX: 0.2 + Math.random() * 3.5,
      // Flottement vertical plus discret : entre 0.1 (au dessus du sol) et 0.6
      amplitudeY: Math.min(0.1 + Math.random() * 0.5, position.y - 0.1),
      // Profondeur : entre 0.3 et 3.1
      amplitudeZ: 0.3 + Math.random() * 2.8,
      startAngle: Math.random() * Math.PI * 3,
    })
  }

  // fireflies.position.set(1, 1, 0);
  
  fireflies.onBeforeRender = () => {
    // const angle = performance.now()/1000;
    const timer = performance.now()/1000;

    // Une seule luciole
    // const x = 1+Math.cos(angle)*2;
    // const z = Math.sin(angle/2);
    // délai + sin ou cos(délai+temps*accélération)*rayon
    // const y = 2+Math.sin(10+angle*2)*0.6;
    // fireflies.position.x = x;
    // fireflies.position.z = z;
    // fireflies.position.y = y;

    for (let i = 0; i < firefliesCount; i++) {
      const {position, amplitudeX, amplitudeY, amplitudeZ, startAngle} = firefliesDatas[i];

      const angle = startAngle + timer*0.8;

      blankObject.position.x = position.x + Math.cos(angle*0.5) * amplitudeX;
      blankObject.position.y = position.y + Math.sin(angle/2) * amplitudeY;
      blankObject.position.z = position.z + Math.cos(angle) * amplitudeZ;

      blankObject.updateMatrix();

      fireflies.setMatrixAt(i, blankObject.matrix);

      fireflyLights[i].position.copy(blankObject.position);
    }

    fireflies.instanceMatrix.needsUpdate = true;
  }

  scene.add(fireflies);
};

/* ------------------ 3D MODEL ------------------ */
const loadScene = async () => {
  const loader = new GLTFLoader();
  const gltfObject = await loader.loadAsync('final-scene.glb');
  scene.add(gltfObject.scene);

  // camera.position.copy(gltfObject.scene.getObjectByName('Camera').position);
  // camera.rotation.copy(gltfObject.scene.getObjectByName('Camera').rotation);
  camera.copy(gltfObject.scene.getObjectByName('Camera'));
  scene.add(camera);
  onResize();

  /* --- LUMIÈRE DE LA SCÈNE --- */
  // console.log(gltfObject.scene.getObjectByName('AmbiantLight01'));
  // console.log(gltfObject.scene.getObjectByName('AmbiantLight02'));
  // console.log(gltfObject.scene.getObjectByName('AmbiantLight03'));
  
  const light1 = new RectAreaLight();
  light1.position.copy(gltfObject.scene.getObjectByName('AmbiantLight01').position);
  light1.rotation.copy(gltfObject.scene.getObjectByName('AmbiantLight01').rotation);
  light1.width = 6.93502;
  light1.height = 6.93502;
  light1.color.set(0xf2ffff);
  light1.power = 140;
  light1.castShadow = true;
  scene.add(light1);

  const light2 = new RectAreaLight();
  light2.position.copy(gltfObject.scene.getObjectByName('AmbiantLight02').position);
  light2.rotation.copy(gltfObject.scene.getObjectByName('AmbiantLight02').rotation);
  light2.width = 2.62523;
  light2.height = 2.62523;
  light2.color.set(0xADFFC6);
  light2.power = 75.3;
  light2.castShadow = true;
  scene.add(light2);

  const light3 = new RectAreaLight();
  light3.position.copy(gltfObject.scene.getObjectByName('AmbiantLight03').position);
  light3.rotation.copy(gltfObject.scene.getObjectByName('AmbiantLight03').rotation);
  light3.width = 2.62523;
  light3.height = 2.62523;
  light3.color.set(0xFAFFA1);
  light3.power = 65;
  light3.castShadow = true;
  scene.add(light3);


  /* --- LUMIÈRE DES PORTAILS --- */
  const portals = [1, 2, 3, 4, 5]
  .map((i) => gltfObject.scene.getObjectByName('portal0' + i))
  .filter(Boolean);
  // console.log(portals);
  
  portals.forEach((portal) => {
    portal.material = new MeshStandardMaterial({
      color: 0x3399FF,
      emissive: 0x3399FF,
      emissiveIntensity: 1.5,
      toneMapped: false,
      transparent: true,
      opacity: 0.5,
      depthWrite: false,
      side: DoubleSide,
    });
    
    const portalLight = new PointLight(0x3399FF, 3, 4, 2);
    portal.add(portalLight);
  })

  /* ------------------ ARBRES ------------------ */
  const trees = [1, 2, 3, 4, 5, 6]
  .map((i) => gltfObject.scene.getObjectByName('arbre0' + i))
  .filter(Boolean);

  gltfObject.scene.updateMatrixWorld(true);

  trees.forEach((tree) => {
    const treeData = {
      tree,
      amplitude: 0 + Math.random() * 0.05,
      speed: 0.8 + Math.random() * 0.6,
      startAngle: Math.random() * Math.PI * 2,
    };
    treesDatas.push(treeData);

    const box = new Box3().setFromObject(tree);

    const swayUniforms = {
      uTime: treesTime,
      uAmplitude: { value: treeData.amplitude },
      uSpeed: { value: treeData.speed },
      uStartAngle: { value: treeData.startAngle },
      uBaseY: { value: box.min.y },
      uHeight: { value: box.max.y - box.min.y },
    };

    tree.traverse((child) => {
      if (!child.isMesh) return;

      child.material = child.material.clone();

      child.material.onBeforeCompile = (shader) => {
        Object.assign(shader.uniforms, swayUniforms);

        shader.vertexShader = shader.vertexShader
          .replace('#include <common>', `
            #include <common>
            uniform float uTime;
            uniform float uAmplitude;
            uniform float uSpeed;
            uniform float uStartAngle;
            uniform float uBaseY;
            uniform float uHeight;
          `)
          .replace('#include <project_vertex>', `
            vec4 swayPosition = modelMatrix * vec4( transformed, 1.0 );

            float h = clamp( ( swayPosition.y - uBaseY ) / uHeight, 0.0, 1.0 );
            float bend = h * h * uHeight * uAmplitude;

            float angle = uStartAngle + uTime * uSpeed;
            swayPosition.x += sin( angle ) * bend;
            swayPosition.z += cos( angle * 0.7 ) * bend * 0.5;

            vec4 mvPosition = viewMatrix * swayPosition;
            gl_Position = projectionMatrix * mvPosition;
          `);
      };
    });
  })
}

const treesDatas = [];
const treesTime = { value: 0 };

const animateTrees = () => {
  treesTime.value = performance.now()/1000;
}

/* ------------------ WINDOW RESIZE ------------------ */
const onResize = () => {
  const width = globalThis.innerWidth;
  const height = globalThis.innerHeight;

  renderer.setSize(width, height);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
};

globalThis.addEventListener('resize', onResize);

const onDraw = () => {
  renderer.render(scene, camera);
}

const onRender = () => {
  animateTrees();
  onDraw();
}

/* ------------------ LOAD ELEMENTS ------------------ */
onResize();
onRender();
loadScene();
fireflies();

renderer.setAnimationLoop(onRender);