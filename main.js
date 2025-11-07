import http from "http";
import fs from "fs/promises";
import { Command } from "commander";
import path from "path";
import request from 'superagent';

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
    } catch(fileError) {
        if (fileError.code === 'ENOENT') { // error no entry
          console.log('Not found in cache :', code);
            try {
              const httpCatUrl = `https://http.cat/${code}`;
              const response = await request.get(httpCatUrl).responseType('blob');
                
              await fs.writeFile(filePath, response.body);
              console.log('Saved to cache (from http.cat) :', code);
              console.log('Sent something from cache');
                
              res.writeHead(200, { 'Content-Type': 'image/jpeg' });
              res.end(response.body);
            } catch (proxyError) {
              console.error('Error :', proxyError.message);
              res.writeHead(404);
              res.end('Not Found');
            } 
          } else {
            throw fileError; 
        }
    }
  }

  //PUT
  else if (req.method === "PUT") {
 const body = [];
          req.on('data', (chunk) => body.push(chunk));
          req.on('end', async () => {
            try {
              const buffer = Buffer.concat(body);
              await fs.writeFile(filePath, buffer);
              console.log('Something written to cache');
              res.writeHead(201);
              res.end('Created');
            } catch (writeError) {
              console.error('Error :', writeError.message);
              res.writeHead(500);
              res.end('Server Error');
            }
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