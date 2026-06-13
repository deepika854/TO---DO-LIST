To-Do List — Client-side app

Open `index.html` in a browser to run the app locally.

Features:
- Create, read, update, delete tasks
- Persist tasks in `localStorage`
- Filter: All / Active / Completed
- Delegated event handling and inline edit (double-click label)

Files:
- index.html — main UI
- styles.css — minimal styles
- app.js — application logic and state management

Notes:
- The app stores tasks under `todo.tasks.v1` in `localStorage`.
- To reset data, clear site data or run `localStorage.removeItem('todo.tasks.v1')` in devtools.
