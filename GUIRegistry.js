import ModulesRegistry from "../SyncModules/Core/ModulesRegistry.js";
import GUICore from './GUICore.js';
import GUITypes from "./GUITypes.js";

/**
 * Root folder of the GUIs: one GUI per module of a ModulesRegistry, created and removed with the
 * modules, each with a delete button removing the module ( synced ).
 * The GUI class comes from GUITypes ( the module type or its closest parent type, GUICore otherwise ):
 * import SyncModulesTUI/index.js to register every GUI.
 */
export default class GUIRegistry extends GUICore {
	static type = ModulesRegistry.type;
	static editableLabel = false;
	static lockable = false;

	#guis = new Map( ); /// module UUID -> GUI

	/**
	 * @param {ModulesRegistry} registry
	 * @param {Object} parent - lil-gui instance or folder
	 */
	constructor ( registry, parent ) {
		super( registry, parent );

		this.folder.open( );

		for ( const UUID of registry.modules.keys( ) ) {
			if ( UUID != registry.UUID ) {
				this.#addModuleGUI( { UUID } );
			}
		}
	}

	setCallbacks ( ) {
		super.setCallbacks( );

		this.listen( this.module.commands.addModule,
			( moduleData ) => this.#addModuleGUI( moduleData )
		);
		this.listen( this.module.commands.removeModule,
			( moduleData ) => this.#removeModuleGUI( moduleData )
		);
	}

	/**
	 * @param {string} moduleUUID
	 * @returns {GUICore|undefined}
	 */
	getGUI ( moduleUUID ) {
		return this.#guis.get( moduleUUID );
	}

	/**
	 * Removes every GUI and the registry folder.
	 */
	delete ( ) {
		for ( const UUID of [ ...this.#guis.keys( ) ] ) {
			this.#removeModuleGUI( { UUID } );
		}

		super.delete( );
	}

	/**
	 * @param {{ UUID: string }} moduleData
	 * @returns {GUICore|undefined}
	 */
	#addModuleGUI ( moduleData ) {
		const { UUID } = moduleData;
		const module = this.module.getModule( UUID );
		if ( module === undefined || this.#guis.has( UUID ) ) {
			return this.#guis.get( UUID );
		}

		const GUI = GUITypes.getForModule( module ) ?? GUICore;
		const gui = new GUI( module, this.folder );
		gui.setRegistry( this.module );
		gui.onDelete = ( ) => { this.module.removeModule( module.UUID, true ) };

		this.#guis.set( UUID, gui );

		return gui;
	}

	/**
	 * @param {{ UUID: string }} moduleData
	 */
	#removeModuleGUI ( moduleData ) {
		const gui = this.getGUI( moduleData.UUID );
		if ( gui === undefined ) {
			return;
		}

		gui.delete( );
		this.#guis.delete( moduleData.UUID );
	}
}
