'use strict';
const assert=require('node:assert/strict');
// One common menu; click the actual visible original Start control.
async function startMusicThroughSetup(app){
 const screen=app.run('currentScreen.id'),action=app.get('musicStartButton');
 assert.equal(screen,'musicSettingsScreen');assert.equal(action.disabled,false);assert.equal(action.closest('.screen').id,screen);assert.equal(action.closest('.screen').hidden,false);
 await action.click();assert.equal(app.run('currentScreen.id'),'musicPracticeScreen');
}
module.exports={startMusicThroughSetup};
