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
const cache_path = path.resolve(cache);

await fs.mkdir(cache_path, { recursive: true });

const server = http.createServer(async (req, res) => {
  const code = req.url.slice(1); 
  const filePath = path.join(cache_path, `${code}.jpeg`);
  console.log(filePath);

  //GET
  if (req.method === "GET") {
    try {
          const data = await fs.readFile(filePath);
          console.log('Sent something from cache');
          res.writeHead(200, { 'Content-Type': 'image/jpeg' });
          res.end(data);
    } catch(sendError) {
      res.writeHead(404);
      res.end("Not Found");
      console.error(sendError.message);
    }
  }

  //PUT
  else if (req.method === "PUT") {
    const chunks = [];
    req.on("data", chunk => chunks.push(chunk));
    req.on("end", async () => {
      const body = Buffer.concat(chunks);
      await fs.promise.writeFile(filePath, body);
      res.writeHead(201);
      res.end("Created");
    });

  //DELETE
  } else if (req.method === "DELETE") {
    try {
      await fs.unlink(filePath);
      res.writeHead(200);
      res.end("Deleted");
    } catch {
      res.writeHead(404);
      res.end("Not Found");
    }

  //Інші методи
  } else {
    res.writeHead(405);
    res.end("Method Not Allowed");
  }
});

server.listen(port, host, () => {
  console.log(`Proxy server running at http://${host}:${port}/`);
});