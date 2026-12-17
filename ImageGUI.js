import ObjectGUI from "./ObjectGUI.js";
import ImageModule from "../SyncModules/objects/ImageModule.js";
import GUITypes from './GUITypes.js';

/**
 * Object, plus the "Image" folder: import button ( png, jpg, jpeg, webp ), thumbnail and size.
 */
export default class ImageGUI extends ObjectGUI {
	static type = ImageModule.type;

	#thumbnail;

	/**
	 * @param {ImageModule} module
	 * @param {Object} parent - lil-gui instance or folder
	 */
	constructor ( module, parent ) {
		super( module, parent );

		this.params.size = "none";

		const imageFolder = this.folder.addFolder( "Image" );
		imageFolder.add( { import: ( ) => this.#import( ) }, "import" );
		imageFolder.add( this.params, "size" ).disable( );

		this.#thumbnail = document.createElement( "img" );
		this.#thumbnail.style.cssText = "display: none; max-width: 100%; max-height: 120px; margin: 4px auto;";
		this.#thumbnail.onload = ( ) => {
			this.params.size = `${ this.#thumbnail.naturalWidth } x ${ this.#thumbnail.naturalHeight }`;
			this.refresh( );
		};
		this.#thumbnail.onerror = ( ) => {
			this.#thumbnail.style.display = "none";
			this.params.size = "unreadable image";
			this.refresh( );
		};
		imageFolder.$children.appendChild( this.#thumbnail );

		this.#setImage( module.image );
	}

	setCallbacks ( ) {
		super.setCallbacks( );

		this.listen( this.module.commands.setImage,
			( { image } ) => this.#setImage( image )
		);
	}

	/** @param {string} [image] - data URL or URL */
	#setImage ( image ) {
		if ( image === undefined ) {
			this.#thumbnail.style.display = "none";
			this.#thumbnail.removeAttribute( "src" );
			this.params.size = "none";
			return;
		}

		this.#thumbnail.style.display = "block";
		this.#thumbnail.src = image;
	}

	/** Opens a file chooser and sends the image ( synced ). */
	#import ( ) {
		const input = document.createElement( "input" );
		input.type = "file";
		input.accept = ".png,.jpg,.jpeg,.webp";

		input.onchange = ( ) => {
			const file = input.files[ 0 ];
			if ( file === undefined )
				return;

			const reader = new FileReader( );
			reader.onload = ( ) => this.#controlImage( reader.result );
			reader.readAsDataURL( file );
		};
		input.click( );
	}

	/** @param {string} image - data URL */
	#controlImage ( image ) {
		this.module.setImage( image, true );
	}
}

GUITypes.register( ImageGUI );
