// app.js

// 1) Initialisation
const canvas = document.getElementById("renderCanvas");
const engine = new BABYLON.Engine(canvas, true, {
  antialias: true,
  preserveDrawingBuffer: true,
  stencil: true,
});

// 2) Scène
const createScene = () => {
  const scene = new BABYLON.Scene(engine);
  scene.clearColor = new BABYLON.Color4(0.04, 0.06, 0.12, 1);

  // 2.1) Caméra
  const camera = new BABYLON.ArcRotateCamera(
    "camera",
    Math.PI / 3,
    Math.PI / 3,
    6,
    new BABYLON.Vector3(0, 1, 0),
    scene
  );
  camera.attachControl(canvas, true);
  camera.lowerRadiusLimit = 2;
  camera.upperRadiusLimit = 20;

  // 2.2) Lumières
  const hemi = new BABYLON.HemisphericLight("hemi", new BABYLON.Vector3(0, 1, 0), scene);
  hemi.intensity = 0.8;

  const dir = new BABYLON.DirectionalLight("dir", new BABYLON.Vector3(-0.5, -1, -0.25), scene);
  dir.position = new BABYLON.Vector3(5, 8, 5);
  dir.intensity = 0.6;

  // 2.3) Ombres (shadowGen doit exister AVANT d'ajouter des casters)
  const shadowGen = new BABYLON.ShadowGenerator(2048, dir);
  shadowGen.useExponentialShadowMap = true;

  // 2.4) Sol (ground doit exister AVANT d'utiliser ground.material / receiveShadows)
  const ground = BABYLON.MeshBuilder.CreateGround("ground", { width: 20, height: 20 }, scene);
  const groundMat = new BABYLON.StandardMaterial("groundMat", scene);
  groundMat.diffuseColor = new BABYLON.Color3(0.08, 0.12, 0.22);
  groundMat.specularColor = new BABYLON.Color3(0, 0, 0);

  ground.material = groundMat;         
  ground.receiveShadows = true;

  // 2.5) Meshs de démo
  const sphere = BABYLON.MeshBuilder.CreateSphere("sphere", { diameter: 1.6, segments: 32 }, scene);
  sphere.position.y = 0.81;

  const box = BABYLON.MeshBuilder.CreateBox("box", { size: 1 }, scene);
  box.position.set(1.8, 0.5, 0);

  shadowGen.addShadowCaster(sphere);   
  shadowGen.addShadowCaster(box);

  // 2.6) Matériaux
  const pbr = new BABYLON.PBRMaterial("pbr", scene);
  pbr.metallic = 0.2;
  pbr.roughness = 0.35;
  pbr.albedoColor = new BABYLON.Color3(0.35, 0.65, 0.95);
  sphere.material = pbr;

  const boxMat = new BABYLON.StandardMaterial("boxMat", scene);
  boxMat.diffuseColor = new BABYLON.Color3(0.95, 0.55, 0.4);
  box.material = boxMat;

  // 2.7) Ciel (PhotoDome)
  const dome = new BABYLON.PhotoDome(
    "sky",
    "./public/escalade.jpg",
    { resolution: 64, size: 1000 },
    scene
  );
  dome.fovMultiplier = 1.2;

  // 2.8) GUI overlay
  const adt = BABYLON.GUI.AdvancedDynamicTexture.CreateFullscreenUI("UI");
  const panel = new BABYLON.GUI.StackPanel();
  panel.width = "220px";
  panel.horizontalAlignment = BABYLON.GUI.Control.HORIZONTAL_ALIGNMENT_RIGHT;
  panel.verticalAlignment = BABYLON.GUI.Control.VERTICAL_ALIGNMENT_CENTER;
  panel.paddingRight = "14px";
  adt.addControl(panel);

  const header = new BABYLON.GUI.TextBlock();
  header.text = "Hello Babylon 👋";
  header.height = "40px";
  header.color = "white";
  header.fontSize = 18;
  header.textHorizontalAlignment = BABYLON.GUI.Control.HORIZONTAL_ALIGNMENT_CENTER;
  panel.addControl(header);

  const btn = BABYLON.GUI.Button.CreateSimpleButton("btn", "Animer la sphère");
  btn.height = "40px";
  btn.thickness = 0;
  btn.cornerRadius = 8;
  btn.background = "#3b82f6";
  btn.color = "white";
  btn.fontSize = 16;
  btn.paddingTop = "8px";
  btn.onPointerUpObservable.add(() => {
    BABYLON.Animation.CreateAndStartAnimation(
      "bounce",
      sphere,
      "position.y",
      60,
      60,
      sphere.position.y,
      sphere.position.y + 1.2,
      BABYLON.Animation.ANIMATIONLOOPMODE_CYCLE,
      new BABYLON.CubicEase()
    );
  });
  panel.addControl(btn);

  // 2.9) Inspector (Ctrl+I)
  window.addEventListener("keydown", (e) => {
    if (e.key.toLowerCase() === "i" && e.ctrlKey) {
      if (scene.debugLayer.isVisible()) scene.debugLayer.hide();
      else scene.debugLayer.show({ embedMode: true });
    }
  });

  // 2.10) Import d'un modèle (exemple)
  // BABYLON.SceneLoader.Append("./models/", "robot.glb", scene, () => {});

  return scene;
};

const scene = createScene();

// 3) Boucle de rendu
engine.runRenderLoop(() => scene.render());

// 4) Resize
window.addEventListener("resize", () => engine.resize());
