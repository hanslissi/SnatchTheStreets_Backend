import "dotenv/config";
import { config } from "./envConfig"; // for env check on startup
import app from "./server";

app.listen(config.APP_PORT, () => {
  console.log(`Server running on port: ${config.APP_PORT}`);
});
