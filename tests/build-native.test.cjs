'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const postcss = require('postcss');
const { nativeBackgrounds, buildNative, isBackground } = require('../scripts/build-native');
const { buildCombinedTheme } = require('../scripts/build');
const root = path.join(__dirname, '..');
let checks = 0;
function check(value, message) { assert.ok(value, message); checks++; }
function guarded(decl) {
    for (let p = decl.parent; p; p = p.parent) {
        if (p.type === 'atrule' && p.name === 'container' && p.params === 'root style(--colors: on)') return true;
    }
    return false;
}
const sample = `.panel { background: red !important; color: white; background-image: linear-gradient(red, blue); &::before { background-color: black } @media (width > 1px) { background-size: cover; } }\n@keyframes pulse { from { opacity:0; background-position:0 0; } to { opacity:1; background-position:100% 0; } }\n@container root style(--colors: on) { .already { background:green; } }`;
const transformed = nativeBackgrounds(sample);
transformed.walkDecls(d => { if (isBackground(d.prop)) check(guarded(d), `Ungated ${d}`); });
check(transformed.toString().includes('red !important'), 'Priority retained');
check(transformed.toString().includes('color: white'), 'Non-background declarations retained');
check(transformed.toString().includes('opacity:1'), 'Non-background animation retained');
check(nativeBackgrounds(transformed.toString()).toString() === transformed.toString(), 'Transformation is idempotent');
const sources = ['vendor/midnight.css', ...require('../scripts/theme.config').sourceFiles.map(f => 'src/' + f), 'theme/havkz.css'];
const originals = sources.flatMap(file => {
    const declarations = [];
    postcss.parse(fs.readFileSync(path.join(root, file), 'utf8').replace(/\r\n/g, '\n')).walkDecls(d => declarations.push(`${d.prop}:${d.value}:${!!d.important}`));
    return declarations;
});
const output = buildNative();
const tree = postcss.parse(output);
const colorDefaults = [];
tree.walkRules(rule => { if (rule.selector === ':root') rule.walkDecls('--colors', d => colorDefaults.push(d.value)); });
check(colorDefaults.at(-1) === 'off', 'Final root default is native mode');
check(output.includes(fs.readFileSync(path.join(root, 'LICENSE'), 'utf8').replace(/\r\n/g, '\n').trim()), 'Original MIT notice embedded');
tree.walkRules(rule => { if (rule.selector === '.bd-notice-close') rule.walkDecls('mask', d => check(guarded(d), 'Native close icon is not clipped by theme mask')); });
const built = [];
tree.walkDecls(d => {
    built.push(`${d.prop}:${d.value}:${!!d.important}`);
    if (isBackground(d.prop)) check(guarded(d), `Uncontrolled background: ${d}`);
});
// Keyframes can duplicate non-paint tracks, but no original declaration disappears.
const counts = arr => arr.reduce((map, key) => map.set(key, (map.get(key) || 0) + 1), new Map());
const actual = counts(built);
for (const [decl, count] of counts(originals)) check(actual.get(decl) >= count, `Lost declaration ${decl}`);
const imports = [];
tree.walkAtRules('import', rule => imports.push(rule.params));
check(imports.length > 0 && imports.every(url => url.includes('https://fonts.googleapis.com/')), 'Only font imports remain');
check(output === buildNative(), 'Deterministic build');
check(output === buildCombinedTheme(), 'Dev preview uses same background-safe build');
check(output === fs.readFileSync(path.join(root, 'theme/system24.theme.css'), 'utf8'), 'Installable file is current');
check(output === fs.readFileSync(path.join(root, 'build/system24-native.css'), 'utf8'), 'Browser fixture build is identical');
check(output.includes('--colors: off'), 'Native colors remain default');
console.log(`PASS: ${checks} build, preservation, animation, background guard and import assertions`);
