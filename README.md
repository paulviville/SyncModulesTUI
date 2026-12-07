# SyncModulesTUI

lil-gui based side bar for syncmodules management

## Usage
Add this repository as a submodule named `SyncModulesTUI` at the root of a client, next to:
- `SyncModules` ( modules ),
- `SyncModulesViews` ( `Controllers/GLBImportController.js`, used by ObjectGUI and MeshGUI; `Controllers/AudioImportController.js`, used by AudioGUI; `Controllers/GLTFImportController.js`, used by GLTFGUI ),
- `three` ( used by `SyncModulesViews` ).

```js
import GUIRegistry from "./SyncModulesTUI/index.js";

const guiRegistry = new GUIRegistry( modulesRegistry, gui ); /// gui: lil-gui instance or folder
```

Import `index.js`: it registers every GUI in `GUITypes`. A module type without a GUI of its own uses the GUI of its closest parent type ( `GUICore` at least ). Each module gets a folder titled with its label, an editable label field, a lock checkbox and a delete button.

## Writing a GUI
1. extend `GUICore` or a child, set `static type` to the module type;
2. in `setCallbacks`, call `super.setCallbacks( )` and listen with `this.listen( change, callback )`: the callback gets the same data as the command ( `{ value }`, `{ transform }`, ... ), and `delete( )` unsubscribes. `setCallbacks` runs in the `GUICore` constructor, before the child constructor body;
3. in the constructor `( module, parent )`, initialize `this.params` from the module ( existing modules and late joiners ) and add the controllers to `this.folder`;
4. send user changes with the module methods and `sync = true`;
5. call `GUITypes.register( Class )` and add the file to `index.js`.

## GUIs
Every folder: label ( editable ), lock checkbox ( both synced ) and a delete button. Controllers are redrawn when the module changes ( no lil-gui `listen( )` polling ).

| GUI | Module types | Controls |
|---|---|---|
| GUICore | any type without its own GUI ( ModuleCore, File, Points, Bezier, Skeleton ) | label |
| ScalarGUI | ScalarModule | value, 0 to 1 |
| Vector3GUI | Vector3Module | x, y, z |
| TextGUI | TextModule | text |
| SwitchGUI | SwitchModule | checkbox |
| TriggerGUI | TriggerModule | trigger button, trigger count and last trigger time ( seen by this GUI ) |
| PingGUI | PingModule | local id, ping button, one round trip line per ponger, clear ( local ) |
| TextLogGUI | TextLogModule | input, add, clear, one editable line and remove button per entry |
| LineGUI | LineModule | origin, end |
| TransformGUI | TransformModule, DisplaysModule | translation, rotation ( Euler degrees, XYZ ), scale ( 0.01 to 10 ) |
| CameraGUI | CameraModule | transform, fov, aspect, near ( 0.001 to 10 ), far ( 0.1 to 1000 ) |
| ObjectGUI | ObjectModule | transform, scene graph: parent ( root or a non-descendant object ), children, detach, glb import as children ( split ), delete with children |
| OPrimitiveGUI | OPrimitiveModule | object, primitive, color, alpha |
| AvatarGUI | AvatarModule | object, part per role ( none or a child ), tracked per role |
| MeshGUI | MeshModule | object, glb import ( whole file ), mesh name |
| NoteGUI | NoteModule | object, text ( several lines ) |
| AudioGUI | AudioModule | object, audio import, file name, state, play / pause / stop, loop, volume ( 0 to 1 ) |
| PositionalAudioGUI | PositionalAudioModule | audio, ref / max distance, rolloff, distance model, cone angles and outer gain, helper ( local ) |
| ImageGUI, Image360GUI | ImageModule, Image360Module | object, image import ( png, jpg, jpeg, webp ), thumbnail, size |
| LightGUI, AmbientLightGUI | ( abstract ), AmbientLightModule | object, color, intensity ( 0 to `static maxIntensity`: 100, ambient and directional 10 ) |
| PointLightGUI | PointLightModule | light, decay, distance |
| SpotLightGUI | SpotLightModule | point light, penumbra, angle |
| DirectionalLightGUI | DirectionalLightModule | light, target |
| GLTFGUI | *legacy* GLTFModule | import, file name ( its lock checkbox sends LOCK ) |
| PrimitiveGUI | *legacy* PrimitiveModule | transform, primitive, color, alpha |
