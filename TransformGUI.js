import GUICore from './GUICore.js';
import TransformModule from '../SyncModules/objects/TransformModule.js';
import GUITypes from './GUITypes.js';

const DEGREES = 180 / Math.PI;

/**
 * Euler angles ( XYZ order, as three.js ) of a quaternion.
 * @param {number[]} quaternion - [ x, y, z, w ]
 * @returns {number[]} [ x, y, z ] in degrees
 */
export function quaternionToEuler ( [ x, y, z, w ] ) {
	const m11 = 1 - 2 * ( y * y + z * z );
	const m12 = 2 * ( x * y - w * z );
	const m13 = 2 * ( x * z + w * y );
	const m22 = 1 - 2 * ( x * x + z * z );
	const m23 = 2 * ( y * z - w * x );
	const m32 = 2 * ( y * z + w * x );
	const m33 = 1 - 2 * ( x * x + y * y );

	const ey = Math.asin( Math.min( 1, Math.max( -1, m13 ) ) );
	let ex, ez;
	if ( Math.abs( m13 ) < 0.9999999 ) {
		ex = Math.atan2( -m23, m33 );
		ez = Math.atan2( -m12, m11 );
	} else {
		ex = Math.atan2( m32, m22 );
		ez = 0;
	}

	return [ ex * DEGREES, ey * DEGREES, ez * DEGREES ];
}

/**
 * Quaternion of Euler angles ( XYZ order, as three.js ).
 * @param {number[]} euler - [ x, y, z ] in degrees
 * @returns {number[]} [ x, y, z, w ]
 */
export function eulerToQuaternion ( [ x, y, z ] ) {
	const c1 = Math.cos( x / DEGREES / 2 ), s1 = Math.sin( x / DEGREES / 2 );
	const c2 = Math.cos( y / DEGREES / 2 ), s2 = Math.sin( y / DEGREES / 2 );
	const c3 = Math.cos( z / DEGREES / 2 ), s3 = Math.sin( z / DEGREES / 2 );

	return [
		s1 * c2 * c3 + c1 * s2 * s3,
		c1 * s2 * c3 - s1 * c2 * s3,
		c1 * c2 * s3 + s1 * s2 * c3,
		c1 * c2 * c3 - s1 * s2 * s3,
	];
}

/**
 * Translation, rotation ( Euler angles in degrees ) and scale sliders.
 */
export default class TransformGUI extends GUICore {
	static type = TransformModule.type;

	#sending = false; /// true while this GUI sends a change

	/**
	 * @param {TransformModule} module
	 * @param {Object} parent - lil-gui instance or folder
	 */
	constructor ( module, parent ) {
		super( module, parent );

		const translation = { x: 0, y: 0, z: 0 };
		const rotation = { x: 0, y: 0, z: 0 }; /// degrees
		const scale = { x: 1, y: 1, z: 1 };
		this.params.transform = { translation, rotation, scale };
		this.#updateTransform( module.transform );

		const TRSFolder = this.folder.addFolder( "Transform" );
		const TFolder = TRSFolder.addFolder( "Translation" );
		const RFolder = TRSFolder.addFolder( "Rotation" );
		const SFolder = TRSFolder.addFolder( "Scale" );

		TFolder.add( translation, 'x', -10, 10, 0.01 );
		TFolder.add( translation, 'y', -10, 10, 0.01 );
		TFolder.add( translation, 'z', -10, 10, 0.01 );
		TFolder.onChange( ( ) => {
			this.#controlTransform( { translation: [ translation.x, translation.y, translation.z ] } );
		} );

		RFolder.add( rotation, 'x', -180, 180, 0.1 );
		RFolder.add( rotation, 'y', -180, 180, 0.1 );
		RFolder.add( rotation, 'z', -180, 180, 0.1 );
		RFolder.onChange( ( ) => {
			this.#controlTransform( { rotation: eulerToQuaternion( [ rotation.x, rotation.y, rotation.z ] ) } );
		} );

		SFolder.add( scale, 'x', 0.01, 10, 0.01 );
		SFolder.add( scale, 'y', 0.01, 10, 0.01 );
		SFolder.add( scale, 'z', 0.01, 10, 0.01 );
		SFolder.onChange( ( ) => {
			this.#controlTransform( { scale: [ scale.x, scale.y, scale.z ] } );
		} );

		TFolder.close( );
		RFolder.close( );
		SFolder.close( );
		TRSFolder.close( );
	}

	setCallbacks ( ) {
		super.setCallbacks( );

		this.listen( this.module.commands.updateTransform,
			( { transform } ) => this.#updateTransform( transform )
		);
	}

	/** @param {import( "../SyncModules/objects/TransformModule.js" ).Transform} transform */
	#updateTransform ( transform ) {
		const { translation, rotation, scale } = this.params.transform;

		if ( transform.translation )
			[ translation.x, translation.y, translation.z ] = transform.translation;

		/// the angles being edited stay as typed: other angles can give the same quaternion
		/// rounded to 0.0001 degree: the quaternion round trip adds float noise ( 45.00000000000001 )
		if ( transform.rotation && !this.#sending )
			[ rotation.x, rotation.y, rotation.z ] = quaternionToEuler( transform.rotation ).map( angle => Math.round( angle * 1e4 ) / 1e4 + 0 );

		if ( transform.scale )
			[ scale.x, scale.y, scale.z ] = transform.scale;
	}

	/** @param {Partial<import( "../SyncModules/objects/TransformModule.js" ).Transform>} transform */
	#controlTransform ( transform ) {
		this.#sending = true;
		this.module.updateTransform( transform, true );
		this.#sending = false;
	}
}

GUITypes.register( TransformGUI );
