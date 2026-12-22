// src/theme/chartColors.ts
import type { SportId } from "@/data";
import type { TextStyle } from "react-native";
import type { Palette } from "./palettes";
import { fontSizes } from "./token";

// Each sport keeps the same chart color everywhere, no matter how a chart sorts or filters.
const SPORT_SLOT: Partial<Record<SportId, number>> = {
  football: 0,
  basketball: 1,
  baseball: 2,
  hockey: 3,
  soccer: 4,
};

// Sports without a slot fall into "Other", drawn in gray.
export const sportColor = (id: SportId, colors: Palette) => {
  const slot = SPORT_SLOT[id];
  return slot === undefined ? colors.textMuted : colors.chart.series[slot];
};

// Shared grid and axis styling. Spread it into any Gifted Charts chart:
//   <LineChart {...chartFrame(colors)} data={points} color={colors.chart.series[0]} />
export const chartFrame = (colors: Palette) => {
  // Axis numbers and labels: muted and small, like captions. Tabular digits keep columns aligned.
  const axisText: TextStyle = {
    color: colors.chart.axis,
    fontSize: fontSizes.xs,
    fontVariant: ["tabular-nums"],
  };

  return {
    // Grid: a few quiet, solid hairlines
    noOfSections: 4,
    rulesType: "solid",
    rulesColor: colors.chart.grid,
    rulesThickness: 1,

    // Axes: no vertical line (the grid already shows the scale), a thin baseline at the bottom
    yAxisThickness: 0,
    xAxisThickness: 1,
    xAxisColor: colors.chart.grid,

    // Labels
    yAxisTextStyle: axisText,
    xAxisLabelTextStyle: axisText,

    // Y numbers: whole below 1,000, then compact (1K, 1.5K)
    formatYLabel: (label: string) => {
      const n = Number(label);
      if (n >= 1000) return `${(n / 1000).toFixed(n % 1000 === 0 ? 0 : 1)}K`;
      return String(Math.round(n));
    },
  };
};
