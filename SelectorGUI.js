import SelectorModule from "../SyncModules/menu/SelectorModule.js";
import GUICore from "./GUICore.js";
import GUITypes from './GUITypes.js';

/// dropdown value of "no selection" ( lil-gui options cannot hold null )
const NONE = "";

/**
 * Dropdown of the options, the selection is synced. Options are not edited here.
 */
export default class SelectorGUI extends GUICore {
	static type = SelectorModule.type;

	#selectController;

	/**
	 * @param {SelectorModule} module
	 * @param {Object} parent - lil-gui instance or folder
	 */
	constructor ( module, parent ) {
		super( module, parent );

		this.params.selected = module.selected ?? NONE;
		this.#selectController = this.folder.add( this.params, "selected", this.#options( ) )
		.onChange( this.#controlSelect.bind( this ) );
	}

	setCallbacks ( ) {
		super.setCallbacks( );

		this.listen( this.module.commands.select,
			( { UUID } ) => { this.params.selected = UUID ?? NONE }
		);

		const commands = this.module.commands;
		for ( const command of [ commands.addText, commands.removeText, commands.updateText, commands.clear ] ) {
			this.listen( command, ( ) => this.#updateOptions( ) );
		}
	}

	/**
	 * Dropdown options, text -> UUID. Duplicated texts are numbered.
	 * @returns {Object<string, string>}
	 */
	#options ( ) {
		const options = { "( none )": NONE };
		for ( const { UUID, text } of this.module.textLogs ) {
			let name = text;
			for ( let i = 2; options[ name ] !== undefined; ++i ) {
				name = `${ text } ( ${ i } )`;
			}
			options[ name ] = UUID;
		}
		return options;
	}

	/// options( ) replaces the controller: the onChange is set again
	#updateOptions ( ) {
		this.#selectController = this.#selectController.options( this.#options( ) )
		.onChange( this.#controlSelect.bind( this ) );
	}

	/** @param {string} UUID */
	#controlSelect ( UUID ) {
		this.module.select( UUID == NONE ? null : UUID, true );
	}
}

GUITypes.register( SelectorGUI );
