export const main = async (req, res) => {
  try {
    console.log("Incoming request body:", req.body);

    // Respond OK
    return res.status(200).send("OK");

  } catch (err) {
    console.error("Error handling POST:", err);
    return res.status(500).send("Internal server error");
  }
};
