import { readFile } from "node:fs/promises";
import { createServer } from "node:https";
import { Server } from "socket.io";
import { getOrCreateTls } from "./tls";

(async () => {
  const { key, cert } = await getOrCreateTls();
  const httpsServer = createServer({
    key,
    cert
  }, async (req, res) => {
    if (req.method === "GET" && req.url === "/") {
      const content = await readFile("./public/index.html");
      res.writeHead(200, {
        "content-type": "text/html"
      });
      res.write(content);
      res.end();
    } else if (req.method === "GET" && req.url === '/src/socket.io.js') {
      const content = await readFile("./node_modules/socket.io/client-dist/socket.io.js");
      res.writeHead(200, {
        "content-type": "application/javascript"
      });
      res.write(content);
      res.end();
    } else {
      res.writeHead(404).end();
    }
  });

  const port = process.env.PORT || 3000;

  httpsServer.listen(port, () => {
    console.log(`server listening at https://localhost:${port}`);
  });

  const io = new Server(httpsServer, {
    transports: ["polling", "websocket"]
  });

  io.on("connection", (socket) => {
    console.log(`connected with transport ${socket.conn.transport.name}`);
    let int: NodeJS.Timeout;

    socket.conn.on("upgrade", (transport) => {
      console.log(`transport upgraded to ${transport.name}`);
      int = setInterval(() => {
        socket.send('💓')
      }, 1000);
    });

    socket.on("disconnect", (reason) => {
      if (int) {
        clearInterval(int);
      }
      console.log(`disconnected due to ${reason}`);
    });
  });
})().catch((ex) => {
  console.log('Critical failure', ex);
});