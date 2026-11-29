---
authors: will
slug: build-gaussian-splat-experiences-with-supersplat-studio
title: "Build Gaussian Splat Experiences with SuperSplat Studio"
description: "SuperSplat Studio is a new app for authoring interactive Gaussian splat experiences, with annotations, hotspots, post effects and tonemapping."
tags:
  - gaussian-splats
  - supersplat
---

Today, we are thrilled to announce the launch of **SuperSplat Studio** — a brand new application for authoring interactive Gaussian splat-based experiences. Built on the [SuperSplat](https://superspl.at) platform, Studio takes your published splats to the next level, letting you craft rich, engaging presentations that tell a story.

<div className="iframe-container">
    <iframe loading="lazy" width="560" height="315" src="https://www.youtube.com/embed/tiKw_VGytq8" title="YouTube video player" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
</div>

<!-- truncate -->

## 📌 Annotations and Hotspots

SuperSplat Studio lets you place informational hotspots directly onto your splat. Each annotation consists of a title, a description and a camera viewpoint. When a viewer clicks a hotspot, the camera smoothly transitions to the saved viewpoint and reveals the annotation content.

This makes it easy to build educational walkthroughs, product showcases or guided tours of your 3D scenes. Simply position your camera, click to place a hotspot and fill in the details. You can add up to 25 annotations per scene and reorder them however you like.

The SuperSplat Viewer features a new **annotation navigation bar** that lets viewers cycle through all annotations in sequence. It's a great way to guide your audience through the key points of interest in your scene.

Check out this interactive honeybee by SuperSplat community member [Dany Bittel](https://superspl.at/user?id=danylyon) to see the new annotations in action:

<div className="iframe-container">
    <iframe loading="lazy" src="https://superspl.at/s?id=3ae6a716" title="SuperSplat Viewer - Bumblebee" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowfullscreen></iframe>
</div>

:::tip
Click the hotspot markers or use the navigation bar at the top to explore each annotation!
:::

## ✨ Post Effects

Want your splats to really pop? SuperSplat Studio gives you access to a comprehensive set of post effects powered by the [PlayCanvas Engine](https://github.com/playcanvas/engine). Apply cinematic polish to your scenes with just a few clicks:

- **Bloom** — Add a soft glow to bright areas for a dreamy, cinematic look.
- **Sharpen** — Crisp up fine details and make your splats look razor sharp.
- **Vignette** — Darken the edges of the frame to draw the viewer's eye to the center.
- **Color Grading** — Fine-tune brightness, contrast, saturation and tint.
- **Chromatic Fringing** — Add a subtle lens fringing effect for extra realism.

All effects update in real time as you tweak the sliders, so you can dial in the perfect look instantly.

## 🎨 Tonemapping and Background

SuperSplat Studio also gives you control over tonemapping and background color. Choose from a range of tonemapping operators including Linear, Filmic, ACES, ACES 2.0, Hejl and Neutral to get the tonal response you want. And set a custom background color to complement your scene or match your brand.

:::info
Bloom and other HDR-dependent effects require **High Precision Rendering** to be enabled. Toggle it on in the Scene settings panel to unlock the full range of post effects.
:::

## 🚀 Get Started

Ready to create your first interactive splat experience? Upload and publish your splat via the [SuperSplat Editor](https://superspl.at/editor), then visit your [Manage page](https://superspl.at/manage) and select the **Edit** icon to open it in SuperSplat Studio. From there, add annotations, apply post effects and make your splat shine. It's never been easier to build compelling 3D content for the web.

## 👂 Your Feedback Matters

We're incredibly excited to bring SuperSplat Studio to the community and we can't wait to see what you create with it!

What features would you like to see next? Let us know on the [Discord](https://discord.com/invite/T3pnhRTTAY) or [ping us on X](https://x.com/playcanvas)!
