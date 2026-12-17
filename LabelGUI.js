import LabelModule from "../SyncModules/menu/LabelModule.js";
import GUICore from "./GUICore.js";
import GUITypes from './GUITypes.js';

/**
 * Read-only text.
 */
export default class LabelGUI extends GUICore {
	static type = LabelModule.type;

	/**
	 * @param {LabelModule} module
	 * @param {Object} parent - lil-gui instance or folder
	 */
	constructor ( module, parent ) {
		super( module, parent );

		this.params.text = module.text ?? "";
		this.folder.add( this.params, "text" ).disable( );
	}

	setCallbacks ( ) {
		super.setCallbacks( );

		this.listen( this.module.commands.updateText,
			( { text } ) => { this.params.text = text }
		);
	}
}

GUITypes.register( LabelGUI );
