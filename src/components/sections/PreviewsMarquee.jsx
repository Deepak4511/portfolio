import Image from "next/image";

function MarqueeRow({ items, reverse = false }) {
  const repeated = [...items, ...items];

  return (
    <div className={reverse ? "belt-row belt-row--reverse" : "belt-row"}>
      {repeated.map((tile, index) => {
        const isDuplicate = index >= items.length;
        return (
          <div className="belt-tile" key={`${tile.src}-${index}`}>
            <Image
              src={tile.src}
              width={tile.width}
              height={tile.height}
              alt={isDuplicate ? "" : tile.alt}
              aria-hidden={isDuplicate || undefined}
              sizes="(max-width: 860px) 270px, 430px"
            />
          </div>
        );
      })}
    </div>
  );
}

export default function PreviewsMarquee({ items }) {
  const reversed = [items[3], items[2], items[4], items[0], items[1]].filter(Boolean);

  return (
    <section
      className="section-band belt-section"
      id="previews"
      data-sec="ultra"
      aria-label="Project previews"
    >
      <div className="ui-form-anchor belt-dust" data-form="dust" />
      <div className="belt-perspective">
        <div className="belt-tilt" data-pass="1">
          <MarqueeRow items={items} />
          <MarqueeRow items={reversed} reverse />
        </div>
      </div>
    </section>
  );
}
