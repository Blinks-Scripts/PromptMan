import { initializeApp, applicationDefault } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { OAuth2Client } from "google-auth-library";
import { guardOnAuth } from "./utilities.js";

const client = new OAuth2Client();
const app = initializeApp({
    credential: applicationDefault(),
    projectId: "prompt-man-gcp"
});
const db = getFirestore(app, "prompt-man");

export const main = async (req, res) => {
  try {
    const { auth } = await guardOnAuth(req, res);
    const email = auth.email;

    const usersRef = db.collection("users");
    const snapshot = await usersRef.where("email", "==", email).limit(1).get();

    if (snapshot.empty) {
      console.log(`No user found for ${email}`);
      return res.json({ email, subscriptionLevel: null });
    }

    const userDoc = snapshot.docs[0];
    const subscriptionLevel = userDoc.data().subscription || null;

    res.status(200).json({ email, subscriptionLevel });
  } catch (err) {
    console.error(err);
    res.status(500).send("Internal error");
  }
}
