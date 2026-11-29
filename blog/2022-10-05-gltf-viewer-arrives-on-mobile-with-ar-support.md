---
authors: elliott
slug: gltf-viewer-arrives-on-mobile-with-ar-support
title: glTF Viewer Arrives on Mobile with AR Support
tags:
  - ar
  - gltf
  - mobile
  - viewer
---

<div className="iframe-container">
    <iframe loading="lazy" width="560" height="315" src="https://www.youtube.com/embed/WkEOfcdmEbc" title="YouTube video player" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
</div>

Today we’re excited to announce the next major release of our glTF viewer. This version makes the viewer an ideal tool for reviewing how glTF models render on mobile as well as in augmented reality!

<!-- truncate -->

[**TRY IT NOW**](https://playcanvas.com/viewer/?load=https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Models/master/2.0/DamagedHelmet/glTF-Binary/DamagedHelmet.glb)

### View Models in AR on Mobile

Once a model has been loaded into the viewer on mobile, you’ll be given the option to drop into an augmented reality experience. The mode you get currently differs based on the operating system you’re using.

<div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '15px' }}>
    <video playsInline autoPlay muted loop controls src='/img/gltf-viewer-mobile-ar-ios.mp4' width={148} height={320} aria-label="glTF Viewer AR on iOS" style={{width: '49%', height: 'auto', marginBottom: 0}} />
    <video playsInline autoPlay muted loop controls src='/img/gltf-viewer-mobile-ar-android.mp4' width={304} height={540} aria-label="glTF Viewer AR on Android" style={{width: '49%', height: 'auto', marginBottom: 0}} />
</div>
_Quick Look mode on iOS (left) and WebXR mode on Android (right)_

On iOS, the model will be loaded with Apple’s AR Quick Look mode (above left), while on Android the model will be placed into your environment using WebXR (above right).

### Mobile-Optimized Design

<div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '15px' }}>
    <img src="/img/gltf-viewer-mobile-start.png" style={{ width: '32%' }} alt="glTF Viewer Mobile Start" />
    <img src="/img/gltf-viewer-mobile-controls.png" style={{ width: '32%' }} alt="glTF Viewer Mobile Controls" />
    <img src="/img/gltf-viewer-mobile-hierarchy.png" style={{ width: '32%' }} alt="glTF Viewer Mobile Hierarchy" />
</div>

It’s now possible to verify the content and rendering of your assets no matter which device you’re working on. The viewer has been redesigned using mobile-first principles, so you can explore glTF content just as well on mobile as you can on desktop. The UI scales up or down depending on the device screen size and takes an uncluttered approach to ensure you can focus on the glTF content itself even on very small screens.

### Quickly Load Models on Mobile Devices

When loading PlayCanvas viewer v3.0 on desktop, you’ll be presented with the option to load a glTF model from a URL.

![glTF Viewer Start Screen](/img/gltf-viewer-start.png)

When this is used, the application will generate a QR code you can scan to share the current viewer scene between your devices or others:

![Share with QR Code](/img/gltf-viewer-share.png)

### New PlayCanvas Theme

The latest release of [PCUI (v2.7.0)](https://github.com/playcanvas/pcui/releases/tag/v2.7.0) enables the use of additional themes in applications built using it. This allowed us to apply a new color theme to the model-viewer:

[![New PCUI Theme](/img/gltf-viewer-new-theme.png)](/img/gltf-viewer-new-theme.png)

The new muted gray tones of this theme should allow users to more readily focus on their model content. Over the coming months, you’ll begin to see this new theme applied to more applications in the PlayCanvas ecosystem! Be sure to pass any feedback onto us using the [issue tracker](https://github.com/playcanvas/pcui/issues) of the PCUI library.

### Open Source

PlayCanvas is fully committed to an open source strategy and our glTF viewer is therefore made available to you on [GitHub](https://github.com/playcanvas/model-viewer). It is a TypeScript application built on PlayCanvas [PCUI](https://github.com/playcanvas/pcui) front-end framework and, of course, the [PlayCanvas Engine](https://github.com/playcanvas/engine) runtime.

These open source projects have been years in the making and would not have been possible without the amazing OSS community. So why not explore our various GitHub repositories and consider making some contributions of your own. We also appreciate feature requests and bug reports, so don’t be shy!

[**FORK THE VIEWER ON GITHUB**](https://github.com/playcanvas/model-viewer)

We hope you find the new and improved glTF viewer useful for your projects. Stay tuned for further updates to it in the coming months!
