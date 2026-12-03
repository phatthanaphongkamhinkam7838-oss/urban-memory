import { LiquidMetalButton } from "./components/MetalButton";
import { MetalTitle } from "./components/MetalTitle";
import VelvetHaze from "./components/VelvetHaze";
import MosaicPromptBackground from "./components/MosaicPromptBackground";
import { SquareArrowOutUpRight } from "@/components/animate-ui/icons/hugeicons/square-arrow-out-up-right";
import { Magnetic } from "@animate-ui/react/primitives/effects/magnetic";
import { SwappingText } from "@animate-ui/react/primitives/texts/swapping";
import { CylinderGallery } from "./components/CylinderGallery";
import CurvedLensCarousel from "./components/CurvedLensCarousel";
import FlashlightTextReveal from "./components/FlashlightTextReveal";
import { TextGenerateEffect } from "./components/TextGenerateEffect";
import { Marquee3D } from "@/components/ui/marquee-3d";
import FuzzyCritterFooter from "./components/FuzzyCritterFooter";
import {
  siJavascript,
  siLua,
  siLuau,
  siNextdotjs,
  siPython,
  siSwift,
  siTypescript,
} from "simple-icons";

function languageLogo(icon: { path: string }, label: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512" role="img" aria-label="${label} logo"><rect width="512" height="512" rx="32" fill="#101012"/><g transform="translate(136 136) scale(10)"><path fill="#FFFFFF" d="${icon.path}"/></g></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

const robloxGameImages = [
  {
    src: "https://tr.rbxcdn.com/180DAY-d4ed2f3db5d82bab32013b42dd60cea8/768/432/Image/Png/noFilter",
    alt: "Adopt Me! Roblox game thumbnail",
  },
  {
    src: "https://tr.rbxcdn.com/180DAY-77b3430ced16006f6da18d6a77b95ea0/768/432/Image/Png/noFilter",
    alt: "Blox Fruits Roblox game thumbnail",
  },
  {
    src: "https://tr.rbxcdn.com/180DAY-f3c3525eae80b95f482790caca8ca2f9/768/432/Image/Png/noFilter",
    alt: "Brookhaven RP Roblox game thumbnail",
  },
  {
    src: "https://tr.rbxcdn.com/180DAY-65e37d76f40e5021ffdab69d67ec4fef/768/432/Image/Png/noFilter",
    alt: "Dress To Impress Roblox game thumbnail",
  },
  {
    src: "https://tr.rbxcdn.com/180DAY-186454dc94122159e8c46cc53abf490c/768/432/Image/Png/noFilter",
    alt: "Grow a Garden Roblox game thumbnail",
  },
  {
    src: "https://tr.rbxcdn.com/180DAY-fe7335c3ad752e84323cd81ae38de69a/768/432/Image/Png/noFilter",
    alt: "Murder Mystery 2 Roblox game thumbnail",
  },
  {
    src: "https://tr.rbxcdn.com/180DAY-30df204e4a0188e05ea2dcd225dab32d/768/432/Image/Png/noFilter",
    alt: "Tower of Hell Roblox game thumbnail",
  },
  {
    src: "https://tr.rbxcdn.com/180DAY-1115a4adc260333af2378ca5706f4893/768/432/Image/Png/noFilter",
    alt: "Jailbreak Roblox game thumbnail",
  },
  {
    src: "https://tr.rbxcdn.com/180DAY-e822a794752ce011565eca23a280f4dc/768/432/Image/Png/noFilter",
    alt: "DOORS Roblox game thumbnail",
  },
  {
    src: "https://tr.rbxcdn.com/180DAY-409cfd2e6dcb5afa3fe41b545752733a/768/432/Image/Png/noFilter",
    alt: "Arsenal Roblox game thumbnail",
  },
  {
    src: "https://tr.rbxcdn.com/180DAY-e728421c482bed60026df3dfccf17fba/768/432/Image/Png/noFilter",
    alt: "Piggy Roblox game thumbnail",
  },
  {
    src: "https://tr.rbxcdn.com/180DAY-ac7d5c02c117c9c05490b2fdf9cc1cde/768/432/Image/Png/noFilter",
    alt: "BedWars Roblox game thumbnail",
  },
  {
    src: "https://tr.rbxcdn.com/180DAY-3adf981bd94fa96ef5e08d3b1712f18b/768/432/Image/Png/noFilter",
    alt: "Evade Roblox game thumbnail",
  },
  {
    src: "https://tr.rbxcdn.com/180DAY-c947df5b221c30672c3591247a8c6495/768/432/Image/Png/noFilter",
    alt: "The Strongest Battlegrounds Roblox game thumbnail",
  },
];

const banner3dImages = [
  "/banner3ds/Released%20%282%29.png",
  "/banner3ds/Released%20%284%29.png",
  "/banner3ds/USE%20XOVA%20FOR%20ME%F0%9F%A5%BA.png",
  "/banner3ds/KEY%20SYSTEM%20REMOVE%20%281%29.png",
  "/banner3ds/Queue%20Farm.png",
  "/banner3ds/%5B%20MAJOR%20UPDATE%20%5D%20Xova.png",
];

export default function LandingPage() {
  return (
    <main className="landing-page">
      <section className="landing-hero" aria-labelledby="landing-title">
        <MosaicPromptBackground accent={[0.1, 0.2, 0.3]} />
        <div className="landing-hero__content">
          <MetalTitle id="landing-title" label="VITA8IT" />
          <h2 className="landing-hero__subtitle">
            <SwappingText
              text={[
                "Full Stack Developer",
                "The Cyber Security",
                "Graphic Designer",
                "The Cheat Engine",
                "Reverse Engineering",
              ]}
              duration={2800}
            />
          </h2>
          <div className="landing-hero__buttons">
            <Magnetic strength={0.35} range={140}>
              <LiquidMetalButton label="Explore" href="#velvet-haze" />
            </Magnetic>
            <LiquidMetalButton
              label="Projects"
              variant="dark"
              href="#projects-marquee"
              trailingIcon={
                <SquareArrowOutUpRight
                  size={18}
                  animateOnHover
                  aria-hidden="true"
                />
              }
            />
          </div>
        </div>
      </section>
      <section className="experience-section" aria-label="Experience">
        <div className="experience-section__viewport">
          <CylinderGallery images={robloxGameImages} />
        </div>
      </section>
      <section className="curved-lens-section" aria-label="Section 3">
        <CurvedLensCarousel
          scrollDriven
          scrollTurns={1.5}
          bend={0.55}
          background="#060606"
          ink="#f3ede4"
          height="100svh"
          slides={[
            {
              title: "Lua",
              caption: "Lightweight scripting for games and embedded systems.",
              image: languageLogo(siLua, "Lua"),
              alt: "Lua logo",
            },
            {
              title: "Luau",
              caption: "Fast, safe scripting for the Roblox ecosystem.",
              image: languageLogo(siLuau, "Luau"),
              alt: "Luau logo",
            },
            {
              title: "Python",
              caption: "Versatile programming for automation and AI.",
              image: languageLogo(siPython, "Python"),
              alt: "Python logo",
            },
            {
              title: "Next.js",
              caption: "Full-stack React applications for the modern web.",
              image: languageLogo(siNextdotjs, "Next.js"),
              alt: "Next.js logo",
            },
            {
              title: "JavaScript",
              caption: "The language powering interactive experiences.",
              image: languageLogo(siJavascript, "JavaScript"),
              alt: "JavaScript logo",
            },
            {
              title: "TypeScript",
              caption: "Typed JavaScript for scalable applications.",
              image: languageLogo(siTypescript, "TypeScript"),
              alt: "TypeScript logo",
            },
            {
              title: "Swift",
              caption: "Modern development for Apple platforms.",
              image: languageLogo(siSwift, "Swift"),
              alt: "Swift logo",
            },
          ]}
        />
      </section>
      <section id="projects-marquee" className="banner-marquee-section" aria-label="Section 6">
        <Marquee3D images={banner3dImages} className="banner-marquee" />
      </section>
      <section className="flashlight-section" aria-label="Section 4">
        <FlashlightTextReveal
          text={"VITA8IT\nIS HERE."}
          textColor="#ececec"
          ghost={0.03}
          radius={0.35}
          wander
        />
      </section>
      <section id="velvet-haze" className="text-generate-section" aria-label="Section 5">
        <VelvetHaze
          height="100svh"
          preset="velvet"
          interactive
          maxDpr={2}
          params={{
            exposure: 0.55,
            bloom: 0.55,
            ember: 0.45,
            shadow: 0.85,
            vignette: 0.38,
            grain: 0.055,
          }}
        >
          <TextGenerateEffect
            words="Hello, I'm vita8it. My interest in hacking began at a young age after seeing friends cheat in games. I taught myself how to modify in-game currency at just nine years old, sparking my passion for programming and technology."
            duration={2}
            staggerDelay={0.35}
            className="text-generate-section__text"
          />
        </VelvetHaze>
      </section>
      <FuzzyCritterFooter
        wordmark="vita8it"
        name="vita8it"
        tagline="Hacking, engineering, and building digital worlds."
        critters={[
          { shape: "cube", colors: ["#2e7ed6", "#b3e0ff"], eyes: "pills", size: 1.22 },
          { shape: "cloud", colors: ["#f0bc14", "#ffdc64"], eyes: "dashes", size: 1.08 },
        ]}
        columns={[
          { title: "Explore", links: [{ label: "Awards", href: "#" }, { label: "Projects", href: "#" }] },
          { title: "Connect", links: [{ label: "Discord", href: "https://discord.com/users/981035390964215879" }, { label: "Instagram", href: "https://instagram.com/vita8it" }, { label: "GitHub", href: "https://github.com/vita8it" }] },
        ]}
        legal={[{ label: "Privacy", href: "#" }, { label: "Terms", href: "#" }]}
        copyright="© 2026 vita8it"
        curve
        idleHops
        sound
      />
    </main>
  );
}
