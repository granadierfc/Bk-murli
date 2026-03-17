import DiscussionSection from "@/components/DiscussionSection";

interface QASectionProps {
  murliDate: string;
  murliId?: string;
}

const QASection = ({ murliDate, murliId }: QASectionProps) => {
  return (
    <DiscussionSection
      title="Community Q&A"
      subtitle="Questions, extractions, and moderated discussion for this Murli"
      contextType="murli"
      murliDate={murliDate}
      murliId={murliId}
    />
  );
};

export default QASection;
