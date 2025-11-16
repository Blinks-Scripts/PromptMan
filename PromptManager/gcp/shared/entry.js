import express from "express";
import { main } from "./main.js";

const app = express();
app.use(express.json());

app.all("/", async (req, res) => {
  return await main(req, res);
});

const PORT = process.env.PORT || 8080;
app.listen(PORT, () => console.log(`Server listening on port ${PORT}`));
