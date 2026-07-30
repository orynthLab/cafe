export interface DesignSystemSection {
  id: string;
  label: string;
}

export const DESIGN_SYSTEM_SECTIONS: DesignSystemSection[] = [
  { id: "design-tokens", label: "Design Tokens" },
  { id: "buttons", label: "Buttons" },
  { id: "forms", label: "Forms" },
  { id: "cards", label: "Cards" },
  { id: "feedback", label: "Feedback" },
  { id: "navigation", label: "Navigation" },
  { id: "dialogs", label: "Dialogs" },
  { id: "loading", label: "Loading" },
  { id: "animation", label: "Animation Showcase" },
  { id: "3d-showcase", label: "3D Showcase" },
  { id: "developer-panel", label: "Developer Panel" },
];
