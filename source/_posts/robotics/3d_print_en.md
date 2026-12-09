---
title: CAD Modeling and 3D Printing Notes
hide: true
lang: en
math: true
category:
  - Robotics
abbrlink: 64305-en
date: 2025-01-24 12:04:41
index_img:
banner_img:
tags:
---

This post documents common pitfalls and key considerations encountered during SolidWorks CAD modeling and 3D printing.

## Setup
1. SolidWorks 2021 ([download link](https://www.jb51.net/softs/795182.html))
2. 3D Printer: Bambu Lab X1 Carbon; Filament: Bambu PLA Basic; Adhesive: official Bambu Lab glue stick for the build plate

## Study Notes
### SolidWorks
For an introductory SolidWorks tutorial, check out [Bilibili - Aqi Design Sharing: SOLIDWORKS Tutorial Series](https://www.bilibili.com/video/BV1iw411Z7HZ).

Practice makes perfect with SolidWorks—the more you use it, the more intuitive it becomes. Whenever you run into tricky geometry or assembly constraints, searching on Bilibili usually turns up solid solutions.
### Bambu X1 Printing Workflow
1. Export your model from SolidWorks as a `.step` file.
2. Open Bambu Studio, switch to the **Prepare** tab at the top, and configure the following:
    1. Select your printer.
    2. Select your build plate.
    3. Select your filament.
    4. Select the `0.20mm Standard` process profile.
    5. Go to **Support** and enable supports.
    6. Save the preset (middle-left panel) for quick reuse in future prints.
    7. Drag and drop your model into the viewport.
    8. Select the model, click the **Rotate** button in the top toolbar, and orient it to minimize the required support surfaces.
    9. Run **Auto Arrange** to center the model and prevent multiple parts from colliding.
    10. Save the `.3mf` project file (top-left save button, which saves both the model and configuration).
    ![Bambu Studio Print Configuration](/figures/robotics/3d_print/bambu_studio_workflows_en.png)
3. Click **Preview** at the top to slice the model. In this view, you can inspect the print path and layer order, then press `Ctrl+G` to export the sliced file (`gcode.3mf`, containing only slicing data and settings) onto the printer's SD card.
    ![Slicing Preview and Export](/figures/robotics/3d_print/bambu_studio_slices.png)
4. Load the corresponding filament into the 3D printer (with an AMS, simply push the gray feeder tab upward and insert the filament). Note that the print will fail to start if the loaded filament type does not match the project configuration.
5. Apply glue stick onto the build plate—**this is critical**. Make sure to cover the entire footprint of the first layer to ensure reliable bed adhesion.
6. Select the model file on the printer, uncheck **Timelapse**, and start the print.
7. During the first ~8 minutes, the printer runs calibration, purges filament, and completes preparation before laying down the first layer. Watch the first layer closely to verify it prints cleanly without stringing or misextrusion.
8. Once the first layer looks solid, wait for the print to finish.
9. After printing completes, remove the part and rinse the glue residue off both the build plate surface and the bottom of the printed part with water.
10. Unload the filament from the feeder by tapping **Unload**, then pull it out.


## Design Considerations
1. 3D-printed parts exhibit roughly $0.1$ mm of **outer-wall expansion**. When designing assemblies, leave appropriate clearance between mating parts: if there are $n$ contact surfaces, reduce the perpendicular dimension on one of the parts by $0.1n$ mm (for example, in a mortise-and-tenon joint, I typically reduce the cylindrical tenon's diameter by $0.2$ mm and its height by $0.2$ mm).
2. Keep the same outer-wall expansion in mind when designing screw holes. Slightly adjust the nominal screw diameter in CAD based on the actual fastener radius so countersunk screws sit flush.
<img src=/figures/robotics/3d_print/screw_3d_design.png width=50%/>
> My reference sheet of 3D-printable CAD dimensions for common screws: https://kdocs.cn/l/cmkN6pJfXCJT
