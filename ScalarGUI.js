import GUICore from './GUICore.js';
import GUITypes from './GUITypes.js';
import ScalarModule from '../SyncModules/ScalarModule.js';

/**
 * Slider from 0 to 1.
 */
export default class ScalarGUI extends GUICore {
	static type = ScalarModule.type;

	/**
	 * @param {ScalarModule} module
	 * @param {Object} parent - lil-gui instance or folder
	 */
	constructor ( module, parent ) {
		super( module, parent );

		this.params.value = module.value;

		this.folder.add( this.params, 'value', 0, 1, 0.01 )
		.onChange( this.#controlValue.bind( this ) )
		.listen( );
	}

	setCallbacks ( ) {
		super.setCallbacks( );

		this.listen( this.module.commands.updateValue,
			( { value } ) => this.#updateValue( value )
		);
	}

	/** @param {number} value */
	#updateValue ( value ) {
		this.params.value = value;
	}

	/** @param {number} value */
	#controlValue ( value ) {
		this.module.updateValue( value, true );
	}
}

GUITypes.register( ScalarGUI );
