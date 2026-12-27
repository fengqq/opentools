[![Qiang's DIY Open Tools](assets/banner.png)](https://opentools.qiangfeng.me)

# Qiang's DIY Open Tools

Free, open-source tools I make at home. By [Qiang Feng](https://qiangfeng.me).

**Start here: [opentools.qiangfeng.me](https://opentools.qiangfeng.me)**

## Tools

| | Tool | Use it | Files |
| --- | --- | --- | --- |
| [<img src="assets/letter-d.svg" width="70" alt="D">](playboard/) | **Basketball play board 篮球战术板**<br>Draw a play, then watch it move. Free, works offline. | [Open](https://opentools.qiangfeng.me/playboard/) | [playboard](playboard/) |
| [<img src="assets/letter-i.svg" width="70" alt="I">](humidifier/) | **Towel humidifier 毛巾加湿器**<br>No motor, no filter, no power. Free plans; you buy the parts, about $56. | [Open](https://opentools.qiangfeng.me/humidifier/) | [humidifier](humidifier/) |

Each tool has its own folder and its own page. More are on the bench.

## Repository layout

```
index.html              main page: the DIY sign and one tile per tool
humidifier/index.html   the tool page (3D model, animated build, parts, cut map, manual)
*/README.md             what GitHub shows for each tool
humidifier/model.json   3D model meshes (millimetres, Z up)
humidifier/steps/       step pictures used in the manual
playboard/index.html    basketball play board (one self-contained file)
playboard/sw.js         offline cache for the play board
assets/site.css         shared look of the tool pages
assets/letter-*.svg     one letter of the DIY sign per tool
assets/logo.svg         the small DIY logo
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
