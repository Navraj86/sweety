/**
 * Draws how a rounded slab of glass bends the view, as an image for SVG's
 * feDisplacementMap. Red holds the horizontal shift and green the vertical one,
 * with mid grey for "no shift". Only the rim bends. The middle stays clear.
 */
export function drawGlassMap(width, height, radius, rim) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  const image = context.createImageData(width, height);

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const { depth, normalX, normalY } = insideRoundedBox(x, y, width, height, radius);
      // Steep at the very edge and flat at the inner end of the rim, like a lens.
      const bend = depth < rim ? (1 - Math.max(depth, 0) / rim) ** 2 : 0;
      const pixel = (y * width + x) * 4;
      image.data[pixel] = 128 - normalX * bend * 127;
      image.data[pixel + 1] = 128 - normalY * bend * 127;
      image.data[pixel + 2] = 128;
      image.data[pixel + 3] = 255;
    }
  }
  context.putImageData(image, 0, 0);
  return canvas.toDataURL();
}

/** How deep a point lies inside the box, and the outward direction of its nearest edge. */
function insideRoundedBox(x, y, width, height, radius) {
  const fromCentreX = x + 0.5 - width / 2;
  const fromCentreY = y + 0.5 - height / 2;
  const cornerX = Math.abs(fromCentreX) - (width / 2 - radius);
  const cornerY = Math.abs(fromCentreY) - (height / 2 - radius);
  const signX = Math.sign(fromCentreX);
  const signY = Math.sign(fromCentreY);

  if (cornerX > 0 && cornerY > 0) {
    const distance = Math.hypot(cornerX, cornerY);
    return {
      depth: radius - distance,
      normalX: (signX * cornerX) / distance,
      normalY: (signY * cornerY) / distance,
    };
  }
  return cornerX > cornerY
    ? { depth: radius - cornerX, normalX: signX, normalY: 0 }
    : { depth: radius - cornerY, normalX: 0, normalY: signY };
}
