import DirectionalLightModule from '../SyncModules/lights/DirectionalLightModule.js';
import LightGUI from './LightGUI.js';
import GUITypes from './GUITypes.js';

/**
 * Light, plus the target x, y, z sliders from -10 to 10.
 */
export default class DirectionalLightGUI extends LightGUI {
	static type = DirectionalLightModule.type;
	static maxIntensity = 10;

	/**
	 * @param {DirectionalLightModule} module
	 * @param {Object} parent - lil-gui instance or folder
	 */
	constructor ( module, parent ) {
		super( module, parent );

		this.params.target = { x: 0, y: 0, z: 0 };
		this.#setTarget( module.target );

		this.targetFolder = this.lightFolder.addFolder( "Target" );
		this.targetFolder.add( this.params.target, 'x', -10, 10, 0.01 );
		this.targetFolder.add( this.params.target, 'y', -10, 10, 0.01 );
		this.targetFolder.add( this.params.target, 'z', -10, 10, 0.01 );
		this.targetFolder.onChange( ( ) => {
			this.#controlTarget( [
				this.params.target.x,
				this.params.target.y,
				this.params.target.z,
			] );
		} );
	}

	setCallbacks ( ) {
		super.setCallbacks( );

		this.listen( this.module.commands.setTarget,
			( { target } ) => this.#setTarget( target )
		);
	}

	/** @param {number[]} target - vec3 */
	#setTarget ( target ) {
		this.params.target.x = target[ 0 ];
		this.params.target.y = target[ 1 ];
		this.params.target.z = target[ 2 ];
	}

	/** @param {number[]} target - vec3 */
	#controlTarget ( target ) {
		this.module.setTarget( target, true );
	}
}

GUITypes.register( DirectionalLightGUI );
