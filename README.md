# Vivaha · clickable prototype

A front-end-only prototype of Vivaha, the chat-first wedding planner for Sivam Events & Decoration.
Nothing is connected: no AI, no server, no logins. All chats are scripted and all data is mock.

- `index.html` · couple app: welcome, Chat (14 playable chat stories), Learn (18 functions, 89 services, gold line drawings), My plan
- `admin.html` · admin, no login: Today, Inbox with take-over, Leads board (drag and drop), Calendar, Tasks, Alerts, Catalogue and prices, Whispers, command bar (Ctrl K)

Deep links: `index.html?story=4` plays a story, `admin.html#inbox` opens a screen.

Design: Kanjeevaram look, gold first, red second, ivory, Cormorant Garamond + Jost.
Hosted with GitHub Pages straight from the `main` branch.

## Editing the catalogue (admin → Catalogue)

The admin can edit every Learn service and function, the service groups, the vendor profile and the mahal list.
Edits are saved in the browser (`localStorage` key `vivaha-data-v1`), and the couple app in the same browser picks them up straight away, even in an open tab.
Use **Export JSON** to back up or move the data, and **Import JSON** to load it again.

That JSON is the shape the backend will serve (see the comment above `V.useData` in `js/data.js`):
`{ version, vendor, halls[], groups[], functions[], services[] }`. Prices are in thousands of rupees.
