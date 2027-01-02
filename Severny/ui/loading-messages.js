// Filled from loading-messages.csv by build.js for offline play.
const loadingMessages=__LOADING_MESSAGES__;
const loadingMessageStart=performance.now();
function loadingMessage(now=performance.now()){
 const index=Math.floor(Math.max(0,now-loadingMessageStart)/1600)%loadingMessages.length;
 return loadingMessages[index][language==='ru'?1:0];
}
