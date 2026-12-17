import SliderModule from "../SyncModules/menu/SliderModule.js";
import GUICore from "./GUICore.js";
import GUITypes from './GUITypes.js';

/// slider steps when the range is continuous ( step 0 )
const CONTINUOUS_STEPS = 1000;

/**
 * Slider following the module range.
 */
export default class SliderGUI extends GUICore {
	static type = SliderModule.type;

	#valueController;

	/**
	 * @param {SliderModule} module
	 * @param {Object} parent - lil-gui instance or folder
	 */
	constructor ( module, parent ) {
		super( module, parent );

		this.params.value = module.value;
		this.#valueController = this.folder.add( this.params, "value" )
		.onChange( this.#controlValue.bind( this ) );
		this.#setRange( module );
	}

	setCallbacks ( ) {
		super.setCallbacks( );

		this.listen( this.module.commands.updateValue,
			( { value } ) => { this.params.value = value }
		);
		this.listen( this.module.commands.setRange,
			( range ) => this.#setRange( range )
		);
	}

	/** @param {{ min: number, max: number, step: number }} range */
	#setRange ( { min, max, step } ) {
		this.#valueController?.min( min ).max( max )
		.step( step > 0 ? step : ( max - min ) / CONTINUOUS_STEPS );
	}

	/** @param {number} value */
	#controlValue ( value ) {
		this.module.updateValue( value, true );
	}
}

GUITypes.register( SliderGUI );
