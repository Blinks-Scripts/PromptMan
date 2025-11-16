import { initializeApp, applicationDefault } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { guardOnAuth } from "./utilities.js";

const app = initializeApp({
  credential: applicationDefault(),
  projectId: "prompt-man-gcp"
});
const db = getFirestore(app, "prompt-man");

export const main = async (req, res) => {
  const { auth } = guardOnAuth(req, res);
  try {

    const email = auth.email;

    // Check if user already exists
    const usersRef = db.collection("users");
    const snapshot = await usersRef.where("email", "==", email).limit(1).get();
    let registered = false;
    if (!snapshot.empty) {
        registered = true;
    }

    return res.status(200).json({ message: "User is registered", email, registered });

  } catch (err) {
      console.error(err);
      res.status(500).send("Internal error");
  }
}
