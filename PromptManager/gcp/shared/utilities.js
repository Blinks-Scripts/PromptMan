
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
  console.log("guard productId: ", productId);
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
    throw new Error(`Guard Auth Response: Failed to get profile: ${authResponse.status} ${txt}`);
  }
}

export const guardVerifiedEmail = (auth, res) => {
  // ✅ Only allow verified emails
  if (!auth.email_verified) {
    return res.status(403).send("Email not verified");
  }
}

export const guardValidProduct = async (productId, stripe, res) => {
  console.log("guarding productId: ", productId);
  const product = await stripe.products.retrieve(productId);
  if (!product) {
    console.error('Product not found:', productId);
    return res.status(404).send('Product not found');
  }
  console.log("product: ", product);
  const priceId = product.default_price;

  if (!priceId) {
    console.error('Product not found:', productId);
    console.error('Price: ', priceId);
    return res.status(404).send('Product not found');
  }

  console.log("guarding valid product, valid: priceId: ", priceId);
  return { priceId };
}

export const guardOnAuth = async (req, res) => {
  const userAuthToken = guardAuthToken(req, res);
  const authResponse = await fetch("https://get-google-user-info-178656249961.us-central1.run.app/", { headers: req.headers });
  guardAuthResponse(authResponse, res);
  const { auth } = await authResponse.json();
  guardVerifiedEmail(auth, res);

  return { auth, userAuthToken };
}

export const isUserRegistered = async (email, caller) => {
  console.log("isUserRegistered called from: ", caller);
  const payload = JSON.stringify({ internal_call_from: caller, email });
  try {
    console.log("sending payload: ", payload);
    const response = await fetch("https://is-user-registered-178656249961.us-central1.run.app", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: payload,
    });

    if (!response.ok) {
      const txt = await response.text();
      throw new Error(`Failed to get profile: ${response.status} ${txt}`);
    }

    const data = await response.json();
    console.log("is user registered data: ", data);
    return data;
  } catch (error) {
    console.error(error);
    throw error;
  }
}

export const getSubscriptionLevel = async (authToken) => {
  try {
    const response = await fetch("https://get-subscription-level-178656249961.us-central1.run.app", {
      headers: {
        "Content-Type": "application/json",
        "user-auth-token": `Bearer ${authToken}` }
    });
    if (!response.ok) {
      throw new Error(`Failed to get subscription level: ${response.status}`);
    }
    const data = await response.json();
    return data;
  } catch (error) {
    console.error(error);
    throw error;
  }
}