import TransformGUI from "./TransformGUI.js";
import GUITypes from './GUITypes.js';
import CameraModule from "../SyncModules/CameraModule.js";

/**
 * Transform, plus fov, aspect, near and far.
 */
export default class CameraGUI extends TransformGUI {
	static type = CameraModule.type;

	/**
	 * @param {CameraModule} module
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
		cameraFolder.add( this.params, "fov", 10, 170, 1 ).listen( );
		cameraFolder.add( this.params, "aspect", 0.25, 4, 0.01 ).listen( );
		cameraFolder.add( this.params, "near", 0.01, 10, 0.01 ).listen( );
		cameraFolder.add( this.params, "far", 0.05, 100, 0.01 ).listen( );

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

	/** @param {import( "../SyncModules/CameraModule.js" ).Camera} camera */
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

	/** @param {import( "../SyncModules/CameraModule.js" ).Camera} camera */
	#controlCamera ( camera ) {
		this.module.updateCamera( camera, true );
	}
}

GUITypes.register( CameraGUI );
