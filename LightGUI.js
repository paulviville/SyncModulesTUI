import LightModule from '../SyncModules/lights/LightModule.js';
import ObjectGUI from './ObjectGUI.js';
import GUITypes from './GUITypes.js';

/**
 * Object, plus light color and intensity in the Light folder ( lightFolder, used by children ).
 */
export default class LightGUI extends ObjectGUI {
	static type = LightModule.type;

	/// intensity slider maximum, by light type
	static maxIntensity = 100;

	lightFolder;

	/**
	 * @param {LightModule} module
	 * @param {Object} parent - lil-gui instance or folder
	 */
	constructor ( module, parent ) {
		super( module, parent );

		this.params.intensity = module.intensity;
		this.params.color = module.color.slice( 0, 3 );

		this.lightFolder = this.folder.addFolder( "Light" );
		const colorParam = this.lightFolder.addColor( this.params, "color" );
		const intensityParam = this.lightFolder.add( this.params, "intensity", 0, this.constructor.maxIntensity, 0.01 );

		colorParam.onChange( ( ) => { this.#controlColor( this.params.color ) } );
		intensityParam.onChange( ( ) => { this.#controlIntensity( this.params.intensity ) } );
	}
	
	setCallbacks ( ) {
		super.setCallbacks( );

		this.listen( this.module.commands.setColor,
			( { color } ) => this.#setColor( color ) 
		);

		this.listen( this.module.commands.setIntensity,
			( { intensity } ) => this.#setIntensity( intensity ) 
		);
	}

	/** @param {number} intensity */
	#setIntensity ( intensity ) {
		this.params.intensity = intensity;
	}

	/** @param {number[]} color - rgb, 0 to 1 */
	#setColor ( color ) {
		this.params.color.forEach( ( _, i ) => this.params.color[ i ] = color[ i ] || 0 );
	}

	/** @param {number} intensity */
	#controlIntensity ( intensity ) {
		this.module.setIntensity( intensity, true );
	}

	/** @param {number[]} color - rgb, 0 to 1 */
	#controlColor ( color ) {
		this.module.setColor( [ ...color ], true );
	}
}

GUITypes.register( LightGUI );
