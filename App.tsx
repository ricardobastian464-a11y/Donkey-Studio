
import React, { useState, useEffect, useCallback, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls';
import { TransformControls } from 'three/examples/jsm/controls/TransformControls';
import { ToolType, Part, PartType, EditorMode, MaterialType } from './types';
import { INITIAL_PARTS, ROBLOX_COLORS } from './constants';
import { Toolbar } from './components/Toolbar';
import { Explorer } from './components/Explorer';
import { Properties } from './components/Properties';
import { PlayOverlay } from './components/PlayOverlay';
import { GeminiAssistant } from './components/GeminiAssistant';
import { PlayMenu } from './components/PlayMenu';
import { ScriptHelp } from './components/ScriptHelp';
import { ScriptEditor } from './components/ScriptEditor';

const createR6Humanoid = (skinColor = '#f5cd30', torsoColor = '#0d5abd', legColor = '#a2ad91') => {
  const group = new THREE.Group();
  const headMat = new THREE.MeshStandardMaterial({ color: skinColor });
  const torsoMat = new THREE.MeshStandardMaterial({ color: torsoColor });
  const limbMat = new THREE.MeshStandardMaterial({ color: skinColor });
  const legMat = new THREE.MeshStandardMaterial({ color: legColor });

  const head = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.2, 1.2), headMat);
  head.position.y = 4.6;
  group.add(head);

  const torso = new THREE.Mesh(new THREE.BoxGeometry(2, 2, 1), torsoMat);
  torso.position.y = 3;
  group.add(torso);

  const leftArm = new THREE.Mesh(new THREE.BoxGeometry(1, 2, 1), limbMat);
  leftArm.position.set(-1.5, 3, 0);
  group.add(leftArm);

  const rightArm = new THREE.Mesh(new THREE.BoxGeometry(1, 2, 1), limbMat);
  rightArm.position.set(1.5, 3, 0);
  group.add(rightArm);

  const leftLeg = new THREE.Mesh(new THREE.BoxGeometry(1, 2, 1), legMat);
  leftLeg.position.set(-0.5, 1, 0);
  group.add(leftLeg);

  const rightLeg = new THREE.Mesh(new THREE.BoxGeometry(1, 2, 1), legMat);
  rightLeg.position.set(0.5, 1, 0);
  group.add(rightLeg);

  return group;
};

const App: React.FC = () => {
  const [parts, setParts] = useState<Part[]>(INITIAL_PARTS);
  const [selectedPartId, setSelectedPartId] = useState<string | null>(null);
  const [activeTool, setActiveTool] = useState<ToolType>(ToolType.SELECT);
  const [paintColor, setPaintColor] = useState<string>(ROBLOX_COLORS[4]);
  const [mode, setMode] = useState<EditorMode>('EDIT');
  const [hoveredPartId, setHoveredPartId] = useState<string | null>(null);
  const [jumpHeight, setJumpHeight] = useState<number>(0.4);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isHelpOpen, setIsHelpOpen] = useState(false);

  const mountRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<THREE.Scene>(new THREE.Scene());
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const controlsRef = useRef<any>(null);
  const transformRef = useRef<any>(null);
  const partMeshesRef = useRef<Map<string, THREE.Object3D>>(new Map());
  const playerRef = useRef<THREE.Group | null>(null);
  const playerVelocity = useRef(new THREE.Vector3());
  const keysPressed = useRef<Record<string, boolean>>({});
  
  const partsRef = useRef<Part[]>(parts);
  const jumpHeightRef = useRef<number>(jumpHeight);
  const modeRef = useRef<EditorMode>(mode);
  const isMenuOpenRef = useRef<boolean>(false);
  
  // Snapshots for Play Mode restoration
  const editorPartsSnapshot = useRef<Part[] | null>(null);

  useEffect(() => { partsRef.current = parts; }, [parts]);
  useEffect(() => { jumpHeightRef.current = jumpHeight; }, [jumpHeight]);
  useEffect(() => { modeRef.current = mode; }, [mode]);
  useEffect(() => { isMenuOpenRef.current = isMenuOpen; }, [isMenuOpen]);

  const toggleMode = useCallback(() => {
    // We use functional state updates and refs to ensure stability and accuracy during mode transitions
    if (modeRef.current === 'EDIT') {
      // Entering Play Mode: Deep clone the current state to the snapshot ref
      editorPartsSnapshot.current = JSON.parse(JSON.stringify(partsRef.current));
      setMode('PLAY');
    } else {
      // Exiting Play Mode: Revert back to the snapshot state
      setMode('EDIT');
      if (editorPartsSnapshot.current) {
        setParts(JSON.parse(JSON.stringify(editorPartsSnapshot.current)));
      }
      setSelectedPartId(null);
      setIsMenuOpen(false);
      playerVelocity.current.set(0, 0, 0);
    }
  }, []);

  const runScripts = useCallback(() => {
    if (modeRef.current !== 'PLAY' || !playerRef.current) return;
    
    const p = playerRef.current;
    const playerBoxSize = new THREE.Vector3(2, 5, 2);
    const playerBox = new THREE.Box3().setFromCenterAndSize(p.position.clone().add(new THREE.Vector3(0, 2.5, 0)), playerBoxSize);

    partsRef.current.filter(obj => obj.type === PartType.SCRIPT).forEach(scriptObj => {
      const source = scriptObj.source || scriptObj.script;
      if (!source) return;

      const lines = source.toLowerCase().split('\n');
      lines.forEach(line => {
        const trimmed = line.trim();
        if (!trimmed) return;

        const touchMatch = trimmed.match(/when player touches ([\w-]+)/);
        if (touchMatch) {
          const targetName = touchMatch[1];
          const targetPart = partsRef.current.find(pt => pt.name.toLowerCase() === targetName.toLowerCase());
          if (targetPart) {
            const partBox = new THREE.Box3().setFromCenterAndSize(new THREE.Vector3(...targetPart.position), new THREE.Vector3(...targetPart.size));
            if (playerBox.intersectsBox(partBox)) {
               if (source.toLowerCase().includes('player jump')) playerVelocity.current.y = jumpHeightRef.current;
               if (source.toLowerCase().includes('player die')) resetPlayer();
               if (source.toLowerCase().includes('disappear')) {
                  setParts(prev => prev.map(pt => pt.name.toLowerCase() === targetName.toLowerCase() ? { ...pt, transparency: 1, canCollide: false } : pt));
               }
            }
          }
        }
      });
    });
  }, []);

  const syncPartsWithScene = useCallback(() => {
    const scene = sceneRef.current;
    const visualParts = parts.filter(p => p.type !== PartType.SCRIPT && p.type !== PartType.FOLDER);
    
    partMeshesRef.current.forEach((obj, id) => {
      if (!visualParts.find(p => p.id === id)) {
        scene.remove(obj);
        partMeshesRef.current.delete(id);
      }
    });

    visualParts.forEach(part => {
      let object = partMeshesRef.current.get(part.id);
      if (!object) {
        if (part.type === PartType.NPC) {
          object = createR6Humanoid();
        } else if (part.type === PartType.LIGHT) {
          object = new THREE.Group();
          const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.5), new THREE.MeshBasicMaterial({ color: part.color }));
          const light = new THREE.PointLight(part.color, part.intensity ?? 1, part.range ?? 20);
          object.add(bulb);
          object.add(light);
        } else {
          object = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial());
        }
        object.userData.id = part.id;
        scene.add(object);
        partMeshesRef.current.set(part.id, object);
      }

      object.position.set(...part.position);
      if (part.type !== PartType.NPC) {
        if (part.type === PartType.LIGHT) {
          const bulb = (object as THREE.Group).children[0] as THREE.Mesh;
          const light = (object as THREE.Group).children[1] as THREE.PointLight;
          (bulb.material as THREE.MeshBasicMaterial).color.set(part.color);
          light.color.set(part.color);
          light.intensity = part.intensity ?? 1;
          light.distance = part.range ?? 20;
        } else {
          const mesh = object as THREE.Mesh;
          mesh.scale.set(...part.size);
          const mat = mesh.material as THREE.MeshStandardMaterial;
          mat.color.set(part.color);
          mat.transparent = part.transparency > 0;
          mat.opacity = 1 - part.transparency;
          mat.roughness = part.material === MaterialType.METAL ? 0.2 : 0.8;
          mat.metalness = part.material === MaterialType.METAL ? 1.0 : part.reflectance;
          mat.emissive.set(part.material === MaterialType.NEON ? part.color : 0x000000);
          mesh.castShadow = part.castShadow;
          mesh.receiveShadow = true;
          if (selectedPartId === part.id) mat.emissive.add(new THREE.Color(0x333333));
          else if (hoveredPartId === part.id) mat.emissive.add(new THREE.Color(0x111111));
        }
      }
    });
  }, [parts, selectedPartId, hoveredPartId]);

  const checkCollision = (position: THREE.Vector3, boxSize: THREE.Vector3, excludeId?: string): boolean => {
    // Collision detection helper that checks against ALL solid parts in the scene
    const box = new THREE.Box3().setFromCenterAndSize(position, boxSize);
    for (const part of partsRef.current) {
      if (!part.canCollide || part.id === excludeId || part.type === PartType.FOLDER || part.type === PartType.SCRIPT) continue;
      const partBox = new THREE.Box3().setFromCenterAndSize(new THREE.Vector3(...part.position), new THREE.Vector3(...part.size));
      if (box.intersectsBox(partBox)) return true;
    }
    return false;
  };

  const handlePlayerMovement = () => {
    if (!playerRef.current || !cameraRef.current || isMenuOpenRef.current) return;
    
    const p = playerRef.current;
    const moveSpeed = 0.3;
    const gravity = -0.02;
    const playerBoxSize = new THREE.Vector3(2, 5, 2);
    const hDetectionBoxSize = new THREE.Vector3(1.8, 4.4, 1.8);
    const hDetectionCenter = new THREE.Vector3(0, 2.8, 0);

    const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(p.quaternion);
    const right = new THREE.Vector3(1, 0, 0).applyQuaternion(p.quaternion);

    const oldPos = p.position.clone();
    
    if (keysPressed.current['w']) p.position.add(forward.clone().multiplyScalar(moveSpeed));
    if (keysPressed.current['s']) p.position.add(forward.clone().multiplyScalar(-moveSpeed));
    if (keysPressed.current['a']) p.rotation.y += 0.08;
    if (keysPressed.current['d']) p.rotation.y -= 0.08;

    if (checkCollision(p.position.clone().add(hDetectionCenter), hDetectionBoxSize)) {
      p.position.copy(oldPos);
    }

    let isGrounded = false;
    const checkPos = p.position.clone().add(new THREE.Vector3(0, -0.1, 0));
    isGrounded = checkCollision(checkPos.add(new THREE.Vector3(0, 2.5, 0)), playerBoxSize);

    if (keysPressed.current[' '] && isGrounded) {
      playerVelocity.current.y = jumpHeightRef.current;
    }

    playerVelocity.current.y += gravity;
    p.position.y += playerVelocity.current.y;

    if (playerVelocity.current.y < 0) {
      if (checkCollision(p.position.clone().add(new THREE.Vector3(0, 2.5, 0)), playerBoxSize)) {
          p.position.y -= playerVelocity.current.y; 
          playerVelocity.current.y = 0;
      }
    }

    // Classic "Void" check: Restart if falling below map
    if (p.position.y < -100) resetPlayer();

    const camOffset = new THREE.Vector3(0, 10, 18).applyQuaternion(p.quaternion);
    const targetCamPos = p.position.clone().add(camOffset);
    cameraRef.current.position.lerp(targetCamPos, 0.2);
    cameraRef.current.lookAt(p.position.clone().add(new THREE.Vector3(0, 4, 0)));

    partsRef.current.forEach(part => {
      if (part.type === PartType.KILL_BRICK) {
        const box = new THREE.Box3().setFromCenterAndSize(new THREE.Vector3(...part.position), new THREE.Vector3(...part.size));
        const playerBox = new THREE.Box3().setFromCenterAndSize(p.position.clone().add(new THREE.Vector3(0, 2.5, 0)), playerBoxSize);
        if (box.intersectsBox(playerBox)) resetPlayer();
      }
    });

    runScripts();
  };

  const handlePhysics = () => {
    if (modeRef.current !== 'PLAY' || isMenuOpenRef.current) return;
    
    setParts(prev => {
      let changed = false;
      const nextParts = prev.map(p => {
        // Only simulate parts that are unanchored and physical
        if (p.anchored || p.id === 'baseplate' || p.type === PartType.FOLDER || p.type === PartType.SCRIPT) return p;
        
        const gravity = -0.15; // Classic low-grav feel
        const potentialY = p.position[1] + gravity;
        const potentialPos = new THREE.Vector3(p.position[0], potentialY, p.position[2]);
        const pSize = new THREE.Vector3(...p.size);

        // If CanCollide is enabled, check for collisions before falling
        if (p.canCollide) {
          // Robust part-to-part collision detection
          const hasFloor = prev.some(other => {
            if (other.id === p.id || !other.canCollide || other.type === PartType.FOLDER || other.type === PartType.SCRIPT) return false;
            const otherBox = new THREE.Box3().setFromCenterAndSize(new THREE.Vector3(...other.position), new THREE.Vector3(...other.size));
            const myBox = new THREE.Box3().setFromCenterAndSize(potentialPos, pSize);
            return myBox.intersectsBox(otherBox);
          });
          
          if (hasFloor) return p;
        }

        changed = true;
        return { ...p, position: [p.position[0], potentialY, p.position[2]] };
      });
      return changed ? nextParts : prev;
    });
  };

  useEffect(() => {
    if (!mountRef.current) return;
    const container = mountRef.current;
    const scene = sceneRef.current;
    scene.background = new THREE.Color(0x87CEEB);
    const camera = new THREE.PerspectiveCamera(75, container.clientWidth / container.clientHeight, 0.1, 1000);
    camera.position.set(40, 40, 40);
    cameraRef.current = camera;
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.shadowMap.enabled = true;
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;
    
    const controls = new OrbitControls(camera, renderer.domElement) as any;
    controls.enableDamping = true;
    controlsRef.current = controls;
    
    const transform = new TransformControls(camera, renderer.domElement) as any;
    transform.addEventListener('dragging-changed', (event: any) => controls.enabled = !event.value);
    transform.addEventListener('objectChange', () => {
      const obj = transform.object;
      if (obj && obj.userData.id) {
        // Fix for Error in file App.tsx on line 272: Cast arrays to fixed-size tuples
        setParts(prev => prev.map(p => p.id === obj.userData.id ? { 
          ...p, 
          position: [obj.position.x, obj.position.y, obj.position.z] as [number, number, number], 
          size: [obj.scale.x, obj.scale.y, obj.scale.z] as [number, number, number] 
        } : p));
      }
    });
    scene.add(transform.getHelper());
    transformRef.current = transform;
    scene.add(new THREE.AmbientLight(0xffffff, 0.4));
    const sun = new THREE.DirectionalLight(0xffffff, 0.8);
    sun.position.set(50, 50, 50);
    sun.castShadow = true;
    scene.add(sun);
    scene.add(new THREE.GridHelper(200, 200, 0x555555, 0xcccccc));

    const animate = () => {
      requestAnimationFrame(animate);
      if (modeRef.current === 'EDIT') controls.update();
      else { handlePlayerMovement(); handlePhysics(); }
      renderer.render(scene, camera);
    };
    animate();

    const handleGlobalKeyDown = (e: KeyboardEvent) => { 
      if (e.key === 'F5') { e.preventDefault(); toggleMode(); }
      if (e.key === 'Escape' && modeRef.current === 'PLAY') { setIsMenuOpen(prev => !prev); }
    };
    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => { window.removeEventListener('keydown', handleGlobalKeyDown); renderer.dispose(); };
  }, [toggleMode]);

  useEffect(() => syncPartsWithScene(), [parts, selectedPartId, hoveredPartId, syncPartsWithScene]);

  useEffect(() => {
    if (mode === 'EDIT' && transformRef.current && selectedPartId) {
      const mesh = partMeshesRef.current.get(selectedPartId);
      if (mesh && mesh.userData.id !== 'baseplate') {
        transformRef.current.attach(mesh);
        if (activeTool === ToolType.MOVE) transformRef.current.setMode('translate');
        else if (activeTool === ToolType.ROTATE) transformRef.current.setMode('rotate');
        else if (activeTool === ToolType.SCALE) transformRef.current.setMode('scale');
        else transformRef.current.detach();
      } else transformRef.current.detach();
    } else if (transformRef.current) transformRef.current.detach();
  }, [selectedPartId, activeTool, mode]);

  const resetPlayer = () => {
    const spawn = partsRef.current.find(p => p.type === PartType.SPAWN) || partsRef.current[0];
    if (playerRef.current) {
      playerRef.current.position.set(spawn.position[0], spawn.position[1] + 5, spawn.position[2]);
      playerVelocity.current.set(0, 0, 0);
    }
  };

  useEffect(() => {
    if (mode === 'PLAY') {
      const spawn = parts.find(p => p.type === PartType.SPAWN) || parts[0];
      const player = createR6Humanoid();
      player.position.set(spawn.position[0], spawn.position[1] + 5, spawn.position[2]);
      sceneRef.current.add(player);
      playerRef.current = player;
      const onKD = (e: KeyboardEvent) => keysPressed.current[e.key.toLowerCase()] = true;
      const onKU = (e: KeyboardEvent) => keysPressed.current[e.key.toLowerCase()] = false;
      window.addEventListener('keydown', onKD); window.addEventListener('keyup', onKU);
      if (controlsRef.current) controlsRef.current.enabled = false;
      return () => {
        window.removeEventListener('keydown', onKD); window.removeEventListener('keyup', onKU);
        if (playerRef.current) sceneRef.current.remove(playerRef.current);
        playerRef.current = null; keysPressed.current = {};
      };
    } else {
      if (controlsRef.current && cameraRef.current) {
        controlsRef.current.enabled = true;
        cameraRef.current.position.set(40, 40, 40); cameraRef.current.lookAt(0, 0, 0);
      }
    }
  }, [mode]);

  const handleCanvasClick = (event: React.MouseEvent) => {
    if (mode === 'PLAY' || !rendererRef.current || !cameraRef.current) return;
    const rect = rendererRef.current.domElement.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    const y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(new THREE.Vector2(x, y), cameraRef.current);
    const intersects = raycaster.intersectObjects(Array.from(partMeshesRef.current.values()), true);
    if (intersects.length > 0) {
      let target = intersects[0].object;
      while (target.parent && !target.userData.id) target = target.parent;
      setSelectedPartId(target.userData.id);
    } else if (activeTool === ToolType.SELECT) setSelectedPartId(null);
  };

  const addPart = (type: PartType = PartType.BLOCK) => {
    const newId = `part-${Date.now()}`;
    let parentId = undefined;
    if (type === PartType.SCRIPT) {
      parentId = selectedPartId || 'server-script-service';
    } else if (type !== PartType.FOLDER) {
      parentId = 'workspace';
    }

    const newPart: Part = {
      id: newId,
      parentId,
      name: type.charAt(0) + type.slice(1).toLowerCase() + Math.floor(Math.random() * 100),
      type,
      position: [0, 5, 0],
      size: type === PartType.SPAWN ? [6, 1, 6] : type === PartType.NPC ? [1, 1, 1] : type === PartType.LIGHT ? [1,1,1] : [4, 4, 4],
      color: type === PartType.KILL_BRICK ? '#ff0000' : type === PartType.SPAWN ? '#d4d0c8' : type === PartType.LIGHT ? '#ffffaa' : '#a3a2a5',
      transparency: 0,
      anchored: true,
      canCollide: type !== PartType.LIGHT && type !== PartType.SCRIPT && type !== PartType.FOLDER,
      material: MaterialType.PLASTIC,
      castShadow: true,
      reflectance: 0,
      intensity: type === PartType.LIGHT ? 1 : undefined,
      range: type === PartType.LIGHT ? 20 : undefined,
      source: type === PartType.SCRIPT ? '' : undefined,
    };
    setParts(prev => [...prev, newPart]);
    setSelectedPartId(newId);
  };

  const reparentPart = (partId: string, newParentId: string | undefined) => {
    if (partId === newParentId) return;
    setParts(prev => prev.map(p => p.id === partId ? { ...p, parentId: newParentId } : p));
  };

  const selectedPart = parts.find(p => p.id === selectedPartId);

  return (
    <div className="relative w-full h-screen select-none overflow-hidden flex flex-col bg-[#f0f0f0]">
      <div className="classic-panel flex items-center px-1 py-0.5 space-x-2 z-50 shrink-0">
        <div className="flex items-center space-x-1">
          <button className="classic-button px-3 py-1 font-bold text-xs text-black" onClick={() => addPart(PartType.BLOCK)}>Part</button>
          <button className="classic-button px-3 py-1 font-bold text-xs text-black" onClick={() => addPart(PartType.SCRIPT)}>Script</button>
          <button className="classic-button px-3 py-1 font-bold text-xs text-black" onClick={() => addPart(PartType.SPAWN)}>Spawn</button>
          <button className="classic-button px-3 py-1 font-bold text-xs text-black" onClick={() => addPart(PartType.KILL_BRICK)}>Kill Brick</button>
          <button className="classic-button px-3 py-1 font-bold text-xs text-black" onClick={() => addPart(PartType.NPC)}>NPC</button>
          <button className="classic-button px-3 py-1 font-bold text-xs text-black" onClick={() => addPart(PartType.LIGHT)}>Light</button>
        </div>
        <div className="h-6 w-px bg-gray-400" />
        <button className={`classic-button px-4 py-1 font-bold text-xs text-black ${mode === 'PLAY' ? 'bg-red-200' : 'bg-green-200'}`} onClick={toggleMode}>
          {mode === 'EDIT' ? 'Play (F5)' : 'Stop (F5)'}
        </button>
        <button className="classic-button px-3 py-1 font-bold text-xs text-black ml-auto" onClick={() => setIsHelpOpen(true)}>Help</button>
      </div>

      <div className="flex-1 min-h-0 flex relative overflow-hidden">
        {mode === 'EDIT' && (
          <div className="w-12 classic-panel flex flex-col p-1 space-y-2 z-40 shrink-0">
            <Toolbar activeTool={activeTool} setActiveTool={setActiveTool} paintColor={paintColor} setPaintColor={setPaintColor} />
          </div>
        )}

        <div className="flex-1 flex flex-col relative min-w-0">
          <div ref={mountRef} className="flex-1 h-full cursor-crosshair relative" onClick={handleCanvasClick} />
          {mode === 'EDIT' && selectedPart?.type === PartType.SCRIPT && (
            <div className="absolute inset-0 z-50 p-10 pointer-events-none">
              <div className="pointer-events-auto h-full w-full">
                <ScriptEditor 
                  part={selectedPart} 
                  onUpdate={(src) => setParts(prev => prev.map(p => p.id === selectedPart.id ? { ...p, source: src } : p))}
                  onClose={() => setSelectedPartId(null)}
                />
              </div>
            </div>
          )}
        </div>

        {mode === 'EDIT' && (
          <div className="w-64 classic-panel flex flex-col z-40 h-full overflow-hidden shrink-0">
            <div className="flex-1 min-h-0 flex flex-col border-b-2 border-gray-400">
              <Explorer 
                parts={parts} 
                selectedId={selectedPartId} 
                onSelect={setSelectedPartId} 
                onDelete={(id) => setParts(prev => prev.filter(p => p.id !== id))}
                onReparent={reparentPart}
              />
            </div>
            <div className="flex-1 min-h-0 flex flex-col">
              {selectedPartId && <Properties part={parts.find(p => p.id === selectedPartId) || null} onUpdate={(updates) => selectedPartId && setParts(prev => prev.map(p => p.id === selectedPartId ? { ...p, ...updates } : p))} />}
              {!selectedPartId && (
                <div className="flex flex-col flex-1 bg-[#d4d0c8]">
                  <div className="title-bar shrink-0 text-white font-bold">Properties</div>
                  <div className="bg-white flex-1 p-2 text-xs italic text-black font-bold">Select an object to view properties</div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {mode === 'PLAY' && (
        <>
          <PlayOverlay jumpHeight={jumpHeight} setJumpHeight={setJumpHeight} />
          {isMenuOpen && (
            <PlayMenu 
              onResume={() => setIsMenuOpen(false)}
              onReset={() => { resetPlayer(); setIsMenuOpen(false); }}
              onLeave={toggleMode}
            />
          )}
        </>
      )}

      {isHelpOpen && <ScriptHelp onClose={() => setIsHelpOpen(false)} />}

      {mode === 'EDIT' && (
        <div className="absolute bottom-4 left-16 z-50">
          <GeminiAssistant onGenerate={(generatedParts) => setParts(prev => [...prev, ...generatedParts])} />
        </div>
      )}
    </div>
  );
};

export default App;
