const yargs = require('yargs');
const { hideBin } = require('yargs/helpers');
const { printHelp } = require('./consoleHelp');
const { getCredentials } = require('./prompt');
const { runMain } = require('./driver');

async function main() {
  const argv = yargs(hideBin(process.argv))
    .option('username', { type: 'string', describe: 'Mi Cloud username' })
    .option('password', { type: 'string', describe: 'Mi Cloud password' })
    .option('output', { type: 'string', default: './output', describe: 'Output folder' })
    .option('note-filter', { type: 'string', describe: 'Filter notes containing' })
    .option('help', { alias: 'h', type: 'boolean', describe: 'Show help' })
    .argv;

  if (argv.help) return printHelp();

  let username = argv.username;
  let password = argv.password;
  if (!username || !password) {
    console.log('Interactive mode:');
    const creds = await getCredentials();
    username = creds.username;
    password = creds.password;
  }

  try {
    await runMain({
      username,
      password,
      output: argv.output,
      noteFilter: argv['note-filter'] || ''
    });
    console.log('Export completed!');
  } catch(e) {
    console.error('Fatal:', e.message);
    process.exit(1);
  }
}
main();