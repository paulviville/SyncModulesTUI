import GUICore from './GUICore.js';
import GUITypes from './GUITypes.js';
import PingModule from '../SyncModules/values/PingModule.js';

/**
 * Ping button, this instance's localUUID, and the "Pongs" folder: one line per ponger with its
 * last round trip, and a clear button ( local ).
 */
export default class PingGUI extends GUICore {
	static type = PingModule.type;

	#pongsFolder;
	#pongControllers = new Map( ); /// ponger localUUID -> controller

	/**
	 * @param {PingModule} module
	 * @param {Object} parent - lil-gui instance or folder
	 */
	constructor ( module, parent ) {
		super( module, parent );

		this.params.local = module.localUUID.slice( 0, 8 );
		this.params.pongs = { }; /// ponger localUUID -> "n ms"

		this.folder.add( this.params, "local" ).name( "local id" ).disable( );
		this.folder.add( { ping: ( ) => this.#controlPing( ) }, "ping" );

		this.#pongsFolder = this.folder.addFolder( "Pongs" );
		this.#pongsFolder.add( { clear: ( ) => this.#controlClear( ) }, "clear" );

		for ( const [ ponger, roundTrip ] of module.pongs ) {
			this.#setPong( ponger, roundTrip );
		}
	}

	setCallbacks ( ) {
		super.setCallbacks( );

		this.listen( PingModule.changes.pongReceived,
			( { ponger, roundTrip } ) => this.#setPong( ponger, roundTrip )
		);
	}

	/**
	 * Adds or updates the line of a ponger.
	 * @param {string} ponger - localUUID
	 * @param {number} roundTrip - ms
	 */
	#setPong ( ponger, roundTrip ) {
		this.params.pongs[ ponger ] = `${ roundTrip } ms`;

		if ( !this.#pongControllers.has( ponger ) ) {
			const controller = this.#pongsFolder.add( this.params.pongs, ponger )
				.name( ponger.slice( 0, 8 ) )
				.disable( );
			this.#pongControllers.set( ponger, controller );
		}
	}

	/** Sends a ping ( synced ). */
	#controlPing ( ) {
		this.module.ping( true );
	}

	/** Forgets the round trips, here only. */
	#controlClear ( ) {
		this.module.clearPongs( );

		for ( const controller of this.#pongControllers.values( ) ) {
			controller.destroy( );
		}
		this.#pongControllers.clear( );
		this.params.pongs = { };
	}
}

GUITypes.register( PingGUI );
