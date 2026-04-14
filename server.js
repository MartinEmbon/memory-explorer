const http = require("http");
const fs = require("fs");
const https = require("https");
const url = require("url");

const PORT = 3000;
const PIPELINE_URL = "https://test.godigibee.io/pipeline/digibee/v1/content-retrieval-neo4j";
const PIPELINE_APIKEY = "wme98P7cgRzMT2Fso1Jzzepq9ftb8Rmg";

http.createServer((req, res) => {
  // Proxy endpoint
  if (req.url === "/api" && req.method === "POST") {
    let body = "";
    req.on("data", c => body += c);
    req.on("end", () => {
      const parsed = url.parse(PIPELINE_URL);
      const options = {
        hostname: parsed.hostname,
        path: parsed.path,
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "apikey": PIPELINE_APIKEY
        }
      };
      const proxy = https.request(options, pRes => {
        let data = "";
        pRes.on("data", c => data += c);
        pRes.on("end", () => {
          res.writeHead(200, { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" });
          res.end(data);
        });
      });
      proxy.on("error", e => {
        res.writeHead(500, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ error: e.message }));
      });
      proxy.write(body);
      proxy.end();
    });
    return;
  }

  // CORS preflight
  if (req.method === "OPTIONS") {
    res.writeHead(200, { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "POST", "Access-Control-Allow-Headers": "Content-Type" });
    res.end();
    return;
  }

  // Serve static files
  let file = req.url === "/" ? "/index.html" : req.url;
  let ext = file.split(".").pop();
  let types = { html: "text/html", js: "text/javascript", css: "text/css" };
  
  fs.readFile("." + file, (err, data) => {
    if (err) { res.writeHead(404); res.end("Not found"); return; }
    res.writeHead(200, { "Content-Type": types[ext] || "text/plain" });
    res.end(data);
  });

}).listen(PORT, () => console.log("Rodando em http://localhost:" + PORT));