const express = require("express");
const mysql = require("mysql2");
const bodyParser = require("body-parser");
const cors = require("cors");
const session = require("express-session");

const app = express();

app.use(cors());
app.use(bodyParser.json());
app.use(express.static("public"));
app.use(session({
    secret: "attendance_secret",
    resave: false,
    saveUninitialized: true
}));
app.use(express.urlencoded({ extended: true }));

const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "", // put your mysql password
    database: "attendance_Db"
});

db.connect(err => {
    if (err) throw err;
    console.log("Connected to MySQL");
});

// LOGIN ROUTE
app.post('/admin-login', (req, res) => {
    const { email, password } = req.body;

    console.log('admin-login received body:', { email, password });

    db.query(
        "SELECT * FROM admins WHERE email=? AND password=?",
        [email, password],
        (err, results) => {
            if (err) {
                console.error('admin-login query error:', err);
                return res.status(500).send(`Database error: ${err.message}`);
            }

            if (results.length > 0) {
                req.session.loggedIn = true;   // VERY IMPORTANT
                res.redirect('/dashboard');
            } else {
                res.status(401).send("Invalid email or password");
            }
        }
    );
});

// HELPER: create admins table if missing (developer convenience)
app.get('/init-admin-table', (req, res) => {
    const sql = `
    CREATE TABLE IF NOT EXISTS admins (
        id INT AUTO_INCREMENT PRIMARY KEY,
        email VARCHAR(255) NOT NULL UNIQUE,
        password VARCHAR(255) NOT NULL
    ) ENGINE=InnoDB;
    `;

    db.query(sql, (err) => {
        if (err) {
            console.error('init-admin-table error:', err);
            return res.status(500).send(`Could not create table: ${err.message}`);
        }
        res.send('admins table created or already exists');
    });
});


//LOGOUT ROUTE
app.get("/logout", (req, res) => {
    req.session.destroy(() => {
        res.redirect("/");
    });
});

//DAHBOARD ROUTE
app.get("/dashboard", (req, res) => {
    if (req.session.loggedIn) {
        res.sendFile(__dirname + "/public/dashboard.html");
    } else {
        res.redirect("/admin-login.html");
    }
});

app.listen(3000, () => {
    console.log("Server running on http://localhost:3000");
});