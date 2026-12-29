# Changelog

## [3.2.0](https://github.com/kendrick/unbranded-starter/compare/v3.1.2...v3.2.0) (2026-12-29)


### Features

* **manifest:** add core-gitignore, built from the selected units ([#297](https://github.com/kendrick/unbranded-starter/issues/297)) ([9ced759](https://github.com/kendrick/unbranded-starter/commit/9ced7599d443c9e0b629cfdfd352f2f8270da883))

## [3.1.2](https://github.com/kendrick/unbranded-starter/compare/v3.1.1...v3.1.2) (2026-12-21)


### Bug Fixes

* **ci:** keep TS pin bumps from breaking the build and pin-drift test ([#291](https://github.com/kendrick/unbranded-starter/issues/291)) ([c502ddf](https://github.com/kendrick/unbranded-starter/commit/c502ddf6909bd90af3d6e728cd54fd1f98c73c96))
* **manifest:** bump pins (weekly) ([#285](https://github.com/kendrick/unbranded-starter/issues/285)) ([ee4a277](https://github.com/kendrick/unbranded-starter/commit/ee4a277a2acced8d3e18cc906521c66ed7db2283))
* **manifest:** bump pins (weekly) ([#287](https://github.com/kendrick/unbranded-starter/issues/287)) ([67c497b](https://github.com/kendrick/unbranded-starter/commit/67c497bf4930d0b1f48e8617be1cc9e8b30c897c))
* **manifest:** bump pins (weekly) ([#288](https://github.com/kendrick/unbranded-starter/issues/288)) ([29cc923](https://github.com/kendrick/unbranded-starter/commit/29cc923c6e313b55fa2717218df78458f9066639))
* **manifest:** bump pins (weekly) ([#292](https://github.com/kendrick/unbranded-starter/issues/292)) ([655224c](https://github.com/kendrick/unbranded-starter/commit/655224c8a53391153cb0b33efb9eaa361edce602))

## [3.1.1](https://github.com/kendrick/unbranded-starter/compare/v3.1.0...v3.1.1) (2026-11-24)


### Bug Fixes

* **manifest:** bump pins (weekly) ([#282](https://github.com/kendrick/unbranded-starter/issues/282)) ([8f9a131](https://github.com/kendrick/unbranded-starter/commit/8f9a131143cdd64b99deef6704ce061a30542c7e))

## [3.1.0](https://github.com/kendrick/unbranded-starter/compare/v3.0.0...v3.1.0) (2026-11-05)


### Features

* **ci:** open one auto-merging weekly pin-bump PR, keep per-unit PRs as a fallback ([#272](https://github.com/kendrick/unbranded-starter/issues/272)) ([#273](https://github.com/kendrick/unbranded-starter/issues/273)) ([557784a](https://github.com/kendrick/unbranded-starter/commit/557784aef712a90f0d2d7d72cb3edec09886927a))


### Bug Fixes

* **bump-pins:** keep a refused unit's bump out of the next PR, and fail on real gh errors ([#218](https://github.com/kendrick/unbranded-starter/issues/218)) ([#256](https://github.com/kendrick/unbranded-starter/issues/256)) ([767091b](https://github.com/kendrick/unbranded-starter/commit/767091bdfa08988ce5fc2f6e0b18a0d08613ab65))
* **cli:** pass --target to diff, doctor, remove and update ([#223](https://github.com/kendrick/unbranded-starter/issues/223)) ([#261](https://github.com/kendrick/unbranded-starter/issues/261)) ([19cdd71](https://github.com/kendrick/unbranded-starter/commit/19cdd718686caeaf8d35f28ccde303c512dc77f0))
* **cli:** refuse a --target that doesn't exist for diff, doctor, remove and update ([#264](https://github.com/kendrick/unbranded-starter/issues/264)) ([#267](https://github.com/kendrick/unbranded-starter/issues/267)) ([d302902](https://github.com/kendrick/unbranded-starter/commit/d302902a1da8e9fd2d3a9a83c32f8f8e81eb152a))
* **cli:** run the Node-version gate before any import needs styleText ([#226](https://github.com/kendrick/unbranded-starter/issues/226)) ([#258](https://github.com/kendrick/unbranded-starter/issues/258)) ([d77f705](https://github.com/kendrick/unbranded-starter/commit/d77f7055b3dc33a610e51222196558df16ba3665))
* **cli:** set exitCode instead of exiting so piped output drains ([#230](https://github.com/kendrick/unbranded-starter/issues/230)) ([#263](https://github.com/kendrick/unbranded-starter/issues/263)) ([a785fcf](https://github.com/kendrick/unbranded-starter/commit/a785fcf152d0deff86b61a1707c831ac78a01bba))
* **copy:** stop append-if-missing re-appending lines in a CRLF file ([#225](https://github.com/kendrick/unbranded-starter/issues/225)) ([#251](https://github.com/kendrick/unbranded-starter/issues/251)) ([dd8a5dd](https://github.com/kendrick/unbranded-starter/commit/dd8a5ddaa05ae503f43dd9c2a418075c6cba238e))
* **detect:** rank the project's packageManager above an ancestor lockfile ([#224](https://github.com/kendrick/unbranded-starter/issues/224)) ([#250](https://github.com/kendrick/unbranded-starter/issues/250)) ([4aee763](https://github.com/kendrick/unbranded-starter/commit/4aee763c15fd23a2d9121bdfee416e6ddf9cf50a))
* **diff:** judge merge-json and append-if-missing files by update's rule ([#227](https://github.com/kendrick/unbranded-starter/issues/227)) ([#262](https://github.com/kendrick/unbranded-starter/issues/262)) ([cb45788](https://github.com/kendrick/unbranded-starter/commit/cb457887758e8a72ff082f9a75bb8df2bb9af845))
* **diff:** judge option-choice files against the template update replays ([#198](https://github.com/kendrick/unbranded-starter/issues/198)) ([#279](https://github.com/kendrick/unbranded-starter/issues/279)) ([77b9ec2](https://github.com/kendrick/unbranded-starter/commit/77b9ec2a94839b7e4a20e664af5fe397c3aceecb))
* **git:** make the initial commit on Windows, and warn when it fails ([#221](https://github.com/kendrick/unbranded-starter/issues/221)) ([#257](https://github.com/kendrick/unbranded-starter/issues/257)) ([e37dab0](https://github.com/kendrick/unbranded-starter/commit/e37dab07b0f1f04edbcf1f035b64129579478d1d))
* **init:** let --post-install answer the post-install prompts without a recipe ([#105](https://github.com/kendrick/unbranded-starter/issues/105)) ([#247](https://github.com/kendrick/unbranded-starter/issues/247)) ([4e6abce](https://github.com/kendrick/unbranded-starter/commit/4e6abce852e17d2fa5f9ccf90f6029f20fe8ccb7))
* **init:** refuse the project-name prompt on non-interactive runs ([#203](https://github.com/kendrick/unbranded-starter/issues/203)) ([#268](https://github.com/kendrick/unbranded-starter/issues/268)) ([09d8c87](https://github.com/kendrick/unbranded-starter/commit/09d8c875b35aa7048e36a086c6dab524c37b57de))
* **init:** report kept specs in the --dry-run --json envelope under --on-conflict skip ([#278](https://github.com/kendrick/unbranded-starter/issues/278)) ([752b863](https://github.com/kendrick/unbranded-starter/commit/752b86342163bc4b9a7eb37c1d03b5a75b9fe64b))
* **load-units:** drop a unit whose relations reach a dropped sibling at any depth ([#229](https://github.com/kendrick/unbranded-starter/issues/229)) ([#252](https://github.com/kendrick/unbranded-starter/issues/252)) ([541388b](https://github.com/kendrick/unbranded-starter/commit/541388bf029ac430aba17a87a01db034126c50ac))
* **manifest:** bump core-eslint pins ([#269](https://github.com/kendrick/unbranded-starter/issues/269)) ([8b131fc](https://github.com/kendrick/unbranded-starter/commit/8b131fc326d1e0d0d94177d8d120bc499f705b17))
* **manifest:** bump core-oxlint pins ([#271](https://github.com/kendrick/unbranded-starter/issues/271)) ([b5555a4](https://github.com/kendrick/unbranded-starter/commit/b5555a4be8381ad7a81d80df7d248cbf8e2ec58a))
* **manifest:** bump core-typescript pins ([#270](https://github.com/kendrick/unbranded-starter/issues/270)) ([1bd7cbb](https://github.com/kendrick/unbranded-starter/commit/1bd7cbb8b405b721795f95b6f16919bde2b9f378))
* **manifest:** run plain husky in opt-husky's post-install so it keeps the lint-staged hook ([#277](https://github.com/kendrick/unbranded-starter/issues/277)) ([6548f5d](https://github.com/kendrick/unbranded-starter/commit/6548f5d7ddd47982144efb92f615b25290bd4b1a))
* **manifest:** treat units dropped from a units dir as absent for siblings ([#266](https://github.com/kendrick/unbranded-starter/issues/266)) ([#275](https://github.com/kendrick/unbranded-starter/issues/275)) ([370f8a6](https://github.com/kendrick/unbranded-starter/commit/370f8a6c95a65132ac50399ab8766bad00637fa9))
* **opt-husky:** run lint-staged without pnpm in the pre-commit hook ([#222](https://github.com/kendrick/unbranded-starter/issues/222)) ([#255](https://github.com/kendrick/unbranded-starter/issues/255)) ([0daf885](https://github.com/kendrick/unbranded-starter/commit/0daf885c78930a8369028cb75522e53b31e56f4a))
* **opt-in:** take the Playwright port from E2E_PORT so each worktree tests its own server ([#274](https://github.com/kendrick/unbranded-starter/issues/274)) ([5750ec3](https://github.com/kendrick/unbranded-starter/commit/5750ec3847394d6b0298db6e264beb6548f702f4))
* **remove:** refuse instead of prompting when stdin isn't a TTY ([#183](https://github.com/kendrick/unbranded-starter/issues/183)) ([#276](https://github.com/kendrick/unbranded-starter/issues/276)) ([7ae8226](https://github.com/kendrick/unbranded-starter/commit/7ae8226a3833f853cce2b7f0bd7d958209bc696c))
* **resolve:** let tracked units satisfy requires and the picker preview ([#228](https://github.com/kendrick/unbranded-starter/issues/228)) ([#260](https://github.com/kendrick/unbranded-starter/issues/260)) ([28130cd](https://github.com/kendrick/unbranded-starter/commit/28130cd8d854a4967ba5dc942765ba8f740a8fdc))
* **state:** refuse an .unbranded.json that doesn't parse in diff, update, remove and doctor ([#231](https://github.com/kendrick/unbranded-starter/issues/231)) ([#259](https://github.com/kendrick/unbranded-starter/issues/259)) ([e6b2306](https://github.com/kendrick/unbranded-starter/commit/e6b23068baed2e8df71e759fad32aa32c64424cc))
* **state:** refuse to write over an .unbranded.json that doesn't parse ([#220](https://github.com/kendrick/unbranded-starter/issues/220)) ([#253](https://github.com/kendrick/unbranded-starter/issues/253)) ([f0c7a78](https://github.com/kendrick/unbranded-starter/commit/f0c7a78ea8bdcee8714e5eba460077bf94f7da73))

## [3.0.0](https://github.com/kendrick/unbranded-starter/compare/v2.0.5...v3.0.0) (2026-10-27)


### ⚠ BREAKING CHANGES

* **core-typescript:** `core-typescript`'s `node` flavor, which the `cli` and `node-lib` presets use, now rejects `undefined` passed to an optional property. Code that did that stops typechecking and has to omit the key instead.
* **oxlint:** turn on type-aware rules in every `core-oxlint` scaffold ([#206](https://github.com/kendrick/unbranded-starter/issues/206))
* **state:** store baseline copies under a `.base` suffix so oxfmt and oxlint skip them ([#201](https://github.com/kendrick/unbranded-starter/issues/201))
* **init:** a non-interactive run with no package-manager signal now exits 1. It used to prompt, and on closed stdin it exited 0 without installing anything. Pass `--pm`.
* **manifest:** split core-typescript's tsconfig into node and dom lib flavors ([#197](https://github.com/kendrick/unbranded-starter/issues/197))
* **presets:** `--preset` and `--config presets/<name>.json` now scaffold oxlint and oxfmt on TypeScript 7 instead of ESLint on TypeScript 6. Recorded preset options use `oxlintFlavor`, not `eslintFlavor`.

### Features

* **core-typescript:** set exactOptionalPropertyTypes in the node flavor ([#213](https://github.com/kendrick/unbranded-starter/issues/213)) ([3660e44](https://github.com/kendrick/unbranded-starter/commit/3660e44e6b85f54a8c81f4f2f61fc9856d75ffe9))
* **list:** show IMPLIES_ONE_OF slots in `list` and `list --json` ([#199](https://github.com/kendrick/unbranded-starter/issues/199)) ([0c11634](https://github.com/kendrick/unbranded-starter/commit/0c11634b69161695a7c698edaa86c503fee7d6d1))
* **manifest:** add a core-oxlint unit with base/react/next flavors ([#167](https://github.com/kendrick/unbranded-starter/issues/167)) ([bb09f2a](https://github.com/kendrick/unbranded-starter/commit/bb09f2a371da93aa54c69459d7661825b7883624))
* **manifest:** choose the TypeScript line on core-typescript instead of from the lint unit ([#194](https://github.com/kendrick/unbranded-starter/issues/194)) ([f4a70d2](https://github.com/kendrick/unbranded-starter/commit/f4a70d2b4ff7b27aca3e999efb10f5ce13d71769))
* **manifest:** generate opt-husky's lint-staged config from the lint unit ([#177](https://github.com/kendrick/unbranded-starter/issues/177)) ([d5542ce](https://github.com/kendrick/unbranded-starter/commit/d5542cef231cc5d10ea1061ee524bac843e7aede))
* **manifest:** hold a PIN_LINES pin to its major in outdated, bump-pins, and --latest ([#178](https://github.com/kendrick/unbranded-starter/issues/178)) ([578ffa2](https://github.com/kendrick/unbranded-starter/commit/578ffa2127af6b87b0616c1b1e702d19aca4f1e9))
* **manifest:** pick the TS line and the CI lint unit from the resolved set ([#168](https://github.com/kendrick/unbranded-starter/issues/168)) ([aff40bf](https://github.com/kendrick/unbranded-starter/commit/aff40bff58be665977b4807decae9998e58b2e80))
* **manifest:** split core-typescript's tsconfig into node and dom lib flavors ([#197](https://github.com/kendrick/unbranded-starter/issues/197)) ([94297f4](https://github.com/kendrick/unbranded-starter/commit/94297f4e9450c282b6fd63fc4a48eba92ee6f74d))
* **opt-vscode:** generate settings.json lint keys from the lint unit ([#234](https://github.com/kendrick/unbranded-starter/issues/234)) ([6283890](https://github.com/kendrick/unbranded-starter/commit/628389008f01254a4d1bfdca024297744804276c))
* **oxlint:** turn on type-aware rules in every `core-oxlint` scaffold ([#206](https://github.com/kendrick/unbranded-starter/issues/206)) ([793151d](https://github.com/kendrick/unbranded-starter/commit/793151d2671a846bb25a5f59126db5b9c2c30ac7))
* **presets:** scaffold core-oxlint and TS 7 from every preset ([#179](https://github.com/kendrick/unbranded-starter/issues/179)) ([e18664f](https://github.com/kendrick/unbranded-starter/commit/e18664fa2ff6bd349ab3e8c8211ee96f6b46d6be))


### Bug Fixes

* **doctor:** forward --on-conflict through doctor --fix --yes ([#215](https://github.com/kendrick/unbranded-starter/issues/215)) ([#238](https://github.com/kendrick/unbranded-starter/issues/238)) ([99b3264](https://github.com/kendrick/unbranded-starter/commit/99b3264e56e154d1ff4b2ba523df5f6802634276))
* **hooks:** lint only tracked files in the pre-push hook ([#200](https://github.com/kendrick/unbranded-starter/issues/200)) ([01315f4](https://github.com/kendrick/unbranded-starter/commit/01315f406042ee0ede27941a4d38a0dbc4d6a55e))
* **init:** don't track files skipped at the user's request ([#237](https://github.com/kendrick/unbranded-starter/issues/237)) ([3154ab0](https://github.com/kendrick/unbranded-starter/commit/3154ab01bf8926b049ce747193388e7690169ec5))
* **init:** exit 1 when a non-interactive run can't pick a package manager ([#202](https://github.com/kendrick/unbranded-starter/issues/202)) ([e4e2397](https://github.com/kendrick/unbranded-starter/commit/e4e2397f4a1f8ebc668ce017d07d4ad3465f857d))
* **init:** roll back written files when the apply throws or is cancelled ([#217](https://github.com/kendrick/unbranded-starter/issues/217)) ([#243](https://github.com/kendrick/unbranded-starter/issues/243)) ([71aa83c](https://github.com/kendrick/unbranded-starter/commit/71aa83ce449970f2734bd743860cce5763218842))
* **manifest:** bump core-eslint pins ([#169](https://github.com/kendrick/unbranded-starter/issues/169)) ([d6ea667](https://github.com/kendrick/unbranded-starter/commit/d6ea6676e9fe088f197a1740612e77bc5aaab8da))
* **manifest:** bump core-eslint pins ([#189](https://github.com/kendrick/unbranded-starter/issues/189)) ([2d88a88](https://github.com/kendrick/unbranded-starter/commit/2d88a88db253f194d4ba5c1ee72006ce1d0ca65b))
* **manifest:** bump core-eslint pins ([#208](https://github.com/kendrick/unbranded-starter/issues/208)) ([2663085](https://github.com/kendrick/unbranded-starter/commit/2663085d45deba820508f5e4c05d2c31587cc82f))
* **manifest:** bump core-oxlint pins ([#240](https://github.com/kendrick/unbranded-starter/issues/240)) ([22380a5](https://github.com/kendrick/unbranded-starter/commit/22380a5f2b505c2e10c213be008fbfd9756524bc))
* **manifest:** bump core-stylelint pins ([#172](https://github.com/kendrick/unbranded-starter/issues/172)) ([3691b38](https://github.com/kendrick/unbranded-starter/commit/3691b38b4a8ab8715208f0a31f2534d7baa9e69b))
* **manifest:** bump core-typescript pins ([#170](https://github.com/kendrick/unbranded-starter/issues/170)) ([36dde69](https://github.com/kendrick/unbranded-starter/commit/36dde698b23c2c4bd6d4bf4232ef4f1b62cc7401))
* **manifest:** bump core-typescript pins ([#191](https://github.com/kendrick/unbranded-starter/issues/191)) ([01d2bc8](https://github.com/kendrick/unbranded-starter/commit/01d2bc8abdf7f635d6c8a7a55390f51712e773eb))
* **manifest:** bump core-vitest pins ([#171](https://github.com/kendrick/unbranded-starter/issues/171)) ([8d07174](https://github.com/kendrick/unbranded-starter/commit/8d07174b21a0bfd505cfaf6b36025462e51161a3))
* **manifest:** bump core-vitest pins ([#192](https://github.com/kendrick/unbranded-starter/issues/192)) ([f2daab0](https://github.com/kendrick/unbranded-starter/commit/f2daab0c862617524053b97eacb236cfec1b2a51))
* **manifest:** bump core-vitest pins ([#209](https://github.com/kendrick/unbranded-starter/issues/209)) ([07af136](https://github.com/kendrick/unbranded-starter/commit/07af1361a0e464ac450f2b3c653a09b116d26480))
* **manifest:** bump opt-monorepo pins ([#173](https://github.com/kendrick/unbranded-starter/issues/173)) ([d4907de](https://github.com/kendrick/unbranded-starter/commit/d4907decdf82178c589b22f978e640be58073b88))
* **manifest:** bump opt-monorepo pins ([#210](https://github.com/kendrick/unbranded-starter/issues/210)) ([465a52c](https://github.com/kendrick/unbranded-starter/commit/465a52c9e5a76880086faf1dfef5467734610573))
* **manifest:** bump opt-monorepo pins ([#241](https://github.com/kendrick/unbranded-starter/issues/241)) ([e80bb7f](https://github.com/kendrick/unbranded-starter/commit/e80bb7f7a486815304a3cedd8571c62d5ca584a4))
* **manifest:** bump opt-playwright pins ([#190](https://github.com/kendrick/unbranded-starter/issues/190)) ([ca20998](https://github.com/kendrick/unbranded-starter/commit/ca209980a4c4439d279ddcd2929df988e6a0c647))
* **manifest:** bump opt-playwright pins ([#207](https://github.com/kendrick/unbranded-starter/issues/207)) ([c8d21ea](https://github.com/kendrick/unbranded-starter/commit/c8d21ea5d2d2b273d720eb879581dc1ef63238f1))
* **manifest:** keep scaffolded projects' lint green on typescript-eslint 8.71.1 ([#174](https://github.com/kendrick/unbranded-starter/issues/174)) ([e1b098b](https://github.com/kendrick/unbranded-starter/commit/e1b098bc6b75c4f08ced236b82932fcb9590cf9f))
* **manifest:** land the core-eslint pin bump ([#245](https://github.com/kendrick/unbranded-starter/issues/245)) ([0c95c20](https://github.com/kendrick/unbranded-starter/commit/0c95c20bff2e26d0f95c755c9e7d9f0bda73aabf))
* **manifest:** pin TypeScript to 6.0.3 instead of 7 ([#165](https://github.com/kendrick/unbranded-starter/issues/165)) ([7896583](https://github.com/kendrick/unbranded-starter/commit/7896583be2d7ae5ec9bf88fd1199da0b78798e2f))
* **opt-vscode:** leave a .vscode JSON file that isn't strict JSON alone ([#216](https://github.com/kendrick/unbranded-starter/issues/216)) ([#244](https://github.com/kendrick/unbranded-starter/issues/244)) ([72d4744](https://github.com/kendrick/unbranded-starter/commit/72d4744b3de6b5d6cc1638edf08074f299f5c4a9))
* **state:** store baseline copies under a `.base` suffix so oxfmt and oxlint skip them ([#201](https://github.com/kendrick/unbranded-starter/issues/201)) ([5d3970d](https://github.com/kendrick/unbranded-starter/commit/5d3970de6dbbea3efffa8a134914cd0ff49c218a))
* **validate-unit:** reject a src that escapes under win32 path rules ([#219](https://github.com/kendrick/unbranded-starter/issues/219)) ([#242](https://github.com/kendrick/unbranded-starter/issues/242)) ([314d1bb](https://github.com/kendrick/unbranded-starter/commit/314d1bbbc2b891c2a5893084dd64f99524f21a7f))
* **vscode:** pin oxc.oxc-vscode as the YAML formatter ([#196](https://github.com/kendrick/unbranded-starter/issues/196)) ([e525b5f](https://github.com/kendrick/unbranded-starter/commit/e525b5f2239b4c9b7193afd7e28aea8210c3e662))

## [2.0.5](https://github.com/kendrick/unbranded-starter/compare/v2.0.4...v2.0.5) (2026-09-28)


### Bug Fixes

* **manifest:** bump core-eslint pins ([#150](https://github.com/kendrick/unbranded-starter/issues/150)) ([fbee4bc](https://github.com/kendrick/unbranded-starter/commit/fbee4bcfaa4a34a3b0da766831db36459f0aa8d8))
* **manifest:** bump core-vitest pins ([#152](https://github.com/kendrick/unbranded-starter/issues/152)) ([d3d33e3](https://github.com/kendrick/unbranded-starter/commit/d3d33e36804d497ac93ff42518f0112ddee36646))
* **manifest:** bump opt-husky pins ([#153](https://github.com/kendrick/unbranded-starter/issues/153)) ([d97ad27](https://github.com/kendrick/unbranded-starter/commit/d97ad27e79dab77c4d047dcd4c1128464bccd165))
* **manifest:** bump opt-monorepo pins ([#154](https://github.com/kendrick/unbranded-starter/issues/154)) ([18285ea](https://github.com/kendrick/unbranded-starter/commit/18285ea7439a2373f176377d0fa8ae6549753687))

## [2.0.4](https://github.com/kendrick/unbranded-starter/compare/v2.0.3...v2.0.4) (2026-09-26)


### Bug Fixes

* **manifest:** bump core-eslint pins ([#145](https://github.com/kendrick/unbranded-starter/issues/145)) ([74b9914](https://github.com/kendrick/unbranded-starter/commit/74b9914a6362a86dbab2a83bd963a2654dae0e0f))
* **manifest:** bump core-vitest pins ([#146](https://github.com/kendrick/unbranded-starter/issues/146)) ([d3b9f6d](https://github.com/kendrick/unbranded-starter/commit/d3b9f6daf72440ba1b1c2552d3df675b5fc3fd3e))
* **manifest:** bump opt-monorepo pins ([#147](https://github.com/kendrick/unbranded-starter/issues/147)) ([913f90c](https://github.com/kendrick/unbranded-starter/commit/913f90caa8e1ee0491bc3ec057e54210ee4df2e4))

## [2.0.3](https://github.com/kendrick/unbranded-starter/compare/v2.0.2...v2.0.3) (2026-09-15)


### Bug Fixes

* **ci:** scope the CI token to contents: read ([74e89b1](https://github.com/kendrick/unbranded-starter/commit/74e89b183c065b19d544f4fa098558ec66cde760))
* **manifest:** bump core-eslint pins ([#129](https://github.com/kendrick/unbranded-starter/issues/129)) ([e27484d](https://github.com/kendrick/unbranded-starter/commit/e27484da6d56ff76c872831cd380806755e22fc0))
* **manifest:** bump core-stylelint pins ([#133](https://github.com/kendrick/unbranded-starter/issues/133)) ([1d27677](https://github.com/kendrick/unbranded-starter/commit/1d2767770f3652c1e210cc91881ff4949a6832cb))
* **manifest:** bump core-vitest pins ([#134](https://github.com/kendrick/unbranded-starter/issues/134)) ([53c1be2](https://github.com/kendrick/unbranded-starter/commit/53c1be29ed801fdb2683f647d912387e18697776))
* **manifest:** bump opt-husky pins ([#132](https://github.com/kendrick/unbranded-starter/issues/132)) ([6ac8d19](https://github.com/kendrick/unbranded-starter/commit/6ac8d194f8aea7875962df7ea578ce1e21c6cf44))
* **manifest:** bump opt-playwright pins ([#130](https://github.com/kendrick/unbranded-starter/issues/130)) ([f50534b](https://github.com/kendrick/unbranded-starter/commit/f50534b8f11f984eb92c5f35fa6f1e4fb5b2f50b))
* **manifest:** bump opt-shadcn pins ([#135](https://github.com/kendrick/unbranded-starter/issues/135)) ([846308e](https://github.com/kendrick/unbranded-starter/commit/846308e46cce32e7e083d0d5c500f559716f0343))
* **registry:** encode every slash in a package name, not just the first ([90c2117](https://github.com/kendrick/unbranded-starter/commit/90c2117ae11ca69004b5f9bfb8966ea5323ddc2a))

## [2.0.2](https://github.com/kendrick/unbranded-starter/compare/v2.0.1...v2.0.2) (2026-09-01)


### Bug Fixes

* **eslint:** run the type-aware rules the config already declares ([#128](https://github.com/kendrick/unbranded-starter/issues/128)) ([a702718](https://github.com/kendrick/unbranded-starter/commit/a702718e76454d6c74d0541eb6a402e868385106))
* **fs,install:** settle dependency collisions through --on-conflict ([#124](https://github.com/kendrick/unbranded-starter/issues/124)) ([1fb5431](https://github.com/kendrick/unbranded-starter/commit/1fb5431d1b4cb90399483702bb137c6e31c763b0)), closes [#113](https://github.com/kendrick/unbranded-starter/issues/113)
* **install,fs:** undo a failed install instead of leaving it half-applied ([#126](https://github.com/kendrick/unbranded-starter/issues/126)) ([550bba9](https://github.com/kendrick/unbranded-starter/commit/550bba9dfc388f25cc16ee7af82bffe58e09fcd1))
* **manifest:** bump core-eslint pins ([#106](https://github.com/kendrick/unbranded-starter/issues/106)) ([8c6387d](https://github.com/kendrick/unbranded-starter/commit/8c6387da67341c798b3d924c5bbab7714c28d1c8))
* **manifest:** bump core-vitest pins ([#109](https://github.com/kendrick/unbranded-starter/issues/109)) ([f98f261](https://github.com/kendrick/unbranded-starter/commit/f98f261c8ca39b01becb2c560d24e47fcc3cf9a9))
* **manifest:** bump opt-husky pins ([#111](https://github.com/kendrick/unbranded-starter/issues/111)) ([533e00a](https://github.com/kendrick/unbranded-starter/commit/533e00abe6e65c00affe9235aad3f52d5e7fd7f1))
* **manifest:** bump opt-monorepo pins ([#108](https://github.com/kendrick/unbranded-starter/issues/108)) ([0334696](https://github.com/kendrick/unbranded-starter/commit/03346961d732caab5e8109732a92ea86fb1d7d01))
* **manifest:** name the PostCSS unit for the bundlers it serves ([#123](https://github.com/kendrick/unbranded-starter/issues/123)) ([e623449](https://github.com/kendrick/unbranded-starter/commit/e6234495bc803b4532ce7d30e1d509989bd27126))
* **manifest:** stop shipping the PostCSS adapter to every Tailwind project ([#116](https://github.com/kendrick/unbranded-starter/issues/116)) ([8200b1a](https://github.com/kendrick/unbranded-starter/commit/8200b1aab9bd5cac2c5d37cbc569771f75975411)), closes [#112](https://github.com/kendrick/unbranded-starter/issues/112)
* **scripts,deps:** bump the repo's own pins alongside the ones it ships ([#127](https://github.com/kendrick/unbranded-starter/issues/127)) ([610f15a](https://github.com/kendrick/unbranded-starter/commit/610f15a9632a247a35a3047e39dc750487ff6aa1))

## [2.0.1](https://github.com/kendrick/unbranded-starter/compare/v2.0.0...v2.0.1) (2026-08-22)


### Bug Fixes

* **manifest,fs:** confine unit template destinations to the project root ([#101](https://github.com/kendrick/unbranded-starter/issues/101)) ([172b5d4](https://github.com/kendrick/unbranded-starter/commit/172b5d47efcd09be97c5e59bd85ddf0548954984))

## [2.0.0](https://github.com/kendrick/unbranded-starter/compare/v1.0.2...v2.0.0) (2026-08-21)


### ⚠ BREAKING CHANGES

* **state:** record where each installed unit came from
* **cli:** the "." export now resolves to the library entry instead of the CLI bin. Anything importing the package root to run the CLI must call the unbranded bin directly.

### Features

* **cli:** add --units-dir for your own unit definitions ([fc7582b](https://github.com/kendrick/unbranded-starter/commit/fc7582b22d0ed4dc74f47c387d3815279ab21e64))
* **cli:** add unbranded validate ([43649b1](https://github.com/kendrick/unbranded-starter/commit/43649b1b7d27fdc674f7cb4aabdabde6cc4287b8))
* **cli:** load your own units with --units-dir ([f86187c](https://github.com/kendrick/unbranded-starter/commit/f86187cc12f268871a8995d15d9e683d69216089))
* **cli:** ship a library entry exporting the unit contract ([61b6915](https://github.com/kendrick/unbranded-starter/commit/61b69158a3f022329dd207bd6ff481a183f40fac))
* **manifest:** load unit definitions from a directory ([278b38e](https://github.com/kendrick/unbranded-starter/commit/278b38eaec40aa16629e89c41b60ed1395e61422))
* **manifest:** publish the unit definition schema and its validator ([b71f5d8](https://github.com/kendrick/unbranded-starter/commit/b71f5d8d7a48c8893ebca6a219af77087c8077e7))
* **manifest:** resolve unit references against a namespace ([473fabd](https://github.com/kendrick/unbranded-starter/commit/473fabdf5819402547e5a690a6afa4b18f8e8925))
* **state:** record where each installed unit came from ([637c1f2](https://github.com/kendrick/unbranded-starter/commit/637c1f2d88d6db4e8b1eb3a534b1def6a1d12fde))


### Bug Fixes

* **cli:** resolve the launcher through an explicit ./cli export ([704d611](https://github.com/kendrick/unbranded-starter/commit/704d6118fd0eb6a337b16d0e0a0b15a0cdc5523c))

## [1.0.2](https://github.com/kendrick/unbranded-starter/compare/v1.0.1...v1.0.2) (2026-08-20)


### Bug Fixes

* **manifest:** bump core-eslint pins ([#84](https://github.com/kendrick/unbranded-starter/issues/84)) ([2240efa](https://github.com/kendrick/unbranded-starter/commit/2240efae84b30697da21620e52a786b202ba9205))
* **manifest:** bump core-eslint pins ([#91](https://github.com/kendrick/unbranded-starter/issues/91)) ([8ead8ee](https://github.com/kendrick/unbranded-starter/commit/8ead8ee531bc1155adcc4a9955fe83d87e9bc205))
* **manifest:** bump core-stylelint pins ([#88](https://github.com/kendrick/unbranded-starter/issues/88)) ([3845b42](https://github.com/kendrick/unbranded-starter/commit/3845b42ab4f2778f3728152da14a5556f71694d9))
* **manifest:** bump core-tailwind pins ([#85](https://github.com/kendrick/unbranded-starter/issues/85)) ([cd908b9](https://github.com/kendrick/unbranded-starter/commit/cd908b9ef745326ac2b976152a0578f8714efcfb))
* **manifest:** bump core-vitest pins ([#94](https://github.com/kendrick/unbranded-starter/issues/94)) ([4463f2e](https://github.com/kendrick/unbranded-starter/commit/4463f2e09a980ce481836420815a4b6cec26c312))
* **manifest:** bump opt-husky pins ([#87](https://github.com/kendrick/unbranded-starter/issues/87)) ([40242fb](https://github.com/kendrick/unbranded-starter/commit/40242fb266d244329fc3ae74e5ca134472a59953))
* **manifest:** bump opt-husky pins ([#95](https://github.com/kendrick/unbranded-starter/issues/95)) ([bd905bb](https://github.com/kendrick/unbranded-starter/commit/bd905bb24ca943e4a040a3c57dd9c99c25d5cb4e))
* **manifest:** bump opt-monorepo pins ([#89](https://github.com/kendrick/unbranded-starter/issues/89)) ([621d008](https://github.com/kendrick/unbranded-starter/commit/621d008bf76b8698b6097a003c92405e22492c8d))
* **manifest:** bump opt-monorepo pins ([#96](https://github.com/kendrick/unbranded-starter/issues/96)) ([9eeadfb](https://github.com/kendrick/unbranded-starter/commit/9eeadfb00bfff11ad34855cbd05af7a469b4e18f))
* **manifest:** bump opt-playwright pins ([#92](https://github.com/kendrick/unbranded-starter/issues/92)) ([2da2ffb](https://github.com/kendrick/unbranded-starter/commit/2da2ffb94e2fede60773bead7d7f2d06b60fc61a))

## [1.0.1](https://github.com/kendrick/unbranded-starter/compare/v1.0.0...v1.0.1) (2026-07-13)


### Bug Fixes

* **manifest:** bump core-eslint pins ([#73](https://github.com/kendrick/unbranded-starter/issues/73)) ([21c4a7e](https://github.com/kendrick/unbranded-starter/commit/21c4a7e8e7f2b36a9796e045b6f5c1bd869e69da))
* **manifest:** bump core-stylelint pins ([#79](https://github.com/kendrick/unbranded-starter/issues/79)) ([e1b6844](https://github.com/kendrick/unbranded-starter/commit/e1b68441975165833dcdf3a9a92d15dbed01900d))
* **manifest:** bump core-tailwind pins ([#75](https://github.com/kendrick/unbranded-starter/issues/75)) ([76c0832](https://github.com/kendrick/unbranded-starter/commit/76c08324df2f4e0e05e49a106bde47445348c316))
* **manifest:** bump core-vitest pins ([#77](https://github.com/kendrick/unbranded-starter/issues/77)) ([21c1240](https://github.com/kendrick/unbranded-starter/commit/21c1240a4c6b84c9bc2d26e6e69d63d1789ffd98))
* **manifest:** bump opt-husky pins ([#78](https://github.com/kendrick/unbranded-starter/issues/78)) ([70b0613](https://github.com/kendrick/unbranded-starter/commit/70b06138ef146793c26a9bb90d4c69931d450d99))
* **manifest:** bump opt-monorepo pins ([#80](https://github.com/kendrick/unbranded-starter/issues/80)) ([a9119a1](https://github.com/kendrick/unbranded-starter/commit/a9119a141415aff7a05297d0a5533f1ab6527616))
* **manifest:** bump opt-playwright pins ([#74](https://github.com/kendrick/unbranded-starter/issues/74)) ([f4b3d4a](https://github.com/kendrick/unbranded-starter/commit/f4b3d4a463d054c31575d3a7d5fd79b2b01bd781))

## [1.0.0](https://github.com/kendrick/unbranded-starter/compare/v0.7.0...v1.0.0) (2026-07-11)


### Features

* **ci:** weekly pin-bump automation, closing the freshness loop ([#65](https://github.com/kendrick/unbranded-starter/issues/65)) ([4a25a3f](https://github.com/kendrick/unbranded-starter/commit/4a25a3f91287abb8781c0a255f28daebd80ec7bc))
* **cli:** --preset starts a run from a shipped recipe ([7195d58](https://github.com/kendrick/unbranded-starter/commit/7195d58383c0d296e83a612758d19ed2fa2135a1))
* **cli:** route unbranded remove, with opt-husky's detach note ([50702d3](https://github.com/kendrick/unbranded-starter/commit/50702d3cef035107c387ff69c449be80b1a44f5c))
* **config:** shipped presets are recipes, and --units extends them ([9a2711a](https://github.com/kendrick/unbranded-starter/commit/9a2711a4e46fc693ccb12744828942b32e579804))
* **contract:** seven JSON Schemas, regression-tested against live output ([ca3fa1d](https://github.com/kendrick/unbranded-starter/commit/ca3fa1d05c3320ffeff7ab702899f83c95fa0be4))
* **init:** --dry-run --json emits the plan as data ([5e6aeed](https://github.com/kendrick/unbranded-starter/commit/5e6aeedc14f866af1b030565f21ae4e112cf3434))
* **list:** the catalog gains a presets section, schema 2 ([840d528](https://github.com/kendrick/unbranded-starter/commit/840d528eed20db9fdc24abae136f616b9d547348))
* **merge-json:** removePackageJsonEntries backs a unit's contributions out ([f309f64](https://github.com/kendrick/unbranded-starter/commit/f309f642724274625d12fa529cd4cd855096104e))
* **merge3:** the three-way merge engine behind update ([#62](https://github.com/kendrick/unbranded-starter/issues/62)) ([79f6ebb](https://github.com/kendrick/unbranded-starter/commit/79f6ebbb101e7c311ac018fa6b2bf80faa3985ff))
* outdated grades every manifest pin against the registry ([d52fc18](https://github.com/kendrick/unbranded-starter/commit/d52fc187d997f8e3a7ea35ddae8b50d7c7abd017))
* **outdated:** grade every manifest pin against the registry ([3000dcf](https://github.com/kendrick/unbranded-starter/commit/3000dcf9946d8263937324838834cac7a9f2edcf))
* presets scaffold a whole stack from one --preset flag (closes [#38](https://github.com/kendrick/unbranded-starter/issues/38)) ([2ceb2c8](https://github.com/kendrick/unbranded-starter/commit/2ceb2c82d20308c225aa0e23eeccff4d3ec8b901))
* **registry:** a time-boxed dist-tags client, the CLI's first network code ([5c40231](https://github.com/kendrick/unbranded-starter/commit/5c40231cb6479da63bc30fe55ce0d924dda6ca3f))
* remove backs a tracked unit out without taking your edits with it ([db2fd88](https://github.com/kendrick/unbranded-starter/commit/db2fd88519745aede3a1cef5066a090b0910f842))
* **remove:** planner and shell for backing a unit out ([91aea70](https://github.com/kendrick/unbranded-starter/commit/91aea70038810e704f9a308f27dc04437cac6a06))
* **resolve:** dependentsOf answers the resolver's question in reverse ([044384c](https://github.com/kendrick/unbranded-starter/commit/044384c6ed0e2c99e382a9ec1b1bf6ee838cc759))
* **state:** applyRemovalToState is the one way the tracked set shrinks ([20ccbac](https://github.com/kendrick/unbranded-starter/commit/20ccbac3064ed1475a6334149924602084a7fb47))
* **state:** refreshTrackedFiles moves hashes and baselines after an update ([0cef4ce](https://github.com/kendrick/unbranded-starter/commit/0cef4cea5e351f0aa2fd20f510d397508541d89c))
* the non-interactive surface becomes a versioned contract (closes [#37](https://github.com/kendrick/unbranded-starter/issues/37)) ([7aafd2f](https://github.com/kendrick/unbranded-starter/commit/7aafd2f69b23331400bf55fa50056799d387be0f))
* update three-way merges newer templates over your edits (closes [#34](https://github.com/kendrick/unbranded-starter/issues/34)) ([1b091d6](https://github.com/kendrick/unbranded-starter/commit/1b091d681b8a2dfdc137ded7d3009dce7762763f))
* **update:** the planner and shell behind unbranded update ([974b652](https://github.com/kendrick/unbranded-starter/commit/974b652bebc0d6ff71e74e288b16b8f01f04edbc))


### Bug Fixes

* **install:** emit the packages stub as a plain scalar, not a quoted '.' ([f968ab0](https://github.com/kendrick/unbranded-starter/commit/f968ab0ed0546b298da9d6b1a424bf5bb66ce370))
* **install:** seed pnpm-workspace.yaml so pnpm scaffolds can build esbuild ([ac824a0](https://github.com/kendrick/unbranded-starter/commit/ac824a0a83518931bd54c8e2168b6fd14e64cdf8))
* **monorepo:** carry the pnpm 11 build allowlist in the template ([68360e8](https://github.com/kendrick/unbranded-starter/commit/68360e8bb2049b1fe31007b49e45ad510a2bfa71))
* pnpm scaffolds seed the build allowlist so they install on pnpm 11 (closes [#67](https://github.com/kendrick/unbranded-starter/issues/67)) ([695f73f](https://github.com/kendrick/unbranded-starter/commit/695f73fc9a842fcdf2eedf3f210d24765cd01173))
* **release:** parse npm 12's object-shaped pack --json output ([6b535aa](https://github.com/kendrick/unbranded-starter/commit/6b535aac21ff7b14281efa8736b7f1c3f01b25f9))
* **release:** survive npm@latest's trailing warning in the pack helper ([231c7b8](https://github.com/kendrick/unbranded-starter/commit/231c7b822cb79e652817c7df2c2acaa7aecd5086))


### Performance Improvements

* **lint:** cache eslint so repeat lint runs stay fast ([3ac5497](https://github.com/kendrick/unbranded-starter/commit/3ac54970f8e11e81602537149d51a6088bfa9de3))


### Miscellaneous Chores

* release 1.0.0 ([9eb4e20](https://github.com/kendrick/unbranded-starter/commit/9eb4e20fa754658e59563961dd8198794a601a44))
* release 1.0.0 ([8a90f99](https://github.com/kendrick/unbranded-starter/commit/8a90f9938211df591a31107d1e009418d1e3f6f5))
* release 1.0.0 ([06dabf0](https://github.com/kendrick/unbranded-starter/commit/06dabf0f89e2bcc7f0f909280683dd4bcacd4f6a))

## [0.7.0](https://github.com/kendrick/unbranded-starter/compare/v0.6.0...v0.7.0) (2026-07-06)


### Features

* doctor --fix hands fixable findings to the apply pipeline ([#57](https://github.com/kendrick/unbranded-starter/issues/57)) ([7262b2b](https://github.com/kendrick/unbranded-starter/commit/7262b2b1aa3170e5fb540796e8cdb2f2b7d43bb1))
* **state:** schema 2 lays the groundwork for update and remove ([#59](https://github.com/kendrick/unbranded-starter/issues/59)) ([13fde33](https://github.com/kendrick/unbranded-starter/commit/13fde337a22a37a47be196a753f914c7ae11374a))

## [0.6.0](https://github.com/kendrick/unbranded-starter/compare/v0.5.0...v0.6.0) (2026-07-06)


### Features

* honor NO_COLOR and --no-color/--color across every command ([#52](https://github.com/kendrick/unbranded-starter/issues/52)) ([7f4c8c3](https://github.com/kendrick/unbranded-starter/commit/7f4c8c3616a9adf8a009b0e20a26a20f53edc793))


### Bug Fixes

* a fresh scaffold lints clean under the shipped ESLint config ([#54](https://github.com/kendrick/unbranded-starter/issues/54)) ([1572975](https://github.com/kendrick/unbranded-starter/commit/15729755687d5f9d1685092953f568e71378e269))

## [0.5.0](https://github.com/kendrick/unbranded-starter/compare/v0.4.0...v0.5.0) (2026-07-05)


### Features

* badge installed units in the augment picker ([4fc9f67](https://github.com/kendrick/unbranded-starter/commit/4fc9f672eae79bc75afd57d6eeb8d8fe98a06eea))
* **copy:** let a FileOp deliver inline content instead of a src file ([b417423](https://github.com/kendrick/unbranded-starter/commit/b417423140addd8e59e7e576c692f8fd800b5628))
* **detect:** layered installed-unit detection ([99c5c30](https://github.com/kendrick/unbranded-starter/commit/99c5c30e0c6b296b79b90c9d48f1492a7d44210a))
* **doctor:** suppress accepted findings via doctor.ignore ([99ccce6](https://github.com/kendrick/unbranded-starter/commit/99ccce6de40561fc2ddb30612b2bdc885b92f417))
* ESLint unit flavors (base / react / next) ([6196795](https://github.com/kendrick/unbranded-starter/commit/6196795eaadd75ecd94822e083a4551ac2c44b02))
* **eslint:** offer base/react/next flavors selectable everywhere ([d01585f](https://github.com/kendrick/unbranded-starter/commit/d01585ff2ee03b4c6d7a5beddd9b689b31b0d4e8))
* filterable unit picker with inline details ([4820833](https://github.com/kendrick/unbranded-starter/commit/482083315e287c163d797e54ac1b9a786a623f4e))
* **init:** badge already-installed units in the augment picker ([b6e16b3](https://github.com/kendrick/unbranded-starter/commit/b6e16b367470c6d946a91a551657d9f77c1b0917))
* **init:** replace groupMultiselect with the filterable unit picker ([f8caa06](https://github.com/kendrick/unbranded-starter/commit/f8caa06ee565785db860c8d43b092c82b7f28a94))
* **init:** show provenance for auto-added units in the plan ([8a9fe82](https://github.com/kendrick/unbranded-starter/commit/8a9fe827d4ff36b1be25b655e736fa12dcf1d0c2))
* **manifest:** add declarative unit options with a pure resolver ([6382923](https://github.com/kendrick/unbranded-starter/commit/6382923c4656c84494b01cdd77974097141e0f0e))
* **manifest:** generate the eslint config per flavor (base/react/next) ([9c82284](https://github.com/kendrick/unbranded-starter/commit/9c82284084368f22bbbe5ff177b459f93fa709c6))
* **picker:** frame renderer with windowing, truncation, and detail ([04c06d5](https://github.com/kendrick/unbranded-starter/commit/04c06d52316bb77c816904002a56d5594b97f719))
* **picker:** option model for the unit picker ([1683e96](https://github.com/kendrick/unbranded-starter/commit/1683e960ad910b617b52a9a3472711ff1e47d63f))
* **picker:** prompt shell on @clack/core with escape-clears-then-cancels ([92b6415](https://github.com/kendrick/unbranded-starter/commit/92b641546491de9d0c6b3d7031c6e709a338912b))
* **picker:** pure state reducers with filter and implies preview ([5b0dd80](https://github.com/kendrick/unbranded-starter/commit/5b0dd80dfa00f100c4b9dca8e52dc757bb1aaa2c))
* **resolve:** record nearest requirer for auto-added units ([1acfebb](https://github.com/kendrick/unbranded-starter/commit/1acfebbb88000b58c3f5fadd8f938d2c6886a956))
* show why auto-added units are in the plan ([d16854c](https://github.com/kendrick/unbranded-starter/commit/d16854cd5c5ad30e0399b3733e01fca692d9b130))


### Bug Fixes

* **state:** track computed .nvmrc and extensions.json writes ([#45](https://github.com/kendrick/unbranded-starter/issues/45)) ([acbac90](https://github.com/kendrick/unbranded-starter/commit/acbac90ffb67d0f8ac823a5d187060e511b91dbe))

## [0.4.0](https://github.com/kendrick/unbranded-starter/compare/v0.3.0...v0.4.0) (2026-07-04)


### Features

* add core-node-version unit and packageManager merge support ([dc34bff](https://github.com/kendrick/unbranded-starter/commit/dc34bff555d8b95909f063f081788859b1ba64d4)), closes [#21](https://github.com/kendrick/unbranded-starter/issues/21)
* add unbranded doctor read-only repo audit ([f08bbaa](https://github.com/kendrick/unbranded-starter/commit/f08bbaa37dd9f60c5be8aa48460a7cef0179aa30)), closes [#20](https://github.com/kendrick/unbranded-starter/issues/20)
* make .unbranded.json self-describing for agents ([b114bf6](https://github.com/kendrick/unbranded-starter/commit/b114bf624d9d8983cb7680c8683662f8e06ee4ed))
* offer to save an interactive run as a recipe ([2069194](https://github.com/kendrick/unbranded-starter/commit/2069194d931514feaf8e0107405e39db72474557)), closes [#23](https://github.com/kendrick/unbranded-starter/issues/23)
* ship gitattributes, vscode, and CI scaffold units ([b088376](https://github.com/kendrick/unbranded-starter/commit/b08837602353fc46756edd2deee0ae9554fd06de)), closes [#22](https://github.com/kendrick/unbranded-starter/issues/22)
* track scaffolded files and add unbranded diff ([f7adbc6](https://github.com/kendrick/unbranded-starter/commit/f7adbc6b6de99e3be1a321e2093509afcddacbe7)), closes [#18](https://github.com/kendrick/unbranded-starter/issues/18)
* warn on a dirty git tree before writing ([19de002](https://github.com/kendrick/unbranded-starter/commit/19de002e9db0ab26cb9933c6903d2ac335c8daf8)), closes [#19](https://github.com/kendrick/unbranded-starter/issues/19)


### Bug Fixes

* realign doctor and diff with v0.4's unit changes ([ff9912a](https://github.com/kendrick/unbranded-starter/commit/ff9912ade51553b56026e89af85fb4b9586b175d))

## [0.3.0](https://github.com/kendrick/unbranded-starter/compare/v0.2.0...v0.3.0) (2026-07-02)


### Features

* accept "." to scaffold into the current directory ([a6f907a](https://github.com/kendrick/unbranded-starter/commit/a6f907adfe2c8da9cf1e6be1b909775bcb1deddb)), closes [#11](https://github.com/kendrick/unbranded-starter/issues/11)
* add --dry-run so a run can be previewed without touching disk ([4f0ec0d](https://github.com/kendrick/unbranded-starter/commit/4f0ec0d9305ed94e7218efd24f04289cf5aedc5d)), closes [#13](https://github.com/kendrick/unbranded-starter/issues/13)
* add --target and let --pm override interactive detection ([4d8ae12](https://github.com/kendrick/unbranded-starter/commit/4d8ae125e940e683add52f06d164d72995a9337a)), closes [#17](https://github.com/kendrick/unbranded-starter/issues/17)
* add `unbranded list` so units are discoverable without the source ([bbb9f17](https://github.com/kendrick/unbranded-starter/commit/bbb9f1746c139a6bb95a22ca9b2684d7dc5efa89)), closes [#15](https://github.com/kendrick/unbranded-starter/issues/15)
* honor FileOp.mode so merge-json and append-if-missing actually run ([2915c2f](https://github.com/kendrick/unbranded-starter/commit/2915c2fbd63eab31806b5ff6e600136e48cc7622)), closes [#14](https://github.com/kendrick/unbranded-starter/issues/14)
* implement the documented --latest flag ([1133581](https://github.com/kendrick/unbranded-starter/commit/113358128a9a2947615b04d889684335b59da8f1)), closes [#3](https://github.com/kendrick/unbranded-starter/issues/3)
* initialize a git repo for new projects before hooks need it ([0c02ce8](https://github.com/kendrick/unbranded-starter/commit/0c02ce85b23cced041c5b2cc49ab03d497819735)), closes [#12](https://github.com/kendrick/unbranded-starter/issues/12)
* let inline flags drive a non-interactive run without a recipe file ([f955871](https://github.com/kendrick/unbranded-starter/commit/f955871a7d9441e5fd09269477b2202d6400e038)), closes [#16](https://github.com/kendrick/unbranded-starter/issues/16)
* lower the Node floor to 22 and fail with a clear message ([88f1ae3](https://github.com/kendrick/unbranded-starter/commit/88f1ae3f7abf45b077e24d12abe01ddb157c42e4)), closes [#5](https://github.com/kendrick/unbranded-starter/issues/5)


### Bug Fixes

* install in new-project mode by detecting the PM before it's needed ([47d002f](https://github.com/kendrick/unbranded-starter/commit/47d002f6c6ff41aba7999d2de89039ca49bf77ec)), closes [#2](https://github.com/kendrick/unbranded-starter/issues/2)
* **install:** run package-manager spawns through the shell on Windows ([4809cc9](https://github.com/kendrick/unbranded-starter/commit/4809cc9f447d0be66b8a9aa172eb95b067e7b079)), closes [#4](https://github.com/kendrick/unbranded-starter/issues/4)
* make every prompt cancel exit 130 instead of 0 ([e2a70fb](https://github.com/kendrick/unbranded-starter/commit/e2a70fbc8ffe2e3bb157dba4b90926097fca69a1)), closes [#8](https://github.com/kendrick/unbranded-starter/issues/8)

## [0.2.0](https://github.com/kendrick/unbranded-starter/compare/v0.1.0...v0.2.0) (2026-07-02)


### Features

* add `npm create unbranded` launcher ([9f6e966](https://github.com/kendrick/unbranded-starter/commit/9f6e96666853a3f1501aa587dcf4497d1910abe4))


### Bug Fixes

* **e2e:** keep the prepare hook out of pack snapshot stdout ([14cdf42](https://github.com/kendrick/unbranded-starter/commit/14cdf4231478d79a61e18f1839ba4263d2be8728))
* **eslint:** disable pnpm/yaml-enforce-settings to keep scaffolded lockfiles clean ([10777d7](https://github.com/kendrick/unbranded-starter/commit/10777d778ced649f53c746f9ea4a88a7c042b0e4))
