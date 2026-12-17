import ObjectGUI from "./ObjectGUI.js";
import GUITypes from './GUITypes.js';
import OCameraModule from "../SyncModules/objects/OCameraModule.js";

/**
 * Transform and scene graph, plus fov, aspect, near and far.
 */
export default class OCameraGUI extends ObjectGUI {
	static type = OCameraModule.type;

	/**
	 * @param {OCameraModule} module
	 * @param {Object} parent - lil-gui instance or folder
	 */
	constructor ( module, parent ) {
		super( module, parent );

		this.params.fov = 50;
		this.params.aspect = 4/3;
		this.params.near = 0.1;
		this.params.far = 1;
		this.#updateCamera( module.camera );

		const cameraFolder = this.folder.addFolder( "Camera" );
		cameraFolder.add( this.params, "fov", 10, 170, 1 );
		cameraFolder.add( this.params, "aspect", 0.25, 4, 0.01 );
		cameraFolder.add( this.params, "near", 0.001, 10, 0.001 );
		cameraFolder.add( this.params, "far", 0.1, 1000, 0.1 );

		cameraFolder.onChange( ( ) => {
			const { fov, aspect, near, far } = this.params;
			this.#controlCamera( { fov, aspect, near, far } );
		} );
		cameraFolder.close( );
	}

	setCallbacks ( ) {
		super.setCallbacks( );

		this.listen( this.module.commands.updateCamera,
			( { camera } ) => this.#updateCamera( camera )
		);
	}

	/** @param {import( "../SyncModules/objects/OCameraModule.js" ).Camera} camera */
	#updateCamera ( { fov, aspect, near, far } ) {
		if ( fov !== undefined )
			this.params.fov = fov;
		if ( aspect !== undefined )
			this.params.aspect = aspect;
		if ( near !== undefined )
			this.params.near = near;
		if ( far !== undefined )
			this.params.far = far;
	}

	/** @param {import( "../SyncModules/objects/OCameraModule.js" ).Camera} camera */
	#controlCamera ( camera ) {
		this.module.updateCamera( camera, true );
	}
}

GUITypes.register( OCameraGUI );
