/*
 * Terminology:
 *   A "key" is a musical key.
 *   A "note name" is a string that represents a musical note name. Examples: "A", "C#", "Eb".
 *   A "key name" is a note name that represents a key. Examples: "A", "C#", "Eb".
 *   A "tone" is a number that represents the pitch of a musical note. It is on a scale from 0 to 11, inclusive, starting at A = 0 and ending at G#/Ab = 11.
 *   A "scale" is a list of note names. It has length 12. The index of each note name is equal to its corresponding tone. A scale may omit a tone by having null at the corresponding index.
 *   An "accidental" is a string that represents a musical accidental. It is either "b" or "#".
 *   A "chord modifier" is a string that represents text placed after a note name to further specify a musical chord. Examples: "m", "7", or "sus".
 * 
 * Code Design: Note Name Width:
 *   The note_name_width functions return the "width" of a note name, which refers to how many spaces (" ") would be required to fill the same horizontal space in a Google Doc.
 *   Since this varies by font, the note_name_width functions are specific to a font, and the numbers used in each one are determined experimentally.
 *   If support for a new font is needed, add a new note_name_width function.
 */

/**
 * Represents a key.
 * @class
 */
class Key {

  /**
   * Create a key.
   * @param {string} accidental - The accidental used throughout all note names in the scale.
   * @param {string[]} scale - The scale.
   */
  constructor(accidental, scale) {

    /**
     * The accidental used throughout all note names in the scale.
     * @type {string}
     */
    this.accidental = accidental;

    /**
     * The scale.
     * @type {string[]}
     */
    this.scale = scale;

  }

  /**
   * @param {number} tone - The tone.
   * @returns {boolean} True if the tone is in the scale.
   */
  includes(tone) {
    return this.scale[tone] != null;
  }

}

/**
 * The list of all valid key names.
 * @type {string[]}
 */
const key_names = ["Ab", "A", "Bb", "B", "Cb", "C", "C#", "Db", "D", "Eb", "E", "F", "F#", "Gb", "G"];

/**
 * A "dictionary" which maps each key name to its corresponding key.
 */
const keys = {
  //                  0     1     2     3     4     5     6     7     8     9     10    11
  "Ab": new Key("b", [null, "Bb", null, "C",  "Db", null, "Eb", null, "F",  null, "G",  "Ab"]),
  "A":  new Key("#", ["A",  null, "B",  null, "C#", "D",  null, "E",  null, "F#", null, "G#"]),
  "Bb": new Key("b", ["A",  "Bb", null, "C",  null, "D",  "Eb", null, "F",  null, "G",  null]),
  "B":  new Key("#", [null, "A#", "B",  null, "C#", null, "D#", "E",  null, "F#", null, "G#"]),
  "Cb": new Key("b", [null, "Bb", "Cb", null, "Db", null, "Eb", "Fb", null, "Gb", null, "Ab"]),
  "C":  new Key("#", ["A",  null, "B",  "C",  null, "D",  null, "E",  "F",  null, "G",  null]),
  "C#": new Key("#", [null, "A#", null, "B#", "C#", null, "D#", null, "E#", "F#", null, "G#"]),
  "Db": new Key("b", [null, "Bb", null, "C",  "Db", null, "Eb", null, "F",  "Gb", null, "Ab"]),
  "D":  new Key("#", ["A",  null, "B",  null, "C#", "D",  null, "E",  null, "F#", "G",  null]),
  "Eb": new Key("b", [null, "Bb", null, "C",  null, "D",  "Eb", null, "F",  null, "G",  "Ab"]),
  "E":  new Key("#", ["A",  null, "B",  null, "C#", null, "D#", "E",  null, "F#", null, "G#"]),
  "F":  new Key("b", ["A",  "Bb", null, "C",  null, "D",  null, "E",  "F",  null, "G",  null]),
  "F#": new Key("#", [null, "A#", "B",  null, "C#", null, "D#", null, "E#", "F#", null, "G#"]),
  "Gb": new Key("b", [null, "Bb", "Cb", null, "Db", null, "Eb", null, "F",  "Gb", null, "Ab"]),
  "G":  new Key("#", ["A",  null, "B",  "C",  null, "D",  null, "E",  null, "F#", "G",  null]),
};

/**
 * A "dictionary" which maps each accidental to a "default" scale.
 * Each scale prioritizes natural note names first, followed by note names which use the specified accidental.
 * Used to resolve note names that are outside of a key's scale.
 */
const accidental_scales = {
  //    0    1     2    3    4     5    6     7    8    9     10   11
  "b": ["A", "Bb", "B", "C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab"],
  "#": ["A", "A#", "B", "C", "C#", "D", "D#", "E", "F", "F#", "G", "G#"],
};

/**
 * The list of all letters used to make note names.
 * @type {string[]}
 */
const note_name_letters = ["A", "B", "C", "D", "E", "F", "G"];

/**
 * The list of all accidentals.
 * @type {string[]}
 */
const accidentals = ["b", "#"];

/**
 * A list of many standard chord modifiers.
 * If support for another chord modifier is needed, edit this list or use a function's `custom_chord_modifiers` parameter.
 * @type {string[]}
 */
const standard_chord_modifiers = ["maj", "m", "add", "sus", "2", "4", "5", "6", "7", "9", "11", "13", "/"];

/**
 * @param {string} tone - The tone.
 * @param {string} key_name - The key name.
 * @returns {string} The note name of the tone as represented in the corresponding key.
 */
function tone_to_note_name(tone, key_name) {
  const key = keys[key_name];
  if (key.includes(tone)) {
    return key.scale[tone];
  } else {
    return accidental_scales[key.accidental][tone];
  }
}

/**
 * @param {string} note_name - The note name.
 * @returns {number} The tone represented by the note name.
 */
function note_name_to_tone(note_name) {
  let result = 0;
  for (const character of note_name) {
    if (character == "A") {
      result = 0;
    } else if (character == "B") {
      result = 2;
    } else if (character == "C") {
      result = 3;
    } else if (character == "D") {
      result = 5;
    } else if (character == "E") {
      result = 7;
    } else if (character == "F") {
      result = 8;
    } else if (character == "G") {
      result = 10;
    } else if (character == "b") {
      result = adjust_tone(result, -1);
    } else if (character == "#") {
      result = adjust_tone(result, 1);
    }
  }
  return result;
}

/**
 * @param {number} tone - The tone.
 * @param {number} tone_adjustment - The value to adjust the tone by.
 * @returns {number} `tone + tone_adjustment`, adjusted as necessary to stay in [0, 11].
 */
function adjust_tone(tone, tone_adjustment) {
  let result = tone + tone_adjustment;
  result %= 12;
  if (result < 0) {
    result += 12;
  }
  return result;
}

/**
 * A note_name_width function for any monospace font. See the commentary at the top of this file for more details.
 * @param {string} note_name - The note name.
 * @returns {number} The note name's width.
 */
function note_name_width_monospace(note_name) {
  return note_name.length;
}

/**
 * A note_name_width function for Arial. See the commentary at the top of this file for more details.
 * @param {string} note_name - The note name.
 * @returns {number} The note name's width.
 */
function note_name_width_arial(note_name) {
  let result = 0;
  for (const character of note_name) {
    if (["G"].includes(character)) {
      result += (14 / 5);
    } else if (["C", "D"].includes(character)) {
      result += (13 / 5);
    } else if (["A", "B", "E"].includes(character)) {
      result += (12 / 5);
    } else if (["F"].includes(character)) {
      result += (11 / 5);
    } else if (["b", "#"].includes(character)) {
      result += (2 / 1)
    }
  }
  return result;
}
