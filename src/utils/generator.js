const jwt = require("jsonwebtoken");

const tokenGenerator = async ({ userId, role }) => {
  try {
    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is not defined in environment variables");
    }
    const token = await jwt.sign({ userId, role }, process.env.JWT_SECRET, {
      expiresIn: "30d",
    });

    return token;
  } catch (error) {
    console.error("Error generating token:", error);
    throw error; 

  }
};



module.exports = { tokenGenerator };     