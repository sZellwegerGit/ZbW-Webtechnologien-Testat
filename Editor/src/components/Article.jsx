import '../App.css'

function Article({article, editCallback}) {
  return (
    <div className="article">
        <div className="article-title">{article.Titel}</div>

        <div className="article-summary">
            {article.Summary}
        </div>

        <p className="article-text">
            {article.Text}
        </p>

        <button
            onClick={() => editCallback(article)}
            className="edit-article-button"
        >
            Edit Article
        </button>
    </div>
  )
}

export default Article