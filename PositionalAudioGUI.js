import PositionalAudioModule from '../SyncModules/audio/PositionalAudioModule.js';
import AudioGUI from './AudioGUI.js';
import GUITypes from './GUITypes.js';

/**
 * Audio, plus the "Positional" folder: distance attenuation, directional cone ( synced ) and the
 * cone helper visibility ( local ).
 */
export default class PositionalAudioGUI extends AudioGUI {
	static type = PositionalAudioModule.type;

	/**
	 * @param {PositionalAudioModule} module
	 * @param {Object} parent - lil-gui instance or folder
	 */
	constructor ( module, parent ) {
		super( module, parent );

		this.params.positional = {
			refDistance: module.refDistance,
			maxDistance: module.maxDistance,
			rolloffFactor: module.rolloffFactor,
			distanceModel: module.distanceModel,
			...module.cone,
			helper: module.helperVisible,
		};
		const params = this.params.positional;

		const folder = this.folder.addFolder( "Positional" );
		folder.add( params, "refDistance", 0, 100, 0.01 )
			.onChange( ( refDistance ) => this.module.setRefDistance( refDistance, true ) );
		folder.add( params, "maxDistance", 0, 10000, 1 )
			.onChange( ( maxDistance ) => this.module.setMaxDistance( maxDistance, true ) );
		folder.add( params, "rolloffFactor", 0, 10, 0.01 )
			.onChange( ( rolloffFactor ) => this.module.setRolloffFactor( rolloffFactor, true ) );
		folder.add( params, "distanceModel", PositionalAudioModule.distanceModels )
			.onChange( ( distanceModel ) => this.module.setDistanceModel( distanceModel, true ) );
		folder.add( params, "innerAngle", 0, 360, 1 )
			.onChange( ( innerAngle ) => this.#controlCone( { innerAngle } ) );
		folder.add( params, "outerAngle", 0, 360, 1 )
			.onChange( ( outerAngle ) => this.#controlCone( { outerAngle } ) );
		folder.add( params, "outerGain", 0, 1, 0.01 )
			.onChange( ( outerGain ) => this.#controlCone( { outerGain } ) );
		folder.add( params, "helper" )
			.onChange( ( visible ) => this.module.showHelper( visible ) );
	}

	setCallbacks ( ) {
		super.setCallbacks( );

		this.listen( this.module.commands.setRefDistance,
			( { refDistance } ) => this.params.positional.refDistance = refDistance
		);

		this.listen( this.module.commands.setMaxDistance,
			( { maxDistance } ) => this.params.positional.maxDistance = maxDistance
		);

		this.listen( this.module.commands.setRolloffFactor,
			( { rolloffFactor } ) => this.params.positional.rolloffFactor = rolloffFactor
		);

		this.listen( this.module.commands.setDistanceModel,
			( { distanceModel } ) => this.params.positional.distanceModel = distanceModel
		);

		this.listen( this.module.commands.setDirectionalCone,
			( { cone } ) => Object.assign( this.params.positional, cone )
		);

		this.listen( PositionalAudioModule.changes.showHelper,
			( { visible } ) => this.params.positional.helper = visible
		);
	}

	/** @param {Partial<import( "../SyncModules/audio/PositionalAudioModule.js" ).DirectionalCone>} cone */
	#controlCone ( cone ) {
		this.module.setDirectionalCone( cone, true );
	}
}

GUITypes.register( PositionalAudioGUI );
