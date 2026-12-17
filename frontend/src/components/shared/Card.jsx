export default function Card({ children, className = '' }) {
  return (
    <div className={`rounded-xl2 bg-white p-6 shadow-card ${className}`}>
      {children}
    </div>
  );
}
