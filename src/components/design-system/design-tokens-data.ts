export interface ColorToken {
  name: string;
  hex: string;
  cssVar: string;
}

export const COLOR_TOKENS: ColorToken[] = [
  { name: "Charcoal Ember", hex: "#1c1410", cssVar: "--charcoal-ember" },
  { name: "Tandoor Clay", hex: "#a8421f", cssVar: "--tandoor-clay" },
  { name: "Turmeric Gold", hex: "#d9a441", cssVar: "--turmeric-gold" },
  { name: "Ghee Cream", hex: "#f3e9da", cssVar: "--ghee-cream" },
  { name: "Betel Green", hex: "#4a6741", cssVar: "--betel-green" },
  { name: "Smoke Grey", hex: "#8a7f73", cssVar: "--smoke-grey" },
];

export interface SemanticColorToken {
  name: string;
  cssVar: string;
  swatchClass: string;
}

export const SEMANTIC_COLOR_TOKENS: SemanticColorToken[] = [
  { name: "Background", cssVar: "--background", swatchClass: "bg-background" },
  { name: "Primary", cssVar: "--primary", swatchClass: "bg-primary" },
  { name: "Secondary", cssVar: "--secondary", swatchClass: "bg-secondary" },
  { name: "Accent", cssVar: "--accent", swatchClass: "bg-accent" },
  { name: "Highlight", cssVar: "--highlight", swatchClass: "bg-highlight" },
  { name: "Success", cssVar: "--success", swatchClass: "bg-success" },
  {
    name: "Destructive",
    cssVar: "--destructive",
    swatchClass: "bg-destructive",
  },
  { name: "Muted", cssVar: "--muted", swatchClass: "bg-muted" },
  { name: "Border", cssVar: "--border", swatchClass: "bg-border" },
];

export const SPACING_SCALE = [
  "1",
  "2",
  "3",
  "4",
  "5",
  "6",
  "8",
  "10",
  "12",
  "16",
  "20",
  "24",
];

export const RADIUS_SCALE = [
  {
    name: "sm",
    className: "rounded-sm",
    value: "calc(var(--radius) - 4px)",
  },
  {
    name: "md",
    className: "rounded-md",
    value: "calc(var(--radius) - 2px)",
  },
  { name: "lg", className: "rounded-lg", value: "var(--radius)" },
  {
    name: "xl",
    className: "rounded-xl",
    value: "calc(var(--radius) + 4px)",
  },
  { name: "full", className: "rounded-full", value: "9999px" },
];

export const SHADOW_SCALE = [
  { name: "sm", className: "shadow-sm" },
  { name: "md", className: "shadow-md" },
  { name: "lg", className: "shadow-lg" },
  { name: "xl", className: "shadow-xl" },
];

export interface MotionToken {
  name: string;
  duration: string;
  easing: string;
  usage: string;
}

export const MOTION_TOKENS: MotionToken[] = [
  {
    name: "MotionReveal (default)",
    duration: "0.5s",
    easing: "easeOut",
    usage: "Scroll-triggered content reveal",
  },
  {
    name: "GlassReflection sweep",
    duration: "0.8s",
    easing: "easeInOut",
    usage: "Hover sheen sweep on glass surfaces",
  },
  {
    name: "useFloatingAnimation (default)",
    duration: "2s",
    easing: "sine.inOut",
    usage: "Idle float loop for 3D food models",
  },
  {
    name: "CameraController (default)",
    duration: "2.5s",
    easing: "power2.out",
    usage: "Camera pan/tween when focusing a dish",
  },
];
