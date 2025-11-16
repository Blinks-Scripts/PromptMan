import { initializeApp, applicationDefault } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { guardOnAuth } from './utilities.js';
import { guardOnPOST } from "./utilities.js";

const firebaseApp = initializeApp({
  credential: applicationDefault(),
  projectId: "prompt-man-gcp"
});
const db = getFirestore(firebaseApp, "prompt-man");


export const main = async (req, res) => {
  guardOnPOST(req, res);
  const { auth } = guardOnAuth(req, res);

  try {
    const email = auth.email;

    // Check if user already exists
    const usersRef = db.collection("users");
    const snapshot = await usersRef.where("email_app", "==", email).limit(1).get();
    if (!snapshot.empty) {
      return res.status(400).json({ message: "User already exists", email });
    }

    const newUser = {
      country: window.Geolocation.country || "unknown",
      created_at: new Date(),
      current_subscription_id: "",
      email_app: email,
      email_stripe: "",
      locale: "en-US",
      stripe_customer_id: "",
      subscription_active: false,
      subscription_status: "inactive",
      updated_at: new Date()
    };

    await usersRef.add(newUser);

    res.status(200).json({ message: "User created", user: newUser });
  } catch (err) {
    console.error(err);
    res.status(500).send("Internal error");
  }
}
