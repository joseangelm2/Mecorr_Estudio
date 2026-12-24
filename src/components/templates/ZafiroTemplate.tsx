"use client";

import "@/app/zafiro/zafiro.css";
import { useState, useRef, useEffect } from "react";
import type { Project } from "@/types/invitation";
import { ZAFIRO_THEMES, DEFAULT_ZAFIRO_THEME, ZAFIRO_ICON_BASE, ZAFIRO_BG_BASE } from "@/lib/zafiro-themes";
import { shadeHex, hexToFilterFrom, hexToRgbTriplet } from "@/lib/color";
import {
  ZafiroScrollInit,
  ZafiroEnvelope,
  ZafiroHero,
  ZafiroParents,
  ZafiroDate,
  ZafiroLocations,
  ZafiroPhotoGrid,
  ZafiroItinerary,
  ZafiroGifts,
  ZafiroRSVP,
} from "@/components/zafiro";
import FloatingMusicToggle from "@/components/FloatingMusicToggle";
import FloatingSectionNav from "@/components/FloatingSectionNav";
import MecorrFooter from '@/components/MecorrFooter'

const NAV_CANDIDATES = [
  { id: "portada", label: "Portada" },
  { id: "familia", label: "Familia" },
  { id: "fecha", label: "Cuenta Regresiva" },
  { id: "ubicaciones", label: "Ubicaciones" },
  { id: "regalos", label: "Regalos" },
  { id: "fotos", label: "Fotos" },
  { id: "itinerario", label: "Itinerario" },
  { id: "confirmar", label: "Confirmar Asistencia" },
];

const DEFAULT_PHOTOS = [
  "/images/zafiro/foto1.jpg",
  "/images/zafiro/foto2.jpg",
  "/images/zafiro/foto3.jpg",
  "/images/zafiro/foto4.jpg",
  "/images/zafiro/foto5.jpg",
  "/images/zafiro/foto6.jpg",
];

interface Props {
  project: Project;
}

export default function ZafiroTemplate({ project }: Props) {
  const [open, setOpen] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);

  const photos = project.photos.length ? project.photos : DEFAULT_PHOTOS;
  const finalPhoto =
    (project.extra_config?.final_photo_url as string) ||
    photos[photos.length - 1] ||
    project.hero_photo_url ||
    undefined;

  const customColor = (project.extra_config?.custom_color as string) || "";
  const customPrimaryLight = shadeHex(customColor, 45);
  const customEnvSeal1 = shadeHex(customColor, 14);
  const customBgColor = shadeHex(customColor, 62);
  const theme = project.color_theme === "custom" && customColor
    ? {
        id: "custom",
        label: "Personalizado",
        swatch: customColor,
        primary: customColor,
        primaryLight: customPrimaryLight,
        bgColor: customBgColor,
        iconFilterDark: hexToFilterFrom(shadeHex(customColor, -20), ZAFIRO_ICON_BASE),
        bgFilter: hexToFilterFrom(customBgColor, ZAFIRO_BG_BASE),
        envBg1: shadeHex(customColor, -35),
        envBg2: shadeHex(customColor, -40),
        envFlap: shadeHex(customColor, -22),
        envBody1: shadeHex(customColor, -27),
        envBody2: shadeHex(customColor, -16),
        envSeal1: customEnvSeal1,
        envSeal2: shadeHex(customColor, -10),
        envAccentRgb: hexToRgbTriplet(customPrimaryLight),
        envGlowRgb: hexToRgbTriplet(customEnvSeal1),
      }
    : ZAFIRO_THEMES.find(t => t.id === project.color_theme) ?? DEFAULT_ZAFIRO_THEME;

  // Color opcional de títulos de sección y botones (si no hay, usan el de la paleta).
  const titulosColor = (project.extra_config?.titulos_color as string) || "";
  const textoColor = (project.extra_config?.texto_color as string) || "";
  const showEsquinas = project.extra_config?.show_esquinas !== false;
  const esquinaSup = (project.extra_config?.decorativo1_url as string) || "/images/zafiro/452.png";
  const esquinaInf = (project.extra_config?.decorativo2_url as string) || "/images/zafiro/453.png";

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty("--color-principal", theme.primary);
    root.style.setProperty("--color-principal-light", theme.primaryLight);
    root.style.setProperty("--bg-color", theme.bgColor);
    root.style.setProperty("--zafiro-dark-filter", theme.iconFilterDark);
    root.style.setProperty("--zafiro-bg-filter", theme.bgFilter);
    if (textoColor) root.style.setProperty("--zafiro-texto", textoColor);
    if (titulosColor) {
      // Sobre claro: fondo en tono suave de la paleta; sobre, sello y textos en el color de títulos.
      root.style.setProperty("--zafiro-env-bg-1", "#ffffff");
      root.style.setProperty("--zafiro-env-bg-2", shadeHex(theme.primary, 85));
      root.style.setProperty("--zafiro-env-flap", shadeHex(titulosColor, -6));
      root.style.setProperty("--zafiro-env-body-1", shadeHex(titulosColor, -8));
      root.style.setProperty("--zafiro-env-body-2", shadeHex(titulosColor, -22));
      root.style.setProperty("--zafiro-env-seal-1", "#fffaf0");
      root.style.setProperty("--zafiro-env-seal-2", "#eadfcb");
      root.style.setProperty("--zafiro-env-accent-rgb", "212, 165, 116");
      root.style.setProperty("--zafiro-env-glow-rgb", hexToRgbTriplet(titulosColor));
      root.style.setProperty("--zafiro-env-text", titulosColor);
    } else {
      root.style.setProperty("--zafiro-env-bg-1", theme.envBg1);
      root.style.setProperty("--zafiro-env-bg-2", theme.envBg2);
      root.style.setProperty("--zafiro-env-flap", theme.envFlap);
      root.style.setProperty("--zafiro-env-body-1", theme.envBody1);
      root.style.setProperty("--zafiro-env-body-2", theme.envBody2);
      root.style.setProperty("--zafiro-env-seal-1", theme.envSeal1);
      root.style.setProperty("--zafiro-env-seal-2", theme.envSeal2);
      root.style.setProperty("--zafiro-env-accent-rgb", theme.envAccentRgb);
      root.style.setProperty("--zafiro-env-glow-rgb", theme.envGlowRgb);
    }
    if (titulosColor) {
      root.style.setProperty("--zafiro-titulos", titulosColor);
      // Corona sobre el nombre, re-teñida al color de títulos.
      root.style.setProperty("--zafiro-titulos-filter", hexToFilterFrom(titulosColor, ZAFIRO_ICON_BASE));
    }
    return () => {
      const vars = [
        "--zafiro-texto", "--zafiro-titulos", "--zafiro-titulos-filter", "--color-principal", "--color-principal-light", "--bg-color", "--zafiro-dark-filter", "--zafiro-bg-filter",
        "--zafiro-env-bg-1", "--zafiro-env-bg-2", "--zafiro-env-flap",
        "--zafiro-env-body-1", "--zafiro-env-body-2",
        "--zafiro-env-seal-1", "--zafiro-env-seal-2",
        "--zafiro-env-accent-rgb", "--zafiro-env-glow-rgb", "--zafiro-env-text",
      ];
      vars.forEach(v => root.style.removeProperty(v));
    };
  }, [theme, titulosColor, textoColor]);

  function handleOpen() {
    setOpen(true);
    audioRef.current?.play().catch(() => {});
  }

  return (
    <div className="t-zafiro" style={{ position: "relative" }}>
      <ZafiroScrollInit />
      <audio ref={audioRef} loop>
        <source src={project.music_url ?? "/images/love/musica.mp3"} type="audio/mpeg" />
      </audio>
      {project.show_floating_controls !== false && (
        <>
          <FloatingMusicToggle audioRef={audioRef} colorVar="var(--color-principal, #b08968)" />
          <FloatingSectionNav candidates={NAV_CANDIDATES} colorVar="var(--color-principal, #b08968)" />
        </>
      )}
      {!open && <ZafiroEnvelope onOpen={handleOpen} claro={Boolean(titulosColor)} />}
      {showEsquinas && (
        <>
          <div className="top">
            <img className="top-img" src={esquinaSup} alt="" />
          </div>
          <div className="bottom">
            <img className="bottom-img" src={esquinaInf} alt="" />
          </div>
        </>
      )}
      <div className="contenido">
        <div id="portada"><ZafiroHero project={project} /></div>
        {photos[0] && (
          <div className="foto-con-degradado">
            <img className="foto-full show-p-y" src={photos[0]} alt="" />
          </div>
        )}
        <div id="familia"><ZafiroParents project={project} /></div>
        {photos[1] && (
          <div className="foto-con-degradado">
            <img className="foto-full show-p-y" src={photos[1]} alt="" />
          </div>
        )}
        <div id="fecha"><ZafiroDate project={project} /></div>
        <div id="ubicaciones"><ZafiroLocations project={project} /></div>
        {photos[2] && (
          <div className="foto-con-degradado">
            <img className="foto-full show-p-y" src={photos[2]} alt="" />
          </div>
        )}
        <div id="regalos"><ZafiroGifts project={project} /></div>
        {photos[3] && (
          <div className="foto-con-degradado">
            <img className="foto-full show-p-y" src={photos[3]} alt="" />
          </div>
        )}
        <div id="fotos"><ZafiroPhotoGrid photos={photos.slice(4)} /></div>
        <div id="itinerario"><ZafiroItinerary project={project} /></div>
        <ZafiroRSVP project={project} />
        {finalPhoto && (
          <div className="foto-final show-p-y" style={{ backgroundImage: `url(${finalPhoto})` }}>
            <div className="foto-final-texto">
              <h2>{project.quinceanera_name}</h2>
            </div>
          </div>
        )}
        <div className="despedida">¡Te Esperamos!</div>
        <MecorrFooter bg="var(--color-principal, #b08968)" />
      </div>
    </div>
  );
}
