# SyncModulesTUI

lil-gui based side bar for syncmodules management

## Usage
Add this repository as a submodule named `SyncModulesTUI` at the root of a client, next to:
- `SyncModules` ( modules ),
- `SyncModulesViews` ( `Controllers/GLTFImportController.js`, used by GLTFGUI and MeshGUI ),
- `three` ( used by `SyncModulesViews` ).

```js
import GUIRegistry from "./SyncModulesTUI/index.js";

const guiRegistry = new GUIRegistry( modulesRegistry, gui ); /// gui: lil-gui instance or folder
```

Import `index.js`: it registers every GUI in `GUITypes`. A module type without a GUI of its own uses the GUI of its closest parent type ( `GUICore` at least ). Each module gets a folder titled with its label, an editable label field and a delete button.

## Writing a GUI
1. extend `GUICore` or a child, set `static type` to the module type;
2. in `setCallbacks`, call `super.setCallbacks( )` and listen with `this.listen( change, callback )`: the callback gets the same data as the command ( `{ value }`, `{ transform }`, ... ), and `delete( )` unsubscribes. `setCallbacks` runs in the `GUICore` constructor, before the child constructor body;
3. in the constructor `( module, parent )`, initialize `this.params` from the module ( existing modules and late joiners ) and add the controllers to `this.folder`;
4. send user changes with the module methods and `sync = true`;
5. call `GUITypes.register( Class )` and add the file to `index.js`.
