import { useState } from 'react'
import './App.css'
import Edit from "./components/Edit"
import Articles from "./components/Articles"

const BACKEND_URL = "http://localhost:5000";

function App() {
  const [inEditPage, setInEditPage] = useState(false)
  const [editedArticle, setEditedArticle] = useState(null)
  const [isNew, setIsNew] = useState(false)

  function returnToArticles() {
    setInEditPage(false)
    setEditedArticle(null)
    setIsNew(false)
  }

  function editArticle(article) {
    if (article) {
      setInEditPage(true)
    }
    setEditedArticle(article)
  }

  async function createArticle() {
    const url = `${BACKEND_URL}/create-article`;
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Response from server not OK: ${response.status}`);
    }
    const responseJson = await response.json()
    setIsNew(true)
    editArticle(responseJson)
  }

  async function saveArticle(article) {
      const url = `${BACKEND_URL}/article`;
      const response = await fetch(url, {method: "POST", body: JSON.stringify(article)});
      try {
        if (!response.ok) {
          throw new Error(`Response from server not OK: ${response.status}`);
        }
      } finally {
        returnToArticles()
      }
  }

  async function deleteArticle(articleId) {
      const url = `${BACKEND_URL}/article?Id=${articleId}`;
      console.log("Delete URL", url)
      const response = await fetch(url, {method: "DELETE"});
      if (!response.ok) {
        console.error(`Response from server not OK: ${response.status}`);
      }
      returnToArticles()
  }

  return (
    <div>
      <div className="header">
        {inEditPage ? <button onClick={returnToArticles} className="header-button">Back</button> : null}
        <div className="right-header">Articles</div>
      </div>
      <div className="body">
        {inEditPage ? 
        <Edit 
          article={editedArticle} 
          isNew={isNew} 
          saveCallback={saveArticle} 
          deleteCallback={deleteArticle}
        >
        </Edit> : 
        <Articles 
          editCallback={editArticle}
          createCallback={createArticle}  
        >
        </Articles>}
      </div>
    </div>
  )
}

export default App
