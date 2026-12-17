/// SyncModulesTUI entry point: importing this file registers every GUI type in GUITypes.
/// A module type without a GUI uses the GUI of its closest parent type ( GUICore at least ).
///
/// import GUIRegistry from "./SyncModulesTUI/index.js";
/// const guiRegistry = new GUIRegistry( modulesRegistry, gui ); /// gui: lil-gui instance or folder

export { default as GUICore } from "./GUICore.js";
export { default as GUITypes } from "./GUITypes.js";
export { default as GUIRegistry, default } from "./GUIRegistry.js";

export { default as AmbientLightGUI } from "./AmbientLightGUI.js";
export { default as BooleanGUI } from "./BooleanGUI.js";
export { default as AudioGUI } from "./AudioGUI.js";
export { default as AvatarGUI } from "./AvatarGUI.js";
export { default as CameraGUI } from "./CameraGUI.js";
export { default as ColorGUI } from "./ColorGUI.js";
export { default as DirectionalLightGUI } from "./DirectionalLightGUI.js";
export { default as DisplaysGUI } from "./DisplaysGUI.js";
export { default as Image360GUI } from "./Image360GUI.js";
export { default as ImageGUI } from "./ImageGUI.js";
export { default as LabelGUI } from "./LabelGUI.js";
export { default as LightGUI } from "./LightGUI.js";
export { default as LineGUI } from "./LineGUI.js";
export { default as MenuGUI } from "./MenuGUI.js";
export { default as MeshGUI } from "./MeshGUI.js";
export { default as NoteGUI } from "./NoteGUI.js";
export { default as ObjectGUI } from "./ObjectGUI.js";
export { default as OCameraGUI } from "./OCameraGUI.js";
export { default as OPrimitiveGUI } from "./OPrimitiveGUI.js";
export { default as PingGUI } from "./PingGUI.js";
export { default as PointLightGUI } from "./PointLightGUI.js";
export { default as PositionalAudioGUI } from "./PositionalAudioGUI.js";
export { default as ScalarGUI } from "./ScalarGUI.js";
export { default as SelectorGUI } from "./SelectorGUI.js";
export { default as SliderGUI } from "./SliderGUI.js";
export { default as SpotLightGUI } from "./SpotLightGUI.js";
export { default as SwitchGUI } from "./SwitchGUI.js";
export { default as TextGUI } from "./TextGUI.js";
export { default as TextLogGUI } from "./TextLogGUI.js";
export { default as TransformGUI } from "./TransformGUI.js";
export { default as TriggerGUI } from "./TriggerGui.js";
export { default as Vector3GUI } from "./Vector3GUI.js";

/// Legacy
export { default as GLTFGUI } from "./GLTFGUI.js";
export { default as PrimitiveGUI } from "./PrimitiveGUI.js";
