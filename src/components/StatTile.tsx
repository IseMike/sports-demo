import type { MetricChange } from "@/api/analytics";
import { chartFrame } from "@/theme/chartColors";
import { Palette } from "@/theme/palettes";
import { radius, spacing, typography } from "@/theme/token";
import { useThemedStyles } from "@/theme/useTheme";
import { useState } from "react";
import { type LayoutChangeEvent, StyleSheet, Text, View } from "react-native";
import { LineChart } from "react-native-gifted-charts";

const Y_LABEL_WIDTH = 36; // room for the y-axis numbers

type Props = {
  label: string;
  metric: MetricChange;
  chartData: { value: number }[];
};

const StatTile = ({ label, metric, chartData }: Props) => {
  const { styles, colors } = useThemedStyles(createStyles);
  const [chartWidth, setChartWidth] = useState(0);

  // Runs once the View has been laid out, and again if its size changes (e.g. rotation).
  const onChartLayout = (e: LayoutChangeEvent) => {
    setChartWidth(e.nativeEvent.layout.width);
  };
  let isUp: boolean = false,
    isDown: boolean = false,
    hasChanged: boolean = true;
  if (metric.change == null) {
    hasChanged = false;
  } else if (metric.change > 0) {
    isUp = true;
  } else if (metric.change < 0) {
    isDown = true;
  }
  return (
    <View style={styles.card}>
      <Text style={styles.title}>{label}</Text>
      <View style={styles.statBlock}>
        <View style={styles.smallCard}>
          <Text style={styles.subtitle}>Current</Text>
          <Text style={styles.count}>{metric.current}</Text>
        </View>
        {hasChanged && (
          <>
            <View style={styles.smallCard}>
              <Text style={styles.subtitle}>Change #</Text>
              <Text
                style={[styles.count, isUp && styles.up, isDown && styles.down]}
              >
                {isUp && "+"}
                {metric.change}
              </Text>
            </View>
            {metric.changePct !== null && (
              <View style={styles.smallCard}>
                <Text style={styles.subtitle}>Change %</Text>
                <Text
                  style={[
                    styles.count,
                    isUp && styles.up,
                    isDown && styles.down,
                  ]}
                >
                  {isUp && "+"}
                  {(metric.changePct * 100).toFixed(2)}%
                </Text>
              </View>
            )}
          </>
        )}
      </View>
      <View onLayout={onChartLayout} style={{ alignSelf: "stretch" }}>
        {chartWidth > 0 && (
          <LineChart
            {...chartFrame(colors)}
            data={chartData}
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
    </View>
  );
};

const createStyles = (colors: Palette) =>
  StyleSheet.create({
    title: {
      ...typography.title,
      color: colors.text,
    },
    // Small label over the big number, so it fits on one line in the narrower cards
    subtitle: {
      ...typography.label,
      color: colors.text,
      borderBottomWidth: 1,
      borderColor: colors.border,
    },
    count: {
      ...typography.subheading,
      color: colors.text,
    },
    card: {
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: radius.lg,
      padding: spacing.lg,
      gap: spacing.md,
      justifyContent: "center",
      alignItems: "center",
    },
    smallCard: {
      flex: 1,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: radius.lg,
      padding: spacing.sm,
      gap: spacing.sm,
      justifyContent: "center",
      alignItems: "center",
    },
    up: {
      color: colors.success,
    },
    down: {
      color: colors.danger,
    },
    // One row for all the small cards; stretch so they can split the card's full width
    statBlock: {
      alignSelf: "stretch",
      flexDirection: "row",
      gap: spacing.sm,
    },
  });

export { StatTile };

