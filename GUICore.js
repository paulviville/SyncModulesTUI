import ModuleCore from '../SyncModules/Core/ModuleCore.js';
import GUITypes from './GUITypes.js';

/**
 * Base class of the lil-gui editors: one folder per module, titled with its label, with an
 * editable label field and a lock checkbox ( both synced ).
 *
 * Subclasses:
 * - set `static type` to the type of the module they edit,
 * - listen to the module changes in setCallbacks with this.listen, calling super.setCallbacks( ),
 *   ( called by the GUICore constructor, before the subclass constructor body runs ),
 * - initialize their params from the module in the constructor ( existing modules, late joiners ),
 * - send changes with the module methods and sync = true,
 * - call GUITypes.register( Class ) after the class and add the file to index.js.
 */
export default class GUICore {
	static type = ModuleCore.type;

	/// false hides the label field ( registry )
	static editableLabel = true;

	/// false hides the lock checkbox ( registry )
	static lockable = true;

	#module;
	#folder;
	#guiParams = {

	}
	#labelController;
	#lockController;
	#deleteController;
	#unsubscribes = [ ];
	#deleted = false;
	#registry; /// ModulesRegistry of the module, set by GUIRegistry

	/**
	 * @param {ModuleCore} module
	 * @param {Object} parent - lil-gui instance or folder
	 */
	constructor ( module, parent ) {
		this.#module = module;
		this.#folder = parent.addFolder( GUICore.#title( module ) );

		if ( this.constructor.editableLabel ) {
			this.#guiParams.label = module.label;
			this.#labelController = this.#folder.add( this.#guiParams, "label" )
				.onFinishChange( ( label ) => this.#controlLabel( label ) );
		}

		if ( this.constructor.lockable ) {
			this.#guiParams.lock = module.lock;
			this.#lockController = this.#folder.add( this.#guiParams, "lock" )
				.onChange( ( lock ) => this.#controlLock( lock ) );
		}

		this.listen( module.commands.setLabel,
			( { label } ) => this.#setLabel( label )
		);
		this.listen( module.commands.setLock,
			( { lock } ) => this.#setLock( lock )
		);

		this.setCallbacks( );
	}

	/** @returns {ModuleCore} */
	get module ( ) {
		return this.#module;
	}

	/** @returns {Object} lil-gui folder of the module */
	get folder ( ) {
		return this.#folder;
	}

	/**
	 * Called by GUIRegistry right after the constructor. Overload to use the registry, calling super.
	 * @param {import( "../SyncModules/Core/ModulesRegistry.js" ).default} registry
	 */
	setRegistry ( registry ) {
		this.#registry = registry;
	}

	/** @returns {import( "../SyncModules/Core/ModulesRegistry.js" ).default|undefined} */
	get _registry ( ) {
		return this.#registry;
	}

	/** @returns {Object} values edited by the controllers */
	get params ( ) {
		return this.#guiParams;
	}

	/**
	 * Adds a delete button calling onDelete.
	 * @param {( ) => void} onDelete
	 */
	set onDelete ( onDelete ) {
		this.#deleteController?.destroy( );
		this.#deleteController = this.#folder.add( { delete: onDelete }, "delete" );
	}

	/**
	 * Listens to a module change until the GUI is deleted. The controllers are redrawn after the
	 * callback: callbacks only update this.params ( no lil-gui listen( ), which polls every frame ).
	 * @param {string} change - module commands value
	 * @param {import( "../SyncModules/Core/ModuleCore.js" ).ChangeCallback} callback
	 * @param {ModuleCore} [module] - another module ( the registry ... ), this GUI module if omitted
	 */
	listen ( change, callback, module = this.#module ) {
		this.#unsubscribes.push( module.setOnChange( change, ( data, changed ) => {
			/// a change being notified reaches every listener registered when it started,
			/// including a GUI deleted by an earlier listener ( registry removeModule )
			if ( this.#deleted ) {
				return;
			}
			callback( data, changed );
			this.refresh( );
		} ) );
	}

	/// overload in children, calling super.setCallbacks( )
	setCallbacks ( ) {
		return;
	}

	/**
	 * Stops listening to the module and removes the folder.
	 */
	delete ( ) {
		this.#deleted = true;
		this.#unsubscribes.forEach( unsubscribe => unsubscribe( ) );
		this.#unsubscribes.length = 0;

		this.#folder.destroy( );
	}

	/**
	 * Redraws every controller of the folder from this.params.
	 */
	refresh ( ) {
		this.#folder.controllersRecursive( ).forEach( controller => controller.updateDisplay( ) );
	}

	/** @param {string} label */
	#setLabel ( label ) {
		this.#folder.title( GUICore.#title( this.#module ) );

		if ( this.#labelController ) {
			this.#guiParams.label = label;
			this.#labelController.updateDisplay( );
		}
	}

	/** @param {boolean} lock */
	#setLock ( lock ) {
		this.#guiParams.lock = lock;
	}

	/** @param {boolean} lock */
	#controlLock ( lock ) {
		this.#module.setLock( lock, true );
	}

	/** @param {string} label */
	#controlLabel ( label ) {
		if ( label != this.#module.label ) {
			this.#module.setLabel( label, true );
		}
	}

	/**
	 * @param {ModuleCore} module
	 * @returns {string} label, type when different, UUID
	 */
	static #title ( module ) {
		const { label, type, UUID } = module;
		return `${ label }${ label != type ? ` ( ${ type } )` : "" } \n- ${ UUID }`;
	}
}

GUITypes.register( GUICore );
