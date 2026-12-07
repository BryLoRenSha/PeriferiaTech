const SKELETON_COUNT = 4;

export function SkeletonGrid() {
  return (
    <ul className="product-grid" aria-hidden="true">
      {Array.from({ length: SKELETON_COUNT }, (_, index) => (
        <li key={index} className="skeleton-card">
          <span className="skeleton skeleton--badge" />
          <span className="skeleton skeleton--media" />
          <span className="skeleton skeleton--title" />
          <span className="skeleton skeleton--line" />
          <div className="skeleton-card__footer">
            <span className="skeleton skeleton--price" />
            <span className="skeleton skeleton--cta" />
          </div>
        </li>
      ))}
    </ul>
  );
}
