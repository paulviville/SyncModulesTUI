import GUICore from './GUICore.js';
import GUITypes from './GUITypes.js';
import TextModule from '../SyncModules/TextModule.js';

/**
 * Text field, synced on each keystroke.
 */
export default class TextGUI extends GUICore {
	static type = TextModule.type;

	/**
	 * @param {TextModule} module
	 * @param {Object} parent - lil-gui instance or folder
	 */
	constructor ( module, parent ) {
		super( module, parent );

		this.params.text = module.text ?? "";

		this.folder.add( this.params, 'text' )
		.onChange( this.#controlText.bind( this ) )
		.listen( );
	}

	setCallbacks ( ) {
		super.setCallbacks( );

		this.listen( this.module.commands.updateText,
			( { text } ) => this.#updateText( text )
		);
	}

	/** @param {string} text */
	#updateText ( text ) {
		this.params.text = text;
	}

	/** @param {string} text */
	#controlText ( text ) {
		this.module.updateText( text, true );
	}
}

GUITypes.register( TextGUI );
