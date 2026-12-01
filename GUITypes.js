const types = new Map( ); /// module type -> GUI class

/**
 * Registry of GUI classes by module type, used by GUIRegistry to create GUIs.
 * Each GUI file registers its class when imported: import SyncModulesTUI/index.js to get all of them.
 */
const GUITypes = {
	/**
	 * Registers a GUI class under its static type ( the type of the module it edits ).
	 * Registering the same class again is a no-op ( a file imported twice ).
	 * @param {typeof import( "./GUICore.js" ).default} GUI
	 * @returns {typeof import( "./GUICore.js" ).default} GUI
	 * @throws {Error} if another class already uses the type
	 */
	register ( GUI ) {
		const type = GUI.type;
		const registered = types.get( type );

		if ( registered === GUI ) {
			return GUI;
		}

		if ( registered !== undefined ) {
			throw new Error( `GUITypes.register: ${ type } is already registered by another class` );
		}

		types.set( type, GUI );
		return GUI;
	},

	/**
	 * @param {string} type - module type
	 * @returns {typeof import( "./GUICore.js" ).default|undefined}
	 */
	get ( type ) {
		return types.get( type );
	},

	/**
	 * @param {string} type - module type
	 * @returns {boolean}
	 */
	has ( type ) {
		return types.has( type );
	},

	/**
	 * GUI class of a module: the one of its type, or of its closest parent type with a GUI.
	 * @param {import( "../SyncModules/Core/ModuleCore.js" ).default} module
	 * @returns {typeof import( "./GUICore.js" ).default|undefined}
	 */
	getForModule ( module ) {
		for ( let Module = module.constructor; Module?.type !== undefined; Module = Object.getPrototypeOf( Module ) ) {
			const GUI = types.get( Module.type );
			if ( GUI !== undefined ) {
				return GUI;
			}
		}
	},

	/** @returns {string[]} module types with a GUI */
	get list ( ) {
		return [ ...types.keys( ) ];
	}
}

export default GUITypes;
