import AudioModule from '../SyncModules/audio/AudioModule.js';
import ObjectGUI from './ObjectGUI.js';
import AudioImportController from '../SyncModulesViews/Controllers/AudioImportController.js';
import GUITypes from './GUITypes.js';

/**
 * Object, plus the "Audio" folder ( audioFolder, used by children ): audio file import into this
 * module, file name, playback state, play / pause / stop, loop and volume. Every change is synced.
 */
export default class AudioGUI extends ObjectGUI {
	static type = AudioModule.type;

	audioFolder;

	/**
	 * @param {AudioModule} module
	 * @param {Object} parent - lil-gui instance or folder
	 */
	constructor ( module, parent ) {
		super( module, parent );

		this.params.audio = {
			import: ( ) => this.#import( ),
			name: "",
			state: "",
			play: ( ) => this.module.play( true, true ),
			pause: ( ) => this.module.play( false, true ),
			stop: ( ) => this.module.stop( true ),
			loop: module.loop,
			volume: module.volume,
		};
		this.#updateName( module.data );
		this.#updateState( );

		const folder = this.folder.addFolder( "Audio" );
		this.audioFolder = folder;
		folder.add( this.params.audio, "import" ).name( "import audio" );
		folder.add( this.params.audio, "name" ).disable( );
		folder.add( this.params.audio, "state" ).disable( );
		folder.add( this.params.audio, "play" );
		folder.add( this.params.audio, "pause" );
		folder.add( this.params.audio, "stop" );
		folder.add( this.params.audio, "loop" )
			.onChange( ( loop ) => this.#controlLoop( loop ) );
		folder.add( this.params.audio, "volume", 0, 1, 0.01 )
			.onChange( ( volume ) => this.#controlVolume( volume ) );
	}

	setCallbacks ( ) {
		super.setCallbacks( );

		this.listen( this.module.commands.setData,
			( { data } ) => this.#updateName( data )
		);

		this.listen( this.module.commands.setLoop,
			( { loop } ) => this.#setLoop( loop )
		);

		this.listen( this.module.commands.setVolume,
			( { volume } ) => this.#setVolume( volume )
		);

		this.listen( this.module.commands.play,
			( ) => this.#updateState( )
		);
	}

	/** Imports an audio file chosen by the user into the module ( synced ). */
	async #import ( ) {
		const controller = new AudioImportController( this.module.registry );
		const file = await controller.pickFile( );
		if ( file === undefined ) {
			return;
		}

		try {
			await controller.importAsAudio( file, { module: this.module } );
		} catch ( error ) {
			console.error( error );
			alert( error.message );
		}
	}

	/** @param {{ name?: string }} [data] - module data, undefined before any import */
	#updateName ( data ) {
		this.params.audio.name = data === undefined ? "none" : data.name ?? "unnamed";
	}

	/** Playback state: playing, paused at a position, or stopped. */
	#updateState ( ) {
		const { playing, offset } = this.module.playback;
		this.params.audio.state = playing ? "playing"
			: offset > 0 ? `paused ( ${ offset.toFixed( 1 ) } s )`
			: "stopped";
	}

	/** @param {boolean} loop */
	#setLoop ( loop ) {
		this.params.audio.loop = loop;
	}

	/** @param {number} volume */
	#setVolume ( volume ) {
		this.params.audio.volume = volume;
	}

	/** @param {boolean} loop */
	#controlLoop ( loop ) {
		this.module.setLoop( loop, true );
	}

	/** @param {number} volume */
	#controlVolume ( volume ) {
		this.module.setVolume( volume, true );
	}
}

GUITypes.register( AudioGUI );
