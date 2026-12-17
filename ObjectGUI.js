import TransformGUI from "./TransformGUI.js";
import ObjectModule from "../SyncModules/objects/ObjectModule.js";
import GUITypes from './GUITypes.js';
import GLBImportController from '../SyncModulesViews/Controllers/GLBImportController.js';

const ROOT_UUID = "00000000-0000-0000-0000-000000000000";

/**
 * Transform, plus the "Scene graph" folder: parent choice ( root or another ObjectModule that is
 * not a descendant ), children list, detach button, glb import as children ( split into modules )
 * and removal with all descendants. Every change is synced.
 */
export default class ObjectGUI extends TransformGUI {
	static type = ObjectModule.type;

	#sceneGraphFolder;
	#parentController;
	#childrenController;

	/**
	 * @param {ObjectModule} module
	 * @param {Object} parent - lil-gui instance or folder
	 */
	constructor ( module, parent ) {
		super( module, parent );

		this.params.sceneGraph = {
			parent: module.parent,
			children: "",
			detach: ( ) => this.#controlParent( ROOT_UUID ),
			importSplit: ( ) => this.#importSplit( ),
			deleteTree: ( ) => this.#deleteTree( ),
		};
		this.#updateChildren( );

		const folder = this.folder.addFolder( "Scene graph" );
		this.#sceneGraphFolder = folder;
		this.#parentController = folder.add( this.params.sceneGraph, "parent", this.#parentOptions( ) );
		this.#parentController.onChange( ( parentUUID ) => this.#controlParent( parentUUID ) );
		this.#childrenController = folder.add( this.params.sceneGraph, "children" ).disable( );
		folder.add( this.params.sceneGraph, "detach" );
		folder.add( this.params.sceneGraph, "importSplit" ).name( "import glb ( split )" );
		folder.add( this.params.sceneGraph, "deleteTree" ).name( "delete with children" );
		folder.close( );

		/// labels of the other modules can change: options are rebuilt when the folder is opened
		/// ( lil-gui 0.17 has no onOpenClose; its own title handler runs first )
		folder.$title.addEventListener( "click", ( ) => {
			if ( !folder._closed ) {
				this.#updateParentOptions( );
			}
		} );
	}

	setCallbacks ( ) {
		super.setCallbacks( );

		this.listen( ObjectModule.changes.setParent,
			( { parent } ) => this.#setParent( parent )
		);
		this.listen( this.module.commands.addChildren,
			( ) => this.#updateChildren( )
		);
		this.listen( this.module.commands.removeChildren,
			( ) => this.#updateChildren( )
		);

		const registry = this.module.registry;
		if ( registry !== undefined ) {
			this.listen( registry.commands.addModule,
				( ) => this.#updateParentOptions( ),
				registry
			);
			this.listen( registry.commands.removeModule,
				( { UUID } ) => this.#updateParentOptions( UUID ),
				registry
			);
		}
	}

	/** @param {string} parentUUID */
	#setParent ( parentUUID ) {
		this.params.sceneGraph.parent = parentUUID;
	}

	/** Shows the children as label ( short UUID ). */
	#updateChildren ( ) {
		const registry = this.module.registry;
		this.params.sceneGraph.children = this.module.children
			.map( UUID => ObjectGUI.#name( registry?.getModule( UUID ), UUID ) )
			.join( ", " ) || "none";
	}

	/**
	 * Root and every ObjectModule that is not this module or one of its descendants.
	 * @param {string} [removedUUID] - module being removed, still in the registry
	 * @returns {Object<string, string>} name -> UUID
	 */
	#parentOptions ( removedUUID ) {
		const options = { root: ROOT_UUID };
		const registry = this.module.registry;
		if ( registry === undefined ) {
			return options;
		}

		const excluded = new Set( [ this.module.UUID, removedUUID ] );
		const stack = [ ...this.module.children ];
		while ( stack.length ) {
			const UUID = stack.pop( );
			if ( !excluded.has( UUID ) ) {
				excluded.add( UUID );
				stack.push( ...( registry.getModule( UUID )?.children ?? [ ] ) );
			}
		}

		for ( const module of registry.modules.values( ) ) {
			if ( module.isObject && !excluded.has( module.UUID ) ) {
				options[ ObjectGUI.#name( module, module.UUID ) ] = module.UUID;
			}
		}
		return options;
	}

	/**
	 * Rebuilds the parent choices, keeping the controller in place.
	 * @param {string} [removedUUID]
	 */
	#updateParentOptions ( removedUUID ) {
		if ( this.#parentController === undefined ) {
			return;
		}

		const next = this.#parentController.domElement.nextSibling;
		/// options( ) replaces the controller at the end of the folder: put it back
		this.#parentController = this.#parentController.options( this.#parentOptions( removedUUID ) ).name( "parent" );
		this.#parentController.onChange( ( parentUUID ) => this.#controlParent( parentUUID ) );
		next?.before( this.#parentController.domElement );
		this.#parentController.updateDisplay( );
	}

	/**
	 * Moves the module under parentUUID ( synced ): the new parent adds it, or the current parent
	 * releases it for the root.
	 * @param {string} parentUUID
	 */
	#controlParent ( parentUUID ) {
		const registry = this.module.registry;
		const currentUUID = this.module.parent;
		if ( registry === undefined || parentUUID == currentUUID ) {
			return;
		}

		if ( parentUUID == ROOT_UUID ) {
			registry.getModule( currentUUID )?.removeChildren( [ this.module.UUID ], true );
		} else {
			registry.getModule( parentUUID )?.addChildren( [ this.module.UUID ], true );
		}

		/// refused ( cycle, unknown parent ): show the actual parent again
		this.params.sceneGraph.parent = this.module.parent;
		this.refresh( );
	}

	/** Imports a glb chosen by the user, one module per visible node, under this module. */
	async #importSplit ( ) {
		const registry = this.module.registry;
		if ( registry === undefined ) {
			return;
		}

		const controller = new GLBImportController( registry );
		const file = await controller.pickFile( );
		if ( file !== undefined ) {
			await controller.importSplit( file, { parent: this.module } );
		}
	}

	/** Removes this module and all its descendants ( synced ). */
	#deleteTree ( ) {
		const registry = this.module.registry;
		if ( registry !== undefined ) {
			new GLBImportController( registry ).removeTree( this.module.UUID );
		}
	}

	/**
	 * @param {Object} [module]
	 * @param {string} UUID
	 * @returns {string} label and short UUID
	 */
	static #name ( module, UUID ) {
		return `${ module?.label ?? "?" } ( ${ UUID.slice( 0, 8 ) } )`;
	}
}

GUITypes.register( ObjectGUI );
