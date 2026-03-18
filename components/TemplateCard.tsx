"use client";

import { cn } from "@/lib/utils";
import { Check } from "lucide-react";

export interface Template {
  id: string;
  name: string;
  description: string;
  tags: string[];
  preview: {
    bgColor: string;
    textColor: string;
    accent: string;
  };
}

export const TEMPLATES: Template[] = [
  {
    id: "MinimalQuote",
    name: "Minimal Quote",
    description: "Clean reveal with bold uppercase lettering",
    tags: ["Minimal", "Quote", "Elegant"],
    preview: { bgColor: "#0a0a0a", textColor: "#ffffff", accent: "#f5f5f5" },
  },
  {
    id: "KineticText",
    name: "Kinetic Text",
    description: "Word-by-word explosive kinetic animation",
    tags: ["Kinetic", "Dynamic", "Bold"],
    preview: { bgColor: "#0f0f23", textColor: "#eeff41", accent: "#eeff41" },
  },
  {
    id: "CinematicMotivation",
    name: "Cinematic",
    description: "Cinematic bars with dramatic glow effects",
    tags: ["Cinematic", "Epic", "Dramatic"],
    preview: { bgColor: "#1a0a00", textColor: "#ff6b35", accent: "#ff6b35" },
  },
];

interface TemplateCardProps {
  template: Template;
  isSelected: boolean;
  onSelect: (id: string) => void;
}

const TemplatePreview: React.FC<{ template: Template; isSelected: boolean }> = ({
  template,
  isSelected,
}) => {
  const { bgColor, textColor, accent } = template.preview;

  return (
    <div
      className="relative w-full rounded-md overflow-hidden"
      style={{
        backgroundColor: bgColor,
        aspectRatio: "9/16",
        maxHeight: "180px",
      }}
    >
      {/* Template-specific preview visuals */}
      {template.id === "MinimalQuote" && (
        <div className="absolute inset-0 flex flex-col items-center justify-center p-3">
          <div
            className="w-8 h-px mb-3"
            style={{ backgroundColor: textColor, opacity: 0.3 }}
          />
          <div
            className="text-center font-black uppercase tracking-tighter leading-tight"
            style={{ color: textColor, fontSize: "11px" }}
          >
            MINIMAL
            <br />
            QUOTE
          </div>
          <div
            className="w-8 h-px mt-3"
            style={{ backgroundColor: textColor, opacity: 0.3 }}
          />
        </div>
      )}

      {template.id === "KineticText" && (
        <div
          className="absolute inset-0 flex flex-col items-center justify-center p-3"
          style={{
            backgroundImage: `linear-gradient(${textColor}08 1px, transparent 1px), linear-gradient(90deg, ${textColor}08 1px, transparent 1px)`,
            backgroundSize: "12px 12px",
          }}
        >
          {["KINETIC", "TEXT", "FX"].map((word, i) => (
            <div
              key={i}
              className="font-black uppercase leading-none"
              style={{
                color: i === 1 ? bgColor : textColor,
                backgroundColor: i === 1 ? textColor : "transparent",
                fontSize: "13px",
                letterSpacing: "-0.5px",
                padding: "0 3px",
                marginBottom: "2px",
              }}
            >
              {word}
            </div>
          ))}
          <div
            className="absolute bottom-0 left-0 h-0.5 w-1/2"
            style={{ backgroundColor: textColor, opacity: 0.5 }}
          />
        </div>
      )}

      {template.id === "CinematicMotivation" && (
        <div className="absolute inset-0 flex flex-col items-center justify-center p-3">
          <div
            className="absolute top-0 left-0 right-0 h-4"
            style={{ backgroundColor: "#000" }}
          />
          <div
            className="absolute bottom-0 left-0 right-0 h-4"
            style={{ backgroundColor: "#000" }}
          />
          <div
            className="text-center font-black uppercase leading-tight"
            style={{
              color: textColor,
              fontSize: "12px",
              letterSpacing: "-0.5px",
              textShadow: `0 0 12px ${textColor}80`,
            }}
          >
            CINEMATIC
            <br />
            DRAMA
          </div>
          <div
            className="mt-2 flex items-center gap-1"
            style={{ opacity: 0.4 }}
          >
            <div className="w-3 h-px" style={{ backgroundColor: textColor }} />
            <div className="text-xs" style={{ color: textColor, fontSize: "6px", letterSpacing: "2px" }}>STUDIO</div>
            <div className="w-3 h-px" style={{ backgroundColor: textColor }} />
          </div>
        </div>
      )}

      {/* Overlay gradient */}
      {isSelected && (
        <div
          className="absolute inset-0 rounded-md"
          style={{
            background: `linear-gradient(135deg, ${accent}20, transparent)`,
          }}
        />
      )}
    </div>
  );
};

export const TemplateCard: React.FC<TemplateCardProps> = ({
  template,
  isSelected,
  onSelect,
}) => {
  return (
    <button
      onClick={() => onSelect(template.id)}
      className={cn(
        "template-card relative w-full text-left rounded-xl border p-3 transition-all duration-200",
        isSelected
          ? "border-primary/60 bg-primary/5 shadow-lg shadow-primary/10"
          : "border-border bg-card hover:border-border/80 hover:bg-card/80"
      )}
    >
      {/* Selected indicator */}
      {isSelected && (
        <div className="absolute top-2 right-2 z-10 w-5 h-5 rounded-full bg-primary flex items-center justify-center">
          <Check className="w-3 h-3 text-primary-foreground" />
        </div>
      )}

      <TemplatePreview template={template} isSelected={isSelected} />

      <div className="mt-3 space-y-1">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-foreground">{template.name}</h3>
        </div>
        <p className="text-xs text-muted-foreground leading-tight">{template.description}</p>
        <div className="flex flex-wrap gap-1 pt-1">
          {template.tags.map((tag) => (
            <span
              key={tag}
              className="text-[10px] px-1.5 py-0.5 rounded bg-secondary text-muted-foreground font-mono-custom"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>
    </button>
  );
};
