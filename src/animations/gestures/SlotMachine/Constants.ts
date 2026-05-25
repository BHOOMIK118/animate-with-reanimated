import { Dimensions } from 'react-native';

const { width, height } = Dimensions.get('window');

// Video 3: Horizontal Ratio (XR) based on a 667px wide Sketch design
export const XR = width / 667; 
export const MAX_WIDTH = width;
export const MAX_HEIGHT = height;

// Video 1: Reel Configurations
export const REELS = 5;
export const SYMBOLS = 3;
export const REEL_REPEAT = 10; 

// Video 2: Winning Lines Matrix [reelIndex, rowIndex]
export const WINNING_LINES = [
  [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0]], // Top Line
  [[0, 1], [1, 1], [2, 1], [3, 1], [4, 1]], // Middle Line
  [[0, 2], [1, 2], [2, 2], [3, 2], [4, 2]], // Bottom Line
  [[0, 0], [1, 1], [2, 2], [3, 1], [4, 0]], // V-Shape
  [[0, 2], [1, 1], [2, 0], [3, 1], [4, 2]], // Inverse V-Shape
];

// Available Symbols using Emojis since we don't have his image assets
export const SYMBOL_NAMES = ['🍒', '🍋', '🍏', '🎲', '7️⃣'];
