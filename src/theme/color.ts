// Small color helpers.

const hexToRgb = (hex: string): [number, number, number] => {
    let h = hex.replace('#', '');
    if (h.length === 3) {
        h = h.split('').map((c) => c + c).join('');
    }
    const num = parseInt(h, 16);
    return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
};

// How bright a color looks to the eye, from 0 (black) to 1 (white)
export const luminance = (hex: string): number => {
    const [r, g, b] = hexToRgb(hex).map((v) => {
        const c = v / 255;
        return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

// Near-black or white, whichever is easier to read on this background
export const getTextColor = (backgroundHex: string): string =>
    luminance(backgroundHex) > 0.18 ? '#111111' : '#ffffff';
