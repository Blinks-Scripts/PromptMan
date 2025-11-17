import { initializeApp, applicationDefault } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { guardOnAuth } from "./utilities.js";

const app = initializeApp({
  credential: applicationDefault(),
  projectId: "prompt-man-gcp"
});
const db = getFirestore(app, "prompt-man");

export const main = async (req, res) => {
  console.log("is-user-registered receiving payload:", req.body);
  const email = req.body.email;
  const caller = req.body.internal_call_from;

  try {
    console.log("checking registration of email: ", email);

    // Check if user already exists (doc ID = email)
    const usersRef = db.collection("users");
    const userDoc = await usersRef.doc(email).get();

    let registered = false;
    if (userDoc.exists) {
        registered = true;
    }

    const message = registered ? "User is registered" : "User is not registered";
    console.log(message);

    return res.status(200).json({ message, email, registered });

  } catch (err) {
      console.error(err);
      res.status(500).send("Internal error");
  }
}
