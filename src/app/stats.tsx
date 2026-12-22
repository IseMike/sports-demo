import {
  type AnalyticsRange,
  fetchAudienceBreakdown,
  fetchCreatorOverview,
  fetchCreatorTimeseries,
} from "@/api/analytics";
import { AudienceDonut } from "@/components/AudienceDonut";
import { ChartCard } from "@/components/ChartCard";
import { SegmentedControl } from "@/components/SegmentedControl";
import { StatTile } from "@/components/StatTile";
import { useAuthStore } from "@/store/useAuthStore";
import { spacing } from "@/theme/token";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { Palette } from "../theme/palettes";
import { useThemedStyles } from "../theme/useTheme";

const TILES = [
  { key: "followers", label: "Followers", chartField: "followers" },
  { key: "subscribers", label: "Subscribers", chartField: "subscribers" },
  { key: "likes", label: "Likes", chartField: "newLikes" },
  { key: "profileViews", label: "Profile views", chartField: "profileViews" },
] as const;

const RANGES = [
  { value: "7d", label: "7 days" },
  { value: "30d", label: "30 days" },
] as const satisfies readonly { value: AnalyticsRange; label: string }[];

// Days of chart to show for each range (the chart slices the 30-day series)
const RANGE_DAYS: Record<"7d" | "30d", number> = { "7d": 7, "30d": 30 };

export default function Stats() {
  const { styles } = useThemedStyles(createStyles);
  const userId = useAuthStore((s) => s.currentUserId);
  // Height of the phone's home indicator / navigation bar, which differs by device
  const insets = useSafeAreaInsets();
  const [range, setRange] = useState<"7d" | "30d">("30d");

  // The tile numbers depend on the range, so the range is part of the key.
  // Each range is fetched once and cached; keepPreviousData keeps the old
  // numbers on screen while a new range loads instead of flashing the spinner.
  const overview = useQuery({
    queryKey: ["analytics", userId, "overview", range],
    queryFn: () => fetchCreatorOverview(userId!, range),
    enabled: !!userId,
    placeholderData: keepPreviousData,
  });

  // Always the full 30 days; the 7-day chart is just its last 7 points.

  const timeseries = useQuery({
    queryKey: ["analytics", userId, "timeseries", "30d"],
    queryFn: () => fetchCreatorTimeseries(userId!, "30d"),
    enabled: !!userId,
  });

  const audience = useQuery({
    queryKey: ["analytics", userId, "audience", range],
    queryFn: () => fetchAudienceBreakdown(userId!, range),
    enabled: !!userId,
    placeholderData: keepPreviousData,
  });

  if (overview.isPending || timeseries.isPending) {
    return <ActivityIndicator />;
  }
  if (overview.isError || timeseries.isError) {
    return (
      <View>
        <Text>ERROR</Text>
      </View>
    );
  }

  const points = timeseries.data.points.slice(-RANGE_DAYS[range]);

  return (
    <ScrollView
      contentContainerStyle={[
        styles.container,
        { paddingBottom: insets.bottom + spacing.xl },
      ]}
    >
      <SegmentedControl options={RANGES} value={range} onChange={setRange} />
      {TILES.map(({ key, label, chartField }) => (
        <StatTile
          key={key}
          label={label}
          metric={overview.data[key]}
          chartData={points.map((p) => ({ value: p[chartField] }))}
        />
      ))}
      <ChartCard title="Audience">
        {audience.data && <AudienceDonut data={audience.data} />}
      </ChartCard>
    </ScrollView>
  );
}

const createStyles = (colors: Palette) =>
  StyleSheet.create({
    container: {
      justifyContent: "center",
      gap: spacing.lg,
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.xl,
    },
  });
