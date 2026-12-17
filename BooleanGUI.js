import BooleanModule from "../SyncModules/values/BooleanModule.js";
import GUICore from "./GUICore.js";
import GUITypes from './GUITypes.js';

/**
 * Checkbox ( also used by ToggleModule ).
 */
export default class BooleanGUI extends GUICore {
	static type = BooleanModule.type;

	/**
	 * @param {BooleanModule} module
	 * @param {Object} parent - lil-gui instance or folder
	 */
	constructor ( module, parent ) {
		super( module, parent );

		this.params.value = module.value;
		this.folder.add( this.params, "value" )
		.onChange( this.#controlValue.bind( this ) );
	}

	setCallbacks ( ) {
		super.setCallbacks( );

		this.listen( this.module.commands.setValue,
			( { value } ) => this.#setValue( value )
		);
	}

	/** @param {boolean} value */
	#setValue ( value ) {
		this.params.value = value;
	}

	/** @param {boolean} value */
	#controlValue ( value ) {
		this.module.setValue( value, true );
	}
}

GUITypes.register( BooleanGUI );
