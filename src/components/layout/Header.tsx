export default function Header() {
  return (
    <header className="flex items-baseline justify-between py-6">
      <h1 className="font-heading text-4xl md:text-5xl text-sketch-black">
        FinView
      </h1>
      <nav className="flex gap-6">
        <span className="font-body text-sketch-black border-b-2 border-sketch-black pb-0.5 text-lg">
          Summary
        </span>
        <span className="font-body text-sketch-muted text-lg cursor-default">
          Holdings
        </span>
        <span className="font-body text-sketch-muted text-lg cursor-default">
          Performance
        </span>
      </nav>
    </header>
  );
}
