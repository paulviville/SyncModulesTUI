import ColorModule from "../SyncModules/values/ColorModule.js";
import GUICore from "./GUICore.js";
import GUITypes from './GUITypes.js';

/**
 * Color and alpha ( also used by ColorPickerModule ).
 */
export default class ColorGUI extends GUICore {
	static type = ColorModule.type;

	/**
	 * @param {ColorModule} module
	 * @param {Object} parent - lil-gui instance or folder
	 */
	constructor ( module, parent ) {
		super( module, parent );

		const color = module.color;
		this.params.color = color.slice( 0, 3 );
		this.params.alpha = color[ 3 ];

		this.folder.addColor( this.params, "color" )
		.onChange( ( ) => this.#controlColor( this.params.color, this.params.alpha ) );
		this.folder.add( this.params, "alpha", 0, 1, 0.01 )
		.onChange( ( ) => this.#controlColor( this.params.color, this.params.alpha ) );
	}

	setCallbacks ( ) {
		super.setCallbacks( );

		this.listen( this.module.commands.setColor,
			( { color } ) => this.#setColor( color )
		);
	}

	/** @param {number[]} color - rgba, 0 to 1 */
	#setColor ( color ) {
		this.params.color.forEach( ( _, i ) => this.params.color[ i ] = color[ i ] ?? 0 );
		this.params.alpha = color[ 3 ];
	}

	/**
	 * @param {number[]} color - rgb, 0 to 1
	 * @param {number} alpha
	 */
	#controlColor ( color, alpha ) {
		this.module.setColor( [ ...color, alpha ], true );
	}
}

GUITypes.register( ColorGUI );
