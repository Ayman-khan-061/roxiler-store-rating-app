const adminOnly = (req, res, next) => {
  console.log("User from token:", req.user);
  console.log(req.user);

  if (req.user.role !== "ADMIN") {
    return res.status(403).json({
      message: "Admin Access Only",
    });
  }

  next();
};
module.exports = adminOnly;
