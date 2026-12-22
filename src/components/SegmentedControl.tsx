import type { Palette } from "@/theme/palettes";
import { radius, spacing, typography } from "@/theme/token";
import { useThemedStyles } from "@/theme/useTheme";
import { Pressable, StyleSheet, Text, View } from "react-native";

// A row of pill buttons where exactly one option is picked, like 7 days | 30 days.
// Same look as the theme toggle on Profile. Generic, so `value` keeps its exact type
// (for example AnalyticsRange) instead of becoming a plain string.
type Option<T extends string> = { value: T; label: string };

type Props<T extends string> = {
  options: readonly Option<T>[];
  value: T;
  onChange: (value: T) => void;
};

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
}: Props<T>) {
  const { styles } = useThemedStyles(createStyles);

  return (
    <View style={styles.track} accessibilityRole="tablist">
      {options.map((option) => {
        const active = option.value === value;
        return (
          <Pressable
            key={option.value}
            style={[styles.segment, active && styles.segmentActive]}
            onPress={() => onChange(option.value)}
            accessibilityRole="tab"
            accessibilityState={{ selected: active }}
          >
            <Text style={[styles.label, active && styles.labelActive]}>
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const createStyles = (colors: Palette) =>
  StyleSheet.create({
    track: {
      flexDirection: "row",
      alignSelf: "stretch",
      backgroundColor: colors.surfaceAlt,
      borderRadius: radius.md,
      borderWidth: 1,
      borderColor: colors.border,
      padding: spacing.xs,
    },
    segment: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      paddingVertical: spacing.sm,
      borderRadius: radius.sm,
    },
    segmentActive: {
      backgroundColor: colors.primary,
    },
    label: {
      ...typography.label,
      color: colors.textMuted,
    },
    labelActive: {
      color: colors.onPrimary,
    },
  });
