import GUICore from './GUICore.js';
import GUITypes from './GUITypes.js';
import Vector3Module from '../SyncModules/Vector3Module.js';

/**
 * x, y, z sliders from -10 to 10.
 */
export default class Vector3GUI extends GUICore {
	static type = Vector3Module.type;

	/**
	 * @param {Vector3Module} module
	 * @param {Object} parent - lil-gui instance or folder
	 */
	constructor ( module, parent ) {
		super( module, parent );

		this.params.vector = { x: 0, y: 0, z: 0 };
		this.#updateVector( module.vector );

		this.folder.add( this.params.vector, 'x', -10, 10, 0.01 ).listen( );
		this.folder.add( this.params.vector, 'y', -10, 10, 0.01 ).listen( );
		this.folder.add( this.params.vector, 'z', -10, 10, 0.01 ).listen( );
		this.folder.onChange( ( ) => {
			this.#controlVector( [
				this.params.vector.x,
				this.params.vector.y,
				this.params.vector.z,
			] );
		} );
	}

	setCallbacks ( ) {
		super.setCallbacks( );

		this.listen( this.module.commands.updateVector,
			( { vector } ) => this.#updateVector( vector )
		);
	}

	/** @param {number[]} vector - vec3 */
	#updateVector ( vector ) {
		this.params.vector.x = vector[ 0 ];
		this.params.vector.y = vector[ 1 ];
		this.params.vector.z = vector[ 2 ];
	}

	/** @param {number[]} vector - vec3 */
	#controlVector ( vector ) {
		this.module.updateVector( vector, true );
	}
}

GUITypes.register( Vector3GUI );
