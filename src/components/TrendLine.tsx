import { chartFrame } from "@/theme/chartColors";
import type { Palette } from "@/theme/palettes";
import { useThemedStyles } from "@/theme/useTheme";
import { useState } from "react";
import { type LayoutChangeEvent, StyleSheet, View } from "react-native";
import { LineChart } from "react-native-gifted-charts";

// room for the y-axis numbers
const Y_LABEL_WIDTH = 36;

// TrendLine: a single line chart that stretches to the width it is given.
// Takes:   data, an array of { value: number }, one point per day, oldest first
//          (e.g. points.map((p) => ({ value: p.followers }))).
// Gives:   a gifted-charts LineChart using the shared chartFrame() styling.
//          It measures its own width with onLayout and only draws once that
//          width is known, so the parent doesn't have to pass a size.
type Props = {
  data: { value: number }[];
};

const TrendLine = ({ data }: Props) => {
  const { styles, colors } = useThemedStyles(createStyles);
  const [chartWidth, setChartWidth] = useState(0);

  // Runs once the View has been laid out, and again if its size changes (e.g. rotation).
  const onChartLayout = (e: LayoutChangeEvent) => {
    setChartWidth(e.nativeEvent.layout.width);
  };

  return (
    <View onLayout={onChartLayout} style={{ alignSelf: "stretch" }}>
      {chartWidth > 0 && (
        <LineChart
          {...chartFrame(colors)}
          data={data}
          width={chartWidth - Y_LABEL_WIDTH}
          yAxisLabelWidth={Y_LABEL_WIDTH}
          adjustToWidth
          disableScroll
          initialSpacing={8}
          endSpacing={8}
          height={80}
          hideDataPoints
          color={colors.chart.series[0]}
          thickness={2}
        />
      )}
    </View>
  );
};

const createStyles = (colors: Palette) => StyleSheet.create({});

export { TrendLine };

