import AmbientLightModule from '../SyncModules/lights/AmbientLightModule.js';
import LightGUI from './LightGUI.js';
import GUITypes from './GUITypes.js';

/**
 * Light color and intensity.
 */
export default class AmbientLightGUI extends LightGUI {
	static type = AmbientLightModule.type;
	static maxIntensity = 10;

	/**
	 * @param {AmbientLightModule} module
	 * @param {Object} parent - lil-gui instance or folder
	 */
	constructor ( module, parent ) {
		super( module, parent );
	}
}

GUITypes.register( AmbientLightGUI );
