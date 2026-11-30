import { DataStore } from "./store.ts";
import { createAppServer } from "./app.ts";

const port = Number(process.env["PORT"] ?? 3000);
const store = new DataStore();
const server = createAppServer(store);

server.listen(port, () => {
  console.log(`🚀 Team Profile Website & Admin CMS running at http://localhost:${port}`);
  console.log(`🔒 Admin CMS Portal available at http://localhost:${port}/admin`);
});
