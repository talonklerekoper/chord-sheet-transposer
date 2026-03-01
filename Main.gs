/*
 * This project does not have a user interface.
 * Call a transposition function from main(), or write a new transposition function for custom behavior.
 */

/**
 * This is a template main() that performs a basic transposition.
 * Edit as desired.
 */
function main() {
  const original_document_id = "ORIGINAL-DOCUMENT-ID";
  const original_key_name = "C";
  const new_key_name = "G";
  const custom_chord_modifiers = [];
  const note_name_width_function = note_name_width_arial
  transpose(original_document_id, original_key_name, new_key_name, custom_chord_modifiers, note_name_width_function);
}

/**
 * Transpose a chord sheet into a new key. Place the new file in the same folder as the original one.
 * @param {string} original_document_id - The Drive file ID of the original chord sheet.
 * @param {string} original_key_name - The key name of the original chord sheet.
 * @param {string} new_key_name - The new key name.
 * @param {string} custom_chord_modifiers - A list of chord modifiers that are used in the chord sheet but not included in `standard_chord_modifiers`.
 * @param {Function} note_name_width_function - The note_name_width function to use. See the commentary at the top of Music.gs for more details.
 * @return {void}
 */
function transpose(original_document_id, original_key_name, new_key_name, custom_chord_modifiers, note_name_width_function) {
  let original_file = null;
  let original_document = null;
  try {
    original_file = DriveApp.getFileById(original_document_id);
    original_document = DocumentApp.openById(original_document_id);
  } catch {
    console.log("Failed to retrieve file by ID.");
    return;
  }
  const destination_folder = original_file.getParents().next();
  const new_file = original_file.makeCopy(original_file.getName() + " - " + new_key_name, destination_folder);
  const new_document = DocumentApp.openById(new_file.getId());
  const transposable_chord_sheet = new TransposableChordSheet(original_document, custom_chord_modifiers);
  transposable_chord_sheet.transpose(new_document, original_key_name, new_key_name, note_name_width_function);
}
