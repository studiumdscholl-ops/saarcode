/** CSS-only course illustration (no stock photos), used on the start page and the course overview. */
export function CourseArt({ variant, big }: { variant: number; big?: string }) {
  const code = variant % 2 === 1;
  return (
    <div className={`art art-${((variant - 1) % 4) + 1} ${code ? "art-code" : ""}`} aria-hidden="true">
      {big ? (
        <span className="art-big">{big}</span>
      ) : (
        <div className="art-window">
          <div className="art-lines">
            <i />
            <i />
            <i />
            <i />
          </div>
        </div>
      )}
    </div>
  );
}
