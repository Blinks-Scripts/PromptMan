
export const guardOnGET = async (req, res) => {
  if (req.method !== 'GET') {
    return res.status(405).send('Method not allowed');
  }
}

export const guardOnPOST = async (req, res) => {
  if (req.method !== 'POST') {
    return res.status(405).send('Method not allowed');
  }
}

export const guardProductId = (req, res) => {
  const productId = req.body.productId;
  if (!productId) {
    return res.status(400).send('Missing product id');
  }
  return productId;
};

export const guardAuthToken = (req, res) => {
  const userAuthToken = req.headers["user-auth-token"]?.split("Bearer ")[1];
  if (!userAuthToken) {
    return res.status(400).send('Missing auth token');
  }
  console.log("user-auth-token: ", userAuthToken);
  return userAuthToken;
}

export const guardAuthResponse = async (authResponse, res) => {
  if (authResponse.status === 401) {
    return res.status(401).send("Unauthorized: token invalid or expired");
  }
  if (!authResponse.ok) {
    const txt = await authResponse.text();
    throw new Error(`Failed to get profile: ${authResponse.status} ${txt}`);
  }
}

export const guardVerifiedEmail = (auth) => {
  // ✅ Only allow verified emails
  if (!auth.email_verified) {
    return res.status(403).send("Email not verified");
  }
}

export const guardValidProduct = async (productId) => {
  const product = (await stripe.products.retrieve(productId));
  const priceId = product.default_price;

  if (!priceId) {
    console.error('Product not found:', productId);
    console.error('Price: ', priceId);
    return res.status(404).send('Product not found');
  }

  return { priceId };
}

export const guardOnAuth = async(req, res) => {
  const userAuthToken = guardAuthToken(req, res);
  const authResponse = await fetch("https://get-google-user-info-178656249961.us-central1.run.app/", { headers: req.headers });
  guardAuthResponse(authResponse, res);
  const { auth } = await authResponse.json();
  guardVerifiedEmail(auth);

  return { auth, userAuthToken };
}