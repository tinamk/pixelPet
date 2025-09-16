// global.js
// Fix for setImmediate not existing
if (typeof global.setImmediate === 'undefined') {
    global.setImmediate = setTimeout;
}