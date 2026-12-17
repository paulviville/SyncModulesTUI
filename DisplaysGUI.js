import ObjectGUI from "./ObjectGUI.js";
import GUITypes from './GUITypes.js';
import DisplaysModule from "../SyncModules/objects/DisplaysModule.js";

/// two 2.95 x 2 m walls, seen from -z ( layout of SyncModules_Display )
const defaultGeometries = [
	{ label: "left", corners: [ [ 2.95, 0, 0 ], [ 0, 0, 0 ], [ 2.95, 2, 0 ], [ 0, 2, 0 ] ] },
	{ label: "right", corners: [ [ 0, 0, 0 ], [ -2.95, 0, 0 ], [ 0, 2, 0 ], [ -2.95, 2, 0 ] ] },
];
const defaultEye = [ 0, 1.6, -2 ];

/**
 * Transform and scene graph, plus the "Displays" folder: id, eye, attached cameras, loading of
 * the default geometries and the autoCompute switch ( this client dictates the matrices ).
 */
export default class DisplaysGUI extends ObjectGUI {
	static type = DisplaysModule.type;

	/**
	 * @param {DisplaysModule} module
	 * @param {Object} parent - lil-gui instance or folder
	 */
	constructor ( module, parent ) {
		super( module, parent );

		this.params.displays = {
			id: module.id,
			eye: { x: 0, y: 0, z: 0 },
			cameras: "",
			geometries: "",
			autoCompute: module.autoCompute,
			loadDefault: ( ) => this.#loadDefault( ),
		};
		this.#setEye( module.eye );
		this.#updateCameras( );
		this.#setGeometries( module.geometries );

		const folder = this.folder.addFolder( "Displays" );
		folder.add( this.params.displays, "id" ).onFinishChange( ( id ) => this.module.setId( id, true ) );
		folder.add( this.params.displays, "autoCompute" ).onChange( ( value ) => this.#controlAutoCompute( value ) );
		folder.add( this.params.displays, "geometries" ).disable( );
		folder.add( this.params.displays, "cameras" ).disable( );
		folder.add( this.params.displays, "loadDefault" ).name( "load default geometries" );

		const eyeFolder = folder.addFolder( "Eye" );
		eyeFolder.add( this.params.displays.eye, "x", -10, 10, 0.01 );
		eyeFolder.add( this.params.displays.eye, "y", -10, 10, 0.01 );
		eyeFolder.add( this.params.displays.eye, "z", -10, 10, 0.01 );
		eyeFolder.onChange( ( ) => {
			const { x, y, z } = this.params.displays.eye;
			this.module.setEye( [ x, y, z ], true );
		} );
	}

	setCallbacks ( ) {
		super.setCallbacks( );

		this.listen( this.module.commands.setId,
			( { id } ) => this.params.displays.id = id
		);
		this.listen( this.module.commands.setEye,
			( { eye } ) => this.#setEye( eye )
		);
		this.listen( this.module.commands.setGeometries,
			( { geometries } ) => this.#setGeometries( geometries )
		);
		this.listen( this.module.commands.attachCamera,
			( ) => this.#updateCameras( )
		);
		this.listen( this.module.commands.detachCamera,
			( ) => this.#updateCameras( )
		);
	}

	/** @param {number[]} eye - vec3 */
	#setEye ( eye ) {
		const params = this.params.displays.eye;
		[ params.x, params.y, params.z ] = eye;
	}

	/** @param {import( "../SyncModules/objects/DisplaysModule.js" ).DisplayGeometry[]} geometries */
	#setGeometries ( geometries ) {
		this.params.displays.geometries = geometries.map( ( { label } ) => label ).join( ", " ) || "none";
	}

	/** Shows the cameras as index: label. */
	#updateCameras ( ) {
		const registry = this.module.registry;
		this.params.displays.cameras = Object.entries( this.module.cameras )
			.map( ( [ index, UUID ] ) => `${ index }: ${ registry?.getModule( UUID )?.label ?? UUID.slice( 0, 8 ) }` )
			.join( ", " ) || "none";
	}

	/** @param {boolean} value */
	#controlAutoCompute ( value ) {
		this.module.autoCompute = value;
		if ( value ) {
			this.module.computeMatrices( true );
		}
	}

	#loadDefault ( ) {
		this.module.setGeometries( defaultGeometries, true );
		this.module.setEye( defaultEye, true );
	}
}

GUITypes.register( DisplaysGUI );
