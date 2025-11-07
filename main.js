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
  const code = req.url.slice(1); // наприклад: /200 -> "200"
  const filePath = path.join(cache, `${code}.jpg`);

  //GET
  if (req.method === "GET") {
    try {
      const data = await fs.promise.readFile(filePath);
      res.writeHead(200, { "Content-Type": "image/jpeg" }); // створює хедер відповіді із http статусом та типом вмісту
      res.end(data);
    } catch {
      res.writeHead(404);
      res.end("Not Found");
    }

  //PUT
  } else if (req.method === "PUT") {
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