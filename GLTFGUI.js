import GUICore from './GUICore.js';
import GLTFModule from "../SyncModules/GLTFModule.js";
import GLTFImportController from '../SyncModulesViews/Controllers/GLTFImportController.js';
import GUITypes from './GUITypes.js';

/**
 * glTF import button, file name and lock ( a locked glTF can't be picked in the XR client ).
 * Legacy, kept for compatibility.
 */
export default class GLTFGUI extends GUICore {
	static type = GLTFModule.type;

	/**
	 * @param {GLTFModule} module
	 * @param {Object} parent - lil-gui instance or folder
	 */
	constructor ( module, parent ) {
		super( module, parent );

		this.params.name = "";
		this.params.lock = module.lock;
		this.#updateFile( module.file );

		const gltfImportController = new GLTFImportController( );
		gltfImportController.setModule( module );

		const gltfFolder = this.folder.addFolder( "Gltf" );
		gltfFolder.add( { import: ( ) => gltfImportController.inputFile( ) }, "import" );
		gltfFolder.add( this.params, "name" ).disable( );
		gltfFolder.add( this.params, "lock" ).onChange( ( lock ) => this.#controlLock( lock ) );
	}

	setCallbacks ( ) {
		super.setCallbacks( );

		this.listen( this.module.commands.updateFile,
			( { file } ) => this.#updateFile( file )
		);
		this.listen( this.module.commands.lock,
			( { lock } ) => this.#setLock( lock )
		);
	}

	/** @param {{ name?: string }} [file] - module file, empty before any import */
	#updateFile ( file ) {
		/// module.file is an empty object before any import
		const empty = file === undefined || Object.keys( file ).length == 0;
		this.params.name = empty ? "none" : file.name ?? "<unnamed>";
	}

	/** @param {boolean} lock */
	#setLock ( lock ) {
		this.params.lock = lock;
	}

	/** @param {boolean} lock */
	#controlLock ( lock ) {
		this.module.setLock( lock, true );
	}
}

GUITypes.register( GLTFGUI );
