/*
 * Terminology:
 *   A "chord sheet" is a Google Doc that represents the chords and lyrics of a song.
 *   A "line" is a string that represents a line of text from a chord sheet.
 *   A "chord line" is a line that contains only musical chords and spaces (" ").
 * 
 * Code Design: Chord Modifier Indices:
 *   Each unique line has a set of "chord modifier indices". These are the indices of the line that contain chord modifiers.
 *   In the code, chord_modifier_indices is a list of booleans. It has a length equal to that of its associated line.
 *   It is constructed such that chord_modifier_indices[idx] is true if idx is a chord modifier index of its associated line.
 *   chord_modifier_indices is only used in the end_index_chord_modifiers function, but since it is computationally complex
 *   to find for any given line, it is passed around with the line itself to reduce duplicate computation.
 */

/**
 * @param {string} line - The line.
 * @param {boolean[]} chord_modifier_indices - The line's chord modifier indices. See the commentary at the top of this file for more details.
 * @returns {boolean} True if the line is a chord line.
 */
function is_chord_line(line, chord_modifier_indices) {
  let i = 0;
  do {
    const start_index = i;
    i = end_index_note_name(line, i)
    i = end_index_chord_modifiers(line, i, chord_modifier_indices)
    i = end_index_space(line, i)
    if (i == start_index) {
      return false;
    }
  } while (i < line.length);
  return true;
}

/**
 * @param {string} line - The line.
 * @param {number} start_index - The first index to check.
 * @returns {number} The first index after a note name starting at `start_index`.
 */
function end_index_note_name(line, start_index) {
  let i = start_index;
  if (i < line.length && note_name_letters.includes(line[i])) {
    i++;
    if (i < line.length && accidentals.includes(line[i])) {
      i++;
    }
  }
  return i;
}

/**
 * @param {string} line - The line.
 * @param {number} start_index - The first index to check.
 * @param {boolean[]} chord_modifier_indices - The line's chord modifier indices. See the commentary at the top of this file for more details.
 * @returns {number} The first index after chord modifiers starting at `start_index`.
 */
function end_index_chord_modifiers(line, start_index, chord_modifier_indices) {
  let i = start_index;
  while (i < line.length && chord_modifier_indices[i]) {
    i++;
  }
  return i;
}

/**
 * @param {string} line - The line.
 * @param {number} start_index - The first index to check.
 * @returns {number} The first index after spaces (" ") starting at `start_index`.
 */
function end_index_space(line, start_index) {
  let i = start_index;
  while (i < line.length && line[i] == " ") {
    i++;
  }
  return i;
}

/**
 * @param {string} line - The line.
 * @param {string[]} custom_chord_modifiers - A list of chord modifiers that are used in the chord sheet but not included in `standard_chord_modifiers`.
 * @returns {boolean[]} The line's chord modifier indices. See the commentary at the top of this file for more details.
 */
function get_chord_modifier_indices(line, custom_chord_modifiers) {
  const valid_chord_modifiers = standard_chord_modifiers.concat(custom_chord_modifiers);
  let result = new Array(line.length).fill(false);
  for (const chord_modifier of valid_chord_modifiers) {
    let i = line.indexOf(chord_modifier);
    while (i != -1) {
      result.fill(true, i, i + chord_modifier.length);
      i = line.indexOf(chord_modifier, i + chord_modifier.length);
    }
  }
  return result;
}
