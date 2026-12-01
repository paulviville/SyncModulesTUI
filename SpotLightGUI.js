import SpotLightModule from '../SyncModules/SpotLightModule.js';
import PointLightGUI from './PointLightGUI.js';
import GUITypes from './GUITypes.js';

/**
 * Point light, plus penumbra and angle.
 */
export default class SpotLightGUI extends PointLightGUI {
	static type = SpotLightModule.type;

	/**
	 * @param {SpotLightModule} module
	 * @param {Object} parent - lil-gui instance or folder
	 */
	constructor ( module, parent ) {
		super( module, parent );

		this.params.angle = module.angle;
		this.params.penumbra = module.penumbra;

		const penumbraParam = this.lightFolder.add( this.params, "penumbra", 0, 1, 0.01 ).listen( );
		const angleParam = this.lightFolder.add( this.params, "angle", 0, Math.PI / 2, 0.01 ).listen( );

		penumbraParam.onChange( ( ) => { this.#controlPenumbra( this.params.penumbra ) } );
		angleParam.onChange( ( ) => { this.#controlAngle( this.params.angle ) } );
	}

	setCallbacks ( ) {
		super.setCallbacks( );

		this.listen( this.module.commands.setAngle,
			( { angle } ) => this.#setAngle( angle )
		);
		this.listen( this.module.commands.setPenumbra,
			( { penumbra } ) => this.#setPenumbra( penumbra )
		);
	}

	/** @param {number} penumbra - 0 to 1 */
	#setPenumbra ( penumbra ) {
		this.params.penumbra = penumbra;
	}

	/** @param {number} angle - radians */
	#setAngle ( angle ) {
		this.params.angle = angle;
	}

	/** @param {number} penumbra - 0 to 1 */
	#controlPenumbra ( penumbra ) {
		this.module.setPenumbra( penumbra, true );
	}

	/** @param {number} angle - radians */
	#controlAngle ( angle ) {
		this.module.setAngle( angle, true );
	}
}

GUITypes.register( SpotLightGUI );
