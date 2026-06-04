const jwt = require("jsonwebtoken");

const authentication = (req, res, next) => {
  const token = req.header("token");

  if (!token) {
    return res.status(401).json({
      message: "Access Denied",
    });
  }

  try {
    const verified = jwt.verify(token, "mysecretkey");

    req.user = verified;

    next();
  } catch (error) {
    return res.status(401).json({
      message: "Invalid Token",
    });
  }
};

module.exports = authentication;
