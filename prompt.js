const readline = require('readline');

function ask(question) {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  return new Promise(resolve => rl.question(question, ans => {rl.close(); resolve(ans);}));
}
async function getCredentials() {
  const username = await ask('Enter your Mi Cloud username: ');
  const password = await ask('Enter your Mi Cloud password: ');
  return { username, password };
}
module.exports = { ask, getCredentials };