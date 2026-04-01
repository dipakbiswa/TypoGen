"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import { Film, ArrowRight, Sparkles, Zap, Star, Search } from "lucide-react";
import {
  TEMPLATE_REGISTRY,
  type TemplateDefinition,
} from "@/lib/template-registry";
import { cn } from "@/lib/utils";

const CATEGORY_TAGS = ["All", "Kinetic", "Minimal", "Cinematic", "Social", "Chart", "Paper", "Typewriter"];

function TemplateCard({
  template,
  isHovered,
  onHover,
  onSelect,
  dimmed,
}: {
  template: TemplateDefinition;
  isHovered: boolean;
  onHover: (id: string | null) => void;
  onSelect: (id: string) => void;
  dimmed: boolean;
}) {
  const { bgColor, textColor, accent } = template.defaultColors;
  const aspectRatio = template.defaults.width / template.defaults.height;
  // Cap at a reasonable height for cards — portrait gets taller, landscape shorter
  const cardAspect = aspectRatio < 1 ? Math.max(aspectRatio, 0.55) : aspectRatio;

  return (
    <button
      onClick={() => onSelect(template.id)}
      onMouseEnter={() => onHover(template.id)}
      onMouseLeave={() => onHover(null)}
      className={cn(
        "group relative w-full text-left rounded-2xl border overflow-hidden transition-all duration-300",
        dimmed ? "opacity-40 scale-[0.98]" : "opacity-100",
        isHovered
          ? "border-primary/50 shadow-2xl shadow-primary/10 scale-[1.02]"
          : "border-border hover:border-border/80",
      )}
    >
      {/* Preview — uses actual template aspect ratio */}
      <div
        className="relative w-full overflow-hidden"
        style={{ backgroundColor: bgColor, aspectRatio: cardAspect }}
      >
        {template.previewRenderer({ bgColor, textColor, accent })}

        {/* Hover CTA */}
        <div
          className={cn(
            "absolute inset-0 flex items-center justify-center transition-all duration-300",
            isHovered ? "opacity-100" : "opacity-0",
          )}
          style={{
            backgroundColor: `${bgColor}cc`,
            backdropFilter: "blur(2px)",
          }}
        >
          <div
            className="flex items-center gap-2 px-5 py-2.5 rounded-full font-bold text-sm"
            style={{ backgroundColor: accent, color: bgColor }}
          >
            Use Template
            <ArrowRight className="w-4 h-4" />
          </div>
        </div>

        {/* Controls badge */}
        {template.customControls && template.customControls.length > 0 && (
          <div
            className="absolute top-2 right-2 flex items-center gap-1 px-2 py-1 rounded-full text-[9px] font-bold uppercase tracking-wider"
            style={{
              backgroundColor: `${accent}22`,
              color: accent,
              border: `1px solid ${accent}44`,
            }}
          >
            <Sparkles className="w-2.5 h-2.5" />
            {template.customControls.length}
          </div>
        )}
      </div>

      {/* Info */}
      <div className="p-4 bg-card space-y-2">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-bold text-sm text-foreground leading-tight">
            {template.name}
          </h3>
          <span className="text-[9px] px-1.5 py-0.5 rounded bg-secondary text-muted-foreground font-mono-custom shrink-0">
            {template.defaults.width}×{template.defaults.height}
          </span>
        </div>
        <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2">
          {template.description}
        </p>
        <div className="flex flex-wrap gap-1 pt-1">
          {template.tags.map((tag) => (
            <span
              key={tag}
              className="text-[10px] px-2 py-0.5 rounded-full bg-secondary text-muted-foreground font-mono-custom"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>
    </button>
  );
}

export default function TemplateSelectPage() {
  const router = useRouter();
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  const handleSelect = (id: string) => {
    setSelectedId(id);
    setTimeout(() => router.push(`/editor/${id}`), 180);
  };

  const filtered = useMemo(() => {
    let list = TEMPLATE_REGISTRY;
    if (activeCategory !== "All") {
      list = list.filter((t) =>
        t.tags.some((tag) =>
          tag.toLowerCase().includes(activeCategory.toLowerCase())
        )
      );
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (t) =>
          t.name.toLowerCase().includes(q) ||
          t.description.toLowerCase().includes(q) ||
          t.tags.some((tag) => tag.toLowerCase().includes(q))
      );
    }
    return list;
  }, [activeCategory, searchQuery]);

  return (
    <div className="min-h-screen bg-background grain">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-border/60 bg-background/80 backdrop-blur-xl">
        <div className="max-w-screen-xl mx-auto px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <Film className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="font-black text-sm tracking-tight">TypoGen</span>
            <span className="text-[9px] px-1.5 py-0.5 rounded bg-primary/10 text-primary border border-primary/20 font-mono-custom uppercase tracking-wider">
              Studio
            </span>
          </div>
          <span className="text-xs text-muted-foreground font-mono-custom">
            {TEMPLATE_REGISTRY.length} templates
          </span>
        </div>
      </header>

      {/* Hero */}
      <div className="max-w-screen-xl mx-auto px-6 pt-14 pb-8 text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-primary/20 bg-primary/5 text-primary text-xs font-mono-custom mb-6">
          <Zap className="w-3 h-3" />
          Select a template to begin
        </div>
        <h1 className="text-4xl md:text-6xl font-black tracking-tight leading-none mb-4">
          Choose your
          <br />
          <span className="text-primary">visual style</span>
        </h1>
        <p className="text-sm md:text-base text-muted-foreground max-w-lg mx-auto leading-relaxed">
          Each template has unique animations and customization controls. Pick
          one to open the editor and export your video.
        </p>
      </div>

      {/* Filters */}
      <div className="max-w-screen-xl mx-auto px-6 pb-6 space-y-4">
        {/* Search */}
        <div className="relative max-w-sm mx-auto">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
          <input
            type="text"
            placeholder="Search templates…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-sm rounded-xl border border-border bg-secondary/30 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/40 transition-all"
          />
        </div>

        {/* Category tabs */}
        <div className="flex flex-wrap items-center justify-center gap-2">
          {CATEGORY_TAGS.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={cn(
                "px-3 py-1.5 rounded-full text-xs font-semibold transition-all border",
                activeCategory === cat
                  ? "bg-primary text-primary-foreground border-primary"
                  : "border-border text-muted-foreground hover:border-primary/40 hover:text-foreground"
              )}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      <div className="max-w-screen-xl mx-auto px-6 pb-20">
        {filtered.length === 0 ? (
          <div className="text-center py-20 space-y-3">
            <p className="text-muted-foreground text-sm">No templates match your search.</p>
            <button
              onClick={() => { setSearchQuery(""); setActiveCategory("All"); }}
              className="text-xs text-primary hover:underline"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {filtered.map((template) => (
              <TemplateCard
                key={template.id}
                template={template}
                isHovered={hoveredId === template.id}
                onHover={setHoveredId}
                onSelect={handleSelect}
                dimmed={!!selectedId && selectedId !== template.id}
              />
            ))}
          </div>
        )}

        {/* Add template hint */}
        <div className="mt-16 rounded-2xl border border-dashed border-border/60 p-8 text-center space-y-3">
          <div className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center mx-auto">
            <Star className="w-5 h-5 text-muted-foreground" />
          </div>
          <h3 className="font-bold text-sm">Add your own template</h3>
          <p className="text-xs text-muted-foreground max-w-sm mx-auto leading-relaxed">
            Create a component in{" "}
            <code className="font-mono-custom bg-secondary px-1 py-0.5 rounded text-foreground">
              /remotion/templates/
            </code>{" "}
            then register it in{" "}
            <code className="font-mono-custom bg-secondary px-1 py-0.5 rounded text-foreground">
              /lib/template-registry.tsx
            </code>
          </p>
        </div>
      </div>
    </div>
  );
}
