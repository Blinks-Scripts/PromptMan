import { initializeApp, applicationDefault } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";

const app = initializeApp({
    credential: applicationDefault(),
    projectId: "prompt-man-gcp"
});
const db = getFirestore(app, "prompt-man");

export const main = async (req, res) => {
  try {
    console.log("Incoming request body:", req.body.data.object.lines.data[0].price.product);
    console.log("Application:", req.body.data.object.lines.data[0].metadata.application);
    console.log("User email:", req.body.data.object.lines.data[0].metadata.email);
    console.log("User auth token:", req.body.data.object.lines.data[0].metadata.userAuthToken);

    const data = req.body.data.object;

    const userEmail        = data.subscription_details.metadata.email;
    const country          = data.account_country;
    const amountPaid       = data.amount_paid;
    const currency         = data.currency;
    const subscriptionId   = data.subscription;
    const stripeEmail      = data.customer_email;
    const nameStripe       = data.customer_name;
    const stripeCustomerId = data.customer;
    const periodStart      = data.period_start;
    const periodEnd        = data.period_end;
    const productId        = data.lines.data[0].price.product;
    const invoiceId        = data.id;
    const invoiceNumbeer   = data.number;
    const hostedInvoice    = data.hosted_invoice_url;
    const invoicePdf       = data.invoice_pdf;

    const userDoc = await db.collection("users").doc(userEmail).get();
    const subscriptionsRef = db.collection("subscriptions");
    const userInvoicesRef = db.collection("user-invoices");
    const userData = userDoc.data();

//     amount_paid: 0
// (number)
// currency: "usd"
// (string)
// hosted_invoice: "https://invoice.stripe.com/i/acct_1EUct9HIr4WbLKLE/test_YWNjdF8xRVVjdDlISXI0V2JMS0xFLF9UUWV4WHFrNDZIcDdPZU11UWl0U1dhNlhyd0xNRUU1LDE1Mzc2OTg4OQ0200WDl9ad2r?s=ap"
// (string)
// invoice_id: "in_1STndCHIr4WbLKLE904xDctX"
// (string)
// invoice_number: "LA0L7JXG-0001"
// (string)
// invoice_pdf: "https://pay.stripe.com/invoice/acct_1EUct9HIr4WbLKLE/test_YWNjdF8xRVVjdDlISXI0V2JMS0xFLF9UUWV4WHFrNDZIcDdPZU11UWl0U1dhNlhyd0xNRUU1LDE1Mzc2OTg4OQ0200WDl9ad2r/pdf?s=ap"
// (string)
// period_end_unix_timestamp: 1765821086
// (number)
// period_start_unix_timestamp: 1763229086
// (number)
// stripe_product_id: "prod_TQbMtjJYr7GJFd"
// (string)
// subscription_id: ""
// (string)
// user_id: /users/jeffblinks@gmail.com

    const newInvoiceDoc = {
      amount_paid: amountPaid,
      currency: currency,
      hosted_invoice: hostedInvoice,
      invoice_id: invoiceId,
      invoice_number: invoiceNumbeer,
      invoice_pdf: invoicePdf,
      period_end_unix_timestamp: periodEnd,
      period_start_unix_timestamp: periodStart,
      stripe_product_id: productId,
      stripe_customer_id: stripeCustomerId,
      stripe_customer_email: stripeEmail,
      stripe_customer_name: nameStripe,
      subscription_id: subscriptionId,
      user_id: `/users/${userEmail}`
    };

    await userInvoicesRef.doc(invoiceId).set(newInvoiceDoc, { merge: false });
    // Respond OK
    return res.status(200).send("OK");
  } catch (err) {
    console.error("Error handling POST:", err);
    return res.status(500).send("Internal server error");
  }
};
