import { Command } from "commander";

const program = new Command();
program
  .requiredOption("-h, --host <host>", "server host")
  .requiredOption("-p, --port <port>", "server port")
  .requiredOption("-c, --cache <path>", "cache directory");
program.parse(process.argv);

const { host, port, cache } = program.opts();