import ImageGUI from "./ImageGUI.js";
import Image360Module from "../SyncModules/objects/Image360Module.js";
import GUITypes from './GUITypes.js';

/**
 * Same as ImageGUI ( equirectangular image ).
 */
export default class Image360GUI extends ImageGUI {
	static type = Image360Module.type;
}

GUITypes.register( Image360GUI );
