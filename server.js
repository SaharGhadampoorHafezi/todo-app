const http = require("http");
const url = require("url");
const connectDB = require("./db");
const { ObjectId } = require("mongodb");

async function handler(req, res) {
  let parsedUrl = url.parse(req.url, true);
  console.log(parsedUrl);
  const method = req.method;

  const db = await connectDB();

  const Todos = db.collection("to-doDb");

  res.setHeader("Content-Type", "application/json");

  if (method === "GET" && parsedUrl.pathname === "/todos") {
    const todos = await Todos.find().toArray();
    res.end(JSON.stringify(todos));
    return;
  }
  if (method === "POST" && parsedUrl.pathname === "/todos/create") {
    let body = "";
    req.on("data", (chunk) => (body += chunk));
    req.on("end", async () => {
      const todos = JSON.parse(body);
      todos.createdAt = new Date();
      await Todos.insertOne(todos);
      res.end(JSON.stringify({ message: "todo created" }));
    });
  }

  if (method === "PUT" && parsedUrl.startWith("/todos/")) {
    const id = parsedUrl.pathname.split("/").pop();
    let body = "";
    req.on("data", (chunk) => (body += chunk));
    req.on("end", async () => {
      const updatedTodo = JSON.parse(body);
      const todos = JSON.parse(body);
      todos.updatedAt = new Date();

      await Todos.updatedOne({ _id: new ObjectId(id) }, { $set: updatedTodo });
      res.end(JSON.stringify({ message: "todo updated" }));
    });
    return;
  }

  if (method === "DELETE" && parsedUrl.startWith("/todos/")) {
    const id = parsedUrl.pathname.split("/").pop();
    await Todos.deleteOne({ _id: new ObjectId(id) });
    res.end(JSON.stringify({ message: "post deleted" }));
    return;
  }

  res.statusCode = 404;
  res.end(JSON.stringify({ error: "Not found" }));
}

http.createServer(handler).listen(3000, () => {
  console.log("server running on http://localhost:3000");
});
