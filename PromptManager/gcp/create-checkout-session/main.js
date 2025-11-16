import Stripe from 'stripe';
import config from './config.js';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

import { guardProductId, guardValidProduct, guardOnAuth } from './utilities.js';

export const main = async (req, res) => {

  const {auth, userAuthToken} = await guardOnAuth(req, res);
  const productId = guardProductId(req, res);
  const { priceId } = await guardValidProduct(productId);

  try {
    const userMetaData = {
      userAuthToken,
      user: auth,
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

    res.status(200).json({url: session.url});

  } catch (err) {
    console.error(err);
    res.status(500).send('Stripe error');
  }
};
