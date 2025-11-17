import { initializeApp, applicationDefault } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { guardOnAuth } from './utilities.js';
import { guardOnPOST } from "./utilities.js";
import { isUserRegistered } from "./utilities.js";

const firebaseApp = initializeApp({
  credential: applicationDefault(),
  projectId: "prompt-man-gcp"
});
const db = getFirestore(firebaseApp, "prompt-man");

export const main = async (req, res) => {
  guardOnPOST(req, res);
  const { auth } = await guardOnAuth(req, res);
  console.log("create-free-user auth: ", auth);

  const data = await isUserRegistered(auth.email, "create-free-user");
  console.log(" receieved data from isUserRegistered: ", data);

  if (data.registered) {
    return res.status(400).json({ message: "User already exists" });
  }

  const email = auth.email;
  const usersRef = db.collection("users");
  const newUser = {
    country: "",
    created_at: new Date(),
    current_subscription_id: "",
    email_app: email,
    email_stripe: "",
    locale: "",
    stripe_customer_id: "",
    subscription_active: false,
    subscription_status: "inactive",
    subscription_level: "free",
    updated_at: new Date()
  };

  try {
    await usersRef.doc(email).set(newUser, { merge: false });
    return res.status(200).json({ message: "User created", user: newUser });
  } catch (err) {
    console.error(err);
    return res.status(500).send("Internal error");
  }
}
