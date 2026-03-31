interface SketchCardProps {
  children: React.ReactNode;
  className?: string;
}

export default function SketchCard({ children, className = '' }: SketchCardProps) {
  return (
    <div
      className={`bg-sketch-white border-2 border-sketch-black p-5 ${className}`}
      style={{
        borderRadius: '12px 4px 16px 8px',
        boxShadow: '2px 3px 0px #1a1a1a',
      }}
    >
      {children}
    </div>
  );
}
