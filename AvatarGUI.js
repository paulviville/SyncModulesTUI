import AvatarModule from '../SyncModules/objects/AvatarModule.js';
import ObjectGUI from './ObjectGUI.js';
import GUITypes from './GUITypes.js';

const NONE = "";

/**
 * Object, plus the "Avatar" folder: one part choice per role ( none or a child of the avatar ) and
 * one tracked checkbox per tracked role. Every change is synced.
 * The part poses are the part transforms: edit them in the part GUIs ( overwritten by the next pose
 * of a tracked role ).
 */
export default class AvatarGUI extends ObjectGUI {
	static type = AvatarModule.type;

	#partsFolder;
	#partControllers = new Map( ); /// role -> lil-gui controller

	/**
	 * @param {AvatarModule} module
	 * @param {Object} parent - lil-gui instance or folder
	 */
	constructor ( module, parent ) {
		super( module, parent );

		this.params.parts = AvatarGUI.#partsParams( module.parts );
		this.params.tracked = module.tracked;

		const folder = this.folder.addFolder( "Avatar" );
		this.#partsFolder = folder.addFolder( "parts" );
		for ( const role of Object.values( module.roles ) ) {
			this.#addPartController( role );
		}

		const trackedFolder = folder.addFolder( "tracked" );
		for ( const role of AvatarModule.trackedRoles ) {
			trackedFolder.add( this.params.tracked, role )
				.onChange( ( value ) => this.#controlTracked( role, value ) );
		}

		/// labels of the children can change: options are rebuilt when the folder is opened
		/// ( lil-gui 0.17 has no onOpenClose; its own title handler runs first )
		this.#partsFolder.$title.addEventListener( "click", ( ) => {
			if ( !this.#partsFolder._closed ) {
				this.#updatePartOptions( );
			}
		} );
	}

	setCallbacks ( ) {
		super.setCallbacks( );

		this.listen( this.module.commands.setParts,
			( ) => this.#setParts( this.module.parts )
		);
		this.listen( this.module.commands.setTracked,
			( ) => this.#setTracked( this.module.tracked )
		);
		this.listen( this.module.commands.addChildren,
			( ) => this.#updatePartOptions( )
		);
		this.listen( this.module.commands.removeChildren,
			( ) => this.#updatePartOptions( )
		);
	}

	/** @param {Object<string, string|null>} parts - role -> child UUID */
	#setParts ( parts ) {
		Object.assign( this.params.parts, AvatarGUI.#partsParams( parts ) );
	}

	/** @param {Object<string, boolean>} tracked */
	#setTracked ( tracked ) {
		Object.assign( this.params.tracked, tracked );
	}

	/** @param {string} role */
	#addPartController ( role ) {
		const controller = this.#partsFolder.add( this.params.parts, role, this.#partOptions( ) )
			.onChange( ( UUID ) => this.#controlPart( role, UUID ) );
		this.#partControllers.set( role, controller );
	}

	/**
	 * None and every child of the avatar.
	 * @returns {Object<string, string>} name -> UUID
	 */
	#partOptions ( ) {
		const options = { none: NONE };
		const registry = this.module.registry;
		for ( const UUID of this.module.children ) {
			options[ AvatarGUI.#name( registry?.getModule( UUID ), UUID ) ] = UUID;
		}
		return options;
	}

	/**
	 * Rebuilds the part choices, keeping the controllers in place.
	 * ( GUICore.listen redraws the controllers after the callback )
	 */
	#updatePartOptions ( ) {
		if ( this.#partsFolder === undefined ) {
			return;
		}

		const options = this.#partOptions( );
		for ( const [ role, controller ] of this.#partControllers ) {
			const next = controller.domElement.nextSibling;
			/// options( ) replaces the controller at the end of the folder: put it back
			const updated = controller.options( options ).name( role );
			updated.onChange( ( UUID ) => this.#controlPart( role, UUID ) );
			next?.before( updated.domElement );
			this.#partControllers.set( role, updated );
		}
	}

	/**
	 * @param {string} role
	 * @param {string} UUID - NONE to unassign
	 */
	#controlPart ( role, UUID ) {
		this.module.setParts( { [ role ]: UUID || null }, true );
	}

	/**
	 * @param {string} role
	 * @param {boolean} value
	 */
	#controlTracked ( role, value ) {
		this.module.setTracked( { [ role ]: value }, true );
	}

	/**
	 * @param {Object<string, string|null>} parts
	 * @returns {Object<string, string>} null replaced by NONE ( lil-gui option value )
	 */
	static #partsParams ( parts ) {
		return Object.fromEntries(
			Object.entries( parts ).map( ( [ role, UUID ] ) => [ role, UUID ?? NONE ] )
		);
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

GUITypes.register( AvatarGUI );
