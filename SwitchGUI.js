import SwitchModule from "../SyncModules/values/SwitchModule.js";
import GUICore from "./GUICore.js";
import GUITypes from './GUITypes.js';

/**
 * Checkbox.
 */
export default class SwitchGUI extends GUICore {
	static type = SwitchModule.type;

	
	/**
	 * @param {SwitchModule} module
	 * @param {Object} parent - lil-gui instance or folder
	 */
	constructor ( module, parent ) {
		super ( module, parent );

		this.params.value = module.value; 
		this.folder.add( this.params, "value" )
		.onChange( this.#controlToggle.bind( this ) );
	}

	setCallbacks ( ) {
		super.setCallbacks( );

		this.listen( this.module.commands.toggle,
			( { value } ) => this.#toggle( value )
		);
	}

	/** @param {boolean} value */
	#toggle ( value ) {
		this.params.value = value;
	}

	/** @param {boolean} value */
	#controlToggle ( value ) {
		this.module.toggle( value, true );
	}
}

GUITypes.register( SwitchGUI );
