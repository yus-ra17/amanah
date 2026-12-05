/**
 * Sign dictionary for the cartoon guide.
 *
 * EMPTY ON PURPOSE. Each entry turns one word into real arm movements. It must be defined
 * together with deaf Ethiopian Sign Language (ESL) signers and checked by them. Made-up
 * signs would mislead deaf users, so until a word is here the cartoon only uses
 * ordinary presenting gestures and the caption carries the meaning.
 *
 * A pose sets each arm as [shoulder, elbow] in degrees: 0 = arm hanging down.
 * Her right arm is on the viewer's left (L) and her left arm on the viewer's right (R).
 * L: positive swings the arm out and up to the side; R: negative does the same.
 *
 * Example shape (NOT a real sign):
 *   help: [{ L: [-20, -100], R: [20, 100], hold: 500 }, { L: [-30, -120], R: [30, 120], hold: 500 }],
 */
export type SignPose = {
  L: [number, number];
  R: [number, number];
  /** milliseconds to hold this pose */
  hold?: number;
};

/** Keys are lower-case words in any language (Amharic, English, Afaan Oromoo, …). */
export const LEXICON: Record<string, SignPose[]> = {};
