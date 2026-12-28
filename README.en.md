# Papercraft Studio

[简体中文](README.md) · [Live demo](https://glenzli.com/apps/papercraft/?lang=en)

A browser-based papercraft studio for choosing models, customizing liveries, and turning 3D previews into printable A4 patterns.

![Jihai Metropolis with curved roads, an elevated railway, a business district, a lakeside park, and a working harbor](docs/jihai-metropolis.png)

## Jihai Metropolis

The city includes a business district, housing, a hospital, Moonlake Park, and a working harbor. A twin-track viaduct crosses the city, and street trams share the road with cars. At roughly 1:100 scale, the assembled city covers about 272 × 254 cm.

| Across the city from the harbor | Business district and elevated station |
| :---: | :---: |
| ![Jihai Metropolis seen from the harbor, with Moonlake in the distance](docs/jihai-from-harbor.png) | ![High-rises, street tram tracks, and the elevated station in the business district](docs/jihai-business-district.png) |
| **Moonlake Park and the Ferris wheel** | **Working harbor and gantry cranes** |
| ![A low view across the lake and its arched bridge, with the Ferris wheel and elevated railway behind it](docs/jihai-lakeside.png) | ![Gantry cranes and a container ship beside the streets serving the port](docs/jihai-working-harbor.png) |

[Open Jihai Metropolis](https://glenzli.com/apps/papercraft/?lang=en&kit=jihai-metropolis)

## From model to paper

1. Browse vehicles, buildings, objects, animals, and botanical paper designs. Filter the library by name, category, or crafting difficulty.
2. Choose a livery preset, edit its colors and lettering, or upload your own artwork. Add or remove middle cars on supported trains. Inspect the same design in 3D, 2D, or split view.
3. Check the cut lines, mountain and valley folds, and glue tabs. Turn on **Numbers** in the sheet viewer or download a matching seam reference from **Guide** when you need the edge pairs.
4. Export the A4 PDF and print at **100% / Actual size**. Measure the **50 mm horizontal edge** and **10 mm vertical edge** of the calibration box before cutting and scoring. Models with dedicated steps include an assembly page.

## Assemble city kits

Open **City kits** in the library to choose a station, neighborhood, airport, or construction site. Alongside Jihai Metropolis, try Tingwan International Airport, Stringbay Suspended Transit City, or Chuanlu Construction Quarter.

Each ZIP includes placement plans, print quantities, colored A4 cutting sheets, assembly instructions, and seam references. Larger kits also have close-up plans for each district. [City modules and interfaces](docs/city-rail-compatibility.md)

## Save and share

- Use `.papercraft` to exchange models with bundled liveries and `.papercraft-livery` to share an individual livery.
- Edit drafts are kept per model for the current page session. Reloading clears session edits to consists, colors, lettering, and uploaded artwork.
- Add `?lang=en` or `?lang=zh` to a link to set the interface language and override the browser’s saved preference.

Folded panels approximate curved surfaces, and patterns are laid out on A4 sheets. Digital checks cover geometry and placement. Paper thickness, glue strength, and assembly still require a physical trial.

## Screenshots

| Tingwan International Airport | Chuanlu Construction Quarter |
| :---: | :---: |
| ![Terminal, gates, aircraft, and full runway](docs/tingwan-international-airport.png) | ![Crane, excavation, work vehicles, and a connecting street](docs/chuanlu-construction-quarter.png) |
| **Paper wildlife and imaginary creatures** | **3D and A4 split view** |
| ![Manta ray, pleated peacock, moonbranch stag, and starlight drifter](docs/paper-wildlife.png) | ![Modular orbital station beside its A4 pattern](docs/preview.png) |

## Local development

Requires Node.js and npm.

```bash
npm install
npm run dev
npm test
npm run build
npm run preview
```

`npm run dev` starts the development server. `npm run build` produces `dist/`, which you can inspect locally with `npm run preview`.

Built with React, TypeScript, Vite, Three.js, and Tailwind CSS. jsPDF generates print sheets, and JSZip handles `.papercraft` packages.

## Documentation

- [Model library and liveries](docs/model-library.md)
- [Geometry and printing checks](docs/geometry-pipeline.md)
- [Detailed train assembly](docs/professional-trains.md)
- [Transport assembly](docs/transport-models.md)

[MIT License](LICENSE)
