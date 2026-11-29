---
authors: steven
slug: import-full-model-hierarchy-into-playcanvas
title: Import Full Model Hierarchy into PlayCanvas
tags:
  - editor
---

The PlayCanvas team are very excited to fully release the [Import Hierarchy pipeline feature](https://developer.playcanvas.com/user-manual/assets/import-pipeline/import-hierarchy/) in the PlayCanvas Editor!

<video playsInline autoPlay muted loop controls src='/img/edit-hierarchy.mp4' width={946} height={480} aria-label="Edit Hierarchy" style={{maxWidth: '100%', height: 'auto'}} />

<!-- truncate -->

With this feature enabled, any imported FBX will create a Template asset which contains the full node hierarchy as entities representing sub-models of the model. This gives users greater flexibility in manipulating mesh instances in the model directly in the Editor.

Render assets will also be created that can be used with the Render Component and allow users to add an individual mesh instance of a model in the scene.

For example, an imported car FBX model would create several Render assets, doors, wheels, wipers etc. The wheel assets can be used independently from the rest of the car model to create a tire wall.

With the model hierarchy being editable in the Editor, this opens a number of uses that weren't possible before:

- Attach other Entities and/or models as part of another model's hierarchy such as adding a helmet to a character's head.
- Move/Rotate/Scale sub-models directly in the Editor such as moving/adding/removing chairs around a house model.
- Use the Render assets elsewhere in the scene for decoration or customization.
- Add components and/or scripts to individual nodes such as attaching particle effects to animated parts.

<video playsInline autoPlay muted loop controls src='/img/editor-template-asset-item-in-hand.mp4' width={840} height={544} aria-label="Place Item in Hand" style={{maxWidth: '100%', height: 'auto'}} />
_Place an item in the hand of a character_

<video playsInline autoPlay muted loop controls src='/img/editor-template-asset-copy-mesh.mp4' width={840} height={544} aria-label="Copy Parts of Hierarchy" style={{maxWidth: '100%', height: 'auto'}} />
_Copy a sub-part of a imported asset_

However, please note that while the Model Component is compatible with both the Animation and Anim (State Graph) Component, the Render Component/Import Hierarchy feature is only compatible with the Anim (State Graph) Component.

Going forward, we will be marking the Model and Animation Components as 'legacy' but if you have an existing project using these components, please do not worry. **None of the existing functionality is being removed** and you will not be forced to update projects to the new pipeline for continued development. Although no new features will be added to the Model Component, the PlayCanvas team will continue to fix bugs with the existing pipeline until our next major version (2.0.0) of the engine at the earliest.

You can even mix both pipelines in the same project if you wish to take advantage of the features in the new pipeline in an existing project. However, please bear in mind that this can add complexity to the project code.

The Import Hierarchy asset task will be enabled by default for newly created projects. If you would like to use this feature in your existing project, please consult [User Manual](https://developer.playcanvas.com/user-manual/assets/import-pipeline/import-hierarchy/) for details.

### Useful Links

- [User Manual: Import Hierarchy](https://developer.playcanvas.com/user-manual/assets/import-pipeline/import-hierarchy/)
- [Tutorial: Anim State Graph Blending](https://developer.playcanvas.com/tutorials/anim-blending/)
