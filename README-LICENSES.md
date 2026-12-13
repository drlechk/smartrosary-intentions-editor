# Credits and dependencies

Credit **SmartRosary and its contributors** when using this project.
The [SmartRosary Noncommercial Attribution License 1.0](LICENSE) permits noncommercial use, forks, modification and sharing with attribution. Keep the notices and mark changes. Commercial use is prohibited.

## Components and external services

The current browser bundle uses [hyphen](https://github.com/ytiurin/hyphen) with the bundled German (1996), English (US), Spanish, French, Polish and Portuguese patterns. See [the package notice](design/hyphen-LICENSE.txt). [Fontsource](https://fontsource.org/fonts/montserrat) supplies Montserrat Regular for the firmware preview under the [SIL Open Font License](design/Montserrat-LICENSE.txt). Both run locally.

Legacy Hypher and Polish patterns in `vendor/` are no longer loaded or copied to release builds. Their original versions are not recorded.

The project license applies only to original material for which the contributors can grant rights. Third-party components, embedded art, fonts, model outputs and separately licensed files retain their original terms. This inventory does not grant rights to them.

## Web toolchain

Manrope is served locally under the [SIL Open Font License](design/Manrope-LICENSE.txt). TypeScript checks the new browser entry points. esbuild compiles them. [package.json](package.json) lists direct packages and [package-lock.json](package-lock.json) pins the dependency graph.

| Direct npm package | Version | Declared license |
| --- | --- | --- |
| [esbuild](https://www.npmjs.com/package/esbuild) | 0.25.12 | MIT |
| [typescript](https://www.npmjs.com/package/typescript) | 5.9.3 | Apache-2.0 |
| [hyphen](https://www.npmjs.com/package/hyphen) | 1.14.1 | ISC |
| [@fontsource/montserrat](https://www.npmjs.com/package/@fontsource/montserrat) | 5.3.1 | OFL-1.1 |
