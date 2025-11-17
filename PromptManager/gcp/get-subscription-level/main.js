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

    // Check if user already exists (doc ID = email)
    const usersRef = db.collection("users");
    const userDoc = await usersRef.doc(email).get();
    const active = userDoc.data().subscription_active ?? null;
    const level = userDoc.data().subscription_level || null;
    const status = userDoc.data().subscription_status || null;

    return res.status(200).json({ email, active, level, status });
  } catch (err) {
    console.error(err);
    return res.status(500).send("Internal error");
  }
}
