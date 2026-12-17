import GUICore from './GUICore.js';
import TextLogModule from '../SyncModules/values/TextLogModule.js';
import GUITypes from './GUITypes.js';

/**
 * GUI of a TextLogModule: an input to add entries, a clear button, and the entries in order,
 * each one an editable line ( named after its author ) with a remove button.
 */
export default class TextLogGUI extends GUICore {
	static type = TextLogModule.type;

	#controllersMap = new Map( ); /// textUUID -> { entry, text, remove }: edited object and its controllers
	#logsFolder;

	/**
	 * @param {TextLogModule} module
	 * @param {Object} parent - lil-gui instance or folder
	 */
	constructor ( module, parent ) {
		super ( module, parent );

		this.params.input = "";
		this.params.add = ( ) => { this.#controlAddText( this.params.input ) };
		this.params.clear = ( ) => { this.#controlClear( ) };
		this.inputControler = this.folder.add( this.params, "input" );
		this.addTextControler = this.folder.add( this.params, "add" );
		this.clearControler = this.folder.add( this.params, "clear" );
		this.#logsFolder = this.folder.addFolder( "Logs" );

		for ( const textLog of module.textLogs ) {
			this.#addText( textLog );
		}
	}

	setCallbacks ( ) {
		super.setCallbacks( );

		this.listen( this.module.commands.addText,
			( { textLog } ) => { this.#addText( textLog ) }
		);
		this.listen( this.module.commands.removeText,
			( { textLog } ) => { this.#removeText( textLog ) }
		);
		this.listen( this.module.commands.updateText,
			( { textLog } ) => { this.#updateText( textLog ) }
		);
		this.listen( this.module.commands.clear,
			( ) => { this.#clear( ) }
		);
	}

	/**
	 * Adds the line of an entry, or updates it if the entry is already shown.
	 * @param {{ UUID: string, text: string, id: string }} textLog
	 */
	#addText ( textLog ) {
		if ( this.#controllersMap.has( textLog.UUID ) ) {
			this.#updateText( textLog );
			return;
		}

		const entry = { text: textLog.text, remove: ( ) => { this.#controlRemoveText( textLog ) } };
		const text = this.#logsFolder.add( entry, "text" )
			.name( textLog.id?.slice( 0, 8 ) ?? "text" )
			.onFinishChange( ( value ) => { this.#controlUpdateText( { UUID: textLog.UUID, text: value } ) } );
		const remove = this.#logsFolder.add( entry, "remove" );

		this.#controllersMap.set( textLog.UUID, { entry, text, remove } );
	}

	/** @param {{ UUID: string }} textLog */
	#removeText ( textLog ) {
		const controllers = this.#controllersMap.get( textLog.UUID );
		if ( controllers === undefined ) {
			return;
		}

		controllers.text.destroy( );
		controllers.remove.destroy( );
		this.#controllersMap.delete( textLog.UUID );
	}

	/**
	 * Display only: setValue would call the change callbacks and send the text back.
	 * @param {{ UUID: string, text: string }} textLog
	 */
	#updateText ( textLog ) {
		const controllers = this.#controllersMap.get( textLog.UUID );
		if ( controllers === undefined ) {
			return;
		}

		controllers.entry.text = textLog.text;
		controllers.text.updateDisplay( );
	}

	/** Removes every line. */
	#clear ( ) {
		for ( const UUID of [ ...this.#controllersMap.keys( ) ] ) {
			this.#removeText( { UUID } );
		}
	}

	/** @param {string} text */
	#controlAddText ( text ) {
		if ( text == "" ) {
			return;
		}

		this.module.addText( text, true );

		this.params.input = "";
		this.inputControler.updateDisplay( );
	}

	/** @param {{ UUID: string }} textLog */
	#controlRemoveText ( textLog ) {
		this.module.removeText( { UUID: textLog.UUID }, true );
	}

	/** @param {{ UUID: string, text: string }} textLog */
	#controlUpdateText ( textLog ) {
		this.module.updateText( textLog, true );
	}

	/** Clears the module ( synced ). */
	#controlClear ( ) {
		this.module.clear( true );
	}
}

GUITypes.register( TextLogGUI );
