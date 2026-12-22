import type { AudienceBreakdown } from "@/api/analytics";
import type { Palette } from "@/theme/palettes";
import { spacing, typography } from "@/theme/token";
import { useThemedStyles } from "@/theme/useTheme";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { PieChart } from "react-native-gifted-charts";

// AudienceDonut: a donut chart of who engaged with the creator.
// Takes:   data, the AudienceBreakdown from fetchAudienceBreakdown
//          ({ total, slices: [{ label, value, share, previousShare }] x 3 }).
// Gives:   a gifted-charts PieChart with donut on, one slice per audience group
//          colored from colors.chart.series, the focused slice's share and label
//          in the middle, and a legend underneath. The biggest slice starts
//          focused; tapping another slice focuses that one instead.
type Props = {
  data: AudienceBreakdown;
};

const RADIUS = 90;
const INNER_RADIUS = 60;

const percent = (share: number) => `${Math.round(share * 100)}%`;
// 1431 -> "1,431"
const count = (n: number) => n.toLocaleString("en-US");

const AudienceDonut = ({ data }: Props) => {
  const { styles, colors } = useThemedStyles(createStyles);

  // Start with the biggest group focused, like the docs example does with "focused: true"
  const [selected, setSelected] = useState(() =>
    data.slices.reduce(
      (best, s, i) => (s.value > data.slices[best].value ? i : best),
      0,
    ),
  );
  const n = data.slices.length;

  // Gifted Charts turns the donut so the focused slice starts at the same spot,
  // but it does that turn one frame late, which is the flicker you saw.
  // So we do the turn ourselves: the focused slice always goes first in the
  // array (index 0) and the others follow in their usual order. The chart then
  // never has to rotate, and it looks exactly the same.
  const order = data.slices.map((_, i) => (selected + i) % n);
  const pieData = order.map((original, i) => ({
    value: data.slices[original].value,
    color: colors.chart.series[original], // color follows the group, not the position
    focused: i === 0,
  }));
  const slice = data.slices[selected];

  return (
    <View style={styles.container}>
      <PieChart
        data={pieData}
        donut
        sectionAutoFocus // draws the focused (first) slice popped out
        // index is the tapped slice's position in pieData; order maps it back to the group
        onPress={(_item: unknown, index: number) => setSelected(order[index])}
        radius={RADIUS}
        innerRadius={INNER_RADIUS}
        innerCircleColor={colors.surface}
        centerLabelComponent={() => (
          <View style={styles.center}>
            <Text style={styles.centerValue}>{percent(slice.share)}</Text>
            <Text style={styles.centerLabel}>{slice.label}</Text>
            <Text style={styles.centerLabel}>{count(slice.value)}</Text>
          </View>
        )}
      />

      <View style={styles.legend}>
        {data.slices.map((s, i) => (
          <View key={s.segment} style={styles.legendItem}>
            <View
              style={[styles.dot, { backgroundColor: colors.chart.series[i] }]}
            />
            <Text style={styles.legendText}>
              {s.label}: {count(s.value)} ({percent(s.share)})
            </Text>
          </View>
        ))}
      </View>

      <Text style={styles.total}>
        {count(data.total)} total interactions
      </Text>
    </View>
  );
};

const createStyles = (colors: Palette) =>
  StyleSheet.create({
    container: {
      alignItems: "center",
      gap: spacing.lg,
    },
    center: {
      justifyContent: "center",
      alignItems: "center",
    },
    centerValue: {
      ...typography.heading,
      color: colors.text,
    },
    centerLabel: {
      ...typography.caption,
      color: colors.textMuted,
    },
    // Wraps onto a second line if the three items don't fit across
    legend: {
      flexDirection: "row",
      flexWrap: "wrap",
      justifyContent: "center",
      columnGap: spacing.lg,
      rowGap: spacing.sm,
    },
    legendItem: {
      flexDirection: "row",
      alignItems: "center",
      gap: spacing.sm,
    },
    dot: {
      width: 10,
      height: 10,
      borderRadius: 5,
    },
    legendText: {
      ...typography.bodySmall,
      color: colors.text,
    },
    total: {
      ...typography.caption,
      color: colors.textMuted,
    },
  });

export { AudienceDonut };
