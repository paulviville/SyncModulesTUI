import MeshModule from '../SyncModules/objects/MeshModule.js';
import ObjectGUI from './ObjectGUI.js';
import GLBImportController from '../SyncModulesViews/Controllers/GLBImportController.js';
import GUITypes from './GUITypes.js';

/**
 * Object, plus a glb import button ( whole file in this module ) and the mesh name.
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

	/** Imports a glb file chosen by the user into the module ( synced ). */
	async #import ( ) {
		const controller = new GLBImportController( this.module.registry );
		const file = await controller.pickFile( );
		if ( file !== undefined ) {
			await controller.importAsMesh( file, { module: this.module } );
		}
	}

	/** @param {{ name?: string }} [data] - module data, undefined before any import */
	#updateName ( data ) {
		this.params.name = data === undefined ? "none" : data.name ?? "unnamed";
	}
}

GUITypes.register( MeshGUI );
