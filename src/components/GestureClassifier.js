/**
 * GestureClassifier — Defines ASL gesture descriptions using fingerpose
 * 
 * Uses fingerpose library to classify hand landmarks into gesture labels.
 * Each gesture is defined by finger curl + direction rules.
 */
import { GestureDescription, Finger, FingerCurl, FingerDirection } from 'fingerpose';

// ============= HELLO =============
// Open hand, all fingers extended, palm facing forward
const helloGesture = new GestureDescription('HELLO');
helloGesture.addCurl(Finger.Thumb, FingerCurl.NoCurl, 1.0);
helloGesture.addCurl(Finger.Index, FingerCurl.NoCurl, 1.0);
helloGesture.addCurl(Finger.Middle, FingerCurl.NoCurl, 1.0);
helloGesture.addCurl(Finger.Ring, FingerCurl.NoCurl, 1.0);
helloGesture.addCurl(Finger.Pinky, FingerCurl.NoCurl, 1.0);
helloGesture.addDirection(Finger.Index, FingerDirection.VerticalUp, 0.7);
helloGesture.addDirection(Finger.Middle, FingerDirection.VerticalUp, 0.7);

// ============= THUMBS UP (YES / GOOD) =============
const thumbsUpGesture = new GestureDescription('YES');
thumbsUpGesture.addCurl(Finger.Thumb, FingerCurl.NoCurl, 1.0);
thumbsUpGesture.addDirection(Finger.Thumb, FingerDirection.VerticalUp, 1.0);
thumbsUpGesture.addCurl(Finger.Index, FingerCurl.FullCurl, 1.0);
thumbsUpGesture.addCurl(Finger.Middle, FingerCurl.FullCurl, 1.0);
thumbsUpGesture.addCurl(Finger.Ring, FingerCurl.FullCurl, 1.0);
thumbsUpGesture.addCurl(Finger.Pinky, FingerCurl.FullCurl, 1.0);

// ============= THUMBS DOWN (NO / BAD) =============
const thumbsDownGesture = new GestureDescription('NO');
thumbsDownGesture.addCurl(Finger.Thumb, FingerCurl.NoCurl, 1.0);
thumbsDownGesture.addDirection(Finger.Thumb, FingerDirection.VerticalDown, 1.0);
thumbsDownGesture.addCurl(Finger.Index, FingerCurl.FullCurl, 1.0);
thumbsDownGesture.addCurl(Finger.Middle, FingerCurl.FullCurl, 1.0);
thumbsDownGesture.addCurl(Finger.Ring, FingerCurl.FullCurl, 1.0);
thumbsDownGesture.addCurl(Finger.Pinky, FingerCurl.FullCurl, 1.0);

// ============= VICTORY / PEACE (THANK YOU) =============
const victoryGesture = new GestureDescription('THANK YOU');
victoryGesture.addCurl(Finger.Index, FingerCurl.NoCurl, 1.0);
victoryGesture.addDirection(Finger.Index, FingerDirection.VerticalUp, 0.7);
victoryGesture.addCurl(Finger.Middle, FingerCurl.NoCurl, 1.0);
victoryGesture.addDirection(Finger.Middle, FingerDirection.VerticalUp, 0.7);
victoryGesture.addCurl(Finger.Ring, FingerCurl.FullCurl, 1.0);
victoryGesture.addCurl(Finger.Pinky, FingerCurl.FullCurl, 1.0);
victoryGesture.addCurl(Finger.Thumb, FingerCurl.HalfCurl, 0.5);

// ============= POINTING UP (PLEASE) =============
const pointUpGesture = new GestureDescription('PLEASE');
pointUpGesture.addCurl(Finger.Index, FingerCurl.NoCurl, 1.0);
pointUpGesture.addDirection(Finger.Index, FingerDirection.VerticalUp, 1.0);
pointUpGesture.addCurl(Finger.Middle, FingerCurl.FullCurl, 1.0);
pointUpGesture.addCurl(Finger.Ring, FingerCurl.FullCurl, 1.0);
pointUpGesture.addCurl(Finger.Pinky, FingerCurl.FullCurl, 1.0);
pointUpGesture.addCurl(Finger.Thumb, FingerCurl.HalfCurl, 0.8);

// ============= FIST (SORRY) =============
const fistGesture = new GestureDescription('SORRY');
fistGesture.addCurl(Finger.Thumb, FingerCurl.HalfCurl, 1.0);
fistGesture.addCurl(Finger.Index, FingerCurl.FullCurl, 1.0);
fistGesture.addCurl(Finger.Middle, FingerCurl.FullCurl, 1.0);
fistGesture.addCurl(Finger.Ring, FingerCurl.FullCurl, 1.0);
fistGesture.addCurl(Finger.Pinky, FingerCurl.FullCurl, 1.0);

// ============= I LOVE YOU (ILY sign) =============
// Thumb, Index, Pinky extended; Middle, Ring curled
const ilyGesture = new GestureDescription('I LOVE YOU');
ilyGesture.addCurl(Finger.Thumb, FingerCurl.NoCurl, 1.0);
ilyGesture.addCurl(Finger.Index, FingerCurl.NoCurl, 1.0);
ilyGesture.addDirection(Finger.Index, FingerDirection.VerticalUp, 0.7);
ilyGesture.addCurl(Finger.Middle, FingerCurl.FullCurl, 1.0);
ilyGesture.addCurl(Finger.Ring, FingerCurl.FullCurl, 1.0);
ilyGesture.addCurl(Finger.Pinky, FingerCurl.NoCurl, 1.0);
ilyGesture.addDirection(Finger.Pinky, FingerDirection.VerticalUp, 0.7);

// ============= HELP (Open hand, fingers together, palm up) =============
// Flat hand pointing left, right or diagonal
const helpGesture = new GestureDescription('HELP');
helpGesture.addCurl(Finger.Index, FingerCurl.NoCurl, 1.0);
helpGesture.addCurl(Finger.Middle, FingerCurl.NoCurl, 1.0);
helpGesture.addCurl(Finger.Ring, FingerCurl.NoCurl, 1.0);
helpGesture.addCurl(Finger.Pinky, FingerCurl.NoCurl, 1.0);
helpGesture.addCurl(Finger.Thumb, FingerCurl.NoCurl, 0.5);

// Allow right directions (right hand)
helpGesture.addDirection(Finger.Index, FingerDirection.HorizontalRight, 0.8);
helpGesture.addDirection(Finger.Middle, FingerDirection.HorizontalRight, 0.8);
helpGesture.addDirection(Finger.Index, FingerDirection.DiagonalUpRight, 0.5);
helpGesture.addDirection(Finger.Middle, FingerDirection.DiagonalUpRight, 0.5);

// Allow left directions (left hand)
helpGesture.addDirection(Finger.Index, FingerDirection.HorizontalLeft, 0.8);
helpGesture.addDirection(Finger.Middle, FingerDirection.HorizontalLeft, 0.8);
helpGesture.addDirection(Finger.Index, FingerDirection.DiagonalUpLeft, 0.5);
helpGesture.addDirection(Finger.Middle, FingerDirection.DiagonalUpLeft, 0.5);

// ============= GOOD (Thumbs up variant — already covered by YES) =============
// We use a slightly different definition: relaxed thumb up
const goodGesture = new GestureDescription('GOOD');
goodGesture.addCurl(Finger.Thumb, FingerCurl.NoCurl, 1.0);
goodGesture.addDirection(Finger.Thumb, FingerDirection.VerticalUp, 0.8);
goodGesture.addDirection(Finger.Thumb, FingerDirection.DiagonalUpRight, 0.5);
goodGesture.addCurl(Finger.Index, FingerCurl.FullCurl, 1.0);
goodGesture.addCurl(Finger.Middle, FingerCurl.FullCurl, 1.0);
goodGesture.addCurl(Finger.Ring, FingerCurl.FullCurl, 0.8);
goodGesture.addCurl(Finger.Pinky, FingerCurl.HalfCurl, 0.8);

// ============= BAD (Pointing down) =============
const badGesture = new GestureDescription('BAD');
badGesture.addCurl(Finger.Index, FingerCurl.NoCurl, 1.0);
badGesture.addDirection(Finger.Index, FingerDirection.VerticalDown, 1.0);
badGesture.addCurl(Finger.Middle, FingerCurl.FullCurl, 1.0);
badGesture.addCurl(Finger.Ring, FingerCurl.FullCurl, 1.0);
badGesture.addCurl(Finger.Pinky, FingerCurl.FullCurl, 1.0);
badGesture.addCurl(Finger.Thumb, FingerCurl.HalfCurl, 0.5);

// ============= ROCK ON / HORNS (STOP / WAIT - for variety) =============
const stopGesture = new GestureDescription('STOP');
stopGesture.addCurl(Finger.Thumb, FingerCurl.NoCurl, 0.5);
stopGesture.addCurl(Finger.Index, FingerCurl.NoCurl, 1.0);
stopGesture.addDirection(Finger.Index, FingerDirection.VerticalUp, 0.7);
stopGesture.addCurl(Finger.Middle, FingerCurl.FullCurl, 1.0);
stopGesture.addCurl(Finger.Ring, FingerCurl.FullCurl, 1.0);
stopGesture.addCurl(Finger.Pinky, FingerCurl.NoCurl, 1.0);
stopGesture.addDirection(Finger.Pinky, FingerDirection.VerticalUp, 0.7);

// Export all gestures
export const gestures = [
  helloGesture,
  thumbsUpGesture,
  thumbsDownGesture,
  victoryGesture,
  pointUpGesture,
  fistGesture,
  ilyGesture,
  helpGesture,
  goodGesture,
  badGesture,
  stopGesture,
];

// Gesture emoji mapping for UI
export const gestureEmojis = {
  'HELLO': '👋',
  'YES': '👍',
  'NO': '👎',
  'THANK YOU': '✌️',
  'PLEASE': '☝️',
  'SORRY': '✊',
  'I LOVE YOU': '🤟',
  'HELP': '🤚',
  'GOOD': '👍',
  'BAD': '👇',
  'STOP': '🤘',
};

// Gesture color mapping
export const gestureColors = {
  'HELLO': '#6366f1',
  'YES': '#10b981',
  'NO': '#f43f5e',
  'THANK YOU': '#8b5cf6',
  'PLEASE': '#06b6d4',
  'SORRY': '#f59e0b',
  'I LOVE YOU': '#ec4899',
  'HELP': '#f97316',
  'GOOD': '#10b981',
  'BAD': '#ef4444',
  'STOP': '#a855f7',
};
