# Qiang's DIY Open Tools

Open-source DIY tools by [Qiang Feng](https://qiangfeng.me). Each tool has a 3D model you can rotate, a shopping list, a cut map and step-by-step build instructions.

**Find the full, interactive version at [opentools.qiangfeng.me](https://opentools.qiangfeng.me).**

## Tools

| Tool | What it is | Page |
| --- | --- | --- |
| Towel evaporative humidifier | A no-power, no-filter room humidifier from PVC pipe, two storage bins and three strips of cloth. Free plans; you buy the parts, about $56. Chinese and English. | [opentools.qiangfeng.me/humidifier](https://opentools.qiangfeng.me/humidifier/) |
| Basketball play board | Draw plays and watch them move, step by step. Classic plays built in. Chinese and English, works offline. | [opentools.qiangfeng.me/playboard](https://opentools.qiangfeng.me/playboard/) |

## Towel evaporative humidifier: step-by-step manual

The web page has the rotating 3D model, the animated build, the cut map with tape readings and a picture for every step. In short:

1. **Mark and cut the pipes.** Follow the cut map.
2. **Drill the two rails (#3).** 3 holes each, 1/8 in bit, one side only.
3. **Drill the three rods (#9).** End holes 3/16 in, tray holes 1/8 in, all straight through.
4. **Drill the tray floor.** 6 screw holes (3/16 in) and 18 drip holes (1/16 in).
5. **Push the base together.** No glue.
6. **Add the corner tees and six feet.**
7. **Set the bottom bin on the base.** No lid.
8. **Stand the posts and side rails.**
9. **Screw down the three rods.**
10. **Add the upper posts and hang three cloths.**
11. **Screw the tray onto the rods.** Six screws.
12. **Press on the two top rails.**
13. **Add water.** 1 gallon in the bottom bin, then pour along the top tray.

**Buy (off-the-shelf parts):** three 10 ft lengths of 3/4 in Schedule 40 PVC pipe, one 10 ft length of 1/2 in pipe, fourteen 3/4 in tees, four 3/4 in elbows, a 25-pack of stainless #8 x 1 1/4 in pan head screws, two Sterilite 12 qt bins. You supply three cotton cloths, 13 x 63 1/2 in.

| No. | Piece | Length | Qty | Pipe |
| --- | --- | --- | --- | --- |
| #1 | Main post | 29 1/2 in | 4 | 3/4 in |
| #2 | Base or top rail | 15 7/8 in | 4 | 3/4 in |
| #3 | Side rail (drilled) | 10 9/16 in | 2 | 3/4 in |
| #4 | Front or back foot | 8 in | 4 | 3/4 in |
| #5 | Upper post | 6 3/4 in | 4 | 3/4 in |
| #6 | Side foot | 5 in | 2 | 3/4 in |
| #7 | Short link | 1 7/8 in | 4 | 3/4 in |
| #8 | Corner link | 1 3/4 in | 4 | 3/4 in |
| #9 | Cloth rod (drilled) | 17 7/8 in | 3 | 1/2 in |

### Safety

The bottom bin is open water at floor level, the joints are not glued, the frame is not fixed to a wall, and six screw tips stick out under the rods. Keep it away from small children, pets and electricity, and clean it every few days. It has been built once and has not been tested or certified. Read the [safety notes](https://opentools.qiangfeng.me/humidifier/#safety) and build at your own risk.

## Repository layout

```
index.html              portal: one card per tool
humidifier/index.html   the tool page (3D model, animated build, parts, cut map, manual)
humidifier/model.json   3D model meshes (millimetres, Z up)
humidifier/steps/       step pictures used in the manual
playboard/index.html    basketball play board (one self-contained file)
playboard/sw.js         offline cache for the play board
assets/site.css         shared styles
assets/viewer.js        shared 3D viewer (views, animated steps, workbench tools)
assets/vendor/          three.js (MIT), vendored so the site has no outside dependencies
AGENTS.md               notes for AI assistants that maintain this site
```

It is a plain static site: no build step. To preview, run `python3 -m http.server` in this folder and open http://localhost:8000.

## License

- Site code: [MIT](LICENSE)
- Designs, instructions, images and 3D models: [CC BY 4.0](LICENSE-CONTENT.md)

## Contributing

Questions, fixes and build reports are welcome as GitHub issues.
