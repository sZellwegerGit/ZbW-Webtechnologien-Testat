import { useState } from 'react'
import '../App.css'
import Article from "./Article"


const BACKEND_URL = "http://localhost:5000";

function Articles({ editCallback, createCallback }) {
  const [articles, setArticles] = useState([])

    async function getArticles() {
        const url = `${BACKEND_URL}/articles`;
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`Response from server not OK: ${response.status}`);
        }
        const responseJson = await response.json();
        
        if (JSON.stringify(articles) == JSON.stringify(responseJson)) {
            return;
        }

        console.log(responseJson)
        setArticles(responseJson)
    }

    function showArticles() {
        const articleArr = []
        console.log()
        for (const article of articles) {
            articleArr.push(<Article key={article.Id} article={article} editCallback={editCallback}></Article>)
        }
        return articleArr
    }
    getArticles();

  return (
    <div>
    <div className="articles-container">
        <button
            onClick={createCallback}
            className="create-article-button"
        >
            Create Article
        </button>

        <div className="article-list">
            {showArticles()}
        </div>
    </div>
    </div>
  )
}

export default Articles
