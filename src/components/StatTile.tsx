import type { MetricChange } from "@/api/analytics";
import { ChartCard } from "./ChartCard";
import { MetricRow } from "./MetricRow";
import { TrendLine } from "./TrendLine";

// StatTile: one metric's full tile on the Stats screen (Followers, Likes, ...).
// Takes:   label (the tile's title), metric (a MetricChange from the overview)
//          and chartData (that metric's daily values as { value: number }[]).
// Gives:   a ChartCard titled with the label, holding a MetricRow for the numbers
//          and a TrendLine for the chart. stats.tsx renders one per entry in TILES.
type Props = {
  label: string;
  metric: MetricChange;
  chartData: { value: number }[];
};

const StatTile = ({ label, metric, chartData }: Props) => {
  return (
    <ChartCard title={label}>
      <MetricRow metric={metric} />
      <TrendLine data={chartData} />
    </ChartCard>
  );
};

export { StatTile };

