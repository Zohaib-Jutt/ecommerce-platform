/** Five Font Awesome stars, `value` of them filled (like the original Blade templates). */
export default function Stars({ value, className = '' }) {
  return (
    <div className={`rating rating_${value} ${className}`.trim()} data-rating={value}>
      {[1, 2, 3, 4, 5].map((i) =>
        i <= value ? (
          <i key={i} className="fa fa-star" style={{ color: '#FFD700' }} />
        ) : (
          <i key={i} className="fa fa-star-o" style={{ color: '#ccc' }} />
        ),
      )}
    </div>
  );
}
