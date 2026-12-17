import TriggerModule from "../SyncModules/values/TriggerModule.js";
import GUICore from "./GUICore.js";
import GUITypes from './GUITypes.js';

/**
 * Trigger button, with the number of triggers seen by this GUI and the time of the last one.
 */
export default class TriggerGUI extends GUICore {
	static type = TriggerModule.type;

	/**
	 * @param {TriggerModule} module
	 * @param {Object} parent - lil-gui instance or folder
	 */
	constructor ( module, parent ) {
		super ( module, parent );

		this.params.count = 0;
		this.params.last = "never";

		this.folder.add( { trigger: ( ) => this.#controlTrigger( ) }, "trigger" );
		this.folder.add( this.params, "count" ).name( "triggers" ).disable( );
		this.folder.add( this.params, "last" ).name( "last trigger" ).disable( );
	}

	setCallbacks ( ) {
		super.setCallbacks( );

		this.listen( this.module.commands.trigger,
			( ) => this.#triggered( )
		);
	}

	/** Counts a trigger, local or received ( not synced: each GUI counts what it saw ). */
	#triggered ( ) {
		this.params.count++;
		this.params.last = new Date( ).toLocaleTimeString( );
	}

	/** Triggers the module ( synced ). */
	#controlTrigger ( ) {
		this.module.trigger( true );
	}
}

GUITypes.register( TriggerGUI );
