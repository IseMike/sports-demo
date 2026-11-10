import { StyleSheet, Text, View } from 'react-native';
import type { Game } from '../data';
import { useTeam } from '../hooks/useTeam';
import { useTheme } from '../theme/useTheme';

const FALLBACK_COLOR = '#cccccc';
const SKEW = '-15deg';  
const SKEW_OVERHANG = 30;      
const MIN_COLOR_DISTANCE = 80; 
const TEXT_THRESHOLD = 0.18;   
const DIVIDER_STRIP = 2;       
const BADGE_SIZE = 32;          
const BADGE_RING = 2;          
const RING_ROTATE = '15deg';   

const hexToRgb = (hex: string): [number, number, number] => {
    let h = hex.replace('#', '');
    if (h.length === 3) {
        h = h.split('').map((c) => c + c).join('');
    }
    const num = parseInt(h, 16);
    return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
};

const luminance = (hex: string): number => {
    const [r, g, b] = hexToRgb(hex).map((v) => {
        const c = v / 255;
        return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

const getTextColor = (backgroundHex: string): string =>
    luminance(backgroundHex) > TEXT_THRESHOLD ? '#111111' : '#ffffff';

const colorDistance = (a: string, b: string): number => {
    const [r1, g1, b1] = hexToRgb(a);
    const [r2, g2, b2] = hexToRgb(b);
    return Math.sqrt((r1 - r2) ** 2 + (g1 - g2) ** 2 + (b1 - b2) ** 2);
};

const GameCard = ({ gameVersus }: { gameVersus: Game }) => {
    const { colors, isDark } = useTheme();
    const { data: homeTeam } = useTeam(gameVersus.homeTeamId);
    const { data: awayTeam } = useTeam(gameVersus.awayTeamId);

    const homeColor = homeTeam?.primaryColor ?? FALLBACK_COLOR;
    let awayColor = awayTeam?.primaryColor ?? FALLBACK_COLOR;

    if (
        awayTeam &&
        colorDistance(homeColor, awayColor) < MIN_COLOR_DISTANCE &&
        colorDistance(homeColor, awayTeam.secondaryColor) >= MIN_COLOR_DISTANCE
    ) {
        awayColor = awayTeam.secondaryColor;
    }

    const homeText = getTextColor(homeColor);
    const awayText = getTextColor(awayColor);

    return (
        <View
            style={[
                styles.shadow,
                {
                    backgroundColor: colors.surface,
                    shadowColor: colors.shadow,
                    shadowOpacity: isDark ? 0 : 0.25,
                    elevation: isDark ? 0 : 5,
                },
            ]}
        >
            <View style={[styles.card, { backgroundColor: homeColor }]}>
                <View style={[styles.awayPanel, { backgroundColor: awayColor }]} />

                {/* Divider: one strip per side, each in that side's text color */}
                <View style={styles.divider}>
                    <View style={{ flex: 1, backgroundColor: homeText }} />
                    <View style={{ flex: 1, backgroundColor: awayText }} />
                </View>

                <View style={[styles.textHalf, styles.homeHalf]}>
                    <Text style={[styles.teamName, { color: homeText }]} numberOfLines={2}>
                        {homeTeam?.name ?? 'Unknown Team'}
                    </Text>
                </View>
                <View style={[styles.textHalf, styles.awayHalf]}>
                    <Text style={[styles.teamName, { color: awayText }]} numberOfLines={2}>
                        {awayTeam?.name ?? 'Unknown Team'}
                    </Text>
                </View>

                <View style={styles.badge}>
                    <View style={[StyleSheet.absoluteFill, styles.badgeRing]}>
                        <View style={{ flex: 1, backgroundColor: homeText }} />
                        <View style={{ flex: 1, backgroundColor: awayText }} />
                    </View>
                    <View style={styles.badgeCore}>
                        <Text style={styles.badgeText}>VS</Text>
                    </View>
                </View>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    shadow: {
        marginVertical: 20,
        marginHorizontal: 5,
        borderRadius: 10,
        backgroundColor: '#ffffff',
        elevation: 5,
        shadowColor: '#000000',
        shadowOpacity: 0.3,
        shadowRadius: 5,
        shadowOffset: { width: 0, height: 3 },
    },
    card: {
        flexDirection: 'row',
        minHeight: 80,
        borderRadius: 10,
        overflow: 'hidden',
    },
    awayPanel: {
        position: 'absolute',
        top: 0,
        bottom: 0,
        left: '50%',
        right: -SKEW_OVERHANG,
        transform: [{ skewX: SKEW }],
    },
    divider: {
        position: 'absolute',
        top: 0,
        bottom: 0,
        left: '50%',
        width: DIVIDER_STRIP * 2,
        marginLeft: -DIVIDER_STRIP,
        flexDirection: 'row',
        transform: [{ skewX: SKEW }],
    },
    textHalf: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 10,
    },
    homeHalf: {
        paddingLeft: 12,
        paddingRight: BADGE_SIZE / 2 + 8,
    },
    awayHalf: {
        paddingRight: 12,
        paddingLeft: BADGE_SIZE / 2 + 8,
    },
    teamName: {
        fontSize: 16,
        fontWeight: 'bold',
        textAlign: 'center',
    },
    badge: {
        position: 'absolute',
        top: '50%',
        left: '50%',
        width: BADGE_SIZE,
        height: BADGE_SIZE,
        marginTop: -BADGE_SIZE / 2,
        marginLeft: -BADGE_SIZE / 2,
    },
    badgeRing: {
        flexDirection: 'row',
        borderRadius: BADGE_SIZE / 2,
        overflow: 'hidden',
        transform: [{ rotate: RING_ROTATE }],
    },
    badgeCore: {
        position: 'absolute',
        top: BADGE_RING,
        left: BADGE_RING,
        right: BADGE_RING,
        bottom: BADGE_RING,
        borderRadius: BADGE_SIZE / 2 - BADGE_RING,
        backgroundColor: '#111111',
        alignItems: 'center',
        justifyContent: 'center',
    },
    badgeText: {
        color: '#ffffff',
        fontSize: 11,
        fontWeight: '800',
    },
});

export { GameCard };
