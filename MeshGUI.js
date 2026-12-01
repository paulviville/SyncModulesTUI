import MeshModule from '../SyncModules/MeshModule.js';
import ObjectGUI from './ObjectGUI.js';
import GLTFImportController from '../SyncModulesViews/Controllers/GLTFImportController.js';
import GUITypes from './GUITypes.js';

/**
 * Object, plus a glTF / glb import button and the mesh name.
 */
export default class MeshGUI extends ObjectGUI {
	static type = MeshModule.type;

	/**
	 * @param {MeshModule} module
	 * @param {Object} parent - lil-gui instance or folder
	 */
	constructor ( module, parent ) {
		super( module, parent );

		this.#updateName( module.data );

		const meshFolder = this.folder.addFolder( "Mesh" );
		meshFolder.add( { import: ( ) => {
			this.#import( );
		} }, "import" );

		meshFolder.add( this.params, "name" ).disable( );
	}

	setCallbacks ( ) {
		super.setCallbacks( );

		this.listen( this.module.commands.setData,
			( { data } ) => this.#updateName( data )
		);
	}

	/** Imports a glTF / glb file into the module ( synced ). */
	#import ( ) {
		const gltfImportController = new GLTFImportController( );
		gltfImportController.setModule( this.module );
		gltfImportController.inputFile( );
	}

	/** @param {{ name?: string }} [data] - module data, undefined before any import */
	#updateName ( data ) {
		this.params.name = data === undefined ? "none" : data.name ?? "unnamed";
	}
}

GUITypes.register( MeshGUI );
