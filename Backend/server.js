const http = require("http");
const fs = require("fs");
const { randomInt } = require("crypto");

const server = http.createServer((req, res)=>{
    let url = req.url;
    let method = req.method;
    
    // CORS-Header hinzufügen
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");
    res.setHeader("Content-Type","application/json");
    
    console.log(method, url)

    // OPTIONS-req für Preflight handhaben
    if (method === "OPTIONS") {
        res.statusCode = 200;
        res.end();
        return;
    }

    if (method == "GET" && url == "/create-article") {
        createArticle(req, res);
        return;
    }

    if (method == "GET" && url == "/articles") {
        getArticles(req, res);
        return;
    }

    if (method == "GET" && url.startsWith("/article")) {
        getArticle(req, res);
        return;
    }

    if (method == "POST" && url == "/article") {
        postArticle(req, res);
        return;
    }

    if (method == "DELETE" && url == "/articles") {
        deleteArticles(req, res);
        return;
    }

    if (method == "DELETE" && url.startsWith("/article")) {
        deleteArticle(req, res);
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

function createArticle(req, res) {
    if (!fs.existsSync("data/articles.json")) {
        fs.writeFileSync("data/articles.json", "[]")
    }
    const data = fs.readFileSync("data/articles.json")
    const json = JSON.parse(data)
    let randomID = 0
    while (true) {
        randomID = randomInt(0, 9999999)
        let idFound = true
        for (const article of json) {
            if (article.Id === randomID) {
                idFound = false
                break;
            }
        }
        if (idFound) {
            break
        }
    }
    const defaultObj = {
        "Id": randomID,
        "Text": "This Text ...",
        "Summary": "Should he ...",
        "Titel": "New Entry ..."
    }
    res.statusCode=200;
    // Send back default obj
    res.end(JSON.stringify(defaultObj));
    return;
}

function getArticles(req, res) {
    if (!fs.existsSync("data/articles.json")) {
        res.statusCode = 404;
        res.end('{"status":"Not Found"}')
        return;
    }
    res.statusCode=200;
    res.end(fs.readFileSync("data/articles.json"));
}

function getArticle(req, res) {
    if (!fs.existsSync("data/articles.json")) {
        res.statusCode = 404;
        res.end('{"status":"Not Found"}')
        return;
    }
    const url = new URL(req.url, `http://${req.headers.host}`);
    const articleId = parseInt(url.searchParams.get('Id'));

    if (articleId === null) {
        res.statusCode = 404;
        res.end('{"status":"id query param not passed"}')
        return;
    }
    const data = fs.readFileSync("data/articles.json")
    const json = JSON.parse(data)
    for (const entry of json) {
        if (entry.Id === articleId) {
            res.statusCode=200;
            res.end(JSON.stringify(entry));
            return;
        }
    }
    res.statusCode=404;
    const response = {
        "status": `Article with id {articleId} not found`
    }
    res.end(JSON.stringify(response))
}

function postArticle(req, res) {
    let data = "";
    req.on('readable',()=>{
        let chunk = req.read();
        if (chunk!= null) data = data + chunk;
        console.log("Chunk erhalten: "+ chunk);
    });
    req.on('end',()=>{
        console.log("Data:" + data);
        if (!fs.existsSync("data/articles.json")) {
            res.statusCode = 404;
            res.end('{"status":"Not Found"}')
            return;
        }
        const store = fs.readFileSync("data/articles.json")
        const json = JSON.parse(store)
        const dataJson = JSON.parse(data)
        let isNew = true
        for (const entry of json) {
            if (entry.Id === dataJson.Id) {
                entry.Titel = dataJson.Titel
                entry.Summary = dataJson.Summary
                entry.Text = dataJson.Text
                isNew = false
                break
            }
        }
        if (isNew) {
            json.push(dataJson)
        }

        fs.writeFileSync("data/articles.json", JSON.stringify(json));
        res.statusCode=200;
        res.end('{"status":"ok"}');
    });
}

function deleteArticle(req, res) {
    const url = new URL(req.url, `http://${req.headers.host}`);
    const articleId = parseInt(url.searchParams.get('Id'));

    if (articleId === null) {
        res.statusCode=404;
        res.end('{"status":"No Id passed as query parameter"}') 
        return;
    }

    if (!fs.existsSync("data/articles.json")) {
        res.statusCode=404;
        res.end('{"status":"Not Found"}')
        return;
    }

    let articles = JSON.parse(fs.readFileSync("data/articles.json"));
    console.log("Current articles", articles)
    console.log("Trying to delete article with id", articleId)

    try {
        for (let i = 0; i < articles.length; i++) {
            const article = articles[i]
            if (articleId === article.Id) {
                console.log("Deleting article", articles)
                articles.splice(i, 1);
                fs.writeFileSync("data/articles.json", JSON.stringify(articles))
                res.statusCode=200;
                res.end('{"status":"ok"}');
                return;
            }
        }
        throw "Article with id " + articleId.toString() + " not found"
    } catch (err) {
        console.log(err)
        res.statusCode=404;
        res.end('{"status":"Not Found"}')
        return;
    }
}