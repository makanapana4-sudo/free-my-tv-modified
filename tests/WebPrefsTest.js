/*
 * The first top button's setting (Home Settings > Live TV button, web/ on LG and Samsung): the choice kept on the TV
 * is checked, and anything unexpected falls back to Live TV. Run by tools/test-web.sh.
 */
'use strict';
var fs = require('fs'), path = require('path'), vm = require('vm');

function prefs(stored, config) {
  var sandbox = {
    window: {CONFIG: config || {}},
    navigator: {language: 'en-US'},
    localStorage: {
      getItem: function () { return stored === undefined ? null : JSON.stringify(stored); },
      setItem: function () {}
    },
    I18N: {},
    TV: {zone: function () { return ''; }},
    XMLHttpRequest: function () {}
  };
  var code = fs.readFileSync(path.join(__dirname, '..', 'web', 'data.js'), 'utf8');
  vm.runInNewContext(code, sandbox, {filename: 'web/data.js'});
  return sandbox.Prefs;
}

var failures = 0;
function expect(actual, want, label) {
  if (actual === want) return;
  failures++;
  console.error('FAIL ' + label + ': got ' + JSON.stringify(actual) + ', want ' + JSON.stringify(want));
}

expect(prefs({}).boxInput(), 'live', 'nothing picked yet');
expect(prefs({boxInput: 'live'}).boxInput(), 'live', 'Live TV');
expect(prefs({boxInput: 'hdmi2'}).boxInput(), 'hdmi2', 'an HDMI port');
expect(prefs({boxInput: 'HDMI3'}).boxInput(), 'hdmi3', 'case does not matter');
expect(prefs({boxInput: 'hdmi0'}).boxInput(), 'live', 'no port 0');
expect(prefs({boxInput: 'hdmi5'}).boxInput(), 'live', 'no port 5');
expect(prefs({boxInput: 'apple'}).boxInput(), 'live', 'not an input');
expect(prefs({boxInput: 2}).boxInput(), 'live', 'not a string');

expect(prefs({}).liveInput(), true, 'Live TV in the inputs until hidden');
expect(prefs({liveInput: false}).liveInput(), false, 'Live TV hidden');
expect(prefs({liveInput: 'off'}).liveInput(), true, 'not a boolean');

expect(prefs({}).inputsOrder(), null, 'the TV inputs order until the editor is used');
expect(prefs({inputsOrder: ['hdmi2', 'live']}).inputsOrder().join(','), 'hdmi2,live', 'the saved inputs order');
expect(prefs({inputsOrder: 'hdmi2'}).inputsOrder(), null, 'an order that is not a list');
expect(prefs({}).inputsHidden().join(','), '', 'no input hidden until picked');
expect(prefs({liveInput: false}).inputsHidden().join(','), 'live', 'the Live TV switch until the editor is used');
expect(prefs({liveInput: false, inputsHidden: []}).inputsHidden().join(','), '', 'the editor carries the switch over');
expect(prefs({inputsHidden: ['hdmi3']}).inputsHidden().join(','), 'hdmi3', 'a hidden input');
expect(prefs({inputsHidden: 'none'}).inputsHidden().join(','), '', 'hidden inputs that are not a list');

expect(prefs({}).clockFormat(), 'auto', 'the clock of the language until picked');
expect(prefs({}, {clockFormat: '24'}).clockFormat(), '24', 'clock_format from the build');
expect(prefs({clockFormat: '12'}, {clockFormat: '24'}).clockFormat(), '12', 'the choice on the TV wins');
expect(prefs({clockFormat: 'auto'}, {clockFormat: '24'}).clockFormat(), 'auto', 'Automatic picked on the TV');
expect(prefs({clockFormat: 'noon'}).clockFormat(), 'auto', 'not a clock');

// hide_services is where the Picks from switches start; a switch changed on the TV wins from then on.
var hide = {hideServices: ['netflix', 'appletv']};
expect(prefs({}).serviceOff('netflix'), false, 'every service on without hide_services');
expect(prefs({}, hide).serviceOff('netflix'), true, 'hide_services until switched on the TV');
expect(prefs({}, hide).serviceOff('prime'), false, 'a service hide_services leaves alone');
expect(prefs({servicesOff: []}, hide).serviceOff('netflix'), false, 'all switched on on the TV wins');
expect(prefs({servicesOff: ['prime']}, hide).serviceOff('appletv'), false, 'the list kept on the TV wins');
expect(prefs({servicesOff: ['prime']}, hide).serviceOff('prime'), true, 'switched off on the TV');
var switched = prefs({}, hide);
switched.setServiceOff('netflix', false);
expect(switched.serviceOff('netflix'), false, 'switched on on the TV');
expect(switched.serviceOff('appletv'), true, 'the rest of hide_services stays off');
expect(hide.hideServices.length, 2, 'the build\'s list is not changed');
// Samsung's Home button row: on in a build made with samsung_home_button, until turned off on the TV.
expect(prefs({}).homeReturns(), false, 'Home stays with the TV');
expect(prefs({}, {homeButton: true}).homeReturns(), true, 'samsung_home_button from the build');
expect(prefs({homeReturns: false}, {homeButton: true}).homeReturns(), false, 'turned off on the TV');
expect(prefs({homeReturns: 'yes'}).homeReturns(), false, 'not a boolean');

expect(prefs({}).atlasStyle(), 'aurora', 'Atlas default appearance');
expect(prefs({atlasStyle: 'ocean'}).atlasStyle(), 'ocean', 'Atlas ocean appearance');
expect(prefs({atlasStyle: 'original'}).atlasStyle(), 'original', 'Atlas original appearance');
expect(prefs({atlasStyle: 'invalid'}).atlasStyle(), 'aurora', 'Atlas invalid appearance falls back');
expect(prefs({}).atlasMotion(), true, 'Atlas animations default');
expect(prefs({atlasMotion: false}).atlasMotion(), false, 'Atlas reduced motion');
expect(prefs({atlasMotion: 'off'}).atlasMotion(), true, 'Atlas invalid motion falls back');
expect(prefs({}).atlasArtwork(), true, 'Atlas movie artwork default');
expect(prefs({atlasArtwork: false}).atlasArtwork(), false, 'Atlas static background');
var atlas = prefs({});
atlas.set('atlasStyle', 'ocean');
expect(atlas.atlasStyle(), 'ocean', 'Atlas appearance can be changed');

expect(prefs({atlasStyle: 'midnight'}).atlasStyle(), 'midnight', 'Atlas midnight');
expect(prefs({atlasStyle: 'ember'}).atlasStyle(), 'ember', 'Atlas ember');
expect(prefs({}).atlasGlass(), 'balanced', 'Atlas glass default');
expect(prefs({atlasGlass: 'clear'}).atlasGlass(), 'clear', 'Atlas clear glass');
expect(prefs({atlasGlass: 'solid'}).atlasGlass(), 'solid', 'Atlas solid glass');
expect(prefs({atlasGlass: 'wrong'}).atlasGlass(), 'balanced', 'Atlas glass fallback');
expect(prefs({atlasDensity: 'compact'}).atlasDensity(), 'compact', 'Atlas compact dock');
expect(prefs({atlasDensity: 'spacious'}).atlasDensity(), 'spacious', 'Atlas spacious dock');
expect(prefs({atlasDensity: 5}).atlasDensity(), 'balanced', 'Atlas density fallback');
expect(prefs({atlasWidgets: false}).atlasWidgets(), false, 'Atlas widgets disabled');
expect(prefs({atlasHints: false}).atlasHints(), false, 'Atlas hints disabled');
expect(prefs({}).atlasPreset(), 'clean', 'clean default preset');
expect(prefs({atlasLayout:'bad'}).atlasLayout(), 'dashboard', 'layout fallback');
expect(prefs({atlasGradient:'yes'}).atlasGradient(), false, 'gradient strict boolean');
expect(prefs({atlasSpeed:'bad'}).atlasSpeed(), 'normal', 'speed fallback');
expect(prefs({atlasFocus:'outline'}).atlasFocus(), 'outline', 'outline focus');
var quality = prefs({tmdbKey:'keep-this-key'});
expect(quality.setAtlasPreset('quality'), true, 'apply quality');
expect(quality.atlasPreset(), 'quality', 'quality matches');
expect(quality.atlasGradient(), true, 'quality gradient');
expect(quality.tmdbKey(), 'keep-this-key', 'preset preserves key');
quality.set('atlasGradient',false);
expect(quality.atlasPreset(), 'custom', 'manual override custom');
expect(quality.setAtlasPreset('performance'),true,'performance preset');
expect(quality.atlasMotion(),false,'performance motion off');
expect(quality.atlasGradient(),false,'performance gradient off');
expect(quality.setAtlasPreset('constructor'),false,'invalid preset refused');
expect(quality.atlasPreset(),'performance','invalid preset preserves state');
expect(quality.setAtlasPreset('cinema'),true,'cinema preset');
expect(quality.atlasLayout(),'centered','cinema layout');
expect(quality.setAtlasPreset('simplistic'),true,'simplistic preset');
expect(quality.atlasLayout(),'minimal','minimal layout');
expect(quality.setAtlasPreset('clean'),true,'reset clean');
expect(quality.atlasPreset(),'clean','clean reset');
if (failures) process.exit(1);
console.log('WebPrefsTest: all checks passed.');
