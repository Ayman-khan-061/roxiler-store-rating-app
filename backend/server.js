const cors = require("cors");
const express = require("express");
const pool = require("./db");
const authentication = require("./middleware/authentication");
const app = express();
app.use(cors());
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const adminOnly = require("./middleware/adminOnly");

app.use(express.json());

app.get("/", async (req, res) => {
  try {
    const result = await pool.query("SELECT NOW()");
    res.send(result.rows);
  } catch (error) {
    console.log(error);
    res.send("Database Error");
  }
});
app.post("/register", async (req, res) => {
  const { name, email, password, address } = req.body;

  if (!name || !email || !password || !address) {
    return res.status(400).json({
      message: "All fields are required",
    });
  }
  if (name.length < 20 || name.length > 60) {
    return res.status(400).json({
      message: "Name must be between 20 and 60 characters",
    });
  }
  if (password.length < 8 || password.length > 16) {
    return res.status(400).json({
      message: "password must be between 8 and 16 characters",
    });
  }
  if (!/[A-Z]/.test(password)) {
    return res.status(400).json({
      message: "Password must contain at least one uppercase letter",
    });
  }

  if (!/[@#$%^&*!]/.test(password)) {
    return res.status(400).json({
      message: "Password must contain at least one special character",
    });
  }
  const existingUser = await pool.query(
    "SELECT * FROM users WHERE email = $1",
    [email],
  );

  if (existingUser.rows.length > 0) {
    return res.status(400).json({
      message: "Email already exists",
    });
  }
  const hashedPassword = await bcrypt.hash(password, 10);
  await pool.query(
    `INSERT INTO users (name, email, password, address, role)
   VALUES ($1, $2, $3, $4, $5)`,
    [name, email, hashedPassword, address, "USER"],
  );
  console.log(hashedPassword);

  res.status(201).json({
    message: "User registered successfully",
  });
});
app.post("/login", async (req, res) => {
  const { email, password } = req.body;

  const user = await pool.query("SELECT * FROM users WHERE email = $1", [
    email,
  ]);

  if (user.rows.length === 0) {
    return res.status(400).json({
      message: "Invalid Email",
    });
  }

  const validPassword = await bcrypt.compare(password, user.rows[0].password);

  if (!validPassword) {
    return res.status(400).json({
      message: "Invalid Password",
    });
  }
  console.log("Role from DB:", user.rows[0].role);
  const token = jwt.sign(
    {
      id: user.rows[0].id,
      role: user.rows[0].role,
    },
    "mysecretkey",
  );

  res.json({
    message: "Login Successful",
    token,
    role: user.rows[0].role,
  });
});
app.get("/profile", authentication, (req, res) => {
  res.json({
    message: "Protected Route Accessed",
    user: req.user,
  });
});
app.get("/users", authentication, adminOnly, async (req, res) => {
  try {
    const { sort = "id", order = "asc" } = req.query;

    const allowedColumns = ["id", "name", "email", "address", "role"];

    if (!allowedColumns.includes(sort)) {
      return res.status(400).json({
        message: "Invalid sort field",
      });
    }

    const sortOrder = order.toLowerCase() === "desc" ? "DESC" : "ASC";

    const users = await pool.query(
      `
      SELECT id, name, email, address, role
      FROM users
      ORDER BY ${sort} ${sortOrder}
      `,
    );

    res.json(users.rows);
  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Server Error",
    });
  }
});
app.get("/stores", async (req, res) => {
  const stores = await pool.query("SELECT * FROM stores");

  res.json(stores.rows);
});
app.post("/ratings", authentication, async (req, res) => {
  try {
    const { store_id, rating } = req.body;

    const user_id = req.user.id;

    const existingRating = await pool.query(
      `
      SELECT *
      FROM ratings
      WHERE user_id = $1
      AND store_id = $2
      `,
      [user_id, store_id],
    );

    if (existingRating.rows.length === 0) {
      await pool.query(
        `
        INSERT INTO ratings (user_id, store_id, rating)
        VALUES ($1, $2, $3)
        `,
        [user_id, store_id, rating],
      );

      return res.status(201).json({
        message: "Rating Submitted Successfully",
      });
    } else {
      await pool.query(
        `
        UPDATE ratings
        SET rating = $1
        WHERE user_id = $2
        AND store_id = $3
        `,
        [rating, user_id, store_id],
      );

      return res.status(200).json({
        message: "Rating Updated Successfully",
      });
    }
  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Server Error",
    });
  }
});
app.get("/admin/dashboard", authentication, adminOnly, async (req, res) => {
  try {
    const totalUsers = await pool.query("SELECT COUNT(*) FROM users");

    const totalStores = await pool.query("SELECT COUNT(*) FROM stores");

    const totalRatings = await pool.query("SELECT COUNT(*) FROM ratings");

    res.json({
      totalUsers: Number(totalUsers.rows[0].count),
      totalStores: Number(totalStores.rows[0].count),
      totalRatings: Number(totalRatings.rows[0].count),
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Server Error",
    });
  }
});
app.put("/update-password", authentication, async (req, res) => {
  try {
    const { oldPassword, newPassword } = req.body;

    const user_id = req.user.id;

    const user = await pool.query("SELECT * FROM users WHERE id = $1", [
      user_id,
    ]);

    const validPassword = await bcrypt.compare(
      oldPassword,
      user.rows[0].password,
    );

    if (!validPassword) {
      return res.status(400).json({
        message: "Old Password is Incorrect",
      });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    await pool.query(
      `
      UPDATE users
      SET password = $1
      WHERE id = $2
      `,
      [hashedPassword, user_id],
    );

    res.json({
      message: "Password Updated Successfully",
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Server Error",
    });
  }
});
app.get("/stores/search", async (req, res) => {
  try {
    const { name, address } = req.query;

    const stores = await pool.query(
      `
      SELECT *
      FROM stores
      WHERE
      ($1::text IS NULL OR name ILIKE $1)
      AND
      ($2::text IS NULL OR address ILIKE $2)
      `,
      [name ? `%${name}%` : null, address ? `%${address}%` : null],
    );

    res.json(stores.rows);
  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Server Error",
    });
  }
});
app.get("/store-owner/dashboard", authentication, async (req, res) => {
  try {
    const store = await pool.query(
      `
      SELECT *
      FROM stores
      WHERE owner_id = $1
      `,
      [req.user.id],
    );

    if (store.rows.length === 0) {
      return res.status(404).json({
        message: "Store not found",
      });
    }

    const store_id = store.rows[0].id;

    const averageRating = await pool.query(
      `
      SELECT AVG(rating) AS average_rating
      FROM ratings
      WHERE store_id = $1
      `,
      [store_id],
    );

    const usersWhoRated = await pool.query(
      `
      SELECT
      u.name,
      u.email,
      r.rating
      FROM ratings r
      JOIN users u
      ON r.user_id = u.id
      WHERE r.store_id = $1
      `,
      [store_id],
    );

    res.json({
      averageRating: averageRating.rows[0].average_rating,
      usersWhoRated: usersWhoRated.rows,
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Server Error",
    });
  }
});
app.get("/users/search", authentication, adminOnly, async (req, res) => {
  try {
    const { name, email, address, role } = req.query;

    const users = await pool.query(
      `
      SELECT id, name, email, address, role
      FROM users
      WHERE
      ($1::text IS NULL OR name ILIKE $1)
      AND
      ($2::text IS NULL OR email ILIKE $2)
      AND
      ($3::text IS NULL OR address ILIKE $3)
      AND
      ($4::text IS NULL OR role ILIKE $4)
      `,
      [
        name ? `%${name}%` : null,
        email ? `%${email}%` : null,
        address ? `%${address}%` : null,
        role ? `%${role}%` : null,
      ],
    );

    res.json(users.rows);
  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Server Error",
    });
  }
});
app.get("/stores/filter", authentication, adminOnly, async (req, res) => {
  try {
    const { name, email, address } = req.query;

    const stores = await pool.query(
      `
      SELECT *
      FROM stores
      WHERE
      ($1::text IS NULL OR name ILIKE $1)
      AND
      ($2::text IS NULL OR email ILIKE $2)
      AND
      ($3::text IS NULL OR address ILIKE $3)
      `,
      [
        name ? `%${name}%` : null,
        email ? `%${email}%` : null,
        address ? `%${address}%` : null,
      ],
    );

    res.json(stores.rows);
  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Server Error",
    });
  }
});
app.get("/users/:id", authentication, adminOnly, async (req, res) => {
  try {
    const user = await pool.query(
      `
      SELECT id, name, email, address, role
      FROM users
      WHERE id = $1
      `,
      [req.params.id],
    );

    if (user.rows.length === 0) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    res.json(user.rows[0]);
  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Server Error",
    });
  }
});
app.post("/admin/users", authentication, adminOnly, async (req, res) => {
  try {
    const { name, email, password, address, role } = req.body;

    if (!name || !email || !password || !address || !role) {
      return res.status(400).json({
        message: "All fields are required",
      });
    }

    const allowedRoles = ["USER", "ADMIN", "STORE_OWNER"];

    if (!allowedRoles.includes(role)) {
      return res.status(400).json({
        message: "Invalid Role",
      });
    }

    if (name.length < 20 || name.length > 60) {
      return res.status(400).json({
        message: "Name must be between 20 and 60 characters",
      });
    }
    if (password.length < 8 || password.length > 16) {
      return res.status(400).json({
        message: "Password must be between 8 and 16 characters",
      });
    }
    if (!/[A-Z]/.test(password)) {
      return res.status(400).json({
        message: "Password must contain at least one uppercase letter",
      });
    }

    if (!/[@#$%^&*!]/.test(password)) {
      return res.status(400).json({
        message: "Password must contain at least one special character",
      });
    }
    const existingUser = await pool.query(
      "SELECT * FROM users WHERE email = $1",
      [email],
    );

    if (existingUser.rows.length > 0) {
      return res.status(400).json({
        message: "Email already exists",
      });
    }
    const hashedPassword = await bcrypt.hash(password, 10);

    await pool.query(
      `
  INSERT INTO users (name, email, password, address, role)
  VALUES ($1, $2, $3, $4, $5)
  `,
      [name, email, hashedPassword, address, role],
    );

    res.status(201).json({
      message: "User Created Successfully",
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Server Error",
    });
  }
});
app.post("/admin/stores", authentication, adminOnly, async (req, res) => {
  try {
    const { name, email, address, owner_id } = req.body;

    if (!name || !email || !address || !owner_id) {
      return res.status(400).json({
        message: "All fields are required",
      });
    }

    await pool.query(
      `
        INSERT INTO stores (name, email, address, owner_id)
        VALUES ($1, $2, $3, $4)
        `,
      [name, email, address, owner_id],
    );

    res.status(201).json({
      message: "Store Created Successfully",
    });
  } catch (error) {
    console.log(error);

    res.status(500).json({
      message: "Server Error",
    });
  }
});
console.log("Reached end of file");

app.listen(5000, () => {
  console.log("Server running on port 5000");
});
