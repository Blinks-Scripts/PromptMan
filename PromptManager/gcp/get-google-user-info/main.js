export const main = async (req, res) => {
  const userAuthToken = req.headers["user-auth-token"]?.split("Bearer ")[1];
  if (!userAuthToken) {
    return res.status(400).send('Missing auth token');
  }
  console.log("user-auth-token: ", userAuthToken);

  try {
    // Fetch user info from Google
    const authHeaders = { Authorization: `Bearer ${userAuthToken}` };
    const authResponse = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", { headers: authHeaders });

    if (authResponse.status === 401) {
      return res.status(401).send("Unauthorized: token invalid or expired");
    }
    if (!authResponse.ok) {
      const txt = await authResponse.text();
      throw new Error(`Failed to get profile: ${authResponse.status} ${txt}`);
    }

    const payload = await authResponse.json();
    console.log("payload: ", payload);
    console.log("payload.email: ", payload.email);

    return res.status(200).send({auth: payload, token: userAuthToken});

  } catch (error) {
    console.error(error);
    return res.status(500).send(error.message);
  }
}