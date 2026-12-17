import OPrimitiveModule from '../SyncModules/objects/OPrimitiveModule.js';
import ObjectGUI from './ObjectGUI.js';
import GUITypes from './GUITypes.js';

/**
 * Transform, plus primitive type, color and alpha.
 */
export default class OPrimitiveGUI extends ObjectGUI {
	static type = OPrimitiveModule.type;

	/**
	 * @param {OPrimitiveModule} module
	 * @param {Object} parent - lil-gui instance or folder
	 */
	constructor ( module, parent ) {
		super( module, parent );

		const primitiveTypes = Object.keys( module.primitiveTypes );

		this.params.primitive = module.primitive;
		const color = module.color;
		this.params.color = color.slice( 0, 3 );
		this.params.alpha = color[ 3 ];

		const primitiveFolder = this.folder.addFolder( "Primitive" );
		const primitiveParam = primitiveFolder.add( this.params, "primitive", primitiveTypes );
		const colorParam = primitiveFolder.addColor( this.params, "color" );
		const alphaParam = primitiveFolder.add( this.params, "alpha", 0, 1, 0.01 );

		colorParam.onChange( ( ) => { this.#controlColor( this.params.color, this.params.alpha ) } );
		alphaParam.onChange( ( ) => { this.#controlColor( this.params.color, this.params.alpha ) } );
		primitiveParam.onChange( ( ) => this.#controlPrimitive( this.params.primitive ) );
	}
	
	setCallbacks ( ) {
		super.setCallbacks( );

		this.listen( this.module.commands.setPrimitive,
			( { primitive } ) => this.#setPrimitive( primitive ) 
		);

		this.listen( this.module.commands.setColor,
			( { color } ) => this.#setColor( color ) 
		);
	}

	/** @param {string} primitive */
	#setPrimitive ( primitive ) {
		this.params.primitive = primitive;
	}

	/** @param {number[]} color - rgba, 0 to 1 */
	#setColor ( color ) {
		this.params.color.forEach( ( _, i ) => this.params.color[ i ] = color[ i ] ?? 0 );
		this.params.alpha = color[ 3 ];
	}

	/** @param {string} primitive */
	#controlPrimitive ( primitive ) {
		this.module.setPrimitive( primitive, true );
	}

	/**
	 * @param {number[]} color - rgb, 0 to 1
	 * @param {number} alpha
	 */
	#controlColor ( color, alpha ) {
		this.module.setColor( [ ...color, alpha ], true );
	}
}

GUITypes.register( OPrimitiveGUI );
