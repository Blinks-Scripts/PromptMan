import express from "express";
import { getGoogleUserInfo } from "./getGoogleUserInfo.js";

const app = express();
app.use(express.json());

app.post("/", async (req, res) => {
  await getGoogleUserInfo(req, res);
});

const PORT = process.env.PORT || 8080;
app.listen(PORT, () => console.log(`Server listening on port ${PORT}`));
