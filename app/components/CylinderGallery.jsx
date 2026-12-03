"use client";

import * as THREE from "three";
import { useEffect, useRef, useState } from "react";
import { Spotlight } from "@/components/ui/spotlight-new";
import { MosaicShaderBackground } from "./MosaicShaderBackground";

const RADIUS = 5.2;
const TILES_AROUND = 14;
const RINGS = 8;
const RING_SPACING = 3.2;
const TILE_FILL = 0.88;
const LAST_ROW_Z = -4 - (RINGS - 1) * RING_SPACING;
const START_CAMERA_Z = -4 - RING_SPACING / 2;
const END_CAMERA_Z = LAST_ROW_Z + 0.35;

/**
 * @typedef {{ src: string, alt?: string }} GalleryImage
 * @param {{ images?: GalleryImage[] }} props
 */
export function CylinderGallery({ images = [] }) {
  const hostRef = useRef(null);
  const mosaicVisibleRef = useRef(false);
  const [mosaicVisible, setMosaicVisible] = useState(false);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const section = host.closest(".experience-section");
    const viewport = host.parentElement;
    if (!section || !viewport) {
      console.error("[gallery] Scroll container is missing.");
      return;
    }

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    } catch (error) {
      console.error("[gallery] WebGL renderer initialization failed:", error);
      return;
    }

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    );
    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#000000");
    const camera = new THREE.PerspectiveCamera(62, 1, 0.1, 100);
    camera.position.set(0, 0, START_CAMERA_Z);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setClearColor("#000000");
    renderer.domElement.className = "experience-gallery__canvas";
    renderer.domElement.setAttribute("aria-hidden", "true");
    host.appendChild(renderer.domElement);

    const tunnel = new THREE.Group();
    scene.add(tunnel);
    const tileAngle = (Math.PI * 2) / TILES_AROUND;
    const tileWidth = RADIUS * tileAngle * TILE_FILL;
    const tileHeight = RING_SPACING * TILE_FILL;
    const tileGeometry = new THREE.PlaneGeometry(tileWidth, tileHeight);
    const frameGeometry = new THREE.PlaneGeometry(
      tileWidth + 0.09,
      tileHeight + 0.09,
    );
    const frameMaterial = new THREE.MeshBasicMaterial({
      color: "#292929",
      side: THREE.DoubleSide,
    });
    const placeholderMaterials = [
      "#111111",
      "#171717",
      "#1c1c1c",
      "#141414",
    ].map(
      (color) =>
        new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide }),
    );
    const loader = new THREE.TextureLoader();
    loader.setCrossOrigin("anonymous");
    const textures = images.map(({ src }) => {
      const texture = loader.load(
        src,
        undefined,
        undefined,
        () => {
          console.error(`[gallery] Failed to load image: ${src}`);
          const fallback = document.createElement("canvas");
          fallback.width = 2;
          fallback.height = 2;
          const context = fallback.getContext("2d");
          if (context) {
            context.fillStyle = "#171717";
            context.fillRect(0, 0, 2, 2);
          }
          texture.image = fallback;
          texture.needsUpdate = true;
        },
      );
      texture.colorSpace = THREE.SRGBColorSpace;
      return texture;
    });
    const imageMaterials = textures.map(
      (map) => new THREE.MeshBasicMaterial({ map, side: THREE.DoubleSide }),
    );

    for (let ring = 0; ring < RINGS; ring += 1) {
      for (let index = 0; index < TILES_AROUND; index += 1) {
        const angle =
          index * tileAngle + (ring % 2 === 1 ? tileAngle / 2 : 0);
        const group = new THREE.Group();
        group.position.set(
          RADIUS * Math.cos(angle),
          RADIUS * Math.sin(angle),
          -4 - ring * RING_SPACING,
        );
        const tangent = new THREE.Vector3(-Math.sin(angle), Math.cos(angle), 0);
        const axial = new THREE.Vector3(0, 0, 1);
        const normal = new THREE.Vector3(Math.cos(angle), Math.sin(angle), 0);
        const orientation = new THREE.Matrix4().makeBasis(
          tangent,
          axial,
          normal,
        );
        group.quaternion.setFromRotationMatrix(orientation);

        const frame = new THREE.Mesh(frameGeometry, frameMaterial);
        group.add(frame);

        const materialIndex =
          images.length > 0
            ? (index + ring * 5) % images.length
            : (index + ring) % placeholderMaterials.length;
        const material =
          images.length > 0
            ? imageMaterials[materialIndex]
            : placeholderMaterials[materialIndex];
        const tile = new THREE.Mesh(tileGeometry, material);
        tile.position.z = -0.015;
        group.add(tile);
        tunnel.add(group);
      }
    }

    const end = new THREE.Mesh(
      new THREE.CircleGeometry(RADIUS, 48),
      new THREE.MeshBasicMaterial({ color: "#080808", side: THREE.DoubleSide }),
    );
    end.position.z = -4 - RINGS * RING_SPACING;
    tunnel.add(end);

    const resize = () => {
      const { width, height } = host.getBoundingClientRect();
      if (width <= 0 || height <= 0) return;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };

    let frameId = 0;
    let visible = false;
    const render = () => {
      frameId = 0;
      if (!visible || document.hidden) return;
      const scrollDistance = Math.max(
        section.offsetHeight - viewport.offsetHeight,
        1,
      );
      const progress = THREE.MathUtils.clamp(
        -section.getBoundingClientRect().top / scrollDistance,
        0,
        1,
      );
      const showMosaic = progress >= 0.985;
      if (mosaicVisibleRef.current !== showMosaic) {
        mosaicVisibleRef.current = showMosaic;
        setMosaicVisible(showMosaic);
      }
      camera.position.z = THREE.MathUtils.lerp(
        START_CAMERA_Z,
        END_CAMERA_Z,
        progress,
      );
      tunnel.rotation.z = reducedMotion.matches ? 0 : progress * 0.16;
      renderer.render(scene, camera);
    };
    const scheduleRender = () => {
      if (visible && !document.hidden && !frameId) {
        frameId = requestAnimationFrame(render);
      }
    };
    const resizeObserver = new ResizeObserver(() => {
      resize();
      scheduleRender();
    });
    resizeObserver.observe(host);
    resize();

    const intersectionObserver = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible) {
          scheduleRender();
        } else if (!visible && frameId) {
          cancelAnimationFrame(frameId);
          frameId = 0;
        }
      },
      { threshold: 0.2 },
    );
    intersectionObserver.observe(host);
    const onVisibilityChange = () => {
      if (document.hidden && frameId) {
        cancelAnimationFrame(frameId);
        frameId = 0;
      } else {
        scheduleRender();
      }
    };
    const onScroll = () => scheduleRender();
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      intersectionObserver.disconnect();
      resizeObserver.disconnect();
      tunnel.clear();
      tileGeometry.dispose();
      frameGeometry.dispose();
      frameMaterial.dispose();
      placeholderMaterials.forEach((material) => material.dispose());
      imageMaterials.forEach((material) => material.dispose());
      textures.forEach((texture) => texture.dispose());
      end.geometry.dispose();
      end.material.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [images]);

  return (
    <>
      <div ref={hostRef} className="experience-gallery" aria-hidden="true" />
      <MosaicShaderBackground active={mosaicVisible} />
      <div className="experience-section__spotlight" aria-hidden="true">
        <Spotlight
          gradientFirst="radial-gradient(68.54% 68.72% at 55.02% 31.46%, hsla(0, 0%, 100%, .12) 0, hsla(0, 0%, 100%, .035) 50%, hsla(0, 0%, 100%, 0) 80%)"
          gradientSecond="radial-gradient(50% 50% at 50% 50%, hsla(0, 0%, 100%, .09) 0, hsla(0, 0%, 100%, .025) 80%, transparent 100%)"
          gradientThird="radial-gradient(50% 50% at 50% 50%, hsla(0, 0%, 100%, .06) 0, hsla(0, 0%, 100%, .02) 80%, transparent 100%)"
          translateY={-250}
          width={460}
          height={1100}
          smallWidth={200}
          duration={10}
          xOffset={65}
        />
      </div>
      <div className="experience-section__content">
        <p className="experience-section__years">3 Years</p>
        <h2 className="experience-section__title">Projects</h2>
        <p className="experience-section__description">
          Trust at my skills.
        </p>
      </div>
    </>
  );
}
