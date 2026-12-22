import type { MetricChange } from "@/api/analytics";
import type { Palette } from "@/theme/palettes";
import { radius, spacing, typography } from "@/theme/token";
import { useThemedStyles } from "@/theme/useTheme";
import { StyleSheet, Text, View } from "react-native";

// MetricRow: the row of number boxes inside a stat tile.
// Takes:   metric, one MetricChange from fetchCreatorOverview
//          ({ current, previous, change, changePct }).
// Gives:   up to three boxes side by side: Current, Change # and Change %.
//          Change is green when it went up and red when it went down. The
//          change boxes are hidden when change is null (no earlier period),
//          and Change % is hidden when changePct is null. Display only, no data fetching.
type Props = {
  metric: MetricChange;
};

const MetricRow = ({ metric }: Props) => {
  const { styles } = useThemedStyles(createStyles);

  const change = metric.change;
  const isUp = change != null && change > 0;
  const isDown = change != null && change < 0;
  const hasChanged = change != null;

  return (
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
                style={[styles.count, isUp && styles.up, isDown && styles.down]}
              >
                {isUp && "+"}
                {(metric.changePct * 100).toFixed(1)}%
              </Text>
            </View>
          )}
        </>
      )}
    </View>
  );
};

const createStyles = (colors: Palette) =>
  StyleSheet.create({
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

export { MetricRow };

