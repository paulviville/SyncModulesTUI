import ObjectGUI from "./ObjectGUI.js";
import NoteModule from "../SyncModules/values/NoteModule.js";
import GUITypes from './GUITypes.js';

/**
 * Object, plus the "Note" folder: text area ( line breaks allowed ), synced on each keystroke.
 */
export default class NoteGUI extends ObjectGUI {
	static type = NoteModule.type;

	#textArea;

	/**
	 * @param {NoteModule} module
	 * @param {Object} parent - lil-gui instance or folder
	 */
	constructor ( module, parent ) {
		super( module, parent );

		const noteFolder = this.folder.addFolder( "Note" );

		/// lil-gui text fields are single line
		this.#textArea = document.createElement( "textarea" );
		this.#textArea.rows = 4;
		this.#textArea.placeholder = "text";
		this.#textArea.setAttribute( "aria-label", "text" );
		this.#textArea.style.cssText = `display: block; box-sizing: border-box; width: calc( 100% - 8px ); margin: 4px; padding: 4px;
			resize: vertical; border: none; border-radius: var( --widget-border-radius ); font: inherit;
			color: var( --string-color ); background: var( --widget-color );`;
		this.#textArea.addEventListener( "input", ( ) => this.#controlText( this.#textArea.value ) );
		noteFolder.$children.appendChild( this.#textArea );

		this.#updateText( module.text );
	}

	setCallbacks ( ) {
		super.setCallbacks( );

		this.listen( this.module.commands.updateText,
			( { text } ) => this.#updateText( text )
		);
	}

	/** @param {string} text */
	#updateText ( text ) {
		/// setting the value moves the cursor to the end
		if ( this.#textArea.value != text ) {
			this.#textArea.value = text;
		}
	}

	/** @param {string} text */
	#controlText ( text ) {
		this.module.updateText( text, true );
	}
}

GUITypes.register( NoteGUI );
