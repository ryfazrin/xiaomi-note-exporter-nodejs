const yargs = require('yargs');
const { hideBin } = require('yargs/helpers');
const { printHelp } = require('./consoleHelp');
const { getCredentials } = require('./prompt');
const { runMain } = require('./driver');

async function main() {
  const argv = yargs(hideBin(process.argv))
    .option('output', { type: 'string', default: './output', describe: 'Output folder' })
    .option('note-filter', { type: 'string', describe: 'Filter notes containing' })
    .option('help', { alias: 'h', type: 'boolean', describe: 'Show help' })
    .argv;

  if (argv.help) {
    printHelp();
    return;
  }

  console.log('Xiaomi Note Exporter - Export your notes to Markdown!\n');
  console.log('Browser akan dibuka. Silakan login manual ke Mi Cloud.');
  console.log('Setelah berhasil login, kembali ke terminal dan tekan Enter.\n');

  try {
    await runMain({
      output: argv.output,
      noteFilter: argv['note-filter'] || ''
    });
    console.log('\nExport completed!');
  } catch(e) {
    console.error('Fatal:', e.message);
    console.error(e.stack);
    process.exit(1);
  }
}

main();