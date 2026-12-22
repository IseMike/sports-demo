import type { Palette } from "@/theme/palettes";
import { radius, spacing, typography } from "@/theme/token";
import { useThemedStyles } from "@/theme/useTheme";
import type { ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";

// ChartCard: the shared card frame that every chart sits in.
// Takes:   title (the heading at the top) and children (whatever goes inside:
//          a MetricRow, a TrendLine, an AudienceDonut, or a mix).
// Gives:   a themed card (surface, border, rounded corners, padding) with the
//          title on top and the children stacked below it. It doesn't know or
//          care what kind of chart is inside.
type Props = {
  title: string;
  children: ReactNode;
};

const ChartCard = ({ title, children }: Props) => {
  const { styles } = useThemedStyles(createStyles);

  return (
    <View style={styles.card}>
      <Text style={styles.title}>{title}</Text>
      {children}
    </View>
  );
};

const createStyles = (colors: Palette) =>
  StyleSheet.create({
    title: {
      ...typography.title,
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
  });

export { ChartCard };

