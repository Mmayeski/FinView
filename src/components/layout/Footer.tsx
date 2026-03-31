export default function Footer() {
  return (
    <footer className="py-8 mt-12">
      <div
        className="w-full h-[1px] bg-sketch-black/15 mb-4"
        style={{ borderRadius: '50%' }}
      />
      <p className="font-body text-sketch-muted text-sm text-center">
        FinView &mdash; Updated daily at market close
      </p>
    </footer>
  );
}
