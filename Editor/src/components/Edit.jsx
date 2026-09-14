import { useState } from 'react';
import '../App.css'

function Edit({article, isNew, saveCallback, deleteCallback}) {
    const [articleId] = useState(article.Id)
    const [title, setTitle] = useState(article.Titel)
    const [summary, setSummary] = useState(article.Summary)
    const [text, setText] = useState(article.Text)

    function callSaveCallback() {
        article.Titel = title
        article.Summary = summary
        article.Text = text
        saveCallback(article)
    }

  return (
    <div className="edit-container">
        <div className="edit-form">
            <div className="edit-field">
                <label htmlFor="title">Title</label>
                <input
                    id="title"
                    className="edit-input"
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Title"
                />
            </div>

            <div className="edit-field">
                <label htmlFor="summary">Summary</label>
                <input
                    id="summary"
                    className="edit-input"
                    type="text"
                    value={summary}
                    onChange={(e) => setSummary(e.target.value)}
                    placeholder="Summary"
                />
            </div>

            <div className="edit-field">
                <label htmlFor="text">Article Text</label>
                <textarea
                    id="text"
                    className="edit-textarea"
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder="Article text"
                />
            </div>
        </div>

        <div id="actions" className="edit-actions">
            <button onClick={() => callSaveCallback()} className="save-button">
                Save
            </button>

            {
                isNew ? null : <button
                onClick={() => deleteCallback(articleId)}
                className="delete-button"
            >
                Delete
            </button>
            }
        </div>
    </div>
  )
}

export default Edit