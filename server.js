import { writeFile } from "fs/promises";
import { readFile } from "fs/promises";
import { createServer } from "http";
import path from "path";
const serverFile = async (res, filePath, fileContent) => {
    try {
        const data = await readFile(filePath);
        res.writeHead(200, { "Content-Type": fileContent })
        res.end(data)
    } catch (error) {
        res.writeHead(404, { "Content-Type": fileContent })
        res.end("404 Error page not found")
    }
}
const DATA_FILE = path.join("data", "userData.json");
const loadUserData = async () => {
    try {
        const data = await readFile(DATA_FILE, 'utf-8');
        return JSON.parse(data)
    } catch (error) {
        if (error.code === "ENOENT") {
            await writeFile(DATA_FILE, JSON.stringify({}), 'utf-8');
            return {};
        }
        throw error;
    }
}
const saveUserData = async (data) => {
    await writeFile(DATA_FILE, JSON.stringify(data), 'utf-8')
}
const server = createServer(async (req, res) => {
    console.log(req.url)
    if (req.method === "GET") {
        if (req.url === "/") {
            return serverFile(res, path.join("public", "index.html"), "text/html")
        }
        if (req.url === "/register.html") {
            return serverFile(res, path.join("public", "register.html"), "text/html")
        }
        if (req.url === "/forget.html") {
            return serverFile(res, path.join("public", "forget.html"), "text/html")
        }
        if (req.url === "/style.css") {
            return serverFile(res, path.join("public", "style.css"), "text/css")
        }
    }
    if (req.method === "POST" && req.url === "/register.html") {
        const data = await loadUserData();
        let body = "";
        req.on('data', (chunks) => {
            body += chunks;
        })
        req.on('end', async () => {
            console.log(body);
            const { email, username, password } = JSON.parse(body);
            if (!email) {
                res.writeHead(400, { "Content-Type": "text/plain" });
                return res.end("Email is required")
            } if (!username) {
                res.writeHead(400, { "Content-Type": "text/plain" });
                return res.end("Username is required")
            } if (!password) {
                res.writeHead(400, { "Content-Type": "text/plain" });
                return res.end("Password is required")
            }
            // check username exists
            const usernameExists = Object.values(data).find(
                user => user.username === username
            );

            if (usernameExists) {
                res.writeHead(400, { "Content-Type": "text/plain" });
                return res.end("Username already exists");
            }
            data[email] = { username, password };
            await saveUserData(data);
            res.writeHead(200, { "Content-Type": "text/plain" });
            return res.end("User registered successfully");
        })
    }
    if (req.method === "POST" && req.url === "/") {
        const data = await loadUserData();
        let body = "";
        req.on('data', (chunks) => {
            body += chunks;
        })
        req.on('end', async () => {
            const { username, password } = JSON.parse(body);
            const user = Object.values(data).find(
                u => u.username === username
            );
            if (!username || !password) {
                res.writeHead(400, { "Content-Type": "text/plain" });
                return res.end("Username and Password required");
            }
            if (!user) {
                res.writeHead(400, { "Content-Type": "text/plain" })
                return res.end("User not found")
            }
            if (user.password !== password) {
                res.writeHead(400, { "Content-Type": "text/plain" })
                return res.end("Invalid password")
            }
            res.writeHead(200, { "Content-Type": "text/plain" });
            return res.end("Login successful");
        })
    }
    if (req.method === "POST" && req.url === "/forget.html") {
        const data = await loadUserData();
        let body = "";
        req.on('data', (chunks) => {
            body += chunks;
        })
        req.on('end', async () => {
            const { email, password } = JSON.parse(body);
            const oldEmail = data[email];
            if (!oldEmail) {
                res.writeHead(400, { "Content-Type": "text/plain" });
                return res.end("Email not found");
            }
            else {
                oldEmail.password = password;
                await saveUserData(data);
                res.writeHead(200, { "Content-Type": "text/plain" });
                return res.end(" Email verified and Password updated successfully");
            }
        })
    }
})
const PORT = 3000;
server.listen(PORT, () => {
    console.log(`Server is running at http://localhost:${PORT}`)
})