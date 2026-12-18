export default function Card({ children, className = '' }) {
  return (
    <div
      className={`rounded-2xl border border-[#DDD5CA] bg-[#FFFCF7] p-6 shadow-[0_6px_20px_rgba(23,23,23,0.04)] ${className}`}
    >
      {children}
    </div>
  );
}
