import { useParams } from "react-router-dom";
import TapasyaLayout from "@/components/tapasya/TapasyaLayout";
import TapasyaSeriesDetail from "@/components/tapasya/TapasyaSeriesDetail";
import { useTapasyaSeries } from "@/hooks/useTapasya";

const TapasyaJourney = () => {
  const { seriesId } = useParams();
  const { data: series, isLoading } = useTapasyaSeries(seriesId);

  return (
    <TapasyaLayout
      title={series?.title ?? "Tapasya Journey"}
      subtitle={series?.topic ?? "A day-wise spiritual journey"}
    >
      {isLoading ? (
        <div className="lotus-card rounded-[28px] p-8 text-center">
          <p className="text-sm font-ui text-muted-foreground">Loading journey...</p>
        </div>
      ) : !series ? (
        <div className="lotus-card rounded-[28px] p-8 text-center">
          <p className="text-sm font-ui text-muted-foreground">Journey not found.</p>
        </div>
      ) : (
        <TapasyaSeriesDetail series={series} />
      )}
    </TapasyaLayout>
  );
};

export default TapasyaJourney;
