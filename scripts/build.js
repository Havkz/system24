const fs = require('fs');
const path = require('path');
const config = require('./theme.config');

const root = path.join(__dirname, '..');
const baseFile = path.join(root, config.baseFile);
const buildFile = path.join(root, config.buildFile);
const srcDir = path.join(root, 'src');

function validateSourceFiles() {
    const discovered = fs.readdirSync(srcDir)
        .filter((file) => file.endsWith('.css'))
        .sort((a, b) => a.localeCompare(b));
    const configured = [...config.sourceFiles].sort((a, b) => a.localeCompare(b));
    if (JSON.stringify(discovered) !== JSON.stringify(configured)) {
        throw new Error(`CSS source list mismatch.\nConfigured: ${configured.join(', ')}\nDiscovered: ${discovered.join(', ')}`);
    }
}

function buildSource() {
    validateSourceFiles();
    const combined = config.sourceFiles
        .map((file) => `/* ${file} */\n${fs.readFileSync(path.join(srcDir, file), 'utf8').replace(/\r\n/g, '\n')}\n`)
        .join('');
    fs.mkdirSync(path.dirname(buildFile), { recursive: true });
    fs.writeFileSync(buildFile, combined);
    return combined;
}

function buildCombinedTheme() {
    return require('./build-native').buildNative();
}

if (require.main === module) {
    const compiled = buildSource();
    console.log(`Built ${path.relative(root, buildFile)} (${compiled.length} bytes)`);
}

module.exports = { baseFile, buildCombinedTheme, buildFile, buildSource, config, root, srcDir };
