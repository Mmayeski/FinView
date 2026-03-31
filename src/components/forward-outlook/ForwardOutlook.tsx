import { ForwardOutlook as ForwardOutlookType } from '@/lib/types';
import SketchCard from '@/components/ui/SketchCard';
import SectionHeader from '@/components/ui/SectionHeader';

interface ForwardOutlookProps {
  outlook: ForwardOutlookType | null;
}

export default function ForwardOutlook({ outlook }: ForwardOutlookProps) {
  return (
    <SketchCard>
      <SectionHeader>Forward Outlook</SectionHeader>
      {outlook ? (
        <>
          <div className="font-body text-sketch-black/85 text-base md:text-lg leading-relaxed whitespace-pre-line">
            {outlook.content}
          </div>
          <p className="font-body text-sketch-muted text-sm mt-4">
            {new Date(outlook.generated_at).toLocaleDateString('en-US', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })}
          </p>
        </>
      ) : (
        <p className="font-body text-sketch-muted text-base italic">
          Outlook will be generated at market close.
        </p>
      )}
    </SketchCard>
  );
}
