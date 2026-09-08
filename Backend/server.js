const http = require("http");
const fs = require("fs");

const server = http.createServer((req, res)=>{
    let url = req.url;
    let method = req.method;
    
    // CORS-Header hinzufügen
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
    res.setHeader("Content-Type","application/json");
    
    // OPTIONS-req für Preflight handhaben
    if (method === "OPTIONS") {
        res.statusCode = 200;
        res.end();
        return;
    }

    if (method == "GET" && url == "/articles") {
        getArticles(req, res);
        return;
    }

    if (method == "POST" && url == "/articles") {
        postArticles(req, res);
        return;
    }

    if (method == "DELETE" && url == "/articles") {
        deleteArticles(req, res);
        return;
    }

    if (method == "DELETE" && url.startsWith("/articles/")) {
        deleteArticle(parseInt(url.substring(10)),req, res);
        return;
    }

    res.statusCode=400;
    res.end('{"status":"Unknown req"}');
});

const hostname = "localhost";
const port = 5000;
server.listen(port,hostname,() => {
    console.log(`Server running at http://${hostname}:${port}`);
});

function getArticles(req, res) {
    if (!fs.existsSync("store/articles.json")) {
        res.statusCode = 404;
        res.end('{"status":"Not Found"}')
        return;
    }
    res.statusCode=200;
    res.end(fs.readFileSync("store/articles.json"));
}

function postArticles(req, res) {
    let data = "";
    req.on('readable',()=>{
        let chunk = req.read();
        if (chunk!= null) data = data + chunk;
        console.log("Chunk erhalten: "+ chunk);
    });
    req.on('end',()=>{
        console.log("Data:" + data);
        fs.writeFileSync("store/articles.json", data);
        res.statusCode=200;
        res.end('{"status":"ok"}');
    });
}

function deleteArticles(req, res) {
    if (fs.existsSync("store/articles.json")) {
        fs.unlinkSync("store/articles.json");
    }
    res.statusCode=200;
    res.end('{"status":"ok"}');
}

function deleteArticle(articleId, req, res) {
    console.log("Try to delete vote#"+voteId);
    if (!fs.existsSync("store/articles.json")) {
        res.statusCode=404;
        res.end('{"status":"Not Found"}')
        return;
    }

    let articles = JSON.parse(fs.readFileSync("data/articles.json"));

    try {
        if (articleId in articles) {
            delete articles[articleId]
        }
        fs.writeFileSync("data/articles.json", JSON.stringify(articles))
    } catch (err) {
        console.log(err)
        res.statusCode=404;
        res.end('{"status":"Not Found"}')
        return;
    }
    res.statusCode=200;
    res.end('{"status":"ok"}');
}