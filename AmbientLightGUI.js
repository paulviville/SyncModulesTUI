import AmbientLightModule from '../SyncModules/AmbientLightModule.js';
import LightGUI from './LightGUI.js';
import GUITypes from './GUITypes.js';

/**
 * Light color and intensity.
 */
export default class AmbientLightGUI extends LightGUI {
	static type = AmbientLightModule.type;

	constructor ( module, parent ) {
		super( module, parent );
	}
}

GUITypes.register( AmbientLightGUI );
