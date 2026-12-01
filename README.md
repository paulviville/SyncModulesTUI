# SyncModulesTUI

lil-gui based side bar for syncmodules management

## Usage
Add this repository as a submodule named `SyncModulesTUI` at the root of a client, next to:
- `SyncModules` ( modules ),
- `SyncModulesViews` ( `Controllers/GLTFImportController.js`, used by GLTFGUI and MeshGUI ),
- `three` ( `three/libs/lil-gui.module.min.js` ).

```js
import GUIRegistry from "./SyncModulesTUI/GUIRegistry.js";

const guiRegistry = new GUIRegistry( modulesRegistry, gui ); /// gui: lil-gui instance or folder
```

One GUI per module type ( `GUITypes.js` ), `GUICore` for types without a GUI.
