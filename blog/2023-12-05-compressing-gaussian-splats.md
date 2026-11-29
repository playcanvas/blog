---
authors: donovan
slug: compressing-gaussian-splats
title: Compressing Gaussian Splats
tags:
  - gaussian-splats
  - compression
  - supersplat
---

:::info[Updated November 2026]

This post describes our first compressed splat format, from 2023. For new projects we recommend [SOG](https://developer.playcanvas.com/user-manual/gaussian-splatting/formats/sog/), which is typically 15–20× smaller than PLY. Convert PLY files to SOG with [SplatTransform](https://developer.playcanvas.com/user-manual/splat-transform/), or export SOG from the [SuperSplat Editor](https://superspl.at/editor). The engine still loads compressed PLY files.

:::

### Introduction

[**3D Gaussian Splatting**](https://repo-sam.inria.fr/fungraph/3d-gaussian-splatting/) is a new method for digitizing and rendering real world objects. With gaussian splatting, you can digitize a scene from a few photos using services like [Luma Labs](https://lumalabs.ai/) or [Polycam](https://poly.cam/). These services take the set of photos and generate a 3d Gaussian Splat scene in [PLY format](<https://en.wikipedia.org/wiki/PLY_(file_format)>).

For example, this is a Gaussian Splat scene rendered in PlayCanvas.
<div className="iframe-container">
    <iframe loading="lazy" src="https://playcanv.as/p/69cnpevQ/" title="360 lookaround camera" webkitallowfullscreen="true" mozallowfullscreen="true" allow="autoplay" allowfullscreen="true" allowvr="" scrolling="no" frameborder="0" />
</div>

<!-- truncate -->

### What is a Splat?

Gaussian Splat Scenes are not made up of polygons and textures. Instead, they are made up of many (up to millions) of individual, unconnected blobs called _splats_. A splat is just a particle in space with size, orientation, color and opacity.

Below you can see a single brown splat selected. The splat bounding box shows its orientation and size:

<video playsInline autoPlay muted loop controls src='/img/splat-example.mp4' width={900} height={600} aria-label="Splat Example" style={{maxWidth: '100%', height: 'auto'}} />

The gaussian part of the name comes from the shape of splat itself: the splat opacity has a gaussian falloff from its center to its edge.

### Engine Support

The PlayCanvas team has been adding support to the engine for loading and rendering Gaussian Splat PLY files:

<a href="https://playcanvas.com/examples#/gaussian-splatting/multi-splat"><video playsInline autoPlay muted loop src='/img/gaussian-splat-example.mp4' width={800} height={676} aria-label="Engine Example" style={{maxWidth: '100%', height: 'auto'}} /></a>

Since the resulting files are often messy and require cleaning, we released [SuperSplat](https://superspl.at/editor), a tool for cleaning and processing gaussian splat PLY files:

<a href="https://superspl.at/editor?load=https://code.playcanvas.com/viewer/guitar-cleaned.ply"><video playsInline autoPlay muted loop src='/img/super-splat-example.mp4' width={800} height={676} aria-label="SuperSplat Example" style={{maxWidth: '100%', height: 'auto'}} /></a>

### PLY Format

However, the default gaussian splat PLY format as exported by training tools is large.

This is because the uncompressed format stores a large amount of data _per splat_:

| Name                        | Data Format | Bytes |
| --------------------------- | ----------- | ----- |
| Position                    | 3 x float   | 12    |
| Orientation                 | 4 x float   | 16    |
| Scale                       | 3 x float   | 12    |
| Spherical harmonics / color | 48 x float  | 192   |
| Total                       |             | 232   |

For example, the original `guitar.ply` scene file takes **132.8 MB** (**32 MB** excluding spherical harmonic data).

### Compressed PLY Format

So we introduced a _compressed PLY_ format for use in runtime applications. The compressed PLY file format ignores the unused spherical harmonic data and stores the rest of the elements in quantized integers.

The format can be summarized as follows:

- Split the scene into chunks of 256 splats
- For each chunk, store the min and max (x, y, z) for position and scale in floating point
- For each splat in the chunk, store a normalized and quantized value for position and scale (relative to chunk extents) and orientation and color

This data layout results in the following data _per chunk_:

| Name           | Data Format | Bytes |
| -------------- | ----------- | ----- |
| Position bound | 6 x float   | 24    |
| Scale bound    | 6 x float   | 24    |
| Total          |             | 48    |

And the following data _per splat_:

| Name        | Data Format            | Bytes |
| ----------- | ---------------------- | ----- |
| Position    | uint32 (11, 10, 11)    | 4     |
| Orientation | uint32 (2, 10, 10, 10) | 4     |
| Scale       | uint32 (11, 10, 11)    | 4     |
| Color       | uint32 (8, 8, 8, 8)    | 4     |
| Total       |                        | 16    |

As a result, the compressed version of `guitar.ply` takes only **8.7 MB**.

### Do It Yourself

The easiest way to generate a compressed PLY file yourself is using the [SuperSplat tool](https://superspl.at/editor). Load the PLY file into SuperSplat and export it again using the 'Compressed Ply File' option:

[![SuperSplat Export](/img/super-splat-export.png)](https://superspl.at/editor)

If you are interested in the file format specifics, see [this code](https://github.com/playcanvas/engine/blob/a86bd8be0cfd4e39e9ba5e5466acb6875ab9906e/extras/splat/splat-data.js#L257) which demonstrates how to decompress the file data.

See [this editor project](https://playcanvas.com/project/1165904/overview/gaussiansplatdemo) for an example of loading and rendering a compressed gaussian splat PLY file. Or you can [run it here](https://playcanv.as/p/69cnpevQ/).

### Summary and Future

We have introduced a new compressed PLY format for gaussian splatting which is roughly 4x smaller than uncompressed data and can be used in realtime applications.

In future we hope to:

- store splats hierarchically for optimized rendering and culling
- implement realtime splat LOD
- test skinning and animation of gaussian splats
- further compress gaussian splat data
- optimize WebGPU rendering

### References

The compressed format is largely based on the fine work of Aras Pranckevičius and his [blog posts](https://aras-p.info/).
