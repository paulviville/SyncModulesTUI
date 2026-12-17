import MenuModule from "../SyncModules/menu/MenuModule.js";
import GUICore from "./GUICore.js";
import GUITypes from './GUITypes.js';

/// dropdown value of "no module" ( lil-gui options cannot hold null )
const NONE = "";

/**
 * Menu: an "Items" folder with the GUIs of the attached modules, in order ( submenus nested ).
 * The items keep their own GUI in the GUIRegistry list too, where they are deleted.
 * Items are rebuilt on every change ( menus are mostly static, lil-gui only appends ).
 * Unknown UUIDs ( item not received yet, removed item ) are skipped until the registry adds them.
 * A dropdown of the registry modules and an "attach" button attach a module ( synced ). The dropdown
 * is updated on registry and menu changes, not on label changes.
 * Each item GUI gets a "detach" button ( synced ). Unknown UUIDs have no GUI, so no button.
 */
export default class MenuGUI extends GUICore {
	static type = MenuModule.type;

	#itemsFolder;
	#attachController;
	#items = [ ]; /// nested GUIs, in order
	#ancestors = new Set( ); /// UUIDs of the menus containing this one ( cycle guard )

	/**
	 * @param {MenuModule} module
	 * @param {Object} parent - lil-gui instance or folder
	 */
	constructor ( module, parent ) {
		super( module, parent );

		this.params.module = NONE;
		this.params.attach = ( ) => this.#controlAttach( this.params.module );
		this.#attachController = this.folder.add( this.params, "module", { "( none )": NONE } );
		this.folder.add( this.params, "attach" );

		this.#itemsFolder = this.folder.addFolder( "Items" );
	}

	setCallbacks ( ) {
		super.setCallbacks( );

		this.listen( this.module.commands.attachModules,
			( ) => this.#rebuild( )
		);
		this.listen( this.module.commands.detachModules,
			( ) => this.#rebuild( )
		);
	}

	/**
	 * Builds the items, then follows the registry for items added or removed later.
	 * @param {import( "../SyncModules/Core/ModulesRegistry.js" ).default} registry
	 */
	setRegistry ( registry ) {
		const first = this._registry === undefined;
		super.setRegistry( registry );
		if ( !first ) {
			return;
		}

		this.listen( registry.commands.addModule,
			( { UUID } ) => this.#onRegistryChange( UUID ),
			registry
		);
		/// notified before the module is removed from the registry
		this.listen( registry.commands.removeModule,
			( { UUID } ) => this.#onRegistryChange( UUID, UUID ),
			registry
		);

		this.#rebuild( );
	}

	/**
	 * Set by the parent MenuGUI before setRegistry.
	 * @param {Set<string>} ancestors
	 */
	set ancestors ( ancestors ) {
		this.#ancestors = ancestors;
	}

	delete ( ) {
		this.#clearItems( );
		super.delete( );
	}

	/**
	 * @param {string} UUID - module added or removed
	 * @param {string} [removedUUID]
	 */
	#onRegistryChange ( UUID, removedUUID ) {
		this.#updateAttachOptions( removedUUID );
		if ( this.module.modules.includes( UUID ) ) {
			this.#rebuild( removedUUID );
		}
	}

	/**
	 * Dropdown options: registry modules not attached yet, this menu excluded. Label -> UUID,
	 * duplicated labels are numbered.
	 * @param {string} [removedUUID] - module being removed, still in the registry
	 */
	#updateAttachOptions ( removedUUID ) {
		const registry = this._registry;
		const attached = new Set( [ ...this.module.modules, this.module.UUID, registry.UUID, removedUUID ] );

		const options = { "( none )": NONE };
		for ( const [ UUID, module ] of registry.modules ) {
			if ( attached.has( UUID ) ) {
				continue;
			}

			const text = `${ module.label } ( ${ module.type } )`;
			let name = text;
			for ( let i = 2; options[ name ] !== undefined; ++i ) {
				name = `${ text } ${ i }`;
			}
			options[ name ] = UUID;
		}

		if ( !Object.values( options ).includes( this.params.module ) ) {
			this.params.module = NONE;
		}
		/// options( ) replaces the controller
		this.#attachController = this.#attachController.options( options );
	}

	/** @param {string} UUID - NONE does nothing */
	#controlAttach ( UUID ) {
		if ( UUID == NONE ) {
			return;
		}

		this.module.attachModules( [ UUID ], true );
	}

	#clearItems ( ) {
		this.#items.forEach( gui => gui.delete( ) );
		this.#items.length = 0;
	}

	/** @param {string} [removedUUID] - module being removed, still in the registry */
	#rebuild ( removedUUID ) {
		const registry = this._registry;
		if ( registry === undefined ) {
			return;
		}

		this.#clearItems( );
		this.#updateAttachOptions( removedUUID );

		const ancestors = new Set( [ ...this.#ancestors, this.module.UUID ] );
		for ( const UUID of this.module.modules ) {
			const item = registry.getModule( UUID );
			if ( item === undefined || UUID == removedUUID || ancestors.has( UUID ) ) {
				continue;
			}

			const GUI = GUITypes.getForModule( item ) ?? GUICore;
			const gui = new GUI( item, this.#itemsFolder );
			if ( gui instanceof MenuGUI ) {
				gui.ancestors = ancestors;
			}
			gui.setRegistry( registry );
			gui.folder.add( { detach: ( ) => this.module.detachModules( [ UUID ], true ) }, "detach" );
			this.#items.push( gui );
		}
	}
}

GUITypes.register( MenuGUI );
