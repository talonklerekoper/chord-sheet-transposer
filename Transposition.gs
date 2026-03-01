/**
 * Represents a note name in a chord line that can be transposed into a new key.
 * @class
 */
class TransposableNoteName {

  /**
   * Create a transposable note name.
   * @param {string} original_note_name - The note name in the original chord sheet.
   */
  constructor(original_note_name) {

    /**
     * The note name in the original chord sheet.
     * @type {string}
     */
    this.original_note_name = original_note_name
  }

  /**
   * @param {string} new_key_name - The new key name.
   * @param {number} tone_adjustment - The value to adjust the tone by.
   * @returns {string} The the new note name.
   */
  to_string(new_key_name, tone_adjustment) {
    return tone_to_note_name(adjust_tone(note_name_to_tone(this.original_note_name), tone_adjustment), new_key_name)
  }

  /**
   * @param {string} new_string_representation - The new note name. Should be retrieved through to_string().
   * @param {Function} note_name_width_function - The note_name_width function to use. See the commentary at the top of Music.gs for more details.
   * @returns {number} The width adjustment necessary after converting to the new note name.
   */
  width_adjustment_update(new_string_representation, note_name_width_function) {
    return note_name_width_function(this.original_note_name) - note_name_width_function(new_string_representation)
  }

}

/**
 * Represents a chord modifier in a chord line that can be transposed into a new key.
 * @class
 */
class TransposableChordModifier {

  /**
   * Create a transposable chord modifier.
   * @param {string} original_chord_modifier - The chord modifier in the original chord sheet.
   */
  constructor(original_chord_modifier) {

    /**
     * The chord modifier in the original chord sheet.
     * @type {string}
     */
    this.original_chord_modifier = original_chord_modifier;

  }

  /**
   * @returns {string} The chord modifier.
   */
  to_string() {
    return this.original_chord_modifier;
  }

}

/**
 * Represents a string of spaces in a chord line that can be transposed into a new key.
 * @class
 */
class TransposableSpace {

  /**
   * Create a transposable space.
   * @param {string} former_spaces - The string of spaces in the original chord sheet.
   */
  constructor(former_spaces) {

    /**
     * The length of the string of spaces in the original chord sheet.
     * @type {number}
     */
    this.former_length = former_spaces.length;

  }

  /**
   * @param {number} pending_width_adjustment - The chord line's pending width adjustment.
   * @returns {string} The new string of spaces.
   */
  to_string(pending_width_adjustment) {
    const new_length = Math.max(1, Math.round(this.former_length + pending_width_adjustment));
    return "".padStart(new_length, " ");
  }

  /**
   * @param {string} new_string_representation - The new string of spaces. Should be retrieved through to_string().
   * @returns {number} The width adjustment necessary after converting to the new string of spaces.
   */
  width_adjustment_update(new_string_representation) {
    return this.former_length - new_string_representation.length;
  }

}

/**
 * Represents a chord line that can be transposed into a new key.
 * @class
 */
class TransposableChordLine {

  /**
   * Create a transposable chord line.
   * @param {number} line_index - The index of the line in the chord sheet's paragraphs.
   * @param {string} original_chord_line - The chord line in the original chord sheet.
   * @param {boolean[]} original_chord_modifier_indices - The original chord line's chord modifier indices. See the commentary at the top of LineParsing.gs for more details.
   */
  constructor(line_index, original_chord_line, original_chord_modifier_indices) {

    /**
     * The index of the line in the chord sheet's paragraphs.
     * @type {number}
     */
    this.line_index = line_index;

    /**
     * The list of each element present in the chord line. An "element" can be a note name, a chord modifier, or a string of spaces.
     * @type {(TransposableNoteName|TransposableChordModifier|TransposableSpace)[]}
     */
    this.elements = [];

    let i = 0;
    while (i < original_chord_line.length) {
      const start_index = i;
      i = end_index_note_name(original_chord_line, i);
      if (i != start_index) {
        this.elements.push(new TransposableNoteName(original_chord_line.slice(start_index, i)));
        continue;
      }
      i = end_index_chord_modifiers(original_chord_line, i, original_chord_modifier_indices);
      if (i != start_index) {
        this.elements.push(new TransposableChordModifier(original_chord_line.slice(start_index, i)));
        continue;
      }
      i = end_index_space(original_chord_line, i);
      if (i != start_index) {
        this.elements.push(new TransposableSpace(original_chord_line.slice(start_index, i)));
        continue;
      }
    }
  }

  /**
   * @param {string} original_key_name - The key name of the original chord sheet.
   * @param {string} new_key_name - The new key name.
   * @param {Function} note_name_width_function - The note_name_width function to use. See the commentary at the top of Music.gs for more details.
   * @returns {string} The new chord line.
   */
  to_string(original_key_name, new_key_name, note_name_width_function) {
    let result = "";
    const tone_adjustment = note_name_to_tone(new_key_name) - note_name_to_tone(original_key_name)
    let pending_width_adjustment = 0;
    for (const element of this.elements) {
      if (element instanceof TransposableNoteName) {
        const new_string_representation = element.to_string(new_key_name, tone_adjustment);
        result += new_string_representation;
        pending_width_adjustment += element.width_adjustment_update(new_string_representation, note_name_width_function);
      } else if (element instanceof TransposableChordModifier) {
        const new_string_representation = element.to_string()
        result += new_string_representation
      } else if (element instanceof TransposableSpace) {
        const new_string_representation = element.to_string(pending_width_adjustment);
        result += new_string_representation;
        pending_width_adjustment += element.width_adjustment_update(new_string_representation);
      }
    }
    return result;
  }

}

/**
 * Represents a chord sheet that can be transposed into a new key.
 * @class
 */
class TransposableChordSheet {

  /**
   * @param {DocumentApp.Document} original_document - The original chord sheet.
   * @param {string[]} custom_chord_modifiers - A list of chord modifiers that are used in the chord sheet but not included in `standard_chord_modifiers`.
   */
  constructor(original_document, custom_chord_modifiers) {

    /**
     * The list of transposable chord lines.
     * @type {TransposableChordLine[]}
     */
    this.transposable_chord_lines = [];

    const paragraphs = original_document.getBody().getParagraphs();
    for (let i = 0; i < paragraphs.length; i++) {
      const text = paragraphs[i].getText();
      const chord_modifier_indices = get_chord_modifier_indices(text, custom_chord_modifiers);
      if (is_chord_line(text, chord_modifier_indices)) {
        this.transposable_chord_lines.push(new TransposableChordLine(i, text, chord_modifier_indices));
      }
    }

  }

  /**
   * Transpose the chord sheet.
   * @param {DocumentApp.Document} new_document - The chord sheet to transpose. Should be a copy of the original chord sheet.
   * @param {string} original_key_name - The key name of the original chord sheet.
   * @param {string} new_key_name - The name of the key to transpose to.
   * @param {Function} note_name_width_function - The note_name_width function to use. See the commentary at the top of Music.gs for more details.
   * @returns {void}
   */
  transpose(new_document, original_key_name, new_key_name, note_name_width_function) {
    const paragraphs = new_document.getBody().getParagraphs();
    for (const transposable_chord_line of this.transposable_chord_lines) {
      // Using setText() alone does not preserve formatting. Each of the following steps is necessary.
      // Get the text.
      const text = paragraphs[transposable_chord_line.line_index].editAsText();
      // Get the formatting.
      const text_attributes = text.getAttributes();
      // Simplify the formatting data.
      delete text_attributes.HEADING;
      // Set the text.
      text.setText(transposable_chord_line.to_string(original_key_name, new_key_name, note_name_width_function));
      // Set the formatting.
      text.setAttributes(text_attributes);
    }
  }

}
