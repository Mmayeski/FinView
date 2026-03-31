interface SectionHeaderProps {
  children: React.ReactNode;
}

export default function SectionHeader({ children }: SectionHeaderProps) {
  return (
    <h2 className="font-heading text-2xl md:text-3xl text-sketch-black mb-4 pb-1 relative inline-block">
      {children}
      <span
        className="absolute bottom-0 left-0 w-full h-[2px] bg-sketch-black/30"
        style={{ borderRadius: '50%' }}
      />
    </h2>
  );
}
