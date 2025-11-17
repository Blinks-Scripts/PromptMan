import Stripe from 'stripe';
import config from './config.js';
import { guardProductId, guardValidProduct, guardOnAuth, getSubscriptionLevel, guardOnPOST } from './utilities.js';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

export const main = async (req, res) => {
  guardOnPOST(req, res);
  const {auth, userAuthToken} = await guardOnAuth(req, res);
  const productId = guardProductId(req, res);
  console.log("checking out productId: ", productId);
  const { priceId } = await guardValidProduct(productId, stripe, res);
  console.log("checking out priceId: ", priceId);
  const { email, active, level, status } = await getSubscriptionLevel(userAuthToken);
  console.log("got current subscription: ", { email, active, level, status });
  if (active) {
    return res.status(400).json({ message: "User already has an active subscription" });
  }

  try {
    const userMetaData = {
      userAuthToken,
      email: auth.email,
      application: config.gcp.projectId,
    };

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      mode: 'subscription',
      line_items: [{ price: priceId, quantity: 1 }],
      success_url: `${config.origin}`,
      cancel_url: `${config.origin}`,
      metadata: userMetaData,
      subscription_data: {
        metadata: userMetaData
      }
    });

    return res.status(200).json({url: session.url});

  } catch (err) {
    console.error(err);
    return res.status(500).send('Stripe error');
  }
};
