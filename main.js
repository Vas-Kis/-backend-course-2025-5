import http from "http";
import fs from "fs/promises";
import { Command } from "commander";
import path from "path";

const program = new Command();
program
  .requiredOption("-h, --host <host>", "server host")
  .requiredOption("-p, --port <port>", "server port")
  .requiredOption("-c, --cache <path>", "cache directory");
program.parse(process.argv);

const { host, port, cache } = program.opts();

await fs.mkdir(cache, { recursive: true });

const server = http.createServer(async (req, res) => {
  const code = req.url.slice(1); // наприклад: /200 → "200"
  const filePath = path.join(cache, `${code}.jpg`);
});

server.listen(port, host, () => {
  console.log(`Proxy server running at http://${host}:${port}/`);
});