import "dotenv/config";
import app from "./app.js";
import { connectDB } from "./config/db.js";

const port = process.env.PORT || 5000;

connectDB()
  .then(() => {
    app.listen(port, () => {
      console.log(`TaskFlow API running on port ${port}`);
    });
  })
  .catch((err) => {
    console.error("Unable to start server:", err.message);
    process.exit(1);
  });
