/** Every color and size in one place, by what it is for. The colors themselves are in `palette.ts`. */
import { useColorScheme } from "react-native";
import { toRgb } from "./lib/oklch";
import { amberFlame, brickEmber, limeCream, slateGrey, steelBlue } from "./palette";

const LIGHT = {
  background: steelBlue[50], card: "oklch(100% 0 0)", foreground: steelBlue[950], mutedText: slateGrey[600],
  border: steelBlue[100], input: slateGrey[300],
  primary: amberFlame[500], primaryPressed: amberFlame[600], primaryEdge: amberFlame[700], onPrimary: steelBlue[950],
  accent: steelBlue[600], accentText: steelBlue[700], accentSoft: steelBlue[100],
  good: limeCream[700], warning: amberFlame[800],
  destructive: brickEmber[600], destructiveSoft: brickEmber[50],
};
export type ColorName = keyof typeof LIGHT;
export type Colors = Record<ColorName, string>;
const DARK: Colors = {
  background: steelBlue[950], card: steelBlue[900], foreground: steelBlue[50], mutedText: slateGrey[300],
  border: steelBlue[800], input: slateGrey[600],
  primary: amberFlame[400], primaryPressed: amberFlame[600], primaryEdge: amberFlame[400], onPrimary: steelBlue[950],
  accent: steelBlue[500], accentText: steelBlue[200], accentSoft: steelBlue[800],
  good: limeCream[300], warning: amberFlame[300],
  destructive: brickEmber[300], destructiveSoft: brickEmber[900],
};

const drawable = (colors: Colors) => Object.fromEntries(Object.entries(colors).map(([name, color]) => [name, toRgb(color)])) as Colors;
const light = drawable(LIGHT);
const dark = drawable(DARK);

/** The colors for the phone's current light or dark mode. */
export const useColors = (): Colors => (useColorScheme() === "dark" ? dark : light);

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20 };
export const radius = { input: 14, card: 24, pill: 999 };
