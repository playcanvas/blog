---
authors: dave
slug: playcanvas-feature-update
title: PlayCanvas Feature Update
tags:
  - release-notes
---

New features have dropped: Entity Materials and Shader Assets!

[![PLAYHACK Cars](/img/playhack-cars.jpg)](/img/playhack-cars.jpg)

<!-- truncate -->

## Entity Materials

Have you ever been bothered by changes to your materials affecting all Entities with that model? You no longer need to worry. With the new Entity Materials feature you can customize which materials are applied on a per Entity basis.

Simply drag a material onto your model to create new Entity material. Or manage it from the model component interface.

<video playsInline autoPlay muted loop controls src='/img/shader_update.mp4' width={496} height={224} aria-label="Shader Live Update" style={{maxWidth: '100%', height: 'auto'}} />

## Shader Assets

We now let you upload and create GLSL shader code as an asset in your project. Simply drop a **.glsl** file into the scene. Or create a new file from scratch in the asset panel.

Also, if you're smart, you can use the `asset.on('change')` event to automatically update your materials whenever the shader changes.

**Live editing of material shaders anyone?**

These are just two of the new features we've added over the past few months. If you haven't visited PlayCanvas in a while, now is the perfect time to get back to building.

[TRY PLAYCANVAS NOW](https://playcanvas.com)
