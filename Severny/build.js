// Run with Node.js. The browser executes the sources together in one module.
const fs = require('node:fs');
const { spawnSync } = require('node:child_process');
const { gunzipSync } = require('node:zlib');
process.chdir(__dirname);

// Order matters for top-level initializers, particularly materials and the town.
const sources = [
  'ui/languages', 'ui/controls', 'core/controller', 'ui/loading-messages', 'ui/title', 'core/startup', 'core/engine',
  'world/town', 'world/filling-station', 'world/buildings', 'world/landmarks', 'world/railway', 'world/mountain-pass', 'world/shops',
  'world/culture', 'world/school', 'world/post-office', 'world/power-station',
  'world/landings', 'world/interiors', 'world/cellars', 'world/gallery', 'world/prints', 'world/furniture', 'world/zhiguli', 'world/wares', 'world/apartments', 'world/environment',
  'core/saves', 'gameplay/gloves', 'gameplay/equipment', 'gameplay/held-map', 'gameplay/navigation', 'gameplay/buses', 'gameplay/rail-journey', 'gameplay/elevators',
  'gameplay/vehicles', 'gameplay/chase-camera', 'gameplay/dashboard', 'gameplay/household', 'gameplay/water', 'gameplay/windows', 'gameplay/mirrors', 'gameplay/props', 'gameplay/public-items', 'gameplay/home', 'gameplay/items', 'gameplay/inventory', 'gameplay/workbench', 'ui/inventory', 'gameplay/player', 'gameplay/snow', 'gameplay/ragdolls', 'gameplay/reactions', 'gameplay/melee', 'gameplay/strikes', 'core/input', 'core/audio',
  'freeplay/garage', 'gameplay/rebuilding', 'freeplay/launcher', 'freeplay/vegetation', 'core/effects', 'core/renderer',
  'story/chapters-1-3', 'story/story', 'story/cinematics',
  'story/chapters-4-6', 'story/afterlife', 'story/errands', 'story/interactions', 'story/mission-select',
  'freeplay/save', 'freeplay/freeplay', 'freeplay/salvage', 'freeplay/upgrades', 'freeplay/work-order',
  'freeplay/notices', 'freeplay/circuits', 'ui/notices',
  'ui/interface', 'world/gait', 'world/wardrobe',
  'world/bus-model', 'world/residents', 'core/game'
].map(name => name + '.js');

const output = 'THIS ONE/Северный (Play the game! Executable).html';
const read = file => fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
const mode = process.argv[2];
if (mode && !['--check', '--line', '--perf'].includes(mode)) {
  throw Error('Usage: node build.js [--check | --line NUMBER | --perf [benchmark options]]');
}

// Replace each template slot exactly once. Callbacks preserve literal $ in shaders.
let html = read('index.html');
function insert(marker, value) {
  if (html.split(marker).length !== 2) throw Error('Expected one ' + marker);
  html = html.replace(marker, () => value);
}
insert('<meta http-equiv="refresh" content="0;url=' + output + '">\n', '');
insert('<link rel="stylesheet" href="style.css">', '<style>\n' + read('style.css') + '</style>');
insert('@titleCity', fs.readFileSync('ui/title-city.jpg').toString('base64'));
const three = fs.readFileSync('vendor/three.module.js.gz');
gunzipSync(three); // Reject corrupt offline builds.
insert('@three', three.toString('base64'));

const sections = [];
let code = '';
const firstLine = html.slice(0, html.indexOf('// @game')).split('\n').length;
for (const file of sources) {
  let text = read(file);
  if (file === 'ui/loading-messages.js') {
    const rows = read('ui/loading-messages.csv').trim().split('\n');
    if (rows.shift() !== 'en,ru') throw Error('Expected en,ru loading message header');
    const messages = rows.filter(Boolean).map(row => {
      const fields = row.match(/"(?:[^"]|"")*"|[^,]+/g) || [];
      if (fields.length !== 2) throw Error('Invalid loading message: ' + row);
      return fields.map(field => field.startsWith('"') ? field.slice(1,-1).replace(/""/g,'"') : field);
    });
    if (!messages.length) throw Error('Loading messages are empty');
    text = text.replace('__LOADING_MESSAGES__', () => JSON.stringify(messages).replace(/</g,'\\u003c'));
  }
  if (/<\/script\b/i.test(text)) throw Error('Escape the script closing tag in ' + file);
  code += '// Source: ' + file + '\n';
  sections.push({ file, start: firstLine + code.split('\n').length - 1 });
  code += text.trimEnd() + '\n';
}
insert('// @game\n', code);

function location(line) {
  const section = sections.findLast(s => s.start <= line);
  if (!section || line >= firstLine + code.split('\n').length - 1) return 'See index.html or style.css';
  return section.file + ':' + (line - section.start + 1);
}
if (mode === '--line') {
  console.log(location(Number(process.argv[3])));
  process.exit(0);
}
const result = spawnSync(process.execPath, ['--input-type=module', '--check'], {
  input: code, encoding: 'utf8'
});
if (result.error) throw result.error;
if (result.status !== 0) {
  const line = result.stderr.match(/\[stdin\]:(\d+)/);
  if (line) console.error(location(firstLine + Number(line[1]) - 1));
  console.error(result.stderr);
  process.exit(1);
}
// Test results are the only generated content that can vary between builds.
const testStatus = '<script id="buildTestStatus" type="application/json">';
const passedStatus = testStatus + 'false</script>';
const failedStatus = testStatus + 'true</script>';
if (!html.includes(passedStatus)) throw Error('Missing build test status marker');
function writeGame(contents) {
  fs.mkdirSync('THIS ONE', { recursive: true });
  fs.writeFileSync(output + '.tmp', contents);
  fs.renameSync(output + '.tmp', output);
}
if (mode === '--check') {
  if (!fs.existsSync(output) || read(output).replace(failedStatus, passedStatus) !== html) throw Error('Rebuild with node build.js');
  console.log('Syntax OK and standalone HTML matches the sources.');
} else {
  // The suite includes build.js --check, so write the current game first.
  writeGame(html);
  console.log('Built ' + output + ' from ' + sources.length + ' JavaScript files.');
  const tests = spawnSync(process.execPath, ['--test'], {
    cwd: __dirname, encoding: 'utf8', timeout: 120000, maxBuffer: 8 * 1024 * 1024
  });
  if (tests.error || tests.status !== 0) {
    writeGame(html.replace(passedStatus, failedStatus));
    console.warn('WARNING: Automated tests failed. The game remains playable.');
    if (tests.error) console.warn(tests.error.message);
    if (tests.stdout) console.warn(tests.stdout);
    if (tests.stderr) console.warn(tests.stderr);
  } else {
    console.log('Automated tests passed.');
  }
  if (mode === '--perf') {
    if (tests.error || tests.status !== 0) {
      process.exitCode = 1;
    } else {
      const performance = spawnSync(process.execPath, ['performance/run.cjs', ...process.argv.slice(3)], {
        cwd: __dirname, stdio: 'inherit'
      });
      if (performance.error) throw performance.error;
      process.exitCode = performance.status ?? 1;
    }
  }
}
