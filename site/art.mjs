// Only the palette is editable. The SVG is a bundled symbols/blue/light asset.
export function artwork(svg, role, vars) {
  if (!["action", "pending", "warning", "success", "info", "danger"].includes(role)) {
    return svg;
  }
  const family = role === "action" ? "accent" : role;
  const stops = {
    shell: role === "warning" ? [100, 200, 300, 400] : [200, 400, 500, 600],
    edge: role === "warning" ? [200, 400, 600] : [400, 600, 800],
    porcelain: [null, 50, 100], // Keep the white highlight.
    ink: [900, 800],
    shade: [800, 800],
  };

  // Keep the original geometry, notices and reduced-motion CSS in the image.
  return svg.replace(
    /<(linear|radial)Gradient id="(shell|edge|porcelain|ink|shade)"[\s\S]*?<\/\1Gradient>/g,
    (gradient, _type, id) => {
      let index = 0;
      return gradient.replace(/stop-color="#[\da-f]{6}"/gi, (original) => {
        const level = stops[id][index++];
        if (!level) return original;
        const color = vars?.[`--ods-${family}-${level}`];
        return typeof color === "string" && /^#[\da-f]{6}$/i.test(color)
          ? `stop-color="${color}"`
          : original;
      });
    },
  );
}
